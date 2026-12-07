const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const api=vm.runInNewContext(fs.readFileSync("src/farm-cow-roaming.js","utf8")+";FarmCowRoaming");
const blocked=(x,y)=>!(x>=65&&x<=73&&y>=104&&y<=120);
const points=api.pasture(blocked),homes=new Set();
assert.ok(points.length>10);
for(let i=0;i<5;i++){
  const home=api.start(points,i,homes);
  assert.ok(home.y>=100&&home.edges.length);
  homes.add(home);
}
assert.equal(homes.size,5);
for(const a of points){
  assert.ok(a.y>=100||a.x<-10||a.x>111);
  for(const b of a.edges){
    assert.ok(b.edges.includes(a));
    const duration=api.duration(a,b,()=>.5);
    assert.ok(duration>500&&duration<2850);
    for(let step=0;step<=20;step++){
      const t=step/20,x=a.x+(b.x-a.x)*t,y=a.y+(b.y-a.y)*t;
      assert.ok(x>=-18&&x<=123&&y>=67&&y<=119);
      assert.ok(blocked(x,y),"no route jumps across an intervening obstacle");
      assert.ok(y>=100||x<-10||x>111,"no route crosses the barn itself");
    }
  }
}
const open=api.pasture(()=>true),center=open.find(p=>p.x===56&&p.y===103);
assert.ok(center.edges.length>=3);
const first=api.choose(center,null,new Set(),()=>0);
assert.notEqual(api.choose(center,null,new Set([first]),()=>0),first,"don't choose an occupied destination if there is room");
assert.notEqual(api.choose(center,first,new Set(),()=>0),first,"prefer another direction when possible");
assert.notEqual(api.choose(center,null,new Set(),()=>.99),first,"same point can lead somewhere different");
const noLand=api.start(api.pasture(()=>false),0,new Set());
assert.equal(api.choose(noLand,null,new Set()),null);
console.log("Cow roaming: independently chosen short steps, different directions, proximity, and no paths across barn or blocked ground.");
