const assert=require("node:assert/strict");
const {readFileSync}=require("node:fs");
const vm=require("node:vm");

let now=Date.parse("2026-12-04T19:00:00Z"),allowed=true,canSave=true,notices=0;
const crops=[
  {id:"carrot",unlockLevel:1,salePrice:2},{id:"tomato",unlockLevel:5,salePrice:3},
  {id:"strawberry",unlockLevel:10,salePrice:3},{id:"corn",unlockLevel:20,salePrice:3}
];
const farmState={phase:1,level:1,coins:30,xp:0,houseLevel:0,landPlots:[],landSides:{},harvestInventory:{}};
const window={LittleFarmProfileUid:"player-test",LittleFarmCanPlay:()=>allowed,dispatchEvent(){notices++;}};
const ctx=vm.createContext({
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
assert.equal(first.nextReset,Date.parse("2026-12-05T00:00:00Z"));
assert.deepEqual(plain(m.daily()),first);
const earned=by(first.goals,"earn");
m.record("earn",earned.target);m.record("match",1);
assert.equal(by(m.daily().goals,"earn").ready,true);
assert.equal(m.claim(earned.id).ok,true);
assert.equal(m.claim(earned.id).reason,"claimed");
assert.equal(farmState.coins,30+earned.coins);
assert.equal(farmState.xp,earned.xp);
assert.equal(notices,1);
const firstWin=by(m.account(),"match");
assert.equal(firstWin.ready,true);
assert.equal(m.claim(firstWin.id).ok,true);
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
assert.equal(farmState.coins,before);
assert.equal(farmState.harvestInventory[deliver.crop],deliver.target);
canSave=true;allowed=false;
assert.equal(m.claim(deliver.id).reason,"unavailable");
allowed=true;
assert.equal(m.claim(deliver.id).ok,true);
assert.equal(farmState.harvestInventory[deliver.crop],0);
assert.equal(m.claim(deliver.id).reason,"claimed");
assert.equal(by(m.daily().goals,"earn").progress,earned.target); // reward doesn't loop into earn
farmState.missions=m.normalize(plain(farmState.missions),{});
assert.equal(by(m.daily().goals,"deliver").claimed,true);
farmState.level=10;now=first.nextReset;
assert.equal(m.claim(deliver.id).reason,"expired");
assert.equal(by(m.daily().goals,"earn").progress,0);
assert.equal(by(m.daily().goals,"harvest").ready,false);
assert.ok(crops.find(c=>c.id===by(m.daily().goals,"deliver").crop).unlockLevel<=10);
assert.equal(by(m.account(),"match").claimed,true);
assert.equal(m.normalize(null,{phase:9,plots:[{crop:"carrot"}],harvestInventory:{carrot:3}}).totals.match,8);
farmState.missions.tutorial="pending";m.finishTutorial();
assert.equal(farmState.missions.tutorial,"done");
console.log("Missions: rotation, player-level pool, tracked real progress, permanent goals, delivery debit, one claim, rollback, legacy and tutorial persistence");
