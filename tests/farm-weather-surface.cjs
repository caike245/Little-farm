const assert=require("node:assert/strict"),vm=require("node:vm"),fs=require("node:fs");
const {scatter}=vm.runInNewContext(fs.readFileSync("src/farm-weather-surface.js","utf8")+"\nFarmWeatherSurface");
const cols=6,rows=9;
const base=Array(cols*rows).fill("grass_b");
for(let y=0;y<rows;y++)base[y*cols+5]="water_tile";
const map={cols,rows,originX:0,originY:0,tiles:base};
const lots=[[[0,0],[6,0],[6,4],[4,4],[4,9],[0,9]]];
const obstacle={x:25,y:17,w:48,h:40};
const pools=scatter(map,lots,[obstacle]);
assert.equal(pools.length,5);
assert.equal(JSON.stringify(pools),JSON.stringify(scatter(map,lots,[obstacle])));
for(const p of pools){
 assert.equal(map.tiles[p.y*cols+p.x],"grass_b");
 assert.ok(p.cy+p.h*.59<4 || p.cx+p.w*.53<4);
 assert.ok(p.cx+p.w*.53<=1.5||p.cx-p.w*.53>=4.38||p.cy+p.h*.59<=1.53||p.cy-p.h*.59>=5.13);
}
assert.equal(scatter({...map,tiles:base.map(()=>"water_tile")},lots,[]).length,0);
assert.equal(scatter(map,lots,[{x:0,y:0,w:100,h:100}]).length,0);
const expanded={...map,cols:12,originX:6,tiles:Array(12*rows).fill("grass_b")};
assert.ok(scatter(expanded,lots,[]).every(p=>p.x>=6));
console.log("Weather surfaces: predictable puddles, no water/forbidden lots/obstacle overlaps, valid expansion offsets");
