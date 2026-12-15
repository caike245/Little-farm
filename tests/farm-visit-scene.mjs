import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {runInNewContext} from "node:vm";
import {parseVisit,visitBounds,constrainVisitAxis,exportVisit,makeVisitSprites,mountVisitScene,visitFenceBoundary} from "../src/farm-visit-scene.mjs";
const cropSettings=readFileSync(new URL("../src/00-config-and-sprite-data.js",import.meta.url),"utf8");
const sizing=cropSettings.slice(cropSettings.indexOf("    const FARM_CROP_VISUAL_SIZE="),cropSettings.indexOf("    const CROP_BY_ID="));
Object.assign(globalThis,runInNewContext(sizing+"\n({farmCropVisualSize,farmFruitPatch,farmPatchSeed})"));
globalThis.CROP_BY_ID={carrot:{id:"carrot",growthMs:52000}};
const old={v:1,c:6,r:9,t:"4"+"0".repeat(53),lots:[[[0,0],[6,0],[6,9],[0,9]]],house:[56,36,0],objects:[],beds:[[30,50,"carrot"]]};
globalThis.houseStageSprite=()=>"house.webp";
const legacy=parseVisit(JSON.stringify(old));
const berries=makeVisitSprites({...legacy,beds:[[30,50,"strawberry","ready"],[60,50,"orange","ready"]]}).filter(s=>s.art.startsWith("assets/field-crops/"));
const berryCount=farmFruitPatch("strawberry","ready",farmPatchSeed(30,50)).length;
assert.equal(berries.filter(s=>s.art.endsWith("strawberry-ready.webp")).length,berryCount);
assert.equal(berries.filter(s=>s.art.endsWith("orange-ready.webp")).length,1);
assert.ok(berries.slice(0,berryCount).every(s=>s.w<.48&&s.x>=1.8&&s.x+s.w<=3.3));
for(const id of ["banana","orange","apple","pear","peach","wood-tree"])assert.equal(farmFruitPatch(id,"ready"),null);
const patterns=new Set(),berryCounts=new Set(),vineCounts=new Set();
for(let i=0;i<100;i++){
  const x=5+1.25*i,y=20+(i%4)*2,seed=farmPatchSeed(x,y);
  const sample=farmFruitPatch("grape","ready",seed);
  assert.deepEqual(sample,farmFruitPatch("grape","ready",farmPatchSeed(x+.0001,y+.0001)));
  assert.ok(sample.every(([cx,cy,w])=>cx-w/2>=0&&cx+w/2<=1&&cy-w>=0&&cy<=1));
  assert.ok(sample.every((p,j)=>!j||p[1]>=sample[j-1][1]));
  patterns.add(JSON.stringify(sample));
  const berries=farmFruitPatch("blueberry","ready",seed);
  for(const stage of ["sprout","growing"])assert.equal(farmFruitPatch("blueberry",stage,seed).length,berries.length);
  berryCounts.add(berries.length);vineCounts.add(sample.length);
  assert.ok(Math.min(...sample.map(p=>p[2]))>.40);
}
assert.ok(patterns.size>90);
assert.deepEqual([...berryCounts].sort(),[2,3,4]);
assert.deepEqual([...vineCounts].sort(),[1,2]);
for(const [id,oldSize] of Object.entries({orange:.74,banana:.73,apple:.60,pear:.58,peach:.57,"wood-tree":.81})){
  assert.ok(farmCropVisualSize(id,"ready")/oldSize>=1.10&&farmCropVisualSize(id,"ready")/oldSize<=1.13);
  assert.equal(farmCropVisualSize(id,"sprout"),.19);
}
assert.equal(farmCropVisualSize("grape","ready"),.54);
assert.equal(farmCropVisualSize("strawberry","ready"),.23);
assert.equal(legacy.beds[0][3],"ready");
assert.equal(legacy.tiles[0],"path_cross");
assert.deepEqual(visitBounds(legacy),{left:0,right:6,top:0,bottom:9});
assert.ok(constrainVisitAxis(10,250,0,500)===0);
assert.equal(constrainVisitAxis(-300,250,0,500),-250);
assert.equal(constrainVisitAxis(25,250,0,100),75);
assert.throws(()=>parseVisit(JSON.stringify({...old,v:2})));
assert.throws(()=>parseVisit(JSON.stringify({...old,lots:[]})));
const newShape=parseVisit(JSON.stringify({...old,trails:[[0,0],[1,1],[3600,1]],beds:[[4,5,"carrot","sprout"],[2,3,"https://invalid.test/x"]],fields:[[10,10,"carrot","growing"]],objects:[["https://invalid.test",0,0,4,4,1]],debris:[["stone",10,10,10,10,1]]}));
assert.equal(newShape.tiles[0],"path_vertical");
assert.equal(newShape.tiles[1],"grass_b");
assert.deepEqual(newShape.beds,[[4,5,"carrot","sprout"],[2,3,null,"ready"]]);
assert.equal(newShape.fields[0][3],"growing");
assert.equal(newShape.objects.length,0);
assert.equal(newShape.debris[0][0],"stone");

