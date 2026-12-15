import assert from "node:assert/strict";
import {mountFarmHarvestSync} from "../src/farm-friend-harvest-sync.mjs";

globalThis.window=new EventTarget();
globalThis.document=Object.assign(new EventTarget(),{hidden:false});
let tick,watch,hasCloudSave=false,applied=0,finishCount=0,now=Date.now();
const clock=Date.now;
Date.now=()=>now;
globalThis.setInterval=fn=>{tick=fn;};
globalThis.farmState={plots:[],harvestInventory:{}};
globalThis.persistFarmState=()=>true;
globalThis.updateFarmScreen=()=>{};
globalThis.FarmFriendHarvest={
 normalize:j=>({owner:{...j?.owner},ownerItems:{...j?.ownerItems},helper:[]}),valid:()=>true,
 applyOwner(job,at,credit){if(job.crop==="gone")return "gone";applied++;credit([4,1]);return "credited";}
};
const user={uid:"owner",emailVerified:true},notes=[];
const job={key:"carrot-help-key",helperUid:"friend",crop:"carrot"};
const gone={...job,key:"gone-crop-key",crop:"gone"};
const transport={watch(cb){watch=cb;return ()=>{};},async finish(){finishCount++;return {rewarded:true};}};
const sync=mountFarmHarvestSync({
 account:()=>user,ready:()=>true,save:async()=>hasCloudSave?structuredClone(farmState.friendHarvest):null,
 openSession:async()=>({}),makeTransport:()=>transport,
 onHarvest:(jobs,uid,still)=>{assert.equal(uid,"owner");assert.ok(still());notes.push(...jobs);}
});
const settle=()=>new Promise(resolve=>setImmediate(resolve));
await sync.transport();
watch({pending:[job,gone],rewards:[]});await settle();
assert.deepEqual(notes,[],"not before cloud save");
assert.equal(finishCount,0);
assert.deepEqual(farmState.friendHarvest.ownerItems[job.key],[4,1],"exact counts are saved for retries");
hasCloudSave=true;
document.hidden=true;document.dispatchEvent(new Event("visibilitychange"));
now+=11000;tick();await settle();
assert.deepEqual(notes,[{...job,items:[4,1]}],"owner tab in the background still processes the credited crop and its helper");
document.hidden=false;document.dispatchEvent(new Event("visibilitychange"));
assert.equal(applied,1,"retry does not harvest twice");
now+=11000;tick();await settle();
assert.deepEqual(notes,[{...job,items:[4,1]}],"reconnection and retry do not duplicate the notice");
Date.now=clock;
console.log("Confirmed friend harvest notices: save gate, credited crops only, no repeated notification.");
