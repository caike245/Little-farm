const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
const read=name=>fs.readFileSync("src/"+name+".js","utf8");
const context=vm.createContext({console,structuredClone});
vm.runInContext(read("farm-gold")+read("farm-poultry-state")+read("farm-poultry").split("function poultryShopCard(")[0]+
  read("farm-house-and-storage").split("function inventoryBatchAllowance(")[0]+`
  const CLEANUP_PHASES=10, CROP_BY_ID={}, language="pt-BR";
  const document={getElementById:()=>({classList:{contains:()=>false}})};
  let writes=0,allowed=true,save=true,buildings={coop:true,incubator:true},blockedPlacement=false;
  const window={
    LittleFarmCanPlay:()=>allowed,
    LittleFarmWorld:{
      hasPoultryBuilding:kind=>!!buildings[kind],
      reservePoultryBuilding:kind=>blockedPlacement?null:{
        apply:()=>{buildings[kind]=true;},rollback:()=>{delete buildings[kind];},refresh:()=>{}
      }
    }
  };
  const farmCookingCount=n=>Number.isSafeInteger(n)&&n>=0?n:0;
  const levelFromXp=xp=>xp, shopBrowseOnly=()=>false, persistFarmState=()=>{writes++;return save;},updateFarmScreen=()=>{};
  let farmState={phase:11,xp:20,coins:3000,houseLevel:0,seeds:{},harvestInventory:{},poultry:normalizePoultry(undefined)};
`,context);
const run=code=>vm.runInContext(code,context);
const now=Date.now();
run("Math.random=()=>.5");
assert.equal(run('POULTRY_LAY_MS'),24*60_000);
assert.equal(run('POULTRY_INCUBATE_MS'),21*60_000);
assert.equal(run('buildings={};farmState.xp=19;purchasePoultryBuilding("coop")'),"level");
assert.equal(run('farmState.xp=20;purchasePoultryBuilding("coop")'),"ok");
assert.equal(run('farmState.coins'),2000);
assert.equal(run('farmState.xp=19;buyPoultryHen()'),"level");
assert.equal(run('purchasePoultryBuilding("incubator")'),"level");
assert.equal(run('farmState.xp=20;save=false;purchasePoultryBuilding("incubator")'),"save");
assert.equal(run('poultryOwned("incubator")'),false);assert.equal(run('farmState.coins'),2000);
assert.equal(run('save=true;purchasePoultryBuilding("incubator")'),"ok");
assert.equal(run('farmState.coins'),1500);
assert.equal(run('buyPoultryHen('+now+')'),"ok");
assert.equal(run('farmState.coins'),1400);
assert.equal(run('poultryReadyEggs('+now+'+POULTRY_LAY_MS)'),0,'new hens need to be fed');
run('farmState.poultry.flock[0]='+now+'+POULTRY_LAY_MS;farmState.poultry.henYield[0]=1;');
assert.equal(run('poultryReadyEggs('+now+'+POULTRY_LAY_MS-1)'),0);
assert.equal(run('poultryReadyEggs('+now+'+POULTRY_LAY_MS)'),1);
assert.equal(run('farmState.seeds={a:100};commitPoultryEggCollection('+now+'+POULTRY_LAY_MS)'),"inventory");
assert.equal(run('farmState.seeds={};save=false;commitPoultryEggCollection('+now+'+POULTRY_LAY_MS)'),"save");
assert.equal(run('inventoryStock("egg")'),0);
assert.equal(run('save=true;farmState.xp=19;commitPoultryEggCollection('+now+'+POULTRY_LAY_MS)'),"ok");
assert.equal(run('inventoryStock("egg")'),1);assert.equal(run('inventoryQuantity()'),1);
assert.equal(run('poultryReadyEggs('+now+'+POULTRY_LAY_MS)'),0);
run('farmState.xp=20;farmState.poultry.items.egg=4');
assert.equal(run('save=false;commitPoultryIncubation('+now+')'),"save");assert.equal(run('inventoryStock("egg")'),4);
run('save=true');
for(let i=0;i<3;i++)assert.equal(run('commitPoultryIncubation('+now+')'),"ok");
assert.equal(run('commitPoultryIncubation('+now+')'),"busy");assert.equal(run('inventoryStock("egg")'),1);
assert.equal(run('buyPoultryHen('+now+')'),"ok");
assert.equal(run('buyPoultryHen('+now+')'),"ok");
assert.equal(run('hatchPoultryEgg(0,'+now+'+POULTRY_INCUBATE_MS-1)'),"unavailable");
assert.equal(run('save=false;hatchPoultryEgg(0,'+now+'+POULTRY_INCUBATE_MS)'),"save");
assert.equal(run('farmState.poultry.incubation.length'),3);
assert.equal(run('save=true;hatchPoultryEgg(0,'+now+'+POULTRY_INCUBATE_MS)'),"ok");
assert.equal(run('farmState.poultry.flock.length'),4);assert.equal(run('farmState.poultry.incubation.length'),2);
assert.equal(run('poultryUsedCoop()'),4);
assert.equal(run('normalizePoultry(undefined).flock.length'),0);
assert.equal(run('normalizePoultry({flock:[1,2,3,4,5,-1],incubation:[2,3,4],items:{egg:-1}}).incubation.length'),3);
assert.equal(run('normalizePoultry({items:{egg:-1}}).items.egg'),0);
assert.equal(run('POULTRY_EGG_PRICE'),33);
assert.equal(run('normalizePoultry({flock:[1]}).henYield[0]'),1,'legacy eggs remain available');
console.log("Poultry: unlocks, pricing, rollback, timers, inventory capacity, three slots and five hens verified.");

