const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const wx=vm.runInNewContext(fs.readFileSync("src/farm-match-weather.js","utf8")+"\nFarmMatchWeather");
for(const [kind,count] of [["snow",5],["rain",6],["wind",6],["heat",5],["sun",0]]){
 assert.equal(wx.create(kind,8,true,()=>.999).cells.size,count);
 assert.equal(wx.create(kind,8,false,()=>.999).cells.size,0);
}
const points=new Map([[7,2],[8,2],[6,2]]);
const snow={kind:"snow",cells:points};
assert.equal(wx.hit(snow,8,[7,7]).length,1);
assert.equal(points.get(7),1);assert.equal(points.get(6),2);assert.equal(points.get(8),2);
assert.equal(wx.hit(snow,8,[7]).length,1);assert.equal(points.has(7),false);
for(const kind of ["rain","wind"]){
 const state={kind,cells:new Map([[8,1],[6,1],[15,1],[7,1],[16,1]])};
 assert.equal(wx.hit(state,8,[7]).length,3);
 assert.ok(state.cells.has(8)&&state.cells.has(16));
}
const heat={kind:"heat",cells:new Map([[0,1],[1,1]])};
wx.hit(heat,8,[0]);assert.equal(heat.cells.get(1),1);assert.ok(!heat.cells.has(0));
console.log("Match‑3 weather: distinct nonblocking cells, ice cracks, four-way clearing, no wrapping and no obstacles on clear days/outside harvest");
