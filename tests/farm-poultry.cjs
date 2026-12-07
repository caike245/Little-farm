const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
const read=name=>fs.readFileSync("src/"+name+".js","utf8");
const context=vm.createContext({console,structuredClone});
vm.runInContext(read("farm-poultry-state")+read("farm-poultry").split("function poultryShopCard(")[0]+
  read("farm-house-and-storage").split("function inventoryBatchAllowance(")[0]+`
  const CLEANUP_PHASES=10, CROP_BY_ID={}, language="pt-BR";
  const document={getElementById:()=>({classList:{contains:()=>false}})};
  let allowed=true,save=true,buildings={coop:true,incubator:true},blockedPlacement=false;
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
  const levelFromXp=xp=>xp, shopBrowseOnly=()=>false, persistFarmState=()=>save,updateFarmScreen=()=>{};
  let farmState={phase:11,xp:20,coins:3000,houseLevel:0,seeds:{},harvestInventory:{},poultry:normalizePoultry(undefined)};
`,context);
const run=code=>vm.runInContext(code,context);
const now=Date.now();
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
assert.equal(run('buyPoultryHen('+now+')'),"full");
assert.equal(run('hatchPoultryEgg(0,'+now+'+POULTRY_INCUBATE_MS-1)'),"unavailable");
assert.equal(run('save=false;hatchPoultryEgg(0,'+now+'+POULTRY_INCUBATE_MS)'),"save");
assert.equal(run('farmState.poultry.incubation.length'),3);
assert.equal(run('save=true;hatchPoultryEgg(0,'+now+'+POULTRY_INCUBATE_MS)'),"ok");
assert.equal(run('farmState.poultry.flock.length'),3);assert.equal(run('farmState.poultry.incubation.length'),2);
assert.equal(run('poultryUsedCoop()'),5);
assert.equal(run('normalizePoultry(undefined).flock.length'),0);
assert.equal(run('normalizePoultry({flock:[1,2,3,4,5,-1],incubation:[2,3,4],items:{egg:-1}}).incubation.length'),0);
assert.equal(run('normalizePoultry({items:{egg:-1}}).items.egg'),0);
assert.equal(run('POULTRY_EGG_PRICE'),33);
assert.equal(run('normalizePoultry({flock:[1]}).henYield[0]'),1,'legacy eggs remain available');
console.log("Poultry: unlocks, pricing, rollback, timers, inventory capacity, three slots and five hens verified.");
