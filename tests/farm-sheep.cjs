const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const read=name=>fs.readFileSync("src/"+name+".js","utf8");
const scope=vm.createContext({structuredClone,Date:{now:()=>2_000_000_000_000}});
const run=code=>vm.runInContext(code,scope);
run([
  read("farm-gold"),read("farm-poultry-state"),
  read("farm-poultry").split("function poultryShopCard(")[0],
  read("farm-livestock").split("function renderLivestockShopCard(")[0],read("farm-sheep"),
  `
  const CLEANUP_PHASES=10,language="pt-BR",levelFromXp=x=>x;
  const document={getElementById:()=>({classList:{contains:()=>false}})};
  let owned=false,auth=true,allowSave=true,extra=0,speed=0,space=50,writes=0;
  const window={LittleFarmCanPlay:()=>auth,LittleFarmProfileUid:"profile",LittleFarmWorld:{hasPoultryBuilding:type=>owned&&type==="sheepfold"}};
  const farmCookingCount=n=>Number.isSafeInteger(n)&&n>=0?n:0;
  const inventoryStock=(kind,id)=>farmState.harvestInventory[id]||0;
  const inventorySpaceFor=()=>space;
  const inventoryCanApply=changes=>changes.reduce((sum,[, ,qty])=>sum+qty,0)<=space;
  const updateFarmScreen=()=>{},persistFarmState=()=>{writes++;return allowSave;};
  const farmSheepWoolBonus=()=>extra,farmSheepWoolTimeReduction=()=>speed;
  const farmSkillLevel=id=>id==="directFeed"?1:0;
  let gameMode="cleanup",pendingPoultryPuzzle=null,finished=false,resultWon=false,quitRun=false;
  const shopBrowseOnly=()=>gameMode!=="cleanup",missionComplete=()=>true;
  const farmState={phase:11,xp:24,coins:20_000,harvestInventory:{hay:3},poultry:normalizePoultry({})};
  const prepare=()=>{gameMode="feed-sheep";pendingPoultryPuzzle={mode:gameMode,state:farmState,uid:window.LittleFarmProfileUid};};
  `
].join("\n"));
const n=2_000_000_000_000;
assert.equal(run("POULTRY_BUILDINGS.sheepfold.price"),10000);
assert.equal(run("POULTRY_BUILDINGS.sheepfold.level"),25);
assert.equal(run("buyFarmSheep()"),"level");
assert.equal(run("farmState.xp=25;buyFarmSheep()"),"noSheepfold");
assert.equal(run("owned=true;allowSave=false;buyFarmSheep()"),"save");
assert.equal(run("farmState.coins"),20000);
assert.equal(run("farmSheepFlock().length"),0);
assert.equal(run("allowSave=true;Array.from({length:5},buyFarmSheep).join()"),"ok,ok,ok,ok,ok");
assert.equal(run("farmState.coins"),15000);
assert.equal(run("buyFarmSheep()"),"sheepFull");
assert.equal(run('livestockDirectFeedingActive("feed-sheep")'),false);
assert.equal(run('livestockPuzzleBlock("feed-sheep")'),null);
assert.equal(run('prepare();finished=true;livestockPuzzleCommit("feed-sheep")'),"unavailable");
assert.equal(run("farmState.harvestInventory.hay"),3);
assert.equal(run('resultWon=true;allowSave=false;livestockPuzzleCommit("feed-sheep")'),"save");
assert.equal(run("farmState.harvestInventory.hay"),3);
assert.equal(run("farmSheepFlock().every(o=>o.readyAt===0)"),true);
assert.equal(run('allowSave=true;Math.random=()=>.99999;livestockPuzzleCommit("feed-sheep")'),"ok");
assert.equal(run("farmState.harvestInventory.hay"),2);
assert.equal(run("farmState.poultry.sheep.every(o=>o.amount===5&&o.readyAt===Date.now()+30*60_000)"),true);
assert.equal(run('livestockPuzzleCommit("feed-sheep")'),"waiting");
assert.equal(run(`gameMode="cleanup";collectSheepWool(${n+29*60_000})`),"unavailable");
assert.equal(run(`space=24;collectSheepWool(${n+30*60_000})`),"inventory");
assert.equal(run(`space=30;allowSave=false;collectSheepWool(${n+30*60_000})`),"save");
assert.equal(run(`sheepReadyWool(${n+30*60_000}).amount`),25);
assert.equal(run(`allowSave=true;collectSheepWool(${n+30*60_000})`),"ok");
assert.equal(run("farmState.poultry.items.wool"),25);
assert.equal(run(`collectSheepWool(${n+30*60_000})`),"unavailable");
assert.equal(run('extra=1.1;speed=.012;Math.random=()=>0;prepare();livestockPuzzleCommit("feed-sheep")'),"ok");
assert.equal(run("farmState.poultry.sheepCarry"),5000,"five sheep each add 0.1 fractional wool");
assert.equal(run("farmSheepFlock().every(o=>o.amount===2&&o.gold===2&&o.readyAt===Date.now()+1778400)"),true);
assert.equal(run('JSON.stringify(normalizePoultry(farmState.poultry).sheep)===JSON.stringify(farmState.poultry.sheep)'),true);
assert.equal(run("normalizePoultry(farmState.poultry).items.wool"),25);
assert.equal(run(`gameMode="cleanup";collectSheepWool(${n+30*60_000})`),"gold");
assert.equal(run('farmState.goldenInventory["wool:"]'),10);
assert.equal(run("farmState.poultry.items.wool"),25);
assert.equal(run("typeof normalizePoultry({sheepCarry:-10}).sheepCarry"),"undefined");
assert.equal(run('auth=false;livestockPuzzleBlock("feed-sheep")'),"unavailable");
console.log("Sheepfold: prices, level and capacity; Match 3 only feeds on win, 1 hay for flock, 30min persisted output, full bag and rollback, wool bonus and gold.");
assert.equal(run(`(()=>{const a={},b={},c={};return chooseSheepStep({edges:[a,b,c]},c,new Set([a]),()=>0)===b;})()`),true,
  "walking favors an unoccupied route instead of immediately doubling back");
