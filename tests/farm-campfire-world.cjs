const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const src=fs.readFileSync(path.join(__dirname,'../src/farm-world-editor.js'),'utf8');
const section=(start,end)=>{
  const from=src.indexOf(start),to=src.indexOf(end,from);
  assert.ok(from>=0&&to>from,'world fixture section '+start);
  return src.slice(from,to);
};
const rawWorldKey='littleFarm.spriteWorld.v1';
const storage=new Map([[rawWorldKey,'previous-world']]);
let failSave=false;
const window={};
const context=vm.createContext({
  window, STORAGE_KEY:rawWorldKey, CLEANUP_PHASES:10, legacyBuildingIds:new Set(),
  BASE_COLS:6, BASE_ROWS:9, COLS:6, ROWS:9, originX:0, originY:0,
  world:{offsetWidth:390,offsetHeight:844}, farmState:{phase:11}, FARM_HOUSE_MAX:10,
  land:{owned:[[[0,0],[6,0],[6,9],[0,9]]]},
  state:{tiles:Array(54).fill('grass_b'),houseAnchor:{x:57,y:36.5},objects:[],plantingPlots:[]},
  isOwnedPoint:(x,y)=>x>=0&&x<=6&&y>=0&&y<=9,
  remainingDirectCleanup:()=>({}),renderObjects:()=>{},renderFootprints:()=>{},
  FarmSaveStore:{
    get:k=>storage.get(k)??null,
    remove:k=>storage.delete(k),
    set:(k,v,opts)=>{assert.equal(opts.quiet,true);if(failSave)throw new Error('storage failed');storage.set(k,v);}
  }
});
vm.runInContext(section('  const CAMPFIRE_ASSET=','  const details =')+section('  const mapBox=','  function setBox(')+section('  const reserveCampfire=','  function buyLand(id){')+
  'window.api={reserveCampfire,hasCampfire,reservePoultryBuilding,hasPoultryBuilding,placementRule,objectBox,overlappingTiles,paidFootprintTiles};',context);
