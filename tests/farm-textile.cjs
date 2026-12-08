const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const read=name=>fs.readFileSync("src/"+name+".js","utf8");
let allowSave=true,writes=0,reduction=0,chance=0,goal=true;
const state={coins:3200,xp:24,phase:11,houseLevel:0,stove:{purchased:true,position:22},
  poultry:{items:{wool:2},stored:{}},goldenInventory:{"wool:":1,"produce:carrot":1},
  seeds:{},harvestInventory:{strawberry:1,grape:1,watermelon:1,carrot:1},wood:0,cookedInventory:{}};
const env=vm.createContext({
  farmState:state,language:"pt-BR",shopBrowseOnly:()=>false,interiorCanOpen:()=>true,
  window:{LittleFarmCanPlay:()=>true,LittleFarmProfileUid:"a",addEventListener(){}},
  document:{querySelector:()=>null,getElementById:()=>({classList:{contains:()=>false}})},
  farmCookingCanPlay:()=>true,levelFromXp:xp=>xp,CLEANUP_PHASES:10,
  houseRoom:{hidden:false},housePlacing:false,gameMode:"loom-spin",finished:true,resultWon:true,quitRun:false,
  pendingPoultryPuzzle:null,missionComplete:()=>goal,puzzleScreen:{classList:{contains:()=>false}},structuredClone,
  persistFarmState(){writes++;return allowSave;},updateFarmScreen(){},
  farmThreadTimeReduction:()=>reduction,farmThreadDoubleChance:()=>chance,
  CROP_BY_ID:{strawberry:{id:"strawberry",category:"fruit"},grape:{id:"grape",category:"fruit"},watermelon:{id:"watermelon",category:"fruit"},
    carrot:{id:"carrot",category:"vegetable"},"wood-tree":{id:"wood-tree",category:"wood"}}
});
for(const file of ["farm-textile-items","farm-gold","farm-house-and-storage","farm-interior-layout","farm-poultry","farm-textile"])
  vm.runInContext(read(file),env);
