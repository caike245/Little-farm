const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const read=name=>fs.readFileSync(new URL("../src/"+name,`file://${__filename}`),"utf8");
const config=read("00-config-and-sprite-data.js");
const catalog=config.slice(config.indexOf("const SEED_UNLOCK_INTERVAL"),config.indexOf("const FRUIT_STAGE_SPRITES"));
const ctx=vm.createContext({
  window:{addEventListener(){},dispatchEvent(){},LittleFarmCanPlay:()=>ctx.play},Event,structuredClone,CLEANUP_PHASES:10,
  language:"pt-BR",levelFromXp:n=>n,play:true,canSave:true,owned:false,space:true,
  farmScreen:{classList:{contains:()=>false}},shopBrowseOnly:()=>false,
  document:{querySelectorAll:()=>[],querySelector:q=>ctx.visiting&&q.includes("farm-visits-dialog")?{}:null},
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
  ["farm-gold.js","farm-weather-core.js","farm-cooking-recipes.js","farm-house-and-storage.js","farm-cooking.js"].map(read).join("\n"));
run("Math.random=()=>.5");
assert.equal(run("CROP_BY_ID.watermelon.unlockLevel"),95);
assert.equal(run("CROP_BY_ID['wood-tree'].unlockLevel"),10);
assert.equal(run("CROP_BY_ID['wood-tree'].growthMs"),600000);
assert.equal(run("farmCookingRecipes().length"),112);
assert.ok(run("FARM_STANDARD_RECIPES.every(recipe=>recipe.salePrice===Math.max(recipe.ingredients.egg||recipe.ingredients.milk?110:0,(recipe.ingredients.egg||recipe.ingredients.milk?23:3)+2*Object.entries(recipe.ingredients).reduce((total,[id,n])=>total+farmRecipeIngredientPrice(id)*n,0)))"));
assert.equal(run("FARM_RECIPE_MAP.get('strawberry-syrup').salePrice"),21);
assert.deepEqual(Array.from(run("['banana-grilled','banana-caramel','banana-spread'].map(id=>FARM_RECIPE_MAP.get(id).salePrice)")),[7,9,11]);
assert.equal(run("new Set(farmCookingRecipes().map(r=>r.id)).size"),112);
assert.equal(run("CROP_CATALOG.filter(c=>c.category!=='wood'&&!c.forage&&!c.milling&&c.id!=='sugarcane').every(c=>farmCookingRecipes().filter(r=>r.kind==='single'&&r.ingredients[c.id]>0).length>=3)"),true);
assert.equal(run("CROP_BY_ID.sugarcane.unlockLevel"),18);
assert.equal(run("FARM_RECIPES.some(recipe=>recipe.ingredients.sugarcane)"),false,"Sugarcane is processed at the mill, not cooked raw.");
assert.equal(run("farmCookingRecipes().every(r=>Object.keys(r.ingredients).every(c=>r.level>=farmRecipeIngredientLevel(c)))"),true);
assert.equal(run("FARM_RECIPE_MAP.get('watermelon-grill').level"),95);
assert.equal(run("FARM_RECIPE_MAP.get('summer-preserve').level"),95);
assert.equal(run("farmCookingName('carrot-soup','zh')"),"胡萝卜汤");
assert.equal(run("farmRecipeIngredientLevel('sugar')"),18);
assert.equal(run("farmRecipeIngredientPrice('sugar')"),5);
assert.equal(run("farmRecipeIngredientArt('sugar')"),"assets/farm-livestock/sugar.webp");
assert.equal(run("farmRecipeIngredientName('sugar')"),"Açúcar");
const sugarIds=["blueberry-jam","farm-banana-cake","farm-candied-strawberry","farm-caramel-apple","farm-milk-custard","farm-milk-jam"];
assert.deepEqual(Array.from(run("FARM_RECIPES.filter(r=>r.ingredients.sugar).map(r=>r.id).sort()")),sugarIds);
assert.equal(run("FARM_RECIPE_MAP.get('farm-candied-strawberry').level"),18);
assert.equal(run("FARM_RECIPE_MAP.get('farm-caramel-apple').level"),run("CROP_BY_ID.apple.unlockLevel"));
assert.equal(run("FARM_RECIPE_MAP.get('farm-milk-custard').level"),20);
assert.equal(run("FARM_RECIPE_MAP.get('blueberry-jam').prepSeconds"),76);
assert.equal(run("FARM_RECIPE_MAP.get('farm-banana-cake').prepSeconds"),345);
assert.equal(run("FARM_RECIPE_MAP.get('farm-milk-jam').prepSeconds"),300);
assert.equal(run("normalizeFarmCookingJob({id:'farm-milk-jam',readyAt:236000},1000).readyAt"),236000);
assert.equal(run("JSON.stringify(normalizeFarmCookedInventory({'carrot-soup':3.8,ghost:100,'grape-jelly':-5}))"),'{"carrot-soup":3}');
assert.equal(run("FarmWeather.growth({plantedAt:1000,weatherCycleAt:1000},CROP_BY_ID['wood-tree'],1001,()=> 'snow').readyAt"),601000);
assert.equal(run("FarmWeather.growth({plantedAt:1000,weatherCycleAt:1000},CROP_BY_ID['wood-tree'],601000,()=> 'wind').production"),1);
assert.equal(run("commitFarmCookPuzzleWin('carrot-soup')"),"unavailable");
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
assert.equal(run("commitFarmCookPuzzleWin('watermelon-grill')"),"locked");
ctx.play=false;assert.equal(run("commitFarmCookPuzzleWin('carrot-soup')"),"unavailable");ctx.play=true;
ctx.canSave=false;assert.equal(run("commitFarmCookPuzzleWin('carrot-soup')"),"save");
assert.equal(ctx.farmState.wood,wood);assert.equal(ctx.farmState.harvestInventory.carrot,4);assert.equal(ctx.farmState.cookedInventory["carrot-soup"],undefined);assert.equal(ctx.farmState.missions.cooked,0);
ctx.canSave=true;assert.equal(run("commitFarmCookPuzzleWin('carrot-soup',10000)"),"ok");
const readyAt=ctx.farmState.cookingJob.readyAt;
assert.ok(readyAt>10000);assert.equal(ctx.farmState.cookingJob.id,"carrot-soup");
assert.equal(ctx.farmState.wood,wood-1);assert.equal(ctx.farmState.harvestInventory.carrot,2);
assert.equal(ctx.farmState.cookedInventory["carrot-soup"],undefined);
assert.equal(run("commitFarmCookPuzzleWin('garden-broth')"),"busy");
assert.equal(run("collectFarmCookedDish("+ (readyAt-1) +")"),"still");
ctx.canSave=false;assert.equal(run("collectFarmCookedDish("+ readyAt +")"),"save");
assert.equal(ctx.farmState.cookingJob.readyAt,readyAt);assert.equal(ctx.farmState.missions.cooked,0);
ctx.canSave=true;assert.equal(run("collectFarmCookedDish("+ readyAt +")"),"ok");
assert.equal(run("collectFarmCookedDish("+ readyAt +")"),"still");
assert.equal(ctx.farmState.wood,wood-1);assert.equal(ctx.farmState.harvestInventory.carrot,2);assert.equal(ctx.farmState.cookedInventory["carrot-soup"],1);assert.equal(ctx.farmState.missions.cooked,1);
assert.equal(run("inventoryQuantity()"),4+Math.ceil((wood-1)/10));assert.equal(run("farmCookingInventoryItems()[0].amount"),1);
assert.equal(run("commitFarmCookPuzzleWin('garden-broth',10000)"),"ok");
assert.equal(run("collectFarmCookedDish(farmState.cookingJob.readyAt)"),"ok");
assert.equal(ctx.farmState.wood,wood-2);assert.equal(ctx.farmState.harvestInventory.carrot,0);assert.equal(ctx.farmState.harvestInventory.tomato,1);
assert.equal(run("commitFarmCookPuzzleWin('garden-broth')"),"notEnough");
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
assert.equal(run("commitFarmCookPuzzleWin('carrot-soup')"),"ok");
assert.equal(run("collectFarmCookedDish(farmState.cookingJob.readyAt)"),"noRoom");
assert.equal(ctx.farmState.cookingJob.id,"carrot-soup");
ctx.farmState.harvestInventory.carrot=60;
assert.equal(run("collectFarmCookedDish(farmState.cookingJob.readyAt)"),"ok");
assert.equal(run("inventoryQuantity()"),10);
ctx.farmState.harvestInventory={carrot:9,tomato:9,apple:70};ctx.farmState.wood=0;ctx.farmState.cookedInventory={};
assert.equal(run("inventoryFree()"),1);
assert.deepEqual(Array.from(run("inventoryBatchAllowance([{crop:CROP_BY_ID.carrot,quantity:8},{crop:CROP_BY_ID.tomato,quantity:8}]).map(x=>x.normal)")),[8,1]);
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
assert.equal(run("commitFarmCookPuzzleWin('tomato-broth')"),"ok");
assert.equal(run("farmCookingMenuRecipes(20)[0].recipe.id"),"blueberry-compote");
const locked=run("farmCookingMenuRecipes(20,true)");
assert.ok(locked.every(({recipe,block},i)=>block==="locked"&&recipe.level>20&&(!i||recipe.level>=locked[i-1].recipe.level)));
assert.equal(run("farmCookingArt('carrot-soup')"),"assets/farm-dishes/carrot-soup.webp");
assert.equal(run("normalizeFarmCookingJob({id:'fake',readyAt:20},100)"),null);
assert.equal(run("normalizeFarmCookingJob({id:'carrot-soup',readyAt:20},100).readyAt"),20);
assert.equal(run("normalizeFarmCookingJob({id:'carrot-soup',readyAt:1e10},100).readyAt"),100+run("FARM_RECIPE_MAP.get('carrot-soup').prepSeconds")*1000);
assert.ok(new Set(Array.from(run("FARM_RECIPES.map(x=>x.prepSeconds)"))).size>20);
console.log("Timed cooking: 112 level-gated recipes, dry reservation transaction, 10-minute tree, 10–20 logs, one log per dish, no duplicate harvest, rollback, inventory and mixed recipes.");

for(const [ingredient,level] of [["egg",20],["milk",20],["wheat",25],["flour",25]]){
  const recipes=Array.from(run(`FARM_RECIPES.filter(r=>r.kind==="pantry"&&r.ingredients[${JSON.stringify(ingredient)}])`));
  assert.ok(recipes.length>=3);assert.ok(recipes.some(r=>r.level===level));
  for(const recipe of recipes){
    assert.ok(recipe.level>=level);
    if(recipe.ingredients.egg||recipe.ingredients.milk)assert.ok(recipe.prepSeconds>=300&&recipe.salePrice>100);
    assert.ok(fs.existsSync(recipe.art));
  }
}
run('farmState.xp=25;farmState.wood=2;farmState.harvestInventory.banana=2;farmState.poultry={items:{egg:1,flour:2,milk:0,sugar:1}};farmState.cookingJob=null');
ctx.canSave=false;
assert.equal(run("commitFarmCookPuzzleWin('farm-banana-cake',1000)"),"save");
assert.deepEqual(Array.from(run('[farmState.wood,farmState.poultry.items.egg,farmState.poultry.items.flour,farmState.poultry.items.sugar,farmState.harvestInventory.banana]')),[2,1,2,1,2]);
ctx.canSave=true;
assert.equal(run("commitFarmCookPuzzleWin('farm-banana-cake',1000)"),"ok");
assert.deepEqual(Array.from(run('[farmState.wood,farmState.poultry.items.egg,farmState.poultry.items.flour,farmState.poultry.items.sugar,farmState.harvestInventory.banana]')),[1,0,0,0,0]);
assert.ok(run('farmState.cookingJob.readyAt>=301000'));

run('farmState.wood=0;farmState.goldenInventory={"wood:":1};farmState.cookingJob=null;farmState.harvestInventory.carrot=3;Math.random=()=>0');
assert.equal(run("commitFarmCookPuzzleWin('carrot-soup',1000)"),"ok");
assert.equal(run('farmGoldStock("wood")'),0);
assert.equal(run("normalizeFarmCookingJob(farmState.cookingJob,1000).gold"),1);
assert.equal(run("collectFarmCookedDish(farmState.cookingJob.readyAt)"),"ok");
assert.equal(run('farmGoldStock("dish","carrot-soup")'),1);

// At a 5% roll, normal fuel does not make gold; explicitly selected golden wood does.
run('farmState.wood=2;farmState.goldenInventory={"wood:":2};farmState.cookingJob=null;farmState.harvestInventory.carrot=8;Math.random=()=>.05');
assert.equal(run("commitFarmCookPuzzleWin('carrot-soup',2000)"),"ok");
assert.equal(run("farmState.cookingJob.gold"),undefined);
assert.equal(run("farmState.wood"),1);
assert.equal(run('farmGoldStock("wood")'),2);
run("farmState.cookingJob=null");
ctx.canSave=false;
assert.equal(run("commitFarmCookPuzzleWin('carrot-soup',2000,true)"),"save");
assert.equal(run("farmState.wood"),1);
assert.equal(run('farmGoldStock("wood")'),2);
assert.equal(run("farmState.cookingJob"),null);
ctx.canSave=true;
assert.equal(run("commitFarmCookPuzzleWin('carrot-soup',2000,true)"),"ok");
assert.equal(run("farmState.cookingJob.gold"),1);
assert.equal(run("farmState.wood"),1);
assert.equal(run('farmGoldStock("wood")'),1);
assert.equal(run("rollFarmCookingGold(4,2,()=>.05)"),2);
assert.equal(run("rollFarmCookingGold(4,2,()=>.10)"),0);
assert.equal(run("rollFarmCookingGold(4,2,()=>.009)"),4);

// Every golden raw item has exactly one special recipe; cooked gold dishes never go back into the pot.
const rareInputs=Array.from(run('farmGoldEntries().filter(([kind])=>kind!=="dish").map(([kind,id])=>farmGoldKey(kind,id)).sort()'));
assert.equal(rareInputs.length,29);
assert.deepEqual(Array.from(run('FARM_GOLD_RECIPES.map(recipe=>recipe.goldInput).sort()')),rareInputs);
assert.ok(run('FARM_GOLD_RECIPES.every(r=>r.ingredients["gold:"+r.goldInput]===1&&!Object.keys(r.ingredients).some(i=>i.startsWith("gold:dish:")))'));
assert.ok(run('FARM_GOLD_RECIPES.filter(r=>["egg:","milk:"].includes(r.goldInput)).every(r=>r.prepSeconds>=300)'));
for(const recipe of Array.from(run('FARM_GOLD_RECIPES')))assert.ok(fs.existsSync(recipe.art),recipe.art);

run('farmState.xp=100;farmState.wood=4;farmState.goldenInventory={"produce:carrot":1,"dish:carrot-soup":1};farmState.cookingJob=null;farmState.harvestInventory.carrot=5;Math.random=()=>.4');
ctx.canSave=false;
assert.equal(run("commitFarmCookPuzzleWin('rare-produce-carrot',1000)"),"save");
assert.deepEqual(Array.from(run('[farmGoldStock("produce","carrot"),farmGoldStock("dish","carrot-soup"),farmState.harvestInventory.carrot,farmState.wood]')),[1,1,5,4]);
ctx.canSave=true;
assert.equal(run("commitFarmCookPuzzleWin('rare-produce-carrot',1000)"),"ok");
assert.deepEqual(Array.from(run('[farmGoldStock("produce","carrot"),farmGoldStock("dish","carrot-soup"),farmState.harvestInventory.carrot,farmState.wood]')),[0,1,5,3]);
assert.equal(run("collectFarmCookedDish(farmState.cookingJob.readyAt)"),"ok");
assert.equal(run('inventoryStock("dish","rare-produce-carrot")'),1);

// Wood is both the rare input and the fuel, and must not be charged twice.
run('farmState.wood=0;farmState.goldenInventory={"wood:":1};farmState.harvestInventory.tomato=1;Math.random=()=>.05');
assert.equal(run("commitFarmCookPuzzleWin('rare-wood',1000)"),"ok");
assert.equal(run('farmGoldStock("wood")'),0);
assert.equal(run('farmState.cookingJob.gold'),1);

// Income skills do not change requirements; a win rolls once and stores the bonus in the job.
ctx.owned=true;ctx.canSave=true;
run(`let skillChecks=[];function farmSkillLevel(id){return id==="cookTime"?20:0}
function farmSkillRoll(id){skillChecks.push(id);return id==="spareIngredient"||id==="extraDish"||id==="extraCrop"}
farmState.houseLevel=2;farmState.wood=4;farmState.cookingJob=null;farmState.cookedInventory={};farmState.harvestInventory={carrot:3};farmState.goldenInventory={};Math.random=()=>.1;`);
const ingredientCost=run('FARM_RECIPE_MAP.get("carrot-soup").ingredients.carrot');
const cookedBefore=ctx.farmState.missions.cooked;
assert.equal(run("commitFarmCookPuzzleWin('carrot-soup',1000)"),"ok");
assert.equal(run('farmState.wood'),3);
assert.equal(run('farmState.harvestInventory.carrot'),4-ingredientCost);
assert.equal(run('farmState.cookingJob.readyAt'),1000+run('FARM_RECIPE_MAP.get("carrot-soup").prepSeconds')*800);
assert.deepEqual(Array.from(run('skillChecks')),["spareIngredient","extraDish"]);
assert.equal(run('normalizeFarmCookingJob(farmState.cookingJob,1000).bonus'),1);
ctx.canSave=false;
assert.equal(run('collectFarmCookedDish(farmState.cookingJob.readyAt)'),"save");
assert.equal(ctx.farmState.missions.cooked,cookedBefore);
assert.equal(run('farmState.cookingJob.bonus'),1);
ctx.canSave=true;
assert.equal(run('collectFarmCookedDish(farmState.cookingJob.readyAt)'),"ok");
assert.equal(ctx.farmState.missions.cooked,cookedBefore+2);
assert.equal(run('farmState.cookedInventory["carrot-soup"]'),2);

// Golden fuel remains mandatory even if a food ingredient is spared.
run('farmState.wood=0;farmState.harvestInventory={carrot:1,tomato:1};farmState.goldenInventory={"wood:":1};Math.random=()=>.1');
assert.equal(run("commitFarmCookPuzzleWin('rare-wood',1000)"),"ok");
assert.equal(run('farmGoldStock("wood")'),0);
assert.equal(run('farmState.harvestInventory.carrot+farmState.harvestInventory.tomato'),1);
console.log("Campfire skill rolls: one spared ingredient, mandatory fuel, shorter timer, saved bonus, rollback, and mission quantities.");

run(["farm-ellie-cooking-state.js","farm-ellie-cooking.js"].map(read).join("\n"));
Object.assign(ctx.farmState,{phase:11,houseLevel:0,coins:1500,xp:10,wood:4,harvestInventory:{carrot:7},seeds:{},
  cookingJob:null,cookedInventory:{},goldenInventory:{"produce:carrot":3,"wood:":4,"dish:carrot-soup":2},missions:{cooked:0}});
ctx.owned=true;ctx.play=true;ctx.canSave=false;ctx.visiting=false;
ctx.farmSkillRoll=()=>false;ctx.farmSkillLevel=()=>0;
let writes=0;ctx.persistFarmState=()=>{writes++;return ctx.canSave;};
assert.equal(run("purchaseEllieCooking()"),false);
assert.equal(ctx.farmState.coins,1500);assert.equal(ctx.farmState.ellieCooking,undefined);
ctx.canSave=true;
assert.equal(run("purchaseEllieCooking()"),true);
assert.equal(ctx.farmState.coins,500);
assert.equal(run("purchaseEllieCooking()"),false,"cannot be charged twice");
assert.equal(ctx.farmState.ellieCooking.enabled,true,"new purchases enable automatic cooking");
assert.equal(ctx.farmState.wood,4,"paying for the skill does not itself consume ingredients");
assert.equal(run("bestEllieCookingRecipe().id"),"carrot-soup");
const goldBefore={...ctx.farmState.goldenInventory};
const beforeStart=writes;
assert.equal(run("stepEllieCooking(1000)"),"started");
assert.equal(writes-beforeStart,1);
assert.equal(ctx.farmState.cookingJob.ellie,true);
assert.equal(ctx.farmState.wood,3);assert.equal(ctx.farmState.harvestInventory.carrot,5);
assert.deepEqual(ctx.farmState.goldenInventory,goldBefore);
const ready=ctx.farmState.cookingJob.readyAt;
assert.equal(run("stepEllieCooking("+ (ready-1)+")"),"busy");
const checkJson=()=>JSON.stringify(ctx.farmState);
let before=checkJson(),beforeWrite=writes;
ctx.document.hidden=true;assert.equal(run("stepEllieCooking("+ready+")"),"unavailable");
ctx.document.hidden=false;ctx.window.LittleFarmCanAutomate=()=>false;
assert.equal(run("stepEllieCooking("+ready+")"),"unavailable");
ctx.window.LittleFarmCanAutomate=undefined;
assert.equal(checkJson(),before);assert.equal(writes,beforeWrite);
ctx.farmState.seeds.carrot=100;
assert.equal(run("stepEllieCooking("+ready+")"),"noRoom");
assert.equal(writes,beforeWrite,"a full inventory cannot trigger a write");
delete ctx.farmState.seeds.carrot;
ctx.canSave=false;before=checkJson();
assert.equal(run("stepEllieCooking("+ready+")"),"save");assert.equal(checkJson(),before);
ctx.canSave=true;beforeWrite=writes;
assert.equal(run("stepEllieCooking("+ready+")"),"collected");
assert.equal(writes-beforeWrite,1,"collection and next recipe are coalesced");
assert.equal(ctx.farmState.cookedInventory["carrot-soup"],1);
assert.equal(ctx.farmState.missions.cooked,1);
assert.equal(ctx.farmState.cookingJob.ellie,true);
assert.equal(ctx.farmState.wood,2);assert.equal(ctx.farmState.harvestInventory.carrot,3);
assert.equal(run("setEllieCookingEnabled(false)"),true);
assert.equal(run("stepEllieCooking(farmState.cookingJob.readyAt)"),"collected","pause finishes the existing job");
assert.equal(ctx.farmState.cookedInventory["carrot-soup"],2);
assert.equal(ctx.farmState.cookingJob,null);
assert.equal(run("setEllieCookingEnabled(true)"),true);
ctx.farmState.cookingJob={id:"carrot-soup",readyAt:1,gold:1};
assert.equal(run("stepEllieCooking(100000)"),"busy","never pick up a manually cooked or golden dish");
assert.deepEqual(ctx.farmState.goldenInventory,goldBefore);
ctx.farmState.cookingJob=null;ctx.farmState.wood=0;
assert.equal(run("stepEllieCooking(100000)"),"waiting","gold wood is not substituted");
ctx.farmState.wood=3;ctx.farmState.harvestInventory.carrot=0;
assert.equal(run("stepEllieCooking(100000)"),"waiting","gold crops are not substituted");
assert.deepEqual(ctx.farmState.goldenInventory,goldBefore);
assert.equal(run("JSON.stringify(normalizeFarmEllieCooking({unlocked:true,recipeId:'carrot-soup',enabled:true}))"),'{"unlocked":true,"enabled":true}');
assert.equal(run("JSON.stringify(normalizeFarmEllieCooking({unlocked:true,recipeId:'carrot-soup',enabled:false}))"),'{"unlocked":true,"enabled":false}');
assert.equal(run("normalizeFarmCookingJob({id:'carrot-soup',readyAt:123,ellie:true},1).ellie"),true);
assert.equal(run("normalizeFarmCookingJob({id:'carrot-soup',readyAt:123,ellie:true,gold:1},1).ellie"),undefined);
console.log("Ellie cooking: safe unlock, common input only, timers, capacity and rollback, manual jobs preserved, and one save for collect+start.");


// Price optimization uses the best recipe that is both unlocked and in stock on every cycle.
Object.assign(ctx.farmState,{xp:10,wood:3,harvestInventory:{carrot:2,watermelon:4},cookingJob:null,cookedInventory:{}});
assert.equal(run("bestEllieCookingRecipe().id"),"carrot-soup","skip higher-priced recipes that aren't unlocked");
ctx.farmState.xp=100;
assert.equal(run("bestEllieCookingRecipe().id"),"watermelon-preserve","highest sale price with common supplies");
assert.equal(run("stepEllieCooking(1000)"),"started");
assert.equal(ctx.farmState.cookingJob.id,"watermelon-preserve");
assert.equal(ctx.farmState.harvestInventory.watermelon,0);
assert.equal(ctx.farmState.harvestInventory.carrot,2);
const endWatermelon=ctx.farmState.cookingJob.readyAt;
assert.equal(run("stepEllieCooking("+endWatermelon+")"),"collected");
assert.equal(ctx.farmState.cookedInventory["watermelon-preserve"],1);
assert.equal(ctx.farmState.cookingJob.id,"carrot-soup","drop to the next best recipe when ingredients run out");
assert.deepEqual(ctx.farmState.goldenInventory,goldBefore);
assert.equal(run("FARM_ELLIE_COOK_RECIPES.every(r=>!r.goldInput&&!r.goldenFuel)"),true);
console.log("Ellie: best sale price, level and stock filters, automatic fallback, legacy pause state and no golden use.");

ctx.document.addEventListener=()=>{};
run(read("farm-ellie-afk.js"));
const leaving=1_000_000;
Object.assign(ctx.farmState,{xp:10,houseLevel:10,coins:3000,wood:1500,harvestInventory:{carrot:4000},cookingJob:null,cookedInventory:{},missions:{cooked:0},seeds:{}});
delete ctx.farmState.ellieCooking;
assert.equal(run("purchaseEllieAfk("+leaving+")"),false,"AFK requires Cook");
assert.equal(run("purchaseEllieCooking()"),true);
assert.equal(ctx.farmState.coins,2000);
ctx.canSave=false;assert.equal(run("purchaseEllieAfk("+leaving+")"),false);assert.equal(ctx.farmState.coins,2000);
ctx.canSave=true;assert.equal(run("purchaseEllieAfk("+leaving+")"),true);assert.equal(ctx.farmState.coins,0);
assert.equal(run("purchaseEllieAfk("+leaving+")"),false);
const duration=run("farmRecipeDurationMs(FARM_RECIPE_MAP.get('carrot-soup'))");
const limit=8*60*60*1000, returned=leaving+2*limit;
beforeWrite=writes;
assert.equal(run("settleEllieAfk("+leaving+","+returned+").count"),Math.floor(limit/duration));
assert.equal(writes-beforeWrite,1,"all offline dishes use exactly one save");
assert.equal(ctx.farmState.ellieCooking.afkAt,returned);
assert.ok(ctx.farmState.cookingJob.readyAt>returned,"a partial dish isn't accelerated beyond 8h");
assert.deepEqual(ctx.farmState.goldenInventory,goldBefore);
assert.equal(run("settleEllieAfk("+leaving+","+returned+").count"),0,"same absence cannot be applied again");
assert.equal(writes-beforeWrite,1);
const afkConfig={unlocked:true,enabled:true,afk:true,afkAt:leaving};
Object.assign(ctx.farmState,{houseLevel:0,wood:8,harvestInventory:{carrot:20},cookedInventory:{},missions:{cooked:0},cookingJob:null,ellieCooking:afkConfig,seeds:{carrot:100}});
assert.equal(run("settleEllieAfk("+leaving+","+returned+").count"),0);
assert.equal(ctx.farmState.cookingJob.id,"carrot-soup","a ready dish waits when the bag is full");
assert.ok(ctx.farmState.cookingJob.readyAt<=returned);
Object.assign(ctx.farmState,{seeds:{},cookingJob:{id:"carrot-soup",readyAt:leaving,gold:1},ellieCooking:afkConfig});
assert.equal(run("settleEllieAfk("+leaving+","+returned+").count"),0);
assert.equal(ctx.farmState.cookingJob.gold,1,"manual golden cookware is untouched");
Object.assign(ctx.farmState,{ellieCooking:{...afkConfig,enabled:false},cookingJob:null});
assert.equal(run("settleEllieAfk("+leaving+","+returned+").count"),0,"pause applies while away");
ctx.farmState.ellieCooking=afkConfig;
ctx.canSave=false;before=checkJson();
assert.equal(run("settleEllieAfk("+leaving+","+returned+").retry"),true);
assert.equal(checkJson(),before,"a failed save restores the entire batch");
ctx.canSave=true;
assert.equal(run("normalizeFarmEllieCooking({unlocked:true,enabled:true,afk:true,afkAt:12000}).afkAt"),12000);
console.log("Ellie AFK: prerequisite and price, elapsed cap, partial job, single save, full bag, manual pot, pause, rollback and no replay.");
