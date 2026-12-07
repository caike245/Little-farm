const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const read=name=>fs.readFileSync("src/"+name+".js","utf8");
let now=Date.parse("2026-12-10T23:00:00Z"),canSave=true,kitchen=true,saves=0,canPlay=true;
const crops=[{id:"carrot",category:"vegetable",unlockLevel:1,salePrice:2},{id:"strawberry",category:"fruit",unlockLevel:10,salePrice:3},{id:"watermelon",category:"fruit",unlockLevel:95,salePrice:20}];
const recipes=[
  {id:"carrot-soup",level:10,salePrice:7},{id:"farm-candied-strawberry",level:18,salePrice:18},
  {id:"carrot-special",kind:"gold-special",goldInput:"produce:carrot",level:10,salePrice:12}
];
const farmState={
  phase:11,level:20,coins:1000,xp:0,harvestInventory:{carrot:20},wood:10,poultry:{items:{egg:5,sugar:4}},
  cookedInventory:{"carrot-soup":3},goldenInventory:{}
};
const window={LittleFarmProfileUid:"gold-missions",LittleFarmCanPlay:()=>canPlay,dispatchEvent(){}};
const ctx=vm.createContext({
  window,farmState,CLEANUP_PHASES:10,CROP_BY_ID:Object.fromEntries(crops.map(c=>[c.id,c])),CROP_CATALOG:crops,FARM_RECIPES:recipes,
  Date:class extends Date{static now(){return now;}},hasFarmCampfire:()=>kitchen,farmCookingRecipes:()=>recipes,
  farmGoldItemInfo:(kind,id)=>{
    if(kind==="dish"){let recipe=recipes.find(r=>r.id===id);return recipe&&{level:recipe.level,price:10*recipe.salePrice};}
    if(kind==="produce"){let crop=crops.find(c=>c.id===id);return crop&&{level:crop.unlockLevel,price:10*crop.salePrice};}
    return {level:{wood:10,egg:20,sugar:18}[kind]??25,price:{wood:0,egg:330,sugar:50}[kind]??30};
  },
  persistFarmState(){saves++;return canSave;},updateFarmScreen(){},farmInteger:BigInt,storedFarmInteger:Number,
  exactLevelFromXp:()=>1n,showLevelUp(){},LEVEL_REWARDS:[],Event
});
const mockGoldItemInfo=ctx.farmGoldItemInfo;
vm.runInContext(read("farm-gold")+"\n"+read("farm-missions-core"),ctx);
ctx.farmGoldItemInfo=mockGoldItemInfo;
const missions=window.LittleFarmMissions,clone=obj=>JSON.parse(JSON.stringify(obj));
const dailyGold=()=>missions.daily().goals.find(goal=>goal.kind==="deliverGold");
const accountGold=(id)=>missions.account().find(goal=>goal.id==="a:gold-"+id);
const parity=()=>assert.equal(missions.accountReadyCount(),missions.account().filter(goal=>goal.ready).length);
farmState.missions=missions.normalize({totals:{cookAny:5},claimed:["seed-1"]},farmState);
const regular=clone(missions.daily());
assert.equal(regular.nextReset,Date.parse("2026-12-11T00:00:00Z")); // 21h Brasília
assert.equal(dailyGold(),undefined);
assert.equal(accountGold("carrot-soup").goldItem.id,"carrot-soup");
assert.equal(accountGold("carrot-soup").ready,false);
assert.equal(missions.claim(accountGold("carrot-soup").id).reason,"notReady");
assert.equal(farmState.cookedInventory["carrot-soup"],3);
farmState.goldenInventory["produce:watermelon"]=3;
assert.equal(dailyGold(),undefined); // Wrong level even though an imported save has some.
farmState.goldenInventory["dish:carrot-soup"]=1;
const daily=dailyGold();
assert.equal(daily.goldItem.key,"dish:carrot-soup");
assert.equal(daily.target,1);
assert.ok(daily.ready&&daily.coins>70);
assert.deepEqual(clone(missions.daily().goals.filter(goal=>goal.kind!=="deliverGold")),regular.goals);
assert.equal(saves,0); // Assignment and rendering don't create a write.
farmState.goldenInventory["produce:carrot"]=5;
farmState.missions=missions.normalize(clone(farmState.missions),farmState);
assert.equal(dailyGold().goldItem.key,daily.goldItem.key);
parity();
canSave=false;
const before=clone(farmState);
assert.equal(missions.claim(daily.id).reason,"save");
assert.deepEqual(clone(farmState),before);
assert.equal(saves,1);
canSave=true;
assert.equal(missions.claim(daily.id).ok,true);
assert.equal(saves,2);
assert.equal(farmState.goldenInventory["dish:carrot-soup"],undefined);
assert.equal(farmState.cookedInventory["carrot-soup"],3);
assert.equal(missions.claim(daily.id).reason,"claimed");
assert.equal(accountGold("carrot-soup").ready,false);
assert.equal(saves,2);

farmState.goldenInventory["dish:carrot-soup"]=3;
assert.equal(accountGold("carrot-soup").ready,true);
canPlay=false;
assert.equal(missions.claim(accountGold("carrot-soup").id).reason,"unavailable");
canPlay=true;
assert.equal(missions.claim(accountGold("carrot-soup").id).ok,true);
assert.equal(farmState.goldenInventory["dish:carrot-soup"],2);
assert.equal(farmState.cookedInventory["carrot-soup"],3);
farmState.missions=missions.normalize(clone(farmState.missions),farmState);
assert.ok(accountGold("carrot-soup").claimed);
assert.ok(dailyGold().claimed);
assert.ok(farmState.missions.claimed.includes("seed-1"));
parity();
now=regular.nextReset;
assert.equal(missions.claim(daily.id).reason,"expired");
assert.ok(dailyGold()?.ready);
assert.notEqual(dailyGold()?.id,daily.id);

farmState.goldenInventory={"produce:carrot":1};
let foundSpecial=false;
for(let i=0;i<64;i++){
  now+=86400000;
  assert.notEqual(missions.daily().goals.find(goal=>goal.kind==="cook").recipe,"carrot-special");
}
farmState.goldenInventory["produce:carrot"]=2;
for(let i=0;i<64;i++){
  now+=86400000;
  const goals=missions.daily().goals;
  if(goals.find(goal=>goal.kind==="cook").recipe==="carrot-special"){
    assert.equal(dailyGold(),undefined); // Both rare units are potentially needed by that recipe.
    foundSpecial=true;break;
  }
}
assert.ok(foundSpecial);
const erased=missions.normalize({daily:{day:5,level:20,goldDelivery:"dish:unknown",claimed:[]}},farmState);
assert.equal(erased.daily.goldDelivery,undefined);
assert.deepEqual(clone(farmState.poultry.items),{egg:5,sugar:4});
assert.equal(farmState.harvestInventory.carrot,20);
assert.equal(farmState.wood,10);
console.log("Golden missions: pinned owned-item rotation, 21h reset, rare dishes, level gating, gold-only debit, rollback, claim integrity and special-recipe reserves");
