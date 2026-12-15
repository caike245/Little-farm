import a from "node:assert/strict";
import {mountFarmHarvestSync} from "../src/farm-friend-harvest-sync.mjs";

globalThis.window=new EventTarget();
globalThis.document=Object.assign(new EventTarget(),{hidden:false});
globalThis.setInterval=()=>0;
const realSetTimeout=globalThis.setTimeout;
globalThis.setTimeout=(cb,ms)=>{const i=realSetTimeout(cb,ms);i.unref();return i;};
globalThis.farmState={harvestInventory:{carrot:0}};
let capacity=1,localWrites=0,confirmed=true,removeFails=false;
globalThis.persistFarmState=()=>{localWrites++;return true;};
globalThis.updateFarmScreen=()=>{};
globalThis.FarmFriendHarvest={
 normalize:j=>({owner:{...j?.owner},helper:[...j?.helper||[]]}),
 applyHelper:()=>{if(!capacity)return false;farmState.harvestInventory.carrot++;return true;}
};
const player={uid:"helper",emailVerified:true};
const good={id:"fresh_12345678901234",crop:"carrot",ownerUid:"owner",key:"crop_fake_1234",createdAt:Date.now()};
const old={...good,id:"older_12345678901234",createdAt:Date.now()-8*86400000};
let rows=[good,old],view,watch,deleted=[],read=0;
const transport={
 watch(cb){watch=cb;cb({pending:[],rewards:rows});return ()=>{};},
 async reward(id){read++;return rows.find(r=>r.id===id);},
 async consume(ids){
  if(removeFails&&ids.includes(good.id))throw Error("offline");
  deleted.push(...ids);rows=rows.filter(r=>!ids.includes(r.id));watch({pending:[],rewards:rows});
 }
};
const sync=mountFarmHarvestSync({
 account:()=>player,ready:()=>false,save:async()=>confirmed?structuredClone(farmState.friendHarvest):null,
 mailbox:m=>{view=m;},openSession:async()=>({}),makeTransport:()=>transport
});
await sync.transport();
a.equal(farmState.harvestInventory.carrot,0,"no automatic inventory credit");
a.deepEqual(view.rewards.map(r=>r.id),[good.id]);
await a.rejects(view.claim(old.id),{code:"expired"});
await new Promise(r=>realSetTimeout(r,40));
a.deepEqual(deleted,[old.id],"expired message physically removed without credit");
capacity=0;
await a.rejects(view.claim(good.id),{code:"full"});
a.equal(farmState.harvestInventory.carrot,0);a.equal(localWrites,0);
capacity=1;confirmed=false;
await a.rejects(view.claim(good.id),{code:"save"});
a.equal(farmState.harvestInventory.carrot,1);a.equal(view.rewards.length,1,"do not delete before persistence");
confirmed=true;removeFails=true;
await a.rejects(view.claim(good.id),/offline/);
a.equal(farmState.harvestInventory.carrot,1);
removeFails=false;
await view.claim(good.id);
a.deepEqual(deleted,[old.id,good.id]);
a.equal(farmState.harvestInventory.carrot,1);a.equal(localWrites,1);
a.deepEqual(view.rewards,[]);
await a.rejects(view.claim(good.id),{code:"expired"});
a.equal(read,4);
console.log("Friend reward mail: no automatic credit, expiry cleanup, inventory limit, retry and one confirmed payout.");
