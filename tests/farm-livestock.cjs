const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const read=name=>fs.readFileSync("src/"+name+".js","utf8");
let now=2_000_000_000_000;const ctx=vm.createContext({structuredClone,Date:{now:()=>now}});
const run=script=>vm.runInContext(script,ctx);
run([
  read("farm-gold"),read("farm-poultry-state"),
  read("farm-house-and-storage").split("function inventoryBatchAllowance(")[0],
  read("farm-poultry").split("function renderPoultryBuildingCards(")[0].split("function renderPoultryBuildingCards")[0].split("function renderPoultryShopCard(")[0],
  read("farm-livestock").split("function renderLivestockShopCard(")[0],
  `
  const CLEANUP_PHASES=10,CROP_BY_ID={corn:{category:"vegetable"},hay:{category:"vegetable"},wheat:{category:"vegetable"},sugarcane:{category:"vegetable"}};
  const language="pt-BR",levelFromXp=xp=>xp,document={getElementById:()=>({classList:{contains:()=>false}})};
  const window={LittleFarmCanPlay:()=>true,LittleFarmProfileUid:"farm",LittleFarmWorld:{hasPoultryBuilding:()=>true}};
  const farmCookingCount=n=>Number.isSafeInteger(n)&&n>=0?n:0;
  let writes=0,gameMode="cleanup",pendingPoultryPuzzle=null,finished=false,resultWon=false,quitRun=false,save=true;
  const missionComplete=()=>true,shopBrowseOnly=()=>gameMode!=="cleanup",persistFarmState=()=>{writes++;return save;},updateFarmScreen=()=>{};
  const farmState={phase:11,xp:20,coins:2000,seeds:{},houseLevel:0,harvestInventory:{corn:2,hay:2,wheat:8},poultry:normalizePoultry({flock:[0,0]})};
  function prepare(mode){gameMode=mode;pendingPoultryPuzzle={mode,state:farmState,uid:"farm"};}
  Math.random=()=>.99999;
  `
].join("\n"));
assert.equal(run("POULTRY_BUILDINGS.mill.price"),150);
assert.equal(run('livestockText("mill")'), "Moinho");
assert.equal(run('livestockArt("mill")'), "assets/farm-painted/windmill.png");
assert.equal(run("POULTRY_BUILDINGS.mill.level"), 18);
assert.equal(run("POULTRY_BUILDINGS.barn.level"),20);
assert.equal(run("buyLivestockCow()"),"ok");assert.equal(run("buyLivestockCow()"),"ok");
assert.equal(run("farmState.coins"),1000);
assert.equal(run("livestockReadyMilk()"),0);
assert.equal(run("poultryReadyEggs()"),0);
assert.equal(run('prepare("mill-feed");livestockPuzzleCommit("mill-feed")'),"unavailable");
assert.equal(run("farmState.harvestInventory.corn"),2);
assert.equal(run('finished=resultWon=true;save=false;livestockPuzzleCommit("mill-feed")'),"save");
assert.equal(run("farmState.harvestInventory.corn"),2);assert.equal(run("farmState.poultry.items.feed"),0);
assert.equal(run('save=true;livestockPuzzleCommit("mill-feed")'),"ok");
assert.equal(run("farmState.harvestInventory.corn"),1);assert.equal(run("farmState.poultry.items.feed"),5);
assert.equal(run('prepare("feed-hens");livestockPuzzleCommit("feed-hens")'),"ok");
assert.equal(run("farmState.poultry.items.feed"),4);
assert.equal(run("farmState.poultry.flock[0]-Date.now()"),1440000);
assert.equal(run("poultryReadyEggs(Date.now()+1440000)"),4);
assert.equal(run('livestockPuzzleCommit("feed-hens")'),"waiting");
assert.equal(run('prepare("feed-cows");save=false;livestockPuzzleCommit("feed-cows")'),"save");
assert.equal(run("farmState.harvestInventory.hay"),2);assert.equal(run("farmState.poultry.cows[0].readyAt"),0);
assert.equal(run('save=true;livestockPuzzleCommit("feed-cows")'),"ok");
assert.equal(run("farmState.harvestInventory.hay"),1);
assert.equal(run("livestockReadyMilk(Date.now()+1440000)"),0);
assert.equal(run("livestockReadyMilk(Date.now()+1500000)"),6);
now+=1500000;
assert.equal(run('prepare("collect-milk");resultWon=false;livestockPuzzleCommit("collect-milk")'),"unavailable");
assert.equal(run("livestockReadyMilk()"),6);
assert.equal(run('resultWon=true;farmState.seeds={a:100};livestockPuzzleCommit("collect-milk")'),"inventory");
assert.equal(run("livestockReadyMilk()"),6);
assert.equal(run('farmState.seeds={};livestockPuzzleCommit("collect-milk")'),"ok");
assert.equal(run("farmState.poultry.items.milk"),6);
assert.equal(run("livestockReadyMilk(Date.now()+1500000)"),0);
assert.equal(run("commitPoultryEggCollection()"),"ok");
assert.equal(run("farmState.poultry.items.egg"),4);
assert.equal(run("poultryReadyEggs()"),0);
assert.equal(run("normalizePoultry({flock:[1,0],henYield:[2,99],items:{feed:7,milk:8}}).henYield.join()"),"2,0");
assert.equal(run("LIVESTOCK_MILK_PRICE"),100);assert.equal(run("POULTRY_EGG_PRICE"),33);
assert.equal(run('livestockPuzzleBlock("mill-flour")'),"level");
assert.equal(run('farmState.xp=25;farmState.harvestInventory.wheat=3;livestockPuzzleBlock("mill-flour")'),"noWheat");
assert.equal(run('farmState.harvestInventory.wheat=8;prepare("mill-flour");resultWon=false;livestockPuzzleCommit("mill-flour")'),"unavailable");
assert.equal(run('resultWon=true;save=false;livestockPuzzleCommit("mill-flour")'),"save");
assert.equal(run("farmState.harvestInventory.wheat"),8);
assert.equal(run('inventoryStock("flour")'),0);
assert.equal(run('save=true;livestockPuzzleCommit("mill-flour")'),"ok");
assert.equal(run("farmState.harvestInventory.wheat"),4);
assert.equal(run('inventoryStock("flour")'),6);
assert.equal(run('Math.random=()=>0;prepare("mill-flour");livestockPuzzleCommit("mill-flour")'),"gold");
assert.equal(run('inventoryStock("flour")'),6);
assert.equal(run('farmGoldStock("flour")'),4);
assert.equal(run("farmState.harvestInventory.wheat"),0);
assert.equal(run("normalizePoultry(JSON.parse(JSON.stringify(farmState.poultry))).items.flour"),6);
console.log("Livestock transactions: one ration/hay per building, win-only, rollback, instant 3–5 bags, timed yields, sale prices and legacy-save normalization.");