const plant={crop:"carrot",plantedAt:19876543210,pendingYield:1};
globalThis.FarmWeather={growth:()=>({sproutAt:Infinity,readyAt:Infinity,elapsed:0})};
globalThis.remainingDirectCleanup=()=>({stone:1});
globalThis.CLEANUP_PHASES=10;
globalThis.FarmLandZones={layout:()=>({owned:old.lots})};
globalThis.window={LittleFarmWorld:{getState:()=>({cols:6,rows:9,tiles:["path_vertical",...Array(53).fill("grass_b")],objects:[],plantingPlots:[{x:30,y:50}],houseAnchor:{x:56,y:36},originX:0,originY:0})}};
globalThis.farmState={phase:11,plots:[plant],clearedPlots:[true],fieldCrops:[],houseLevel:0,seeds:{carrot:700},coins:1234};
const publicScene=exportVisit();
assert.ok(!publicScene.includes("plantedAt")&&!publicScene.includes("pendingYield")&&!publicScene.includes("1234")&&!publicScene.includes("seeds"));
assert.equal(parseVisit(publicScene).beds[0][3],"ready");
console.log("Public visits: legacy compatibility, validated assets, crop stage only, projection of paths and bounded camera");

globalThis.CROP_BY_ID.apple={id:"apple",perennial:true};
globalThis.CROP_BY_ID.corn={id:"corn"};
const bedScene=parseVisit(JSON.stringify({...old,
  beds:[[10,50,"apple","ready"],[35,40,"carrot","ready"],[60,40,"corn","ready"],[60,57,null]]
}));
const bedSprites=makeVisitSprites(bedScene);
assert.deepEqual(bedSprites[0].ground,[3.36,3.24]);
const soil=bedSprites.filter(s=>s.art.endsWith("bed-raised.webp"));
assert.equal(soil.length,4);
assert.ok(soil.every(s=>s.aspect===1&&s.w===1.5&&s.stretch));
assert.equal(soil[1].x-soil[0].x,1.5);
const crops=bedSprites.slice(-3);
assert.match(crops[0].art,/field-crops\/carrot-ready.webp$/);
assert.match(crops[1].art,/field-crops\/corn-ready.webp$/);
assert.match(crops[2].art,/field-crops\/apple-ready.webp$/);
assert.ok(crops[0].w<crops[1].w&&crops[1].w<crops[2].w&&crops[2].w<1.1);
assert.ok(crops.every(s=>s.atBottom&&s.bedOffset>0&&s.bedOffset<1.5&&!s.ground));
console.log("Square painted soil in public visits; single anchored crop, tall canopies, depth order");
const plantCodes=["banana","blueberry","lettuce","wood-tree"];
for(const id of plantCodes)globalThis.CROP_BY_ID[id]={id};
const calibrated=makeVisitSprites(parseVisit(JSON.stringify({...old,beds:plantCodes.map((id,i)=>[i*22,60,id,"ready"])})));
const [bananaArt,blueberryArt,lettuceArt,woodArt]=plantCodes.map(id=>calibrated.filter(s=>s.art.endsWith(id+(id==="wood-tree"?"":"-ready")+".webp")));
assert.ok(blueberryArt.every(b=>bananaArt[0].w>b.w*1.8));
assert.ok(woodArt[0].w>bananaArt[0].w&&lettuceArt[0].w<bananaArt[0].w);
for(const p of [...bananaArt,...lettuceArt,...woodArt])assert.ok(Math.abs(p.bedOffset-p.w*.06-.93)<1e-10,"keep visible roots anchored");
assert.equal(farmCropVisualSize("banana","sprout"),farmCropVisualSize("blueberry","sprout"));
console.log("Plant size ladder and stable visual root anchor in the public map");

