const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const state=vm.createContext({});
vm.runInContext(fs.readFileSync("src/farm-interior-layout.js","utf8"),state);
const call=code=>vm.runInContext(code,state);
assert.equal(new Set(call("HOUSE_DAMAGE_ORDER")).size,20);
assert.equal(call("houseFloorCapacity(0)"),60);
assert.equal(call("houseFloorCapacity(10)"),80);
assert.equal(call("houseCanPlaceStove(9,10)"),false,"cannot wrap across room edge");
assert.equal(call("houseCanPlaceStove(22,0)"),true,"first-stage house can fit the stove");
assert.equal(call("houseCanPlaceStove(0,0)"),false,"damaged floor blocks the entire footprint");
assert.equal(call("houseCanPlaceStove(0,10)"),true);
assert.equal(call("houseMigrateStovePosition(7)"),23);
assert.equal(call("houseMigrateStovePosition(23,2)"),23);
assert.equal(call("houseMigrateStovePosition(30)"),null);
assert.equal(call('houseInteriorFloorStyle({floor:"polished"},2)'),"old");
assert.equal(call('houseInteriorFloorStyle({},5)'),"honey");
assert.equal(call('houseInteriorFloorStyle({floor:"old"},10)'),"old");
const formerOrder=[7,8,13,14,19,20,21,25,26,27,15,9,22,16,28,10,4,3,2,1,12,18,24,6,0,23,29,17,11,5];
for(let level=0;level<=10;level++){
 const usable=call("Array.from({length:80},(_,i)=>i).filter(i=>houseFloorUsable(i,"+level+"))");
 assert.equal(usable.length,60+level*2);
 for(const index of usable)assert.equal(call("houseFloorUsable("+index+","+(level+1)+")"),true);
 for(let index=0;index<24;index++){
   if(index%6===5||![index,index+1,index+6,index+7].every(i=>formerOrder.indexOf(i)<10+level*2))continue;
   assert.equal(call("houseCanPlaceStove(houseMigrateStovePosition("+index+"),"+level+")"),true);
 }
}
console.log("House: continuous floor progression, 80 spaces, safe migration of every old stove, locked finishes and damaged/out-of-bounds placement.");
const sizes={wardrobe:[2,2],bed:[2,2],stove:[2,2],loom:[2,2],sewing:[2,2],basin:[2,1]};
for(let level=0;level<=10;level++){
  const entries=Object.entries(sizes);
  for(let mask=0;mask<64;mask++){
    const owned=Object.fromEntries(entries.filter((_,i)=>mask&(1<<i)));
    const layout=call("suggestHouseLayout("+JSON.stringify(owned)+","+level+")");
    assert.deepEqual(Object.keys(layout),Object.keys(owned));
    const occupied=new Set();
    for(const [kind,index] of Object.entries(layout)){
      const [w,h]=sizes[kind];
      const tiles=call("houseFootprint("+[index,w,h]+")");
      assert.equal(tiles.length,w*h);
      for(const tile of tiles){
        assert.equal(call("houseFloorUsable("+tile+","+level+")"),true);
        assert.equal(occupied.has(tile),false);
        assert.ok(tile%10!==4&&tile%10!==5,"the first steps inside the door must stay clear");
        occupied.add(tile);
      }
    }
  }
}
const levelSeven=call("suggestHouseLayout("+JSON.stringify(sizes)+",7)");
assert.equal(levelSeven.wardrobe,8,"the renovated house docks the wardrobe against the wall");
assert.equal(levelSeven.bed,28,"the bed belongs in the same nook");
