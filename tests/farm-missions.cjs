const assert=require("node:assert/strict");
const {readFileSync}=require("node:fs");
const vm=require("node:vm");

let now=Date.parse("2026-12-04T19:00:00Z"),allowed=true,canSave=true,notices=0,campfire=false;
const crops=[
  {id:"carrot",unlockLevel:1,salePrice:2},{id:"tomato",unlockLevel:5,salePrice:3},
  {id:"strawberry",unlockLevel:10,salePrice:3},{id:"corn",unlockLevel:20,salePrice:3},
  {id:"wood-tree",unlockLevel:10,salePrice:1,category:"wood"}
];
const farmState={phase:1,level:1,coins:30,xp:0,houseLevel:0,landPlots:[],landSides:{},harvestInventory:{},cookedInventory:{}};
const window={LittleFarmProfileUid:"player-test",LittleFarmCanPlay:()=>allowed,dispatchEvent(){notices++;}};
const recipeCatalog=[
  {id:"carrot-soup",level:10,ingredients:{carrot:2}},
  {id:"corn-stew",level:20,ingredients:{corn:2}},
  {id:"watermelon-juice",level:95,ingredients:{watermelon:2}}
];
const ctx=vm.createContext({
  hasFarmCampfire:()=>campfire,farmCookingRecipes:()=>recipeCatalog,
  window,farmState,CROP_CATALOG:crops,CROP_BY_ID:Object.fromEntries(crops.map(crop=>[crop.id,crop])),
  CLEANUP_PHASES:10,Date:class extends Date{static now(){return now;}},LEVEL_REWARDS:[],Event,
  farmInteger:BigInt,storedFarmInteger:Number,exactLevelFromXp:xp=>BigInt(Math.floor(xp/100)+1),
  persistFarmState:()=>canSave,updateFarmScreen(){},showLevelUp(){}
});
vm.runInContext(readFileSync("src/farm-missions-core.js","utf8"),ctx);
const m=window.LittleFarmMissions,plain=value=>JSON.parse(JSON.stringify(value));
const by=(list,kind)=>list.find(row=>row.kind===kind);
farmState.missions=m.normalize(null,{phase:1});
const first=plain(m.daily());
assert.deepEqual(first.goals.map(g=>g.kind),["earn","match"]);
assert.equal(first.nextReset,Date.parse("2026-12-04T21:00:00-03:00"));
assert.equal(m.daily(first.nextReset-1).day,first.day);
assert.deepEqual(plain(m.daily()),first);
const earned=by(first.goals,"earn");
m.record("earn",earned.target);m.record("match",1);
assert.equal(by(m.daily().goals,"earn").ready,true);
assert.equal(m.claim(earned.id).ok,true);
assert.equal(farmState.missions.completedCount,1);
assert.equal(m.claim(earned.id).reason,"claimed");
assert.equal(farmState.coins,30+earned.coins);
assert.equal(farmState.xp,earned.xp);
assert.equal(notices,1);
const firstWin=by(m.account(),"match");
assert.equal(firstWin.ready,true);
assert.equal(m.claim(firstWin.id).ok,true);
assert.equal(farmState.missions.completedCount,2);
farmState.phase=11;farmState.level=5;
const today=m.daily(),harvest=by(today.goals,"harvest"),deliver=by(today.goals,"deliver");
assert.equal(harvest.crop,"carrot");assert.equal(deliver.crop,"carrot"); // level pinned at first event
m.record("harvest",harvest.target,"tomato");
assert.equal(by(m.daily().goals,"harvest").progress,0);
m.record("harvest",harvest.target,"carrot");
assert.equal(by(m.daily().goals,"harvest").ready,true);
const before=farmState.coins;
farmState.harvestInventory[deliver.crop]=deliver.target;
canSave=false;
assert.equal(m.claim(deliver.id).reason,"save");
assert.equal(farmState.missions.completedCount,2);
assert.equal(farmState.coins,before);
assert.equal(farmState.harvestInventory[deliver.crop],deliver.target);
canSave=true;allowed=false;
assert.equal(m.claim(deliver.id).reason,"unavailable");
allowed=true;
assert.equal(m.claim(deliver.id).ok,true);
assert.equal(farmState.missions.completedCount,3);
assert.equal(farmState.harvestInventory[deliver.crop],0);
assert.equal(m.claim(deliver.id).reason,"claimed");
assert.equal(by(m.daily().goals,"earn").progress,earned.target); // reward doesn't loop into earn
farmState.missions=m.normalize(plain(farmState.missions),{});
assert.equal(by(m.daily().goals,"deliver").claimed,true);
farmState.level=10;now=first.nextReset;
assert.equal(m.claim(deliver.id).reason,"expired");
assert.equal(farmState.missions.completedCount,3);
assert.equal(by(m.daily().goals,"earn").progress,0);
assert.equal(by(m.daily().goals,"harvest").ready,false);
assert.ok(crops.find(c=>c.id===by(m.daily().goals,"deliver").crop).unlockLevel<=10);
assert.equal(by(m.account(),"match").claimed,true);
assert.equal(m.normalize(null,{phase:9,plots:[{crop:"carrot"}],harvestInventory:{carrot:3}}).totals.match,8);
farmState.missions.tutorial="pending";m.finishTutorial();
assert.equal(farmState.missions.tutorial,"done");
// Existing daily goals are not replaced by the new kitchen catalog until the next rollover.
assert.equal(by(m.daily().goals,"cook"),undefined);
assert.equal(by(m.account(),"cookAny"),undefined);
campfire=true;
assert.equal(by(m.daily().goals,"cook"),undefined);
assert.equal(by(m.account(),"cookAny").ready,false);
const legacy=plain(farmState.missions);
delete legacy.daily.cooking;
delete legacy.totals.cookAny;
farmState.missions=m.normalize(legacy,{});
assert.equal(by(m.daily().goals,"cook"),undefined);
assert.equal(farmState.missions.totals.cookAny,0);
now=m.daily().nextReset;
const withFood=m.daily(),cook=by(withFood.goals,"cook"),food=by(withFood.goals,"deliverFood");
assert.equal(cook.recipe,"carrot-soup");assert.equal(food.recipe,"carrot-soup");
assert.notEqual(by(withFood.goals,"harvest").crop,"wood-tree");
assert.notEqual(by(withFood.goals,"deliver").crop,"wood-tree");
const oldHarvest=farmState.missions.totals.harvestAny;
m.record("harvest",15,"wood-tree");
assert.equal(farmState.missions.totals.harvestAny,oldHarvest);
m.record("cook",10,"not-a-recipe");
assert.equal(by(m.account(),"cookAny").progress,0);
m.record("cook",1,cook.recipe);
assert.equal(by(m.daily().goals,"cook").ready,true);
assert.equal(by(m.account(),"cookAny").ready,true);
farmState.level=95;
farmState.missions=m.normalize(plain(farmState.missions),{});
assert.equal(by(m.daily().goals,"cook").recipe,cook.recipe);
assert.equal(by(m.daily().goals,"cook").target,cook.target);
assert.equal(by(m.daily().goals,"cook").ready,true);
assert.equal(m.claim(cook.id).ok,true);
assert.equal(m.claim(cook.id).reason,"claimed");

