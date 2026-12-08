import assert from "node:assert/strict";
import {createRealtimeFarmStore,packFarmSnapshot,unpackFarmSave,farmSavePatch} from "../src/farm-realtime.mjs";
const original={progress:{schemaVersion:1,coins:300,xp:5,plots:[null,{crop:"carrot"}],missions:{done:false},wood:0},world:{tiles:[],objects:[]}};
const stringify=JSON.stringify, base=packFarmSnapshot(stringify(original)), clone=structuredClone;
assert.deepEqual(JSON.parse(unpackFarmSave({version:1,revision:3,...base}).snapshot),original);
const richer={...original,progress:{...original.progress,coins:301}};
const next=packFarmSnapshot(stringify(richer));
assert.deepEqual(farmSavePatch(base,next,4),{revision:4,updatedAt:{".sv":"timestamp"},"progress/coins":301});
const goldState={...richer,progress:{...richer.progress,goldenInventory:{"egg:":1,"produce:carrot":2}}};
const goldWire=packFarmSnapshot(stringify(goldState));
assert.deepEqual(farmSavePatch(next,goldWire,5),{revision:5,updatedAt:{".sv":"timestamp"},"progress/goldenInventory":'{"egg:":1,"produce:carrot":2}'});
assert.deepEqual(JSON.parse(unpackFarmSave({version:1,revision:5,...goldWire}).snapshot),goldState);
const noWorld=packFarmSnapshot(stringify({progress:{schemaVersion:1,xp:5},world:null}));
assert.deepEqual(farmSavePatch(base,noWorld,4),{revision:4,updatedAt:{".sv":"timestamp"},"progress/coins":null,"progress/plots":null,"progress/missions":null,"progress/wood":null,world:null});
assert.throws(()=>unpackFarmSave({version:1,revision:2,progress:{plots:"not-json"}}),{code:"bad-save"});
const skillSave={...original,progress:{...original.progress,skills:{bag:1},skillTrail:{v:1,base:Array(12).fill(0),steps:[0]}}};
const upgradedSave={...skillSave,progress:{...skillSave.progress,coins:100,skillNodeLevels:{m0:18}}};
const upgradedWire=packFarmSnapshot(stringify(upgradedSave));
assert.deepEqual(JSON.parse(unpackFarmSave({version:1,revision:8,...upgradedWire}).snapshot),upgradedSave);
assert.deepEqual(farmSavePatch(packFarmSnapshot(stringify(skillSave)),upgradedWire,8),{
  revision:8,updatedAt:{".sv":"timestamp"},"progress/coins":100,"progress/skillNodeLevels":'{"m0":18}'
});


const wire=new Map(), calls=[];
let offline=false, loseResponse=false, legacyReads=0;
const fetcher=async (target,{method,body})=>{
  const uid=target.pathname.split("/").at(-1).replace(".json","");
  assert.equal(target.searchParams.get("auth"),"test-"+uid);
  calls.push({uid,method,patch:body&&JSON.parse(body)});
  if(offline)throw new Error("offline");
  const current=wire.get(uid);
  if(method==="GET")return Response.json(current??null);
  const patch=JSON.parse(body);
  if(current&&patch.revision!==current.revision+1)return new Response(null,{status:401});
  const updated=clone(current??{});
  for(const [location,value] of Object.entries(patch)){
    const [first,last]=location.split("/");
    const node=last?(updated[first]??={}):updated;
    if(value===null)delete node[last??first];else node[last??first]=value;
  }
  wire.set(uid,updated);
  if(loseResponse)throw new Error("Response lost after write");
  return new Response(null,{status:204});
};
const account=uid=>({uid,getIdToken:async()=>"test-"+uid});
const alice=account("alice"),bob=account("bob");let current=alice;
const options={url:"https://example.invalid",user:()=>current,fetcher,readLegacy:async uid=>{
  legacyReads++;
  return uid==="alice"?{version:1,revision:3,snapshot:stringify(original)}:null;
}};
const first=createRealtimeFarmStore(options),second=createRealtimeFarmStore(options);
assert.deepEqual(JSON.parse((await first.read("alice")).snapshot),original);
assert.equal(wire.get("alice").revision,3);
assert.equal(legacyReads,1);
assert.equal((await second.read("alice")).revision,3);
assert.equal(legacyReads,1);
assert.deepEqual(await first.write("alice",3,stringify(original)),{revision:3});
assert.deepEqual(await first.write("alice",3,stringify(richer)),{revision:4});
assert.deepEqual(calls.at(-1).patch,farmSavePatch(base,next,4));
const stale=await second.write("alice",3,stringify({...original,progress:{...original.progress,xp:40}}));
assert.equal(stale.conflict.revision,4);assert.equal(wire.get("alice").progress.xp,5);
assert.deepEqual(await second.write("alice",3,stringify(richer)),{conflict:stale.conflict});
const later=stringify({...richer,progress:{...richer.progress,xp:7}});
loseResponse=true;
await assert.rejects(first.write("alice",4,later),/Response lost/);
loseResponse=false;
assert.deepEqual(await first.write("alice",4,later),{revision:5});
offline=true;
await assert.rejects(first.read("alice"),/offline/);assert.equal(legacyReads,1);
offline=false;current=bob;
await assert.rejects(first.read("alice"),/Account changed/);
assert.equal(await first.read("bob"),null);
assert.deepEqual(await first.write("bob",0,stringify(original)),{revision:1});
assert.equal(wire.get("alice").revision,5);
console.log("Realtime save: partial writes, round trip, legacy migration, no double copy, conflicts, network failure and account isolation OK");

