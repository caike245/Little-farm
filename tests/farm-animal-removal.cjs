const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const read=name=>fs.readFileSync("src/"+name+".js","utf8");
const run=script=>vm.runInContext(script,context);
const context=vm.createContext({structuredClone});
run([
  read("farm-gold"),read("farm-poultry-state"),
  read("farm-house-and-storage").split("function inventoryBatchAllowance(")[0],
  read("farm-poultry").split("function poultryShopCard(")[0],
  read("farm-livestock").split("function livestockPuzzleBlock(")[0],
  `
  const language="pt-BR",CLEANUP_PHASES=10,CROP_BY_ID={},document={getElementById:()=>({classList:{contains:()=>false}})};
  const window={LittleFarmProfileUid:"test",LittleFarmCanPlay:()=>true,LittleFarmWorld:{hasPoultryBuilding:()=>owned}};
  let save=true,writes=0,owned=true,browse=false;
  const shopBrowseOnly=()=>browse,persistFarmState=()=>{writes++;return save;},updateFarmScreen=()=>{};
  const farmCookingCount=n=>Number.isSafeInteger(n)&&n>=0?n:0;
  const farmState={coins:10,phase:11,houseLevel:0,seeds:{},harvestInventory:{},poultry:normalizePoultry({
    flock:[0,900,400],henYield:[0,2,1],henGolden:[false,true,false],henGoldenYield:[0,1,0],
    cows:[{readyAt:700,amount:2,gold:1},{readyAt:600,amount:3}],incubation:[1000],items:{egg:5,milk:4}
  })};
  `
].join("\n"));
assert.equal(run('livestockRemovalPlan("coop",0).fee'),50);
assert.equal(run('livestockRemovalPlan("coop",1).fee'),50);
assert.equal(run('livestockRemovalPlan("barn",0).fee'),50);
assert.equal(run('livestockRemovalPlan("mill",0)'),null);
assert.equal(run('livestockRemovalPlan("coop",0.7)'),null);
assert.equal(run('let plan=livestockRemovalPlan("coop",1);writes'),0);
assert.equal(run('removeLivestockAnimal(plan)'),"poor");
assert.equal(run('farmState.coins=210;farmState.seeds={a:80};removeLivestockAnimal(plan)'),"inventory");
assert.equal(run('farmState.seeds={};browse=true;removeLivestockAnimal(plan)'),"unavailable");
assert.equal(run('browse=false;owned=false;removeLivestockAnimal(plan)'),"unavailable");
assert.equal(run('owned=true;window.LittleFarmProfileUid="other";removeLivestockAnimal(plan)'),"unavailable");
assert.equal(run('writes'),0);
assert.equal(run('window.LittleFarmProfileUid="test";save=false;removeLivestockAnimal(plan)'),"save");
assert.equal(run('farmState.coins'),210);
assert.equal(run('farmState.poultry.flock.join()'),"0,900,400");
assert.equal(run('farmState.poultry.stored'),undefined);
assert.equal(run('save=true;removeLivestockAnimal(plan)'),"unavailable");
assert.equal(run('plan=livestockRemovalPlan("coop",1);removeLivestockAnimal(plan)'),"ok");
assert.equal(run('removeLivestockAnimal(plan)'),"unavailable");
assert.equal(run('farmState.coins'),160);
assert.equal(run('farmState.poultry.flock.join()'),"0,400");
assert.equal(run('farmState.poultry.henGolden.join()'),"false,false");
assert.equal(run('farmState.poultry.incubation.join()'),"1000");
assert.equal(run('removeLivestockAnimal(livestockRemovalPlan("barn",0))'),"ok");
assert.equal(run('farmState.coins'),110);
assert.equal(run('farmState.poultry.cows.map(c=>[c.readyAt,c.amount]).join()'),"600,3");
assert.equal(run('inventoryQuantity()'),4);
assert.equal(run('writes'),3);
assert.equal(run('farmState.poultry=normalizePoultry(JSON.parse(JSON.stringify(farmState.poultry)));let [henId,cowId]=Object.keys(farmState.poultry.stored);farmState.poultry.stored[henId].golden'),true);
assert.equal(run('storedLivestockSalePrice(farmState.poultry.stored[henId])'),1000);
assert.equal(run('storedLivestockSalePrice({kind:"hen"})'),100);
assert.equal(run('let cow=farmState.poultry.stored[cowId];owned=false;placeStoredLivestock(cowId,cow)'),"noBarn");
assert.equal(run('owned=true;save=false;placeStoredLivestock(cowId,cow)'),"save");
assert.equal(run('placeStoredLivestock(cowId,cow)'),"unavailable");
assert.equal(run('save=true;placeStoredLivestock(cowId,farmState.poultry.stored[cowId])'),"ok");
assert.equal(run('placeStoredLivestock(henId,farmState.poultry.stored[henId])'),"ok");
assert.equal(run('farmState.poultry.henGolden.at(-1)'),true);
assert.equal(run('farmState.poultry.flock.at(-1)'),900);
assert.equal(run('farmState.poultry.henGoldenYield.at(-1)'),1);
assert.equal(run('farmState.poultry.cows.at(-1).gold'),1);
assert.equal(run('farmState.poultry.stored'),undefined);
assert.equal(run('inventoryQuantity()'),2);
assert.equal(run('farmState.coins'),110);
console.log("Animal transfer: 50 coins per animal, capacity and funds checked, no charge to return, gold and pending output preserved, atomic rollback.");
