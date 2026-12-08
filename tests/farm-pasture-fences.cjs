const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const scope=vm.createContext({});
function load(file){return vm.runInContext(fs.readFileSync('src/'+file+'.js','utf8')+'\n'+(file==='farm-land-zones'?'FarmLandZones':'FarmLandPasture'),scope);}
const zones=load('farm-land-zones'),pasture=load('farm-land-pasture');
const start={north:0,east:0,south:0,west:0};
const key=(a,b)=>[a.join(','),b.join(',')].sort().join(':');
function edges(polygons){return new Set(pasture.frontier(polygons).map(([a,b])=>key(a,b)));}
const base=zones.layout(start,[]);
assert.equal(edges(base.owned).size,16);
assert.equal(base.offers.size,4);
const plusEast=zones.layout(start,['1,0']);
assert.equal(edges(plusEast.owned).size,24);
const rightSide=base.owned[0].filter(([x])=>x===6).sort((a,b)=>a[1]-b[1]);
for(let i=1;i<rightSide.length;i++){
  assert.ok(edges(base.owned).has(key(rightSide[i-1],rightSide[i])));
  assert.ok(!edges(plusEast.owned).has(key(rightSide[i-1],rightSide[i])));
}
const expanded=zones.layout(start,['1,0','1,1']);
assert.equal(edges(expanded.owned).size,32,'shared irregular edges disappear, exposed corners stay connected');
assert.equal(pasture.frontier([]).length,0);
console.log('Pasture fences: initial boundary, shared edge removal and irregular expanded parcels.');
const straight=pasture.fenceLayout(base.owned);
assert.equal(straight.rails.length,28,'only whole straight lengths determine the panel spacing');
const top=straight.posts.filter(([,y])=>y===0).map(([x])=>x).sort((a,b)=>a-b);
assert.equal(top.join(','),'0,1,2,3,4,5,6','sampled land polygon points no longer put posts out of rhythm');
const length=([a,b])=>Math.hypot(b[0]-a[0],b[1]-a[1]);
for(const {owned} of [base,plusEast,expanded]){
  const {posts,rails}=pasture.fenceLayout(owned);
  const boundary=pasture.frontier(owned);
  const total=segments=>segments.reduce((n,segment)=>n+length(segment),0);
  assert.ok(Math.abs(total(rails)-total(boundary))<1e-6,'all panels preserve the same real property line');
  assert.ok(rails.every(rail=>length(rail)<=1.13+1e-7),'no stretched-out panels at bends');
  const postPoints=new Set(posts.map(p=>p.join(',')));
  assert.equal(posts.length,postPoints.size,'one post covers a corner join');
  assert.ok(rails.every(([a,b])=>postPoints.has(a.join(','))&&postPoints.has(b.join(','))),
    'both ends of every panel are covered by an upright post');
}
console.log('Refined fence: balanced panels on straight runs, unchanged boundary length, single posts at joins.');
