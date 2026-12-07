const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const read=name=>fs.readFileSync("src/"+name+".js","utf8");
const config=read("00-config-and-sprite-data");
const catalog=config.slice(config.indexOf("const SEED_UNLOCK_INTERVAL"),config.indexOf("const FRUIT_STAGE_SPRITES"));
let canSave=true,play=true,camp=true;
const farmState={phase:11,level:10,coins:500,xp:0,houseLevel:0,harvestInventory:{},cookedInventory:{"carrot-soup":99},stove:{purchased:false}};
const window={LittleFarmProfileUid:"tests",LittleFarmCanPlay:()=>play,dispatchEvent(){}};
const ctx=vm.createContext({
  window,farmState,CLEANUP_PHASES:10,hasFarmCampfire:()=>camp,Event,
  persistFarmState:()=>canSave,updateFarmScreen(){},farmInteger:BigInt,storedFarmInteger:Number,
  exactLevelFromXp:()=>1n,showLevelUp(){},LEVEL_REWARDS:[]
});
vm.runInContext(catalog+"\nconst CROP_BY_ID=Object.fromEntries(CROP_CATALOG.map(c=>[c.id,c]));\n"+
  read("farm-cooking-recipes")+"\n"+read("farm-missions-core"),ctx);
const recipes=vm.runInContext("FARM_RECIPES",ctx);
const missions=window.LittleFarmMissions,clone=obj=>JSON.parse(JSON.stringify(obj));
const dishGoals=()=>Array.from(missions.account()).filter(goal=>goal.kind==="cookDish");
const goal=(id,tier)=>dishGoals().find(g=>g.id==="a:dish:"+id+":"+tier);
const readyParity=()=>assert.equal(missions.accountReadyCount(),missions.account().filter(goal=>goal.ready).length);
farmState.missions=missions.normalize({totals:{cookAny:40},claimed:["seed-1"]},farmState);
assert.equal(goal("carrot-soup",1).progress,0,"do not credit existing food or totals");
assert.equal(farmState.missions.dishes,undefined);
assert.equal(goal("watermelon-grill",1),undefined,"hide recipes before level unlock");
assert.equal(goal("carrot-soup",2).target,8);
camp=false;
assert.equal(dishGoals().length,0);
farmState.stove.purchased=true;
assert.ok(dishGoals().length>0,"a stove alone unlocks the kitchen catalogue");
farmState.level=100;
assert.equal(recipes.length,112);
assert.equal(dishGoals().length,224);
assert.equal(new Set(dishGoals().map(g=>g.id)).size,224);
for(const recipe of recipes){
  assert.ok(goal(recipe.id,1));
  assert.ok(goal(recipe.id,2));
}
assert.equal(goal("farm-milk-jam",2).target,5);
readyParity();
const started=goal("carrot-soup",1).id,mastered=goal("carrot-soup",2).id;
assert.equal(missions.claim(started).reason,"notReady");
missions.record("cook",20,"fabricated");
assert.equal(farmState.missions.dishes,undefined);
missions.record("cook",1,"carrot-soup"); // Campfire collection.
assert.ok(goal("carrot-soup",1).ready);
assert.equal(goal("carrot-soup",2).progress,1);
missions.record("cook",4,"carrot-soup"); // Stove collection.
assert.equal(goal("carrot-soup",2).progress,5);
readyParity();
canSave=false;
const beforeFailed=clone(farmState);
assert.equal(missions.claim(started).reason,"save");
assert.deepEqual(clone(farmState),beforeFailed);
canSave=true;play=false;
assert.equal(missions.claim(started).reason,"unavailable");
play=true;
assert.ok(missions.claim(started).ok);
assert.equal(missions.claim(started).reason,"claimed");
assert.equal(farmState.cookedInventory["carrot-soup"],99);
assert.equal(missions.claim(mastered).reason,"notReady");
missions.record("cook",4,"carrot-soup");
assert.ok(goal("carrot-soup",2).ready);
assert.equal(goal("carrot-soup",2).progress,8);
assert.ok(missions.claim(mastered).ok);
assert.equal(missions.claim(mastered).reason,"claimed");
assert.equal(missions.claim("a:dish:carrot-soup:3").reason,"notReady");
farmState.missions=missions.normalize(clone(farmState.missions),farmState);
assert.equal(missions.claim(started).reason,"claimed");
assert.equal(missions.claim(mastered).reason,"claimed");
assert.deepEqual(clone(farmState.missions.claimed),["seed-1"]);
assert.deepEqual(Object.keys(farmState.missions.dishes),["carrot-soup"]);
farmState.missions=missions.normalize({dishes:{"carrot-soup":2,"farm-milk-jam":9,fake:9999,"watermelon-grill":-3}},farmState);
assert.deepEqual(clone(farmState.missions.dishes),{"farm-milk-jam":9});
assert.equal(goal("farm-milk-jam",1).claimed,true);
assert.equal(goal("farm-milk-jam",2).progress,2);
readyParity();
console.log("Account dish missions: 224 unique level-gated goals, campfire + stove counts, compact save, independent claims, reload, legacy and rollback");
