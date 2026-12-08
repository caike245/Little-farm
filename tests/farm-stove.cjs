const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");

const recipe={id:"carrot-stew",level:10,ingredients:{carrot:2,potato:1},prepSeconds:30};
let playing=true,saving=true,space=10,events=0,writes=0,refreshes=0;
const state={
  coins:900,phase:11,houseLevel:0,xp:10,wood:4,harvestInventory:{carrot:8,potato:4},
  cookedInventory:{},missions:{cooked:0}
};
const ctx=vm.createContext({
  FARM_RECIPE_MAP:new Map([[recipe.id,recipe]]),
  CLEANUP_PHASES:10,
  farmState:state,
  farmCookingCanPlay:()=>playing,
  houseCanPlaceStove:(index,level)=>index===2||index===4&&level>=3,
  levelFromXp:Number,
  inventorySpaceFor:(kind,id)=>{assert.equal(kind,"dish");assert.equal(id,recipe.id);return space;},
  persistFarmState(){writes++;return saving;},
  updateFarmScreen(){refreshes++;},structuredClone,Event,
  HOUSE_INTERIOR_LAYOUT_VERSION:2,houseMigrateStovePosition:x=>x,
  gameMode:"cook",finished:true,resultWon:true,quitRun:false,missionComplete:()=>true,
  document:{querySelector:()=>null},puzzleScreen:{classList:{contains:()=>false}},
  pendingCook:{source:"stove",state,uid:"test",recipeId:recipe.id},
  window:{LittleFarmProfileUid:"test",LittleFarmCanPlay:()=>playing,dispatchEvent(event){assert.equal(event.type,"littlefarm-missions-change");events++;}},
  FarmMissionState:{record(kind,amount,id){
    assert.equal(kind,"cook");assert.equal(id,recipe.id);state.missions.cooked+=amount;
  }}
});
const source=fs.readFileSync("src/farm-stove.js","utf8");
const run=code=>vm.runInContext(code,ctx);
const catalogue=fs.readFileSync("src/farm-cooking-recipes.js","utf8");
const helper=catalogue.slice(catalogue.indexOf("function farmRecipeIngredient(id)"),catalogue.indexOf("function defineFarmRecipe"));
run("const FARM_RECIPE_PANTRY={egg:{},milk:{},flour:{}};\n"+helper+"\n"+fs.readFileSync("src/farm-gold.js","utf8")+"\n"+source+"\nMath.random=()=>.5;");
function plain(value){return JSON.parse(JSON.stringify(value));}
state.stove=run("normalizeFarmStove(null,0,1000)");
assert.deepEqual(plain(state.stove),{purchased:false,position:null,job:null,layoutVersion:2});
assert.deepEqual(plain(run('normalizeFarmStove({purchased:false,position:2,job:{recipeId:"carrot-stew",readyAt:800}},0,1000)')),
  {purchased:false,position:null,job:null,layoutVersion:2});
assert.deepEqual(plain(run('normalizeFarmStove({purchased:true,position:4,job:{recipeId:"carrot-stew",readyAt:9999999}},0,1000)')),
  {purchased:true,position:null,job:{recipeId:"carrot-stew",readyAt:31000},layoutVersion:2});
assert.deepEqual(plain(run('normalizeFarmStove({purchased:true,position:4,job:{recipeId:"unknown",readyAt:800}},3,1000)')),
  {purchased:true,position:4,job:null,layoutVersion:2});
assert.equal(run("HOUSE_STOVE_BATCH"),4);
assert.equal(run("HOUSE_STOVE_PRICE"),750);

function attempted(action,result){
  const snapshot=plain(state),count=refreshes;
  assert.equal(run(action),result);
  assert.deepEqual(plain(state),snapshot);
  assert.equal(refreshes,count);
}
playing=false;attempted("stovePurchase()","unavailable");playing=true;
state.phase=10;attempted("stovePurchase()","unavailable");state.phase=11;
state.coins=749;attempted("stovePurchase()","poor");state.coins=900;
saving=false;attempted("stovePurchase()","save");saving=true;
assert.equal(run("stovePurchase()"),"ok");
assert.equal(state.coins,150);
attempted("stovePurchase()","owned");
attempted("stovePlace(4)","space");
attempted("stovePlace(2.5)","space");
saving=false;attempted("stovePlace(2)","save");saving=true;
attempted('commitFarmStovePuzzleWin("carrot-stew",1000)',"unavailable");
assert.equal(run("stovePlace(2)"),"ok");
const afterPlacementWrites=writes;
run('resultWon=false');attempted('commitFarmStovePuzzleWin("carrot-stew",1000)',"unavailable");run('resultWon=true');
run('window.LittleFarmProfileUid="other"');attempted('commitFarmStovePuzzleWin("carrot-stew",1000)',"unavailable");run('window.LittleFarmProfileUid="test"');
run('pendingCook.result="bad"');attempted('commitFarmStovePuzzleWin("carrot-stew",1000)',"unavailable");run('delete pendingCook.result');
assert.equal(run("stovePlace(2)"),"ok");
assert.equal(writes,afterPlacementWrites,"same tile is a no-op");

