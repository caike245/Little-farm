const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
let owned=false,writes=0,fail=false,boards=0,shop=false,visible="farm";
const skills={};
const show=(name,action,cls)=>{if(cls==="screen-hidden")visible=action==="add"?name==="farm"?"puzzle":"farm":name;};
const screen=name=>({classList:{contains:cls=>cls==="screen-hidden"&&visible!==name,add:cls=>show(name,"add",cls),remove:cls=>show(name,"remove",cls)}});
const farmScreen=screen("farm"),puzzleScreen=screen("puzzle");
const state={phase:11,xp:4,coins:250,houseLevel:0,harvestInventory:{carrot:2,grapes:1,"wood-tree":3},seeds:{carrot:10},wood:0,poultry:{items:{worm:0}}};
const CROP_BY_ID={carrot:{id:"carrot",category:"vegetable"},grapes:{id:"grapes",category:"fruit"},"wood-tree":{id:"wood-tree",category:"wood"}};
const api={
  hasPoultryBuilding:kind=>kind==="wormFarm"&&owned,
  reservePoultryBuilding:kind=>{
    assert.equal(kind,"wormFarm");
    return {apply(){owned=true;},rollback(){owned=false;},refresh(){}};
  }
};
const ctx=vm.createContext({farmState:state,CROP_BY_ID,language:"pt-BR",CLEANUP_PHASES:10,structuredClone,
  farmScreen,puzzleScreen,pendingPoultryPuzzle:null,pendingPlant:null,pendingHarvest:null,pendingCleanupDebris:null,pendingPlotClean:null,farmReward:null,gameMode:"cleanup",
  window:{LittleFarmCanPlay:()=>true,LittleFarmProfileUid:"tester",LittleFarmWorld:api,addEventListener(){}},
  document:{body:{classList:{remove(){}}},querySelector:()=>null,getElementById:()=>farmScreen},
  levelFromXp:xp=>xp,shopBrowseOnly:()=>shop||visible==="puzzle",farmSkillLevel:id=>skills[id]||0,
  persistFarmState(){writes++;return !fail;},updateFarmScreen(){},closeOtherMenus(){},createBoard(){boards++;},startMusic(){}});
for(const file of ["farm-poultry-state","farm-poultry","farm-house-and-storage","farm-worm-farm"])
  vm.runInContext(fs.readFileSync("src/"+file+".js","utf8"),ctx);
const run=source=>vm.runInContext(source,ctx);
assert.equal(run('purchasePoultryBuilding("wormFarm")'),"level");
assert.equal(run('startWormFarmJob("carrot",1000)'),"unavailable");
assert.equal(writes,0);
state.xp=5;fail=true;
assert.equal(run('purchasePoultryBuilding("wormFarm")'),"save");
assert.equal(writes,1);assert.equal(state.coins,250);assert.equal(owned,false);
fail=false;
assert.equal(run('purchasePoultryBuilding("wormFarm")'),"ok");
assert.equal(writes,2);assert.equal(state.coins,150);assert.equal(owned,true);
assert.equal(run('purchasePoultryBuilding("wormFarm")'),"unavailable");
assert.equal(run('startWormFarmJob("wood-tree",1000)'),"missing");
assert.equal(writes,2);
assert.equal(run('runWormFarmAction("worm-start","carrot")'),"board");
assert.equal(ctx.gameMode,"worm-start");assert.equal(boards,1);
assert.equal(state.harvestInventory.carrot,2,"no ingredient debit before a puzzle win");
assert.equal(run('wormFarmMatchRule(gameMode).kinds[0]'),"worm-food");
fail=true;
assert.equal(run('commitWormFarmPuzzle(gameMode)'),"save");
assert.equal(state.harvestInventory.carrot,2);assert.equal(state.poultry.wormJob,undefined);
fail=false;
assert.equal(run('commitWormFarmPuzzle(gameMode)'),"ok");
assert.equal(state.harvestInventory.carrot,1);assert.equal(state.poultry.items.worm,0);
assert.equal(run('commitWormFarmPuzzle(gameMode)'),"busy","no second debit after the job exists");
assert.equal(run('collectWormFarmJob(farmState.poultry.wormJob.readyAt-1)'),"busy");
assert.equal(run('collectWormFarmJob(farmState.poultry.wormJob.readyAt,true)'),"busy","Ellie cannot claim the player's batch");
visible="farm";state.poultry.wormJob.readyAt=1;
state.seeds.carrot=90;
assert.equal(run('runWormFarmAction("worm-collect")'),"full");assert.equal(boards,1);
state.seeds.carrot=30;
assert.equal(run('runWormFarmAction("worm-collect")'),"board");
assert.equal(ctx.gameMode,"worm-collect");assert.equal(boards,2);
assert.equal(run('wormFarmMatchRule(gameMode).kinds[0]'),"worm-worm");
const firstJob=state.poultry.wormJob;
state.poultry.wormJob={readyAt:1,ellie:true};
assert.equal(run('commitWormFarmPuzzle(gameMode)'),"unavailable","do not collect a replacement job from a stale board");
state.poultry.wormJob=firstJob;
fail=true;
assert.equal(run('commitWormFarmPuzzle(gameMode)'),"save");
assert.equal(state.poultry.wormJob,firstJob);assert.equal(state.poultry.items.worm,0);
fail=false;
assert.equal(run('commitWormFarmPuzzle(gameMode)'),"ok");
assert.equal(state.poultry.items.worm,10);assert.equal(state.poultry.wormJob,undefined);
const before=writes;
skills.wormTime=20;
assert.equal(run('startWormFarmJob("grapes",1000,true)'),"ok");
assert.equal(state.harvestInventory.grapes,0);assert.equal(state.poultry.wormJob.readyAt,49_000);
assert.equal(state.poultry.wormJob.ellie,true);assert.equal(writes,before,"batch sim core does not persist");
assert.equal(run('collectWormFarmJob(49_000,true)'),"ok");assert.equal(state.poultry.items.worm,20);assert.equal(writes,before);
skills.wormTime=150;assert.equal(run('wormFarmJobDuration()'),6_000);
skills.directWormStart=skills.directWormCollect=1;visible="farm";
assert.equal(run('runWormFarmAction("worm-start","carrot")'),"ok");assert.equal(boards,2);
state.poultry.wormJob.readyAt=1;
assert.equal(run('runWormFarmAction("worm-collect")'),"ok");
assert.equal(state.poultry.items.worm,30);assert.equal(writes,before+2);assert.equal(boards,2);
console.log("Worm farm: one timed job, two puzzle rewards, safe retry/rollback, inventory guards, Ellie job ownership, and direct skills.");