// Same roll: 5% produces a golden egg only for the golden hen.
run('farmState.poultry.flock=[0,0];farmState.poultry.henGolden=[false,true];farmState.poultry.items.feed=1;Math.random=()=>.05;prepare("feed-hens")');
assert.equal(run('livestockPuzzleCommit("feed-hens")'),"ok");
assert.deepEqual(Array.from(run('farmState.poultry.henGoldenYield')),[0,1]);
run('gameMode="cleanup"');
assert.equal(run('commitPoultryEggCollection(Date.now()+POULTRY_LAY_MS)'),"gold");
assert.equal(run('farmGoldStock("egg")'),1);

// The mill and cane unlock together. The sugar recipe is atomic and has inclusive 1–2 output.
run('farmState.xp=17;farmState.harvestInventory.sugarcane=3;prepare("mill-sugar")');
assert.equal(run('livestockPuzzleBlock("mill-sugar")'),"level");
assert.equal(run('farmState.xp=18;livestockPuzzleBlock("mill-sugar")'),null);
assert.equal(run('resultWon=false;livestockPuzzleCommit("mill-sugar")'),"unavailable");
assert.equal(run('farmState.harvestInventory.sugarcane'),3);
assert.equal(run('resultWon=true;Math.random=()=>.25;save=false;livestockPuzzleCommit("mill-sugar")'),"save");
assert.equal(run('farmState.harvestInventory.sugarcane'),3);
assert.equal(run('inventoryStock("sugar")'),0);
const priorSugarWrites=run("writes");
assert.equal(run('save=true;livestockPuzzleCommit("mill-sugar")'),"ok");
assert.equal(run("writes"),priorSugarWrites+1);
assert.equal(run('farmState.harvestInventory.sugarcane'),2);
assert.equal(run('inventoryStock("sugar")'),1);
assert.equal(run('Math.random=()=>.999;livestockPuzzleCommit("mill-sugar")'),"ok");
assert.equal(run('farmState.harvestInventory.sugarcane'),1);
assert.equal(run('inventoryStock("sugar")'),3);
assert.equal(run('Math.random=()=>0;livestockPuzzleCommit("mill-sugar")'),"gold");
assert.equal(run('farmGoldStock("sugar")'),1);
assert.equal(run('livestockPuzzleBlock("mill-sugar")'),"noCane");
assert.equal(run("normalizePoultry(JSON.parse(JSON.stringify(farmState.poultry))).items.sugar"),3);
assert.equal(run("normalizePoultry({items:{sugar:-5}}).items.sugar"),0);
console.log("Sugar mill: exact cane cost, both output endpoints, one save, rollback, gold and normalization.");