/* Partial shared edges are not fenced: only the outer property line is visible. */
const joinedLots=[[[0,0],[3,0],[3,9],[0,9]],[[3,1],[5,1],[6,4],[5,8],[3,8],[3,4]]];
const boundary=visitFenceBoundary(joinedLots);
const onJoin=boundary.filter(([a,b])=>a[0]===3&&b[0]===3);
assert.deepEqual(onJoin,[[[3,0],[3,1]],[[3,8],[3,9]]]);
assert.equal(boundary.length,9);
assert.equal(visitFenceBoundary([[[0,0],[6,6],[0,6]],[[1,1],[5,1],[5,5],[3,3]]]).
  filter(([a,b])=>a[0]===a[1]&&b[0]===b[1]).length,2);
const painter=runInNewContext(readFileSync(new URL("../src/farm-land-pasture.js",import.meta.url),"utf8")+"\nFarmLandPasture");
assert.equal(typeof painter.paintBoundary,"function");
const calls=[];
const target=()=>new EventTarget();
const viewport=Object.assign(target(),{clientWidth:320,clientHeight:640});
const context=new Proxy({},{
  get:(_,key)=>(...args)=>{calls.push([key,...args]);return key==="isPointInPath";}
});
const canvas={width:0,height:0,style:{},getContext:()=>context};
const mockPath=class {
  moveTo(){} lineTo(){} closePath(){}
};
const queued=[];
Object.assign(globalThis,{
  Path2D:mockPath,devicePixelRatio:1,Image:class{
    set src(value){calls.push(["image",value]);}
  },
  ResizeObserver:class{observe(){} disconnect(){}},
  requestAnimationFrame:fn=>(queued.push(fn),queued.length),cancelAnimationFrame:()=>{},
  FarmTerrainPainter:{create:()=>map=>calls.push(["terrain",map.lots.length])},
  FarmLandPasture:{paintBoundary:(_ctx,edges)=>calls.push(["fence",edges])}
});
const twoLots={...old,lots:joinedLots};
const dispose=mountVisitScene(viewport,canvas,JSON.stringify(twoLots),{in:target(),out:target(),center:target()});
queued.shift()();
const firstPaint=calls.findIndex(row=>row[0]==="terrain"),firstClip=calls.findIndex(row=>row[0]==="clip");
const firstFence=calls.findIndex(row=>row[0]==="fence");
assert.ok(firstPaint>=0&&firstPaint<firstFence&&firstFence<firstClip,"paint meadow and perimeter fence behind all read-only sprites");
assert.deepEqual(calls.filter(row=>row[0]==="terrain"),[["terrain",2]]);
assert.ok(calls.every(([type,path])=>type!=="stroke"&&type!=="fillText"&&(type!=="image"||!path.includes("mist"))));
assert.deepEqual(calls.filter(row=>row[0]==="fence"),[["fence",boundary]]);
assert.deepEqual(calls.find(row=>row[0]==="isPointInPath").slice(2),[3.36,3.24]);
dispose();
console.log("Read-only visit: seamless meadow, sprites clipped to owned land, and wood fence only on the outer boundary (no prices or seams).");