assert.equal(run("rollFarmGold(3,FARM_GOLD_ROLL,()=>.009999)"),3);
assert.equal(run("rollFarmGold(3,FARM_GOLD_ROLL,()=>.01)"),0);
assert.equal(run("rollFarmGold(1,GOLD_HEN_EGG_ROLL,()=>.10)"),0);
assert.equal(run("rollFarmGold(1,GOLD_EGG_HATCH_ROLL,()=>.50)"),0);
run('farmState.poultry=normalizePoultry({flock:[0],items:{egg:2}});farmState.goldenInventory={"egg:":2};Math.random=()=>.49');
assert.equal(run('commitPoultryIncubation('+now+',"gold")'),"ok");
assert.equal(run('commitPoultryIncubation('+now+',"egg")'),"ok");
assert.equal(run('farmGoldStock("egg")'),1);
assert.equal(run('inventoryStock("egg")'),1);
run('farmState.poultry=normalizePoultry(JSON.parse(JSON.stringify(farmState.poultry)))');
assert.deepEqual(Array.from(run("farmState.poultry.incubationGolden")),[true,false]);
assert.equal(run('hatchPoultryEgg(0,'+now+'+POULTRY_INCUBATE_MS)'),"gold");
assert.equal(run('farmState.poultry.henGolden.at(-1)'),true);
assert.equal(run('hatchPoultryEgg(0,'+now+'+POULTRY_INCUBATE_MS)'),"ok");
assert.equal(run('farmState.poultry.henGolden.at(-1)'),false);

run(`farmState.poultry=normalizePoultry({flock:[0,0,0,0,0],items:{egg:4}});farmState.goldenInventory={"egg:":1};
  Math.random=()=>.49;farmState.houseLevel=0;farmState.seeds={a:90};`);
