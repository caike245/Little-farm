const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const read=name=>fs.readFileSync(new URL("../src/"+name,`file://${__filename}`),"utf8");
const config=read("00-config-and-sprite-data.js");
const catalog=config.slice(config.indexOf("const SEED_UNLOCK_INTERVAL"),config.indexOf("const FRUIT_STAGE_SPRITES"));
const ctx=vm.createContext({
  window:{addEventListener(){},dispatchEvent(){},LittleFarmCanPlay:()=>ctx.play},Event,structuredClone,CLEANUP_PHASES:10,
  language:"pt-BR",levelFromXp:n=>n,play:true,canSave:true,owned:false,space:true,
  farmScreen:{classList:{contains:()=>false}},shopBrowseOnly:()=>false,
  document:{querySelector:q=>ctx.visiting&&q.includes("farm-visits-dialog")?{}:null},
  persistFarmState(){return ctx.canSave;},updateFarmScreen(){},showFarmToast(){},farmQuantity:String,
  farmState:{phase:11,houseLevel:0,coins:600,xp:10,wood:0,plots:[null],seeds:{carrot:5},
    harvestInventory:{carrot:4,tomato:2},cookedInventory:{},missions:{cooked:0}},
  FarmMissionState:{record(kind,amount,id){assert.equal(kind,"cook");ctx.farmState.missions.cooked+=amount;ctx.lastId=id;}}
});
ctx.window.LittleFarmWorld={
  hasCampfire:()=>ctx.owned,
  reserveCampfire:()=>!ctx.space?false:{
    apply(){ctx.owned=true;},rollback(){ctx.owned=false;},refresh(){}
  }
};
const run=js=>vm.runInContext(js,ctx);
run(catalog+"\nconst CROP_BY_ID=Object.fromEntries(CROP_CATALOG.map(c=>[c.id,c]));\n"+
  ["farm-weather-core.js","farm-cooking-recipes.js","farm-house-and-storage.js","farm-cooking.js"].map(read).join("\n"));