const millSave={...upgradedSave,progress:{...upgradedSave.progress,
  skills:{bag:1,millYield:1},skillTrail:{v:2,base:Array(13).fill(0),steps:[0,3],legacySteps:1},
  skillCarry:{v:2,millYield:600}}};
const millWire=packFarmSnapshot(stringify(millSave));
assert.deepEqual(JSON.parse(unpackFarmSave({version:1,revision:9,...millWire}).snapshot),millSave);
assert.deepEqual(Object.keys(farmSavePatch(upgradedWire,millWire,9)).sort(),[
  "progress/skillCarry","progress/skillTrail","progress/skills","revision","updatedAt"
]);

const animalSave={...original,progress:{...original.progress,coins:250,poultry:{flock:[0,0,0,0,0],
  incubation:[1700000000000],stored:{"azo-0":{kind:"hen",golden:true},"azo-1":{kind:"cow",readyAt:1700000000000,amount:3,gold:1}}}}};
const animalWire=packFarmSnapshot(stringify(animalSave));
assert.deepEqual(JSON.parse(unpackFarmSave({version:1,revision:10,...animalWire}).snapshot),animalSave);
assert.deepEqual(Object.keys(farmSavePatch(base,animalWire,10)).sort(),[
  "progress/coins","progress/poultry","revision","updatedAt"
]);

const stacksSave={...millSave,progress:{...millSave.progress,
  coins:42,skills:{bag:1,millYield:1,stackSize:1},
  skillTrail:{v:3,base:Array(14).fill(0),steps:[0,3,7],legacySteps:1,v2Steps:2},
  skillNodeLevels:{m7:234}}};
const stacksWire=packFarmSnapshot(stringify(stacksSave));
assert.deepEqual(JSON.parse(unpackFarmSave({version:1,revision:10,...stacksWire}).snapshot),stacksSave);
assert.deepEqual(Object.keys(farmSavePatch(millWire,stacksWire,10)).sort(),[
  "progress/coins","progress/skillNodeLevels","progress/skillTrail","progress/skills","revision","updatedAt"
]);

const fishingSave={...original,progress:{...original.progress,
  poultry:{flock:[],items:{worm:9,tilapia:4},fishing:{enabled:true,nextAt:1700000000000}},
  goldenInventory:{"fish:tuna":1}}};
const fishingWire=packFarmSnapshot(stringify(fishingSave));
assert.deepEqual(JSON.parse(unpackFarmSave({version:1,revision:11,...fishingWire}).snapshot),fishingSave);
assert.deepEqual(Object.keys(farmSavePatch(base,fishingWire,11)).sort(),[
  "progress/goldenInventory","progress/poultry","revision","updatedAt"
]);

const gatheringSave={...fishingSave,progress:{...fishingSave.progress,
  poultry:{...fishingSave.progress.poultry,ellieGatherAt:1700000060000,wormJob:{ellie:true,readyAt:1700000120000},
    wormRaising:{enabled:true,afk:true},fishing:{enabled:true,afk:true,cadence:2,nextAt:1700000390000}}}};
const gatheringWire=packFarmSnapshot(stringify(gatheringSave));
assert.deepEqual(JSON.parse(unpackFarmSave({version:1,revision:12,...gatheringWire}).snapshot),gatheringSave);
assert.deepEqual(Object.keys(farmSavePatch(fishingWire,gatheringWire,12)).sort(),[
  "progress/poultry","revision","updatedAt"
]);
