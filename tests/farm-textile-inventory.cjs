const {strict:assert}=require("node:assert");
const vm=require("node:vm"),fs=require("node:fs");
const state={houseLevel:0,wood:0,seeds:{},harvestInventory:{},cookedInventory:{},
  poultry:{items:{wool:10,"thread-white":12,"thread-purple":4}},goldenInventory:{"wool:":2,"thread:thread-white":1,"thread:thread-orange":5}};
const scope=vm.createContext({farmState:state,language:"pt-BR",CROP_BY_ID:{},CROP_CATALOG:[],FARM_RECIPES:[],farmCookingCount:n=>n||0});
const run=s=>vm.runInContext(s,scope);
for(const module of ["farm-textile-items","farm-house-and-storage","farm-gold","farm-poultry-state"])
  run(fs.readFileSync("src/"+module+".js","utf8"));
assert.equal(run("inventoryStock('wool')"),10);
assert.equal(run("inventoryStock('thread','thread-white')"),12);
assert.equal(run("inventoryQuantity()"),7,"wool, individual colors, golden types and stacked white thread use separate slots");
assert.equal(run("farmWoolItem().name"),"Lã");
assert.equal(run("farmThreadItem('thread-purple').name"),"Linha roxa");
assert.equal(run("farmThreadItem('thread-puce')"),null);
assert.equal(run("farmGoldItemInfo('wool').price"),450);
assert.equal(run("farmGoldItemInfo('thread','thread-white').price"),600);
assert.equal(run("normalizePoultry(farmState.poultry).items.wool"),10);
assert.equal(run("normalizePoultry(farmState.poultry).items['thread-purple']"),4);
assert.equal(run("normalizeFarmGold(farmState.goldenInventory)['thread:thread-white']"),1);
assert.equal(run("normalizeFarmGold(farmState.goldenInventory)['thread:thread-orange']"),undefined);
(async()=>{
  const {packFarmSnapshot,unpackFarmSave,farmSavePatch}=await import("../src/farm-realtime.mjs");
  const prev=packFarmSnapshot(JSON.stringify({progress:{poultry:{items:{wool:10}},coins:50000},world:null}));
  const next=packFarmSnapshot(JSON.stringify({progress:{poultry:{items:{wool:9},textile:{loom:{purchased:true,position:0,job:{readyAt:123,id:"thread-white",count:1}}}},coins:50000},world:null}));
  const {snapshot}=unpackFarmSave({...next,version:1,revision:3});
  assert.equal(JSON.parse(snapshot).progress.poultry.textile.loom.job.readyAt,123);
  assert.deepEqual(Object.keys(farmSavePatch(prev,next,3)).sort(),["progress/poultry","revision","updatedAt"]);
  console.log("Textile inventory and compact owner-save round trip passed.");
})().catch(e=>{console.error(e);process.exit(1)});
