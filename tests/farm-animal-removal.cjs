const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const read=name=>fs.readFileSync("src/"+name+".js","utf8");
const run=script=>vm.runInContext(script,context);
const context=vm.createContext({structuredClone});
run([
  read("farm-gold"),read("farm-poultry-state"),
  read("farm-poultry").split("function poultryShopCard(")[0],
  read("farm-livestock").split("function livestockPuzzleBlock(")[0],
  `
  const language="pt-BR",CLEANUP_PHASES=10,document={getElementById:()=>({classList:{contains:()=>false}})};
  const window={LittleFarmProfileUid:"test",LittleFarmCanPlay:()=>true,LittleFarmWorld:{hasPoultryBuilding:()=>owned}};
  let save=true,writes=0,owned=true,browse=false;
  const shopBrowseOnly=()=>browse,persistFarmState=()=>{writes++;return save;},updateFarmScreen=()=>{};
  const farmState={coins:10,phase:11,harvestInventory:{hay:3},poultry:{
    flock:[0,900,400],henYield:[0,2,1],henGolden:[false,true,false],henGoldenYield:[0,1,0],
    cows:[{readyAt:700,amount:2},{readyAt:600,amount:3}],incubation:[1000],items:{egg:5,milk:4}
  }};
  `
].join("\n"));
assert.equal(run('livestockRemovalPlan("coop",0).refund'),50);
assert.equal(run('livestockRemovalPlan("coop",1).refund'),500);
assert.equal(run('livestockRemovalPlan("barn",0).refund'),250);
assert.equal(run('livestockRemovalPlan("mill",0)'),null);
assert.equal(run('livestockRemovalPlan("coop",0.7)'),null);
assert.equal(run('let plan=livestockRemovalPlan("coop",1);writes'),0);
assert.equal(run('browse=true;removeLivestockAnimal(plan)'),"unavailable");
assert.equal(run('browse=false;owned=false;removeLivestockAnimal(plan)'),"unavailable");
assert.equal(run('owned=true;window.LittleFarmProfileUid="other";removeLivestockAnimal(plan)'),"unavailable");
assert.equal(run('window.LittleFarmProfileUid="test";save=false;removeLivestockAnimal(plan)'),"save");
assert.equal(run('farmState.coins'),10);
assert.equal(run('farmState.poultry.flock.join()'),"0,900,400");
assert.equal(run('save=true;removeLivestockAnimal(plan)'),"unavailable");
assert.equal(run('plan=livestockRemovalPlan("coop",1);removeLivestockAnimal(plan)'),"ok");
assert.equal(run('removeLivestockAnimal(plan)'),"unavailable");
assert.equal(run('farmState.coins'),510);
assert.equal(run('farmState.poultry.flock.join()'),"0,400");
assert.equal(run('farmState.poultry.henYield.join()'),"0,1");
assert.equal(run('farmState.poultry.henGolden.join()'),"false,false");
assert.equal(run('farmState.poultry.henGoldenYield.join()'),"0,0");
assert.equal(run('farmState.poultry.incubation.join()'),"1000");
assert.equal(run('farmState.poultry.items.egg'),5);
assert.equal(run('removeLivestockAnimal(livestockRemovalPlan("barn",0))'),"ok");
assert.equal(run('farmState.coins'),760);
assert.equal(run('farmState.poultry.cows.map(c=>[c.readyAt,c.amount]).join()'),"600,3");
assert.equal(run('farmState.poultry.items.milk'),4);
assert.equal(run('writes'),3);
console.log("Animal removal: exact refunds, individual production discarded, other animals/items preserved, stale confirmation rejected, one save per attempt and rollback.");
