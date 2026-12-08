const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
let owned=false,writes=0,fail=false;
const state={phase:11,xp:4,coins:250,houseLevel:0,harvestInventory:{carrot:2,grapes:1,"wood-tree":3},seeds:{carrot:10},wood:0,poultry:{items:{worm:0}}};
const CROP_BY_ID={carrot:{id:"carrot",category:"vegetable"},grapes:{id:"grapes",category:"fruit"},"wood-tree":{id:"wood-tree",category:"wood"}};
const api={
  hasPoultryBuilding:kind=>kind==="wormFarm"&&owned,
  reservePoultryBuilding:kind=>{
    assert.equal(kind,"wormFarm");
    return {apply(){owned=true;},rollback(){owned=false;},refresh(){}};
  }
};
const ctx=vm.createContext({farmState:state,CROP_BY_ID,language:"pt-BR",CLEANUP_PHASES:10,structuredClone,
  window:{LittleFarmCanPlay:()=>true,LittleFarmWorld:api,addEventListener(){}},
  document:{querySelector:()=>null,getElementById:()=>({classList:{contains:()=>false}})},
  levelFromXp:xp=>xp,shopBrowseOnly:()=>false,
  persistFarmState(){writes++;return !fail;},updateFarmScreen(){}});
for(const file of ["farm-poultry-state","farm-poultry","farm-house-and-storage","farm-worm-farm"])
  vm.runInContext(fs.readFileSync("src/"+file+".js","utf8"),ctx);
const run=source=>vm.runInContext(source,ctx);
assert.equal(run('purchasePoultryBuilding("wormFarm")'),"level");
assert.equal(run('makeWormFarmBatch("carrot")'),"unavailable");
assert.equal(writes,0);
state.xp=5;fail=true;
assert.equal(run('purchasePoultryBuilding("wormFarm")'),"save");
assert.equal(writes,1);assert.equal(state.coins,250);assert.equal(owned,false);
fail=false;
assert.equal(run('purchasePoultryBuilding("wormFarm")'),"ok");
assert.equal(writes,2);assert.equal(state.coins,150);assert.equal(owned,true);
assert.equal(run('purchasePoultryBuilding("wormFarm")'),"unavailable");
assert.equal(run('makeWormFarmBatch("wood-tree")'),"missing");
assert.equal(writes,2);
state.seeds.carrot=80;
assert.equal(run('makeWormFarmBatch("carrot")'),"full");
assert.equal(writes,2);assert.equal(state.harvestInventory.carrot,2);
fail=true;
assert.equal(run('makeWormFarmBatch("grapes")'),"save");
assert.equal(state.harvestInventory.grapes,1);assert.equal(state.poultry.items.worm,0);
fail=false;
assert.equal(run('makeWormFarmBatch("grapes")'),"ok");
assert.equal(state.harvestInventory.grapes,0);
assert.equal(state.poultry.items.worm,10);
assert.equal(run('inventoryStock("worm","worm")'),10);
assert.equal(run('inventoryQuantity()'),10);
assert.equal(run('makeWormFarmBatch("carrot")'),"full");
state.harvestInventory.carrot=1;
assert.equal(run('makeWormFarmBatch("carrot")'),"ok");
assert.equal(state.poultry.items.worm,20);
assert.equal(run('makeWormFarmBatch("grapes")'),"missing");
assert.equal(writes,5);
console.log("Worm farm: locked below level 5, 100 coins, 1 fruit or veg for 10 bait, shared inventory and rollback.");