const api=window.api;
assert.equal(api.hasCampfire(),false);
const first=api.reserveCampfire();
assert.ok(first);
assert.equal(context.state.objects.length,0);
assert.equal(first.apply(),true);
assert.equal(api.hasCampfire(),true);
assert.equal(api.reserveCampfire(),false);
assert.equal(context.state.objects[0].asset,'campfire-pot');
assert.equal(JSON.parse(storage.get(rawWorldKey)).objects[0].id,'purchased-campfire');
assert.equal(first.rollback(),true);
assert.equal(api.hasCampfire(),false);
assert.equal(storage.get(rawWorldKey),'previous-world');
assert.equal(first.rollback(),false);
const stale=api.reserveCampfire();
context.state.tiles.fill('water_tile');
assert.throws(()=>stale.apply(),/no longer available/);
assert.equal(api.reserveCampfire(),false);
context.state.tiles.fill('grass_b');
context.farmState.phase=5;
assert.equal(api.reserveCampfire(),false);
context.farmState.phase=11;
const failed=api.reserveCampfire();
failSave=true;
assert.throws(()=>failed.apply(),/storage failed/);
assert.equal(api.hasCampfire(),false);
assert.equal(storage.get(rawWorldKey),'previous-world');
failSave=false;
const purchase=api.reserveCampfire();
purchase.apply();
let box=api.objectBox(context.state.objects[0]);
assert.equal(api.placementRule(box,'object:purchased-campfire','dry-building'),'fits');
assert.equal(api.placementRule(box,null,'dry-building'),'busy');
const [index]=api.overlappingTiles(box);
context.state.tiles[index]='water_tile';
assert.equal(api.placementRule(box,'object:purchased-campfire','dry-building'),'campwater');
const coop=api.reservePoultryBuilding('coop');
assert.ok(coop);
assert.equal(coop.apply(),true);
assert.equal(api.hasPoultryBuilding('coop'),true);
assert.equal(api.reservePoultryBuilding('coop'),false);
assert.equal(api.reservePoultryBuilding('unknown'),false);
const staleIncubator=api.reservePoultryBuilding('incubator');
assert.ok(staleIncubator);
const incubator=api.reservePoultryBuilding('incubator');
assert.equal(incubator.apply(),true);
assert.throws(()=>staleIncubator.apply(),/no longer available/);
assert.equal(api.hasPoultryBuilding('incubator'),true);
assert.equal(incubator.rollback(),true);
assert.equal(api.hasPoultryBuilding('incubator'),false);
assert.equal(api.hasPoultryBuilding('coop'),true);
assert.equal(api.reservePoultryBuilding('incubator').apply(),true);
for(const kind of ['barn','mill','wormFarm']){
  const reservation=api.reservePoultryBuilding(kind);assert.ok(reservation,kind+' fits a dry starter plot');
  assert.equal(reservation.apply(),true);assert.equal(api.hasPoultryBuilding(kind),true);
  assert.equal(api.reservePoultryBuilding(kind),false);
}
const coopGeometry=context.state.objects.find(o=>o.asset==='poultry-coop'),barnGeometry=context.state.objects.find(o=>o.asset==='livestock-barn');
assert.ok(barnGeometry.w>coopGeometry.w*1.7&&barnGeometry.h>coopGeometry.h*1.4,'barn remains visibly larger on the starter farm');
for(const object of context.state.objects.slice(1)){
  const occupied=api.objectBox(object),owned='object:'+object.id;
  assert.equal(api.placementRule(occupied,owned,'poultry-building'),'fits');
  assert.equal(api.placementRule(occupied,null,'poultry-building'),'busy');
  const [tile]=api.overlappingTiles(occupied);
  assert.ok(api.paidFootprintTiles(context.state).has(tile));
  context.state.tiles[tile]='water_tile';
  assert.equal(api.placementRule(occupied,owned,'poultry-building'),'campwater');
  context.state.tiles[tile]='grass_b';
}
console.log('Campfire and poultry buildings: free dry owned placement; one reservation; quiet snapshot; stale state and rollback guards');
(async()=>{
  const {exportVisit,parseVisit}=await import('../src/farm-visit-scene.mjs');
  const mature={crop:'wood-tree',plantedAt:1234567};
  globalThis.CROP_BY_ID={'wood-tree':{id:'wood-tree',growthMs:600000}};
  globalThis.FarmWeather={growth:()=>({elapsed:600000,readyAt:0,sproutAt:0})};
  globalThis.remainingDirectCleanup=()=>({});
  globalThis.CLEANUP_PHASES=10;
  globalThis.FarmLandZones={layout:()=>context.land};
  globalThis.farmState={phase:11,plots:[mature],clearedPlots:[true],fieldCrops:[],houseLevel:0,
    cookedInventory:{'secret-recipe':340},wood:999,poultry:{eggs:42,queue:[1234567890],items:{worm:42}}};
  globalThis.window={LittleFarmWorld:{getState:()=>({...context.state,cols:6,rows:9,originX:0,originY:0,
    plantingPlots:[{x:12,y:67}]})}};
  const raw=exportVisit(),visit=parseVisit(raw);
  assert.deepEqual(visit.objects.map(x=>x[0]),['campfire-pot','poultry-coop','poultry-incubator','livestock-barn','livestock-mill','worm-farm']);
  assert.ok(!raw.includes('"eggs"')&&!raw.includes('"queue"')&&!raw.includes('"worm"')&&!raw.includes('1234567890'));
  assert.deepEqual(visit.beds[0],[12,67,'wood-tree','ready']);
  assert.ok(!raw.includes('cookedInventory')&&!raw.includes('secret-recipe')&&!raw.includes('plantedAt')&&!raw.includes('"wood"'));
  console.log('Public campfire, coop, incubator and mature wood tree do not expose cooking, incubation or harvest data');
})().catch(error=>{console.error(error);process.exitCode=1;});
