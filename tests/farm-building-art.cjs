const assert=require("node:assert/strict");
const art=require("../src/farm-building-art.js");
const maxHouse=.58*6;
assert.ok(art.width("livestock-barn")>=maxHouse);
assert.ok(art.width("livestock-sheepfold")>=maxHouse);
assert.ok(art.width("livestock-mill")>maxHouse*1.4);
assert.ok(art.width("poultry-coop")>1.6&&art.width("poultry-coop")<art.width("livestock-barn"));
const old={asset:"livestock-barn",x:32,y:45,w:22,h:12};
for(const cols of [6,12,24]){
 const b=art.elevation(old,cols);
 assert.equal(b.w*cols/100,art.width(old.asset));
 assert.equal(b.x+b.w/2,old.x+old.w/2);
 assert.equal(b.y,old.y+old.h);
}
assert.deepEqual(old,{asset:"livestock-barn",x:32,y:45,w:22,h:12});
console.log("Large building elevations align to old and new ground footprints without mutating saves.");
