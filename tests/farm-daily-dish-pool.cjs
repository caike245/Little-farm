const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const read=file=>fs.readFileSync("src/"+file,"utf8");
const config=read("00-config-and-sprite-data.js");
const catalog=config.slice(config.indexOf("const SEED_UNLOCK_INTERVAL"),config.indexOf("const FRUIT_STAGE_SPRITES"));
const DAY=86_400_000,start=Date.UTC(2026,11,7,0);
const farmState={phase:11,level:18,stove:{purchased:true},harvestInventory:{},cookedInventory:{}};
const window={LittleFarmProfileUid:"daily-food-check",LittleFarmCanPlay:()=>true};
const ctx=vm.createContext({window,farmState,CLEANUP_PHASES:10});
vm.runInContext(catalog+"\nconst CROP_BY_ID=Object.fromEntries(CROP_CATALOG.map(c=>[c.id,c]));\n"+
  read("farm-cooking-recipes.js")+"\n"+read("farm-missions-core.js"),ctx);
const api=window.LittleFarmMissions,catalogue=vm.runInContext("FARM_RECIPES",ctx);
const cooked=now=>api.daily(now).goals.find(x=>x.kind==="cook");
const deliver=now=>api.daily(now).goals.find(x=>x.kind==="deliverFood");
const collect=level=>{
  farmState.level=level;
  farmState.missions=api.normalize(null,farmState);
  const pool=new Set();
  for(let day=0;day<2_000;day++){
    const now=start+day*DAY,goal=cooked(now);
    assert.equal(goal.recipe,deliver(now).recipe);
    assert.ok(catalogue.find(recipe=>recipe.id===goal.recipe).level<=level);
    pool.add(goal.recipe);
  }
  return pool;
};
const early=collect(18);
assert.ok(early.has("farm-candied-strawberry"));
assert.ok(!early.has("farm-milk-custard"));
const plain=collect(100);
assert.equal(plain.size,catalogue.filter(recipe=>recipe.kind!=="gold-special").length);
farmState.goldenInventory=Object.fromEntries(catalogue.flatMap(recipe=>recipe.goldInput?[[recipe.goldInput,2]]:[]));
const all=collect(100);
assert.equal(all.size,catalogue.length);
for(const id of ["farm-candied-strawberry","farm-milk-custard","farm-caramel-apple","farm-wheat-porridge"])assert.ok(all.has(id),id);
farmState.missions=api.normalize(null,farmState);
assert.equal(api.daily(start).nextReset,Date.parse("2026-12-07T21:00:00-03:00"));
const pinned=cooked(start).recipe;
farmState.level=18;
farmState.missions=api.normalize(JSON.parse(JSON.stringify(farmState.missions)),farmState);
assert.equal(cooked(start+DAY-1).recipe,pinned);
console.log("Daily dish pool: all 112 real recipes when eligible, unlock gating, cook and deliver, rollover at 21h and stable assignments.");
