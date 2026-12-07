const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const state=vm.createContext({});
vm.runInContext(fs.readFileSync("src/farm-interior-layout.js","utf8"),state);
const call=code=>vm.runInContext(code,state);
assert.equal(new Set(call("HOUSE_INTERIOR_REPAIR_ORDER")).size,30);
assert.equal(call("houseFloorCapacity(0)"),10);
assert.equal(call("houseFloorCapacity(10)"),30);
assert.equal(call("houseCanPlaceStove(5,10)"),false,"cannot wrap across room edge");
assert.equal(call("houseCanPlaceStove(7,0)"),true,"first-stage house can fit the stove");
assert.equal(call("houseCanPlaceStove(0,0)"),false,"damaged floor blocks the entire footprint");
assert.equal(call("houseCanPlaceStove(0,10)"),true);
for(let level=0;level<=10;level++){
  const usable=call("Array.from({length:30},(_,i)=>i).filter(i=>houseFloorUsable(i,"+level+"))");
  assert.equal(usable.length,10+level*2);
  for(const index of usable)assert.equal(call("houseFloorUsable("+index+","+(level+1)+")"),true);
}
console.log("House renovations release two permanent floor spaces; damaged and out-of-bounds stove footprints are blocked.");