assert.equal(run('poultryIncubationBlock("gold")'),null,"a full coop does not reserve or block incubator slots");
assert.equal(run('commitPoultryIncubation('+now+',"gold")'),"ok");
assert.equal(run('commitPoultryIncubation('+now+')'),"ok");
assert.equal(run('buyPoultryHen()'),"full");
const done=now+21*60000;
assert.equal(run('hatchPoultryEgg(0,'+done+')'),"inventory","chick waits if both destinations are full");
assert.equal(run('farmState.poultry.incubation.length'),2);
assert.equal(run('farmState.seeds={};save=false;hatchPoultryEgg(0,'+done+')'),"save");
assert.equal(run('Object.keys(farmState.poultry.stored||{}).length'),0);
assert.equal(run('farmState.poultry.incubationGolden[0]'),true);
assert.equal(run('save=true;hatchPoultryEgg(0,'+done+')'),"storedGold");
assert.equal(run('hatchPoultryEgg(0,'+done+')'),"stored");
assert.equal(run('farmState.poultry.flock.length'),5);
assert.equal(run('inventoryQuantity()'),3,"two animals occupy two slots plus one egg stack");
assert.equal(run('Object.values(normalizePoultry(JSON.parse(JSON.stringify(farmState.poultry))).stored).map(a=>!!a.golden).join()'),"true,false");
console.log("Incubator with full coop: ready chicks wait for space, both variants take individual slots, failed save preserves the egg.");

run(`farmState.poultry=normalizePoultry({flock:[0,0,0,0,0],items:{egg:2}});farmState.goldenInventory={"egg:":2};writes=0;
  let rolls=[.009,.02,.49]; Math.random=()=>rolls.shift();`);
assert.deepEqual(Array.from(run('planPoultryIncubationBatch("egg")')),["egg","egg"],"golden eggs require explicit opt-in");
assert.deepEqual(Array.from(run('planPoultryIncubationBatch("egg",true)')),["egg","egg","gold"]);
assert.deepEqual(Array.from(run('planPoultryIncubationBatch("gold",true)')),["gold","gold","egg"]);
assert.equal(run('commitPoultryIncubationBatch('+now+',["egg","egg","egg"])'),"noEgg");
assert.equal(run('commitPoultryIncubationBatch('+now+',["egg","egg","gold","gold"])'),"unavailable");
assert.equal(run('commitPoultryIncubationBatch('+now+',["egg","fake"])'),"unavailable");
assert.equal(run("writes"),0,"invalid batches cannot save or consume eggs");
assert.equal(run('commitPoultryIncubationBatch('+now+',["egg","egg","gold"])'),"ok");
assert.equal(run("writes"),1);
assert.equal(run('inventoryStock("egg")'),0);
assert.equal(run('farmGoldStock("egg")'),1);
assert.deepEqual(Array.from(run("farmState.poultry.incubation")),Array(3).fill(done),"all eggs share the start time");
assert.deepEqual(Array.from(run("farmState.poultry.incubationGolden")),[true,false,true],"each egg is rolled separately");
assert.deepEqual(Array.from(run("farmState.poultry.incubationGoldEgg")),[false,false,true]);
assert.equal(run('commitPoultryIncubationBatch('+now+',["gold"])'),"busy");
run(`farmState.poultry=normalizePoultry({incubation:[${done}],items:{egg:2}}); farmState.goldenInventory={"egg:":1};save=false;Math.random=()=>.49;writes=0;`);
assert.deepEqual(Array.from(run('planPoultryIncubationBatch("egg",true)')),["egg","egg"],"an occupied slot stays occupied");
assert.equal(run('commitPoultryIncubationBatch('+now+',["egg","egg","gold"])'),"busy","a stale batch cannot partially commit");
assert.equal(run('commitPoultryIncubationBatch('+now+',["gold","egg"])'),"save");
assert.equal(run("writes"),1);
assert.equal(run('inventoryStock("egg")'),2);
assert.equal(run('farmGoldStock("egg")'),1);
assert.deepEqual(Array.from(run("farmState.poultry.incubation")),[done]);
assert.equal(run('delete buildings.incubator;planPoultryIncubationBatch("egg",true).length'),0);
console.log("Batch incubation: confirmed mix, occupancy, exact stock, independent gold rolls, one save and rollback.");
