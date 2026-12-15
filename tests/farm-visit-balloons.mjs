import assert from "node:assert/strict";
import {mountVisitHarvest} from "../src/farm-visit-harvest.mjs";
import {mountVisitScene} from "../src/farm-visit-scene.mjs";
class Node extends EventTarget {
  constructor(tag){super();this.tag=tag;this.children=[];this.style={};this.attrs={};}
  append(child){child.parent=this;this.children.push(child);}
  remove(){this.parent.children=this.parent.children.filter(child=>child!==this);}
  setAttribute(key,value){this.attrs[key]=value;}
  removeAttribute(key){delete this.attrs[key];}
  focus(){}
}
let resize;
Object.assign(globalThis,{
  document:{createElement:tag=>new Node(tag)},language:"pt-BR",
  cropName:id=>id,cropRasterSprite:(id,kind)=>id+"-"+kind+".webp",
  CROP_BY_ID:{carrot:{},orange:{},berry:{}},houseStageSprite:()=>"house.webp",
  farmCropVisualSize:id=>id==="orange"?.9:.3,farmFruitPatch:()=>null,farmPatchSeed:()=>1,
  Path2D:class{moveTo(){} lineTo(){} closePath(){}},Image:class{},
  ResizeObserver:class{constructor(cb){resize=cb;} observe(){} disconnect(){}},
  requestAnimationFrame:()=>1,cancelAnimationFrame:()=>{},
  FarmTerrainPainter:{create:()=>()=>{}},
});
const raw=JSON.stringify({v:1,c:12,r:12,t:"1".repeat(144),lots:[[[0,0],[12,0],[12,12],[0,12]]],house:[50,50,0],objects:[],
  beds:[[22,35,"carrot","ready"],[78,50,"berry","growing"]],fields:[[65,40,"orange","ready"]]});
const entries=[
  {crop:"carrot",x:22,y:35,key:"picked",at:0},{crop:"orange",x:65,y:40,key:"field",at:0},
  {crop:"berry",x:78,y:50,key:"grow",at:Date.now()+250},{crop:"carrot",x:11,y:11,key:"missing",at:0}
];
const v=Object.assign(new Node("div"),{clientWidth:350,clientHeight:700,getBoundingClientRect:()=>({left:0,top:0})});
const canvas=Object.assign(new Node("canvas"),{getContext:()=>new Proxy({},{get:()=>()=>false})});
const controls={in:new Node("button"),out:new Node("button"),center:new Node("button")};
const calls=[],matches=[];let used=10;
const settle=()=>new Promise(resolve=>setImmediate(resolve));
const stop=mountVisitHarvest(v,"farm-owner",entries,async()=>({
  usage:async()=>({used,limit:10}),
  request:async (...args)=>{calls.push(args);if(calls.length===1)throw new Error("retry");}
}),(crop,result)=>{matches.push({crop,result});return true;},()=>true);
const dispose=mountVisitScene(v,canvas,raw,controls,stop.position);
const [layer,status]=v.children,[bed,field]=layer.children;
assert.equal(layer.children.length,2);
assert.equal(bed.tag,"button");assert.equal(bed.children[0].src,"carrot-produce.webp");
assert.equal(field.children[0].src,"orange-produce.webp");
assert.match(bed.attrs["aria-label"],/carrot/);
assert.notEqual(bed.style.left,field.style.left);
assert.ok(parseFloat(field.style.top)<parseFloat(bed.style.top)*1.3);
const baseTransform=layer.style.transform;
controls.in.dispatchEvent(new Event("click"));
assert.notEqual(layer.style.transform,baseTransform,"zoom should transform the whole interaction layer");
assert.equal(layer.children[0],bed,"pan and zoom must not rebuild controls");
const pointer=(type,x,y)=>Object.assign(new Event(type),{pointerId:1,button:0,clientX:x,clientY:y});
const zoomed=layer.style.transform;
v.dispatchEvent(pointer("pointerdown",100,300));
v.dispatchEvent(pointer("pointermove",140,324));
v.dispatchEvent(pointer("pointerup",140,324));
assert.notEqual(layer.style.transform,zoomed,"pointer panning should move balloons with the ground");
const original=bed.style.left;v.clientWidth=400;resize();
assert.notEqual(bed.style.left,original,"resizing should recompute positions in CSS pixels");
const click=()=>bed.dispatchEvent(new Event("click"));
click();await settle();
assert.equal(matches.length,0,"daily limit stops the puzzle before it starts");
assert.match(status.textContent,/21h/);used=9;
click();click();field.dispatchEvent(new Event("click"));await settle();
assert.equal(matches.length,1,"only one puzzle can start per visit");
assert.equal(calls.length,0,"opening the puzzle does not request a harvest");
await matches[0].result(false,"moves");
assert.equal(calls.length,0,"losing does not request a harvest");
assert.equal(bed.disabled,false);
click();await settle();await matches[1].result(false,"cancel");
assert.equal(calls.length,0,"quitting does not request a harvest");
assert.equal(bed.disabled,false);
click();click();await settle();await matches[2].result(true,"moves");
assert.equal(calls.length,1,"disable duplicate submissions while the request is pending");
assert.equal(bed.disabled,false);assert.match(status.textContent,/Tente novamente/);
click();await settle();await matches[3].result(true,"moves");
assert.deepEqual(calls,[["farm-owner","picked","carrot"],["farm-owner","picked","carrot"]]);
assert.ok(!layer.children.includes(bed));assert.match(status.textContent,/Ajuda enviada/);
await new Promise(r=>setTimeout(r,260));
assert.ok(layer.children.some(child=>child.children[0].src==="berry-produce.webp"),"newly ripe crops should appear without reopening");
assert.ok(!layer.children.some(child=>child.attrs["aria-label"]?.includes("carrot")),"no action without a matching crop anchor");
stop();dispose();assert.equal(v.children.length,0);
console.log("Visit crop help: matching sprite balloon, pan/zoom/resize, readiness timer, mocked retry and completion.");