assert.equal(run(`(()=>{const a={};return chooseSheepStep({edges:[a]},null,new Set([a]),()=>0);})()`),null,
  "sheep graze where they are when another sheep has reserved the only destination");
assert.equal(run(`chooseSheepStep({edges:[]},null,new Set(),()=>0)`),null,"blocked pasture permits stationary grazing");
console.log("Sheep roaming: safe adjacent destinations only, group spacing, no movement needed to graze.");

const ga=(source)=>run(source);
ga('const inventoryFree=()=>space; auth=true; farmState.xp=25; farmState.poultry=normalizePoultry({}); owned=false; space=1;');
for(const [kind,building,price] of [["hen","coop",1000],["cow","barn",5000],["sheep","sheepfold",10000]]){
  assert.equal(ga('farmState.poultry=normalizePoultry({}); addFarmGoldenAnimal("'+kind+'")'),true);
  ga('farmState.poultry=normalizePoultry(JSON.parse(JSON.stringify(farmState.poultry)));');
  assert.equal(ga('Object.values(farmState.poultry.stored)[0].golden'),true);
  assert.equal(ga('storedLivestockSalePrice(Object.values(farmState.poultry.stored)[0])'),price);
  ga('window.LittleFarmWorld.hasPoultryBuilding=k=>k==="'+building+'";');
  assert.equal(ga('placeStoredLivestock(...Object.entries(farmState.poultry.stored)[0])'),"ok");
  assert.equal(ga('livestockRemovalPlan("'+building+'",0).golden'),true);
  assert.equal(ga('removeLivestockAnimal(livestockRemovalPlan("'+building+'",0))'),"ok");
  assert.equal(ga('Object.values(farmState.poultry.stored)[0].golden'),true);
  ga('window.LittleFarmWorld.hasPoultryBuilding=()=>false;');
}
assert.equal(ga('space=0;addFarmGoldenAnimal("sheep")'),false);
assert.equal(ga('space=1;farmState.xp=24;addFarmGoldenAnimal("sheep")'),false);
console.log("Golden animals: capacity and level guards, reload, place, remove, 10x market value checked for all three.");
