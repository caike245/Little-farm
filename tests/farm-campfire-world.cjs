const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const src=fs.readFileSync(path.join(__dirname,'../src/farm-world-editor.js'),'utf8');
const section=(start,end)=>src.slice(src.indexOf(start),src.indexOf(end));
const rawWorldKey='littleFarm.spriteWorld.v1';
const storage=new Map([[rawWorldKey,'previous-world']]);
let failSave=false;
const window={};
const context=vm.createContext({
  window, STORAGE_KEY:rawWorldKey, CLEANUP_PHASES:10, CAMPFIRE_ASSET:'campfire-pot', CAMPFIRE_ID:'purchased-campfire',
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
vm.runInContext(section('  const mapBox=','  function setBox(')+section('  function reserveCampfire(){','  function buyLand(id){')+
  'window.api={reserveCampfire,hasCampfire,placementRule,objectBox,overlappingTiles};',context);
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
assert.equal(api.placementRule(box,'object:purchased-campfire','campfire'),'fits');
assert.equal(api.placementRule(box,null,'campfire'),'busy');
const [index]=api.overlappingTiles(box);
context.state.tiles[index]='water_tile';
assert.equal(api.placementRule(box,'object:purchased-campfire','campfire'),'campwater');
console.log('Campfire: free dry owned placement; one reservation; quiet snapshot; stale state and rollback guards');
(async()=>{
  const {exportVisit,parseVisit}=await import('../src/farm-visit-scene.mjs');
  const mature={crop:'wood-tree',plantedAt:1234567};
  globalThis.CROP_BY_ID={'wood-tree':{id:'wood-tree',growthMs:600000}};
  globalThis.FarmWeather={growth:()=>({elapsed:600000,readyAt:0,sproutAt:0})};
  globalThis.remainingDirectCleanup=()=>({});
  globalThis.CLEANUP_PHASES=10;
  globalThis.FarmLandZones={layout:()=>context.land};
  globalThis.farmState={phase:11,plots:[mature],clearedPlots:[true],fieldCrops:[],houseLevel:0,
    cookedInventory:{'secret-recipe':340},wood:999};
  globalThis.window={LittleFarmWorld:{getState:()=>({...context.state,cols:6,rows:9,originX:0,originY:0,
    plantingPlots:[{x:12,y:67}]})}};
  const raw=exportVisit(),visit=parseVisit(raw);
  assert.equal(visit.objects.filter(x=>x[0]==='campfire-pot').length,1);
  assert.deepEqual(visit.beds[0],[12,67,'wood-tree','ready']);
  assert.ok(!raw.includes('cookedInventory')&&!raw.includes('secret-recipe')&&!raw.includes('plantedAt')&&!raw.includes('"wood"'));
  console.log('Campfire and mature wood tree render as public scenery without cooking or harvest data');
})().catch(error=>{console.error(error);process.exitCode=1;});
