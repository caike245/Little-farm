const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");

const scripts=fs.readFileSync(new URL("../src/08-plots-shop-and-inventory.js", `file://${__filename}`),"utf8");
const plan=scripts.slice(scripts.indexOf("    function allInventorySalePlan("),scripts.indexOf("    function inventorySaleAllowed("));
const commit=scripts.slice(scripts.indexOf("    function commitInventorySale("),scripts.indexOf("    function sellInventorySelection("));
const summary={};
const snapshot=()=>({seeds:{carrot:5,tomato:4},harvestInventory:{carrot:19,tomato:6},coins:110,missions:{earn:7}});
const state=vm.createContext({
  farmState:snapshot(),CROP_CATALOG:[{id:"carrot",salePrice:3},{id:"tomato",salePrice:5}],
  inventorySalePrice:({crop,kind})=>kind==="seed"?2:crop.salePrice,
  farmQuantity:n=>n,inventoryText:(key,values)=>({key,...values}),inventoryNode:()=>summary,
  structuredClone,
  addFarmMissionCoins(coins){state.farmState.coins+=coins;state.farmState.missions.earn+=coins;},
  persistFarmState(){return state.canSave;},
  updateFarmScreen(){state.paintCount++;},
  finishInventorySelection(notice){state.notice=notice;},
  canSave:true,paintCount:0
});
vm.runInContext(plan+commit,state);
const preview=()=>vm.runInContext("allInventorySalePlan()",state);
const sale=preview();
assert.equal(sale.count,34);assert.equal(sale.seeds,9);assert.equal(sale.produce,25);assert.equal(sale.coins,105);
assert.equal(sale.quantities.size,4);
state.farmState.harvestInventory.tomato=7;
assert.notEqual(preview().signature,sale.signature);
state.farmState.harvestInventory.tomato=6;
state.canSave=false;
vm.runInContext("commitInventorySale(allInventorySalePlan())",state);
assert.deepEqual(state.farmState,snapshot());assert.equal(state.paintCount,0);
assert.equal(summary.textContent.key,"sellSaveFailed");
state.canSave=true;
vm.runInContext("commitInventorySale(allInventorySalePlan())",state);
assert.deepEqual(state.farmState,{seeds:{carrot:0,tomato:0},harvestInventory:{carrot:0,tomato:0},coins:215,missions:{earn:112}});
assert.equal(state.notice.key,"sellDone");assert.equal(state.notice.count,34);assert.equal(preview().count,0);
state.farmState.seeds.carrot=1;
state.farmState.coins=Number.MAX_SAFE_INTEGER;
assert.equal(preview(),null);
state.farmState.coins=110;
state.farmState.seeds.carrot=1.5;
assert.equal(preview(),null);
console.log("Inventory bulk sale: entire stacks, prices, revalidation signature, save rollback and integer guards OK.");
