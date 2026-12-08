const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");

const scripts=fs.readFileSync(new URL("../src/08-plots-shop-and-inventory.js", `file://${__filename}`),"utf8");
const plan=scripts.slice(scripts.indexOf("    function inventoryStorageView("),scripts.indexOf("    function inventorySaleAllowed("));
const commit=scripts.slice(scripts.indexOf("    function commitInventorySale("),scripts.indexOf("    function sellInventorySelection("));
const handle=scripts.slice(0,scripts.indexOf("const SEED_MENU_COPY="));
const summary={};
const snapshot=()=>({
  seeds:{carrot:5,tomato:4,"wood-tree":2},
  harvestInventory:{carrot:19,tomato:6,"wood-tree":2},
  cookedInventory:{"carrot-soup":3},wood:16,coins:110,missions:{earn:7},houseLevel:2,
  clearedPlots:[true,true,true,false],plots:[null,{crop:"carrot"},{crop:"wood-tree"},null]
});
const catalog=[{id:"carrot",category:"vegetable",salePrice:3},{id:"tomato",category:"fruit",salePrice:5},{id:"wood-tree",category:"wood",salePrice:1}];
const taps=[];
let ordinaryStackSize=10;
const state=vm.createContext({
  farmState:snapshot(),CROP_CATALOG:catalog,CROP_BY_ID:Object.fromEntries(catalog.map(c=>[c.id,c])),
  seedResalePrice:()=>2,selectedInventoryUnits:new Map(),
  inventoryStackSize:kind=>kind==="animal"?1:ordinaryStackSize,inventoryStackCount:(n,kind)=>Math.ceil(n/(kind==="animal"?1:ordinaryStackSize)),inventoryStock:(kind)=>kind==="wood"?state.farmState.wood:state.farmState.poultry?.items.egg||0,
  FARM_RECIPE_MAP:new Map([["carrot-soup",{salePrice:11}]]),
  FARM_COOKING_ASSETS:{wood:"wood.webp"},farmCookingText:key=>key,
  FARM_HOUSE_MAX:10,INVENTORY_LOCKED_PREVIEW:10,inventoryCapacity:(level=2)=>10+5*level*(level+1)/2,
  farmCookingInventoryItems:()=>[{id:"carrot-soup",name:"Sopa de cenoura",amount:3}],
  farmQuantity:n=>n,inventoryText:(key,values)=>({key,...values}),inventoryNode:()=>summary,
  openSeedPicker:i=>taps.push(["seed",i]),startHarvestRun:(i,crop)=>taps.push(["harvest",i,crop]),
  openGrowingPlotDetails(i){taps.push(["details",i]);return state.isGrowing;},
  harvestFarmWood:i=>taps.push(["wood",i]),
  structuredClone,
  addFarmMissionCoins(coins){state.farmState.coins+=coins;state.farmState.missions.earn+=coins;},
  persistFarmState(){return state.canSave;},
  updateFarmScreen(){state.paintCount++;},
  finishInventorySelection(notice){state.notice=notice;},
  canSave:true,paintCount:0
});
vm.runInContext(fs.readFileSync("src/farm-gold.js","utf8")+handle+plan+commit,state);
const preview=()=>vm.runInContext("allInventorySalePlan()",state);
const stackView=vm.runInContext("inventoryStorageView()",state);
assert.equal(stackView.used,9);
assert.equal(stackView.stacks.at(-2).item.id,"carrot-soup");
assert.equal(stackView.stacks.at(-1).kind,"wood");
assert.equal(stackView.stacks.at(-1).amount,16);
assert.equal(stackView.slots,35);
const sale=preview();
assert.equal(sale.count,25);assert.equal(sale.coins,87);
assert.deepEqual(Array.from(sale.quantities.keys()),["produce:carrot","produce:tomato"]);
state.farmState.seeds.carrot=6;
state.farmState.wood=17;
state.farmState.cookedInventory["carrot-soup"]=4;
assert.equal(preview().signature,sale.signature);
state.farmState=snapshot();
state.farmState.harvestInventory.tomato=7;
assert.notEqual(preview().signature,sale.signature);
state.farmState.harvestInventory.tomato=6;
state.canSave=false;
vm.runInContext("commitInventorySale(allInventorySalePlan())",state);
assert.deepEqual(state.farmState,snapshot());assert.equal(state.paintCount,0);
assert.equal(summary.textContent.key,"sellSaveFailed");
state.canSave=true;
vm.runInContext("commitInventorySale(allInventorySalePlan())",state);
const completed=snapshot();
completed.harvestInventory.carrot=0;completed.harvestInventory.tomato=0;
completed.coins=197;completed.missions.earn=94;
assert.deepEqual(state.farmState,completed);
assert.equal(state.notice.key,"sellDone");assert.equal(state.notice.count,25);assert.equal(preview().count,0);