run(`function farmSkillLevel(id){return id==="itemTime"?20:0}
function farmSkillRoll(id){return id==="extraEgg"||id==="extraMilk"}
Object.assign(farmState.poultry,normalizePoultry({flock:[0,0],cows:[{readyAt:0}],items:{feed:1,egg:1}}));
farmState.harvestInventory.hay=1;farmState.xp=20;Math.random=()=>.9999;prepare("feed-hens");`);
assert.equal(run('livestockPuzzleCommit("feed-hens")'),"ok");
assert.equal(run('farmState.poultry.flock[0]-Date.now()'),24*60000*.8);
assert.deepEqual(Array.from(run('farmState.poultry.henYield')),[3,3]);
assert.equal(run('prepare("feed-cows");livestockPuzzleCommit("feed-cows")'),"ok");
assert.equal(run('farmState.poultry.cows[0].readyAt-Date.now()'),25*60000*.8);
assert.equal(run('farmState.poultry.cows[0].amount'),4);
assert.equal(run('gameMode="cleanup";commitPoultryIncubation(Date.now())'),"ok");
assert.equal(run('farmState.poultry.incubation[0]-Date.now()'),21*60000*.8);
assert.equal(run('normalizePoultry(farmState.poultry).cows[0].amount'),4);
assert.deepEqual(Array.from(run('normalizePoultry(farmState.poultry).henYield')),[3,3]);
assert.equal(run('normalizePoultry(farmState.poultry).flock[0]'),now+24*60000*.8);
console.log("Animal skills: one bonus per animal, incubation duration, and preserved promises on reload.");

run('gameMode="cleanup";farmState.poultry=normalizePoultry({flock:[0,0],cows:[{readyAt:0,amount:0}],items:{feed:2}});farmState.harvestInventory.hay=2;writes=0;save=true;');
assert.equal(run('livestockDirectFeed("feed-hens")'),"unavailable");
assert.equal(run('writes'),0);
run('farmSkillLevel=id=>({directFeed:1,itemTime:10}[id]||0);');
assert.equal(run('livestockDirectFeed("mill-feed")'),"unavailable");
assert.equal(run('save=false;livestockDirectFeed("feed-hens")'),"save");
assert.equal(run('farmState.poultry.items.feed'),2);
assert.equal(run('farmState.poultry.flock[0]'),0);
assert.equal(run('save=true;livestockDirectFeed("feed-hens")'),"ok");
assert.equal(run('farmState.poultry.items.feed'),1);
assert.equal(run('farmState.poultry.flock[0]-Date.now()'),Math.round(24*60000*.9));
assert.equal(run('livestockDirectFeed("feed-hens")'),"waiting");
assert.equal(run('farmState.poultry.items.feed'),1);
assert.equal(run('livestockDirectFeed("feed-cows")'),"ok");
assert.equal(run('farmState.harvestInventory.hay'),1);
assert.equal(run('farmState.poultry.cows[0].readyAt-Date.now()'),Math.round(25*60000*.9));
assert.equal(run('gameMode'),"cleanup");
assert.equal(run('writes'),3,"one failed attempt plus one save per building");
console.log("Direct feeding respects ownership, inventory, rollback, timers and the existing puzzle collection route.");