state.xp=9;attempted('commitFarmStovePuzzleWin("carrot-stew",1000)',"level");state.xp=10;
state.harvestInventory.potato=3;attempted('commitFarmStovePuzzleWin("carrot-stew",1000)',"ingredients");state.harvestInventory.potato=4;
state.wood=3;attempted('commitFarmStovePuzzleWin("carrot-stew",1000)',"wood");state.wood=4;
saving=false;attempted('commitFarmStovePuzzleWin("carrot-stew",1000)',"save");saving=true;
assert.equal(run('commitFarmStovePuzzleWin("carrot-stew",1000)'),"ok");
assert.deepEqual(plain(state.stove.job),{recipeId:recipe.id,readyAt:31000});
assert.deepEqual(plain(state.harvestInventory),{carrot:0,potato:0});
assert.equal(state.wood,0);
attempted('commitFarmStovePuzzleWin("carrot-stew",1001)',"busy");
attempted("stoveCollect(30999)","wait");

// Restoring a save must neither finish the job early nor charge for it again.
state.stove=run("normalizeFarmStove(farmState.stove,0,17000)");
assert.equal(state.stove.job.readyAt,31000);
state.houseLevel=3;
assert.equal(run("stovePlace(4)"),"ok");
assert.equal(state.stove.job.readyAt,31000);

space=3;attempted("stoveCollect(31000)","inventory");space=4;
saving=false;attempted("stoveCollect(31000)","save");saving=true;
assert.equal(events,0);
assert.equal(run("stoveCollect(31000)"),"ok");
assert.equal(state.stove.job,null);
assert.equal(state.cookedInventory[recipe.id],4);
assert.equal(state.missions.cooked,4);
assert.equal(events,1);
attempted("stoveCollect(31000)","wait");
console.log("Stove: confirmed 4× resources, house placement checks, persistence and rollback, shared missions, and no partial collection.");

// Two golden logs improve only two portions, not all four, and do not create a second save.
state.harvestInventory={carrot:8,potato:4};
state.wood=4;state.goldenInventory={"wood:":2};
run("pendingCook.preferGold=true;Math.random=()=>.05");
saving=false;attempted('commitFarmStovePuzzleWin("carrot-stew",41000)',"save");saving=true;
const beforeGoldenWrites=writes;
assert.equal(run('commitFarmStovePuzzleWin("carrot-stew",41000)'),"ok");
assert.equal(writes,beforeGoldenWrites+1);
assert.equal(state.stove.job.gold,2);
assert.equal(state.wood,2);
assert.equal(run('farmGoldStock("wood")'),0);
assert.equal(run("normalizeFarmStove(farmState.stove,3,51000).job.gold"),2);

run(`function farmSkillLevel(id){return id==="cookTime"?20:0}
let skillRolls=[];function farmSkillRoll(id){skillRolls.push(id);return true}
pendingCook.preferGold=false;Math.random=()=>.1;`);
state.stove={...state.stove,job:null};state.harvestInventory={carrot:8,potato:4};state.wood=4;state.goldenInventory={};
const wasCooked=state.missions.cooked;
assert.equal(run('commitFarmStovePuzzleWin("carrot-stew",1000)'),"ok");
assert.equal(state.wood,0);
assert.deepEqual(state.harvestInventory,{carrot:4,potato:0});
assert.equal(state.stove.job.bonus,4);
assert.equal(state.stove.job.readyAt,25000);
assert.equal(run('skillRolls.join()'),"spareIngredient,spareIngredient,spareIngredient,spareIngredient,extraDish,extraDish,extraDish,extraDish");
state.stove=run("normalizeFarmStove(farmState.stove,3,9000)");
assert.equal(state.stove.job.bonus,4);
assert.equal(state.stove.job.readyAt,25000);
space=7;attempted("stoveCollect(25000)","inventory");
space=8;saving=false;attempted("stoveCollect(25000)","save");saving=true;
assert.equal(run("stoveCollect(25000)"),"ok");
assert.equal(state.missions.cooked,wasCooked+8);
console.log("Stove abilities: four independent rolls, eight saved portions, timer bonus and collection atomically check capacity.");