// Seeds can still be sold deliberately through selection; wood cannot.
state.selectedInventoryUnits.set("seed:wood-tree:0",{crop:catalog[2],kind:"seed",offset:0,count:2,price:2});
assert.equal(vm.runInContext("inventorySalePlan().count",state),2);
state.selectedInventoryUnits.set("produce:wood-tree:0",{crop:catalog[2],kind:"produce",offset:0,count:2,price:1});
assert.equal(vm.runInContext("inventorySalePlan()",state),null);
state.selectedInventoryUnits.clear();
state.farmState.harvestInventory.carrot=19;
state.selectedInventoryUnits.set("produce:carrot:10",{crop:catalog[0],kind:"produce",offset:10,count:9,price:3});
assert.equal(vm.runInContext("inventorySalePlan().coins",state),27);
state.selectedInventoryUnits.get("produce:carrot:10").count=4;
assert.equal(vm.runInContext("inventorySalePlan().count",state),4);
assert.equal(vm.runInContext("inventorySalePlan().coins",state),12);
state.selectedInventoryUnits.get("produce:carrot:10").count=10;
assert.equal(vm.runInContext("inventorySalePlan()",state),null);
state.selectedInventoryUnits.get("produce:carrot:10").count=9;
state.farmState.harvestInventory.carrot=18;
assert.equal(vm.runInContext("inventorySalePlan()",state),null);
state.selectedInventoryUnits.clear();
assert.equal(vm.runInContext('inventorySalePrice({kind:"wood"})',state),0);
assert.equal(vm.runInContext('inventorySalePrice({kind:"dish",item:{id:"carrot-soup"}})',state),11);
state.selectedInventoryUnits.set("dish:carrot-soup:0",{kind:"dish",item:{id:"carrot-soup"},offset:0,count:2,price:11});
assert.equal(vm.runInContext("inventorySalePlan().coins",state),22);
state.canSave=false;vm.runInContext("commitInventorySale(inventorySalePlan())",state);
assert.equal(state.farmState.cookedInventory["carrot-soup"],3);
state.canSave=true;vm.runInContext("commitInventorySale(inventorySalePlan())",state);
assert.equal(state.farmState.cookedInventory["carrot-soup"],1);
assert.equal(state.farmState.coins,219);state.selectedInventoryUnits.clear();
state.farmState.harvestInventory.carrot=1;
state.farmState.coins=Number.MAX_SAFE_INTEGER;
assert.equal(preview(),null);
state.farmState.coins=110;
state.farmState.harvestInventory.carrot=1.5;
assert.equal(preview(),null);

state.isGrowing=true;
vm.runInContext("handlePlotTap(3);handlePlotTap(0);handlePlotTap(1);handlePlotTap(2);",state);
state.isGrowing=false;
vm.runInContext("handlePlotTap(1);handlePlotTap(2);",state);
assert.deepEqual(taps,[["seed",0],["details",1],["details",2],["details",1],["harvest",1,"carrot"],["details",2],["wood",2]]);
assert.ok(scripts.includes('sellAll:"Vender todas as colheitas"'));
console.log("Inventory bulk sale only sells produce, preserves other stock, checks stale totals and rolls back failed saves. Plot routes verified.");

state.farmState=snapshot();state.farmState.goldenInventory={"produce:carrot":2,"egg:":2,"wood:":1};state.cropName=id=>id;state.language="pt-BR";
const rareSale=preview();
assert.equal(rareSale.quantities.get("gold:produce:carrot").price,30);
assert.equal(rareSale.coins,147);
assert.equal(rareSale.quantities.has("gold:egg:"),false);

ordinaryStackSize=15;state.selectedInventoryUnits.clear();state.farmState=snapshot();
state.farmState.harvestInventory.carrot=23;
state.selectedInventoryUnits.set("produce:carrot:15",{crop:catalog[0],kind:"produce",offset:15,count:8,price:3});
assert.equal(vm.runInContext("inventorySalePlan().count",state),8);
assert.equal(vm.runInContext("inventorySalePlan().coins",state),24);
ordinaryStackSize=25;
assert.equal(vm.runInContext("inventorySalePlan()",state),null,"old slot offsets are not valid after a stack upgrade");