assert.equal(m.claim(food.id).reason,"notReady");
farmState.cookedInventory[food.recipe]=1;
const coinsBeforeFood=farmState.coins, xpBeforeFood=farmState.xp;
canSave=false;
assert.equal(m.claim(food.id).reason,"save");
assert.equal(farmState.cookedInventory[food.recipe],1);
assert.equal(farmState.missions.totals.deliverFoodAny,0);
assert.equal(farmState.coins,coinsBeforeFood);
assert.equal(farmState.xp,xpBeforeFood);
canSave=true;
assert.equal(m.claim(food.id).ok,true);
assert.equal(farmState.cookedInventory[food.recipe],0);
assert.equal(by(m.account(),"deliverFoodAny").progress,1);
assert.equal(m.claim(food.id).reason,"claimed");
assert.equal(farmState.missions.completedCount,5);

now=withFood.nextReset;farmState.level=9;
assert.equal(by(m.daily().goals,"cook"),undefined);
farmState.level=10;campfire=false;
now=m.daily().nextReset;
assert.equal(by(m.daily().goals,"cook"),undefined);
console.log("Missions: legacy rotation, player-level recipe pool, wood excluded, cooking and delivery progress, reload stability, idempotence, and rollback");

const old=m.normalize({claimed:["match-1","match-1","unknown"],daily:{day:1,claimed:["earn","earn","match","fake"]},dishes:{"carrot-soup":35}},{});
assert.equal(old.completedCount,5,"one permanent, two preserved daily and two recipe milestones");
assert.equal(m.normalize({...old,daily:null,completedCount:14},{}).completedCount,14,"old dailies remain in the cumulative score after rollover");
console.log("Mission ranking counts unique claims from both sources, survives reset, and rolls back failed saves.");