const editor=read("farm-interior");
vm.runInContext(editor.slice(editor.indexOf("function houseFurnitureKinds("),editor.indexOf("function houseFurnitureDraft(")),env);
const run=src=>vm.runInContext(src,env);
const won=(mode,key,now=1000)=>{
  env.gameMode=mode;env.pendingPoultryPuzzle={mode,key,state,uid:"a"};
  return run('commitTextilePuzzle(gameMode,'+now+')');
};
assert.equal(run('purchaseTextile("loom")'),"level");
state.xp=25;allowSave=false;
assert.equal(run('purchaseTextile("loom")'),"save");
assert.equal(state.coins,3200);assert.equal(state.poultry.textile,undefined);
allowSave=true;
assert.equal(run('purchaseTextile("loom")'),"ok");assert.equal(state.coins,1200);
assert.equal(run('purchaseTextile("basin")'),"ok");assert.equal(state.coins,700);
assert.equal(run('houseFurnitureFits("loom",22)'),false,"stove footprint blocks loom");
assert.equal(run('houseFurnitureFits("loom",0)'),false,"broken floor blocks loom");
assert.equal(run('houseFurnitureFits("loom",25)'),true);
assert.equal(run('houseFurnitureFits("basin",49)'),false,"right edge never wraps");
state.poultry.textile.loom.position=25;
assert.equal(run('houseFurnitureFits("basin",35)'),false,"loom footprint blocks basin");
assert.equal(run('houseFurnitureFits("basin",45)'),true);
state.poultry.textile.basin.position=45;
goal=false;assert.equal(won("loom-spin","normal"),"unavailable");assert.equal(state.poultry.items.wool,2);
goal=true;allowSave=false;assert.equal(won("loom-spin","normal"),"save");
assert.equal(state.poultry.items.wool,2);assert.equal(state.poultry.textile.loom.job,null);
allowSave=true;
assert.equal(won("loom-spin","normal"),"ok");assert.equal(state.poultry.items.wool,1);
assert.equal(state.poultry.textile.loom.job.readyAt,541000);
assert.equal(run('collectFarmTextile("loom",540999)'),"wait");
assert.equal(run('collectFarmTextile("loom",541000)'),"ok");
assert.equal(state.poultry.items["thread-white"],1);
assert.equal(run('textileRecipe("basin","wood-tree")'),null,"wood is not a dye");
assert.equal(won("basin-dye","strawberry"),"ok");
assert.equal(state.harvestInventory.strawberry,0);assert.equal(state.poultry.items["thread-white"],0);
assert.equal(state.poultry.textile.basin.job.readyAt,301000);
assert.equal(run('collectFarmTextile("basin",301000)'),"ok");
assert.equal(state.poultry.items["thread-red"],1);
state.poultry.items["thread-white"]=1;
assert.equal(won("basin-dye","watermelon"),"ok");
assert.equal(state.harvestInventory.watermelon,0);
assert.equal(run('collectFarmTextile("basin",301000)'),"ok");
assert.equal(state.poultry.items["thread-pink"],1);
state.poultry.items["thread-white"]=1;
assert.equal(won("basin-dye","carrot"),"ok","ordinary vegetables are accepted as pigment");
assert.equal(state.harvestInventory.carrot,0);
assert.equal(run('collectFarmTextile("basin",301000)'),"ok");
assert.equal(state.poultry.items["thread-orange"],1);
reduction=.5;chance=1;
assert.equal(won("loom-spin","gold"),"ok");assert.equal(state.goldenInventory["wool:"],0);
assert.equal(state.poultry.textile.loom.job.readyAt,271000);
assert.equal(state.poultry.textile.loom.job.count,2);
state.seeds.carrot=100;
assert.equal(run('collectFarmTextile("loom",271000)'),"full");
assert.equal(state.goldenInventory["thread:thread-white"],undefined);
state.seeds.carrot=0;allowSave=false;
assert.equal(run('collectFarmTextile("loom",271000)'),"save");
assert.equal(state.goldenInventory["thread:thread-white"],undefined);
assert.equal(state.poultry.textile.loom.job.gold,true);
allowSave=true;
assert.equal(run('collectFarmTextile("loom",271000)'),"ok");
assert.equal(state.goldenInventory["thread:thread-white"],2);
assert.equal(state.poultry.items["thread-white"],0,"gold wool is never converted to regular thread");
state.poultry.items["thread-white"]=1;
assert.equal(won("basin-dye","gold:carrot"),"ok");
assert.equal(state.goldenInventory["produce:carrot"],0);
assert.equal(state.poultry.textile.basin.job.count,1,"loom yield does not affect dye basin");
assert.equal(run('collectFarmTextile("basin",301000)'),"ok");
assert.equal(state.goldenInventory["thread:thread-white"],3);
assert.equal(run('normalizeFarmTextile({loom:{purchased:true,position:79,job:{id:"thread-white",readyAt:9e9,count:2}}},100).loom.position'),null);
assert.equal(run('normalizeFarmTextile({loom:{purchased:true,position:25,job:{id:"thread-white",readyAt:9e9,count:2}}},100).loom.job.readyAt'),540100);
assert.equal(run('normalizeFarmTextile({basin:{purchased:true,position:45,job:{id:"thread-red",readyAt:999,gold:true}}},100).basin.job'),null);
assert.equal(run('normalizeFarmTextile({basin:{purchased:true,position:45,job:{id:"thread-pink",readyAt:999}}},100).basin.job.id'),"thread-pink","existing jobs keep their original color");
const cropCode=read("00-config-and-sprite-data");
vm.runInContext(cropCode.slice(cropCode.indexOf("const SEED_UNLOCK_INTERVAL"),cropCode.indexOf("const FRUIT_STAGE_SPRITES")),env);
const catalog=JSON.parse(run('JSON.stringify(CROP_CATALOG.map(crop=>[crop.id,textileDyeFor(crop)]))'));
assert.equal(catalog.length,24);
assert.equal(catalog.filter(([,dye])=>dye).length,23);
assert.equal(new Set(catalog.map(([,dye])=>dye).filter(Boolean)).size,15);
for(const [,dye] of catalog)if(dye){
  const path=run('farmThreadItem('+JSON.stringify(dye)+').art');
  assert.ok(fs.statSync(path).size>1000,path);
}
assert.ok(writes>4);
console.log("Textile: purchase and overlap, normal and golden recipes, puzzle-only debit, save rollback, timer/yield skills, capacity and reload.");