assert.equal(run("CROP_BY_ID.watermelon.unlockLevel"),95);
assert.equal(run("CROP_BY_ID['wood-tree'].unlockLevel"),10);
assert.equal(run("CROP_BY_ID['wood-tree'].growthMs"),600000);
assert.equal(run("farmCookingRecipes().length"),68);
assert.equal(run("new Set(farmCookingRecipes().map(r=>r.id)).size"),68);
assert.equal(run("CROP_CATALOG.filter(c=>c.category!=='wood').every(c=>farmCookingRecipes().filter(r=>r.kind==='single'&&r.ingredients[c.id]>0).length>=3)"),true);
assert.equal(run("farmCookingRecipes().every(r=>Object.keys(r.ingredients).every(c=>r.level>=CROP_BY_ID[c].unlockLevel))"),true);
assert.equal(run("FARM_RECIPE_MAP.get('watermelon-grill').level"),95);
assert.equal(run("FARM_RECIPE_MAP.get('summer-preserve').level"),95);
assert.equal(run("farmCookingName('carrot-soup','zh')"),"胡萝卜汤");
assert.equal(run("JSON.stringify(normalizeFarmCookedInventory({'carrot-soup':3.8,ghost:100,'grape-jelly':-5}))"),'{"carrot-soup":3}');
assert.equal(run("FarmWeather.growth({plantedAt:1000,weatherCycleAt:1000},CROP_BY_ID['wood-tree'],1001,()=> 'snow').readyAt"),601000);
assert.equal(run("FarmWeather.growth({plantedAt:1000,weatherCycleAt:1000},CROP_BY_ID['wood-tree'],601000,()=> 'wind').production"),1);
assert.equal(run("cookFarmRecipe('carrot-soup')"),"unavailable");
ctx.space=false;assert.equal(run("purchaseFarmCampfire()"),"noSpace");assert.equal(ctx.farmState.coins,600);
ctx.space=true;ctx.canSave=false;assert.equal(run("purchaseFarmCampfire()"),"save");
assert.equal(ctx.owned,false);assert.equal(ctx.farmState.coins,600);
ctx.canSave=true;assert.equal(run("purchaseFarmCampfire()"),"ok");
assert.equal(ctx.owned,true);assert.equal(ctx.farmState.coins,100);
assert.equal(run("purchaseFarmCampfire()"),"unavailable");assert.equal(ctx.farmState.coins,100);
ctx.farmState.plots[0]={crop:"wood-tree",plantedAt:Date.now(),weatherCycleAt:Date.now()};
assert.equal(run("harvestFarmWood(0)"),false);assert.equal(ctx.farmState.wood,0);
ctx.farmState.plots[0].plantedAt=Date.now()-600001;ctx.canSave=false;
assert.equal(run("harvestFarmWood(0)"),false);assert.equal(ctx.farmState.wood,0);assert.ok(ctx.farmState.plots[0]);
ctx.canSave=true;assert.equal(run("harvestFarmWood(0)"),true);
assert.ok(ctx.farmState.wood>=10&&ctx.farmState.wood<=20);assert.equal(ctx.farmState.plots[0],null);
let wood=ctx.farmState.wood;
assert.equal(run("harvestFarmWood(0)"),false);assert.equal(ctx.farmState.wood,wood);
assert.equal(run("cookFarmRecipe('watermelon-grill')"),"locked");
ctx.visiting=true;assert.equal(run("cookFarmRecipe('carrot-soup')"),"unavailable");ctx.visiting=false;
ctx.canSave=false;assert.equal(run("cookFarmRecipe('carrot-soup')"),"save");
assert.equal(ctx.farmState.wood,wood);assert.equal(ctx.farmState.harvestInventory.carrot,4);assert.equal(ctx.farmState.cookedInventory["carrot-soup"],undefined);assert.equal(ctx.farmState.missions.cooked,0);
ctx.canSave=true;assert.equal(run("cookFarmRecipe('carrot-soup')"),"ok");
assert.equal(ctx.farmState.wood,wood-1);assert.equal(ctx.farmState.harvestInventory.carrot,2);assert.equal(ctx.farmState.cookedInventory["carrot-soup"],1);assert.equal(ctx.farmState.missions.cooked,1);
assert.equal(run("inventoryQuantity()"),4+Math.ceil((wood-1)/10));assert.equal(run("farmCookingInventoryItems()[0].amount"),1);
assert.equal(run("cookFarmRecipe('garden-broth')"),"ok");
assert.equal(ctx.farmState.wood,wood-2);assert.equal(ctx.farmState.harvestInventory.carrot,0);assert.equal(ctx.farmState.harvestInventory.tomato,1);
assert.equal(run("cookFarmRecipe('garden-broth')"),"notEnough");
assert.equal(run("inventoryQuantity()"),4+Math.ceil((wood-2)/10));
// A full inventory accepts the empty space in an existing wood stack, and
// leaves the remainder on the same tree without rerolling its yield.
ctx.farmState.wood=17;
ctx.farmState.cookedInventory={};
ctx.farmState.harvestInventory={carrot:80};
ctx.farmState.seeds={};
ctx.farmState.plots[0]={crop:"wood-tree",plantedAt:Date.now()-610000,pendingYield:13};
assert.equal(run("inventoryQuantity()"),10);
assert.equal(run("inventorySpaceFor('wood')"),3);
assert.equal(run("inventorySpaceFor('produce','tomato')"),0);
assert.equal(run("harvestFarmWood(0)"),true);
assert.equal(ctx.farmState.wood,20);assert.equal(ctx.farmState.plots[0].pendingYield,10);
assert.equal(run("harvestFarmWood(0)"),false);
ctx.farmState.harvestInventory.carrot=70;
assert.equal(run("harvestFarmWood(0)"),true);
assert.equal(ctx.farmState.wood,30);assert.equal(ctx.farmState.plots[0],null);
assert.equal(run("inventoryQuantity()"),10);
assert.equal(run("cookFarmRecipe('carrot-soup')"),"noRoom");
ctx.farmState.harvestInventory.carrot=62;
assert.equal(run("cookFarmRecipe('carrot-soup')"),"ok");
assert.equal(run("inventoryQuantity()"),10);
ctx.farmState.harvestInventory={carrot:9,tomato:9,apple:70};ctx.farmState.wood=0;ctx.farmState.cookedInventory={};
assert.equal(run("inventoryFree()"),1);
assert.deepEqual(Array.from(run("inventoryBatchAllowance([{crop:CROP_BY_ID.carrot,quantity:8},{crop:CROP_BY_ID.tomato,quantity:8}])")),[8,1]);
ctx.farmState.houseLevel=2;
ctx.farmState.xp=20;
ctx.farmState.harvestInventory={carrot:0,tomato:2,blueberry:4};
ctx.farmState.wood=3;
const order=run("farmCookingMenuRecipes(20)");
assert.equal(order[0].recipe.id,"tomato-broth");
assert.ok(order.some(x=>x.recipe.id==="blueberry-compote"&&!x.block));
let blocked=false,lastReady=0,lastBlocked=0;
for(const {recipe,block} of order){
  if(block){blocked=true;assert.ok(recipe.level>=lastBlocked);lastBlocked=recipe.level;}
  else {assert.equal(blocked,false);assert.ok(recipe.level>=lastReady);lastReady=recipe.level;}
}
assert.equal(run("cookFarmRecipe('tomato-broth')"),"ok");
assert.equal(run("farmCookingMenuRecipes(20)[0].recipe.id"),"blueberry-compote");
const locked=run("farmCookingMenuRecipes(20,true)");
assert.ok(locked.every(({recipe,block},i)=>block==="locked"&&recipe.level>20&&(!i||recipe.level>=locked[i-1].recipe.level)));
assert.equal(run("farmCookingArt('carrot-soup')"),"assets/farm-dishes/carrot-soup.webp");
console.log("Cooking: 68 level-gated recipes, dry reservation transaction, 10-minute tree, 10–20 logs, one log per dish, no duplicate harvest, rollback, inventory and mixed recipes.");
