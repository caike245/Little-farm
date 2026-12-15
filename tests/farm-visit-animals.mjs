import assert from "node:assert/strict";
import {exportVisit,parseVisit,makeVisitSprites,visitAnimalWalk} from "../src/farm-visit-scene.mjs";
const [cols,rows]=[12,12];
const fullLot=[[0,0],[cols,0],[cols,rows],[0,rows]];
const buildings=[
  {asset:"poultry-coop",x:8,y:38,w:15,h:12},
  {asset:"livestock-barn",x:35,y:38,w:20,h:12},
  {asset:"livestock-sheepfold",x:70,y:38,w:20,h:12}
];
const tiles=Array(cols*rows).fill("grass_a");
tiles[6*cols+5]="water_tile";
globalThis.window={LittleFarmWorld:{getState:()=>({
  cols,rows,tiles,objects:buildings,plantingPlots:[],
  houseAnchor:{x:50,y:15},originX:0,originY:0
})}};
globalThis.FarmLandZones={layout:()=>({owned:[fullLot]})};
globalThis.houseStageSprite=()=>"house.webp";
globalThis.remainingDirectCleanup=()=>({});
globalThis.CLEANUP_PHASES=10;
globalThis.farmState={phase:11,houseLevel:0,fieldCrops:[],poultry:{
  flock:[9876543210,0,0,0,0,0],henGolden:[false,true],henYield:[6,8],
  cows:[{golden:true,readyAt:9876543210,gold:4},{amount:5}],
  sheep:[{golden:false,readyAt:9876543210},{golden:true}],
  stored:{privateId:{kind:"hen",golden:true}}
}};
const snapshot=JSON.parse(exportVisit());
assert.deepEqual(snapshot.animals,["01000","10","01"]);
assert.ok(!/9876543210|henYield|readyAt|privateId|stored/.test(JSON.stringify(snapshot)));
const scene=parseVisit(JSON.stringify(snapshot));
const animalsOf=m=>makeVisitSprites(m).filter(s=>typeof s.gold==="boolean");
const animals=animalsOf(scene);
const names=animals.map(s=>s.art.split("/").at(-1));
assert.equal(names.filter(a=>a==="hen.webp").length,5);
assert.equal(names.filter(a=>a==="cow.webp").length,2);
assert.equal(names.filter(a=>a==="sheep.webp").length,2);
assert.equal(animals.filter(s=>s.gold).length,3);
for(const animal of animals){
  assert.ok(animal.atBottom&&animal.nativeAspect);
  const x=animal.x+animal.w/2,y=animal.y;
  assert.ok(x>0&&x<cols&&y>0&&y<rows);
  assert.notEqual(scene.tiles[Math.floor(y)*cols+Math.floor(x)],"water_tile");
}

// Only visual movement: all species can roam in usable space, but not cross water or owned bounds.
const sprites=makeVisitSprites(scene).filter(s=>typeof s.gold!=="boolean").concat(animals),walks=animals.map((animal,i)=>visitAnimalWalk(animal,i,scene,sprites));
assert.deepEqual(walks,animals.map((animal,i)=>visitAnimalWalk(animal,i,scene,sprites)));
for(const type of ["hen","cow","sheep"])
  assert.ok(animals.some((s,i)=>s.art.endsWith("/"+type+".webp")&&walks[i].some(Boolean)));
for(const [i,sprite] of animals.entries()){
  for(let t=.25;t<=1;t+=.25){
    const x=sprite.x+sprite.w/2+walks[i][0]*t,y=sprite.y+walks[i][1]*t;
    assert.ok(x>0&&x<cols&&y>0&&y<rows);
    assert.notEqual(scene.tiles[Math.floor(y)*cols+Math.floor(x)],"water_tile");
  }
}
assert.deepEqual(visitAnimalWalk(animals[0],0,{...scene,tiles:tiles.map(()=>"water_tile")},sprites),[0,0]);
assert.deepEqual(animals,animalsOf(scene));
assert.deepEqual(animalsOf({...scene,objects:[]}),[]);
assert.deepEqual(animalsOf(parseVisit(JSON.stringify({...snapshot,animals:undefined}))),[]);
assert.deepEqual(parseVisit(JSON.stringify({...snapshot,animals:["011111","<script>","12"]})).animals,["","",""]);
assert.deepEqual(animalsOf(parseVisit(JSON.stringify({...snapshot,lots:[[[0,0],[1,0],[0,1]]]}))),[]);
console.log("Visit animals: correct species, count and gold variants, public appearance only, legacy compatibility and owned terrain.");
