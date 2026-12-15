const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const core=require("../src/farm-login-rewards.js"),time=Date.parse;
assert.equal(core.date(time("2026-02-14T23:59:59Z")).day,14);
assert.equal(core.date(time("2026-02-15T00:00:00Z")).day,15);
assert.equal(core.date(time("2026-02-28")).length,28);
assert.equal(core.date(time("2028-02-29")).length,29);
assert.equal(core.date(time("2026-12-31")).length,31);
assert.equal(core.reward(28).coins,10000);
assert.equal(core.reward(29),null);
assert.equal(core.claim({month:"2026-01",days:[30]},time("2026-01-30")),null);
assert.equal(core.claim({month:"2026-01",days:[30]},time("2026-01-29")),null);
assert.deepEqual(core.claim({month:"2026-01",days:[30]},time("2026-01-31")).state,{version:2,month:"2026-01",count:1,lastDay:31});
let cursor=null;
for(let day=1;day<=28;day++){
  const ts=Date.UTC(2026,1,day),claim=core.claim(cursor,ts);
  assert.equal(claim.state.count,day);
  assert.equal(claim.medals,day%7===0?1:undefined);
  cursor=claim.state;
  assert.equal(core.claim(cursor,ts),null);
}
assert.equal(core.assess(cursor,time("2026-02-28")).status,"complete");
assert.equal(core.claim(cursor,time("2026-03-01")).state.count,1);
const late=core.claim(null,time("2026-12-20")).state;
assert.equal(late.count,1);
assert.equal(core.claim(late,time("2026-12-25")).state.count,2,"missed days don't skip rewards");
assert.equal(core.claim(late,time("2027-01-01")).state.count,1,"new month resets an incomplete pass");

const src=fs.readFileSync("src/farm-account.mjs","utf8").split("function rewardAvailability(){")[1].split("function sleepLimit")[0];
const baseline={version:2,month:"2026-12",count:6,lastDay:29};
const mockState=()=>({coins:50,friendshipMedals:13,goldenInventory:{"produce:strawberry":2},loginRewards:baseline});
let authoritative={revision:1,snapshot:JSON.stringify({progress:mockState(),world:null})},writes=0,reads=0;
function context(behavior,space=99){
  const state=mockState(),active={revision:1,dirty:false,uid:"test",resetId:null};
  const w={},f=()=>{};
  const c=vm.createContext({window:w,document:{querySelector:()=>null},canPlay:()=>true,online:()=>true,acceptedTerms:()=>true,
   resetting:false,attaching:false,resuming:false,pendingSignIn:null,guestStarting:false,paused:false,writing:null,rewardWriting:false,active,guest:false,
   farmState:state,FarmLoginRewards:{...core,claim:value=>core.claim(value,time("2026-12-30")),assess:value=>core.assess(value,time("2026-12-30"))},
   live:()=>({progress:state,world:null}),inventorySpaceFor:()=>space,
   api:{write:async(uid,rev,snapshot)=>{
     writes++;
     assert.equal(state.friendshipMedals,13,"no medal credit before Firebase acknowledgement");
     assert.equal(state.coins,50,"no local coin credit before acknowledgement");
     assert.equal(state.goldenInventory["produce:strawberry"],2,"no local item credit before acknowledgement");
     if(rev!==authoritative.revision)return {conflict:authoritative};
     authoritative={revision:rev+1,snapshot};
     if(behavior==="lose-response")throw Error("timeout");
     return {revision:rev+1};
   },read:async()=>{reads++; return {...authoritative,snapshot:JSON.stringify({...JSON.parse(authoritative.snapshot),progress:Object.fromEntries(Object.entries(JSON.parse(authoritative.snapshot).progress).reverse())})};}},
   update:f,clearSyncTimer:f,matchRunning:()=>false,queue:f,queuePublic:f,stageLocal:f,setStatus:f,
   hydrate:(u,s)=>Object.assign(state,s.progress),remoteValue:r=>r?.snapshot?JSON.parse(r.snapshot):null,updateFarmScreen:f,
   visitUi:{noteSaved:f},TextEncoder});
  active.backend=c.api;
  vm.runInContext("function rewardAvailability(){"+src,c);
  return {w,state,c};
}
(async()=>{
 const full=context(null,0);assert.equal((await full.w.claimLittleFarmLoginReward()).error,"full");
 const g=context();g.c.active=null;assert.equal((await g.w.claimLittleFarmLoginReward()).error,"guest");
 assert.equal(writes,0);assert.equal(reads,0);
 const a=context("lose-response"), b=context();
 assert.equal((await a.w.claimLittleFarmLoginReward()).reward.coins,250);
 assert.equal(a.state.friendshipMedals,14);
 assert.equal(a.state.coins,300);assert.equal(a.state.goldenInventory["produce:strawberry"],3);
 assert.equal(writes,1);assert.equal(reads,1);
 assert.equal((await a.w.claimLittleFarmLoginReward()).error,"taken");assert.equal(writes,1);
 assert.equal((await b.w.claimLittleFarmLoginReward()).error,"taken");assert.equal(writes,2);
 assert.equal(b.state.friendshipMedals,14);
 assert.equal(JSON.parse(authoritative.snapshot).progress.friendshipMedals,14);
 assert.equal(b.state.coins,300);assert.equal(JSON.parse(authoritative.snapshot).progress.goldenInventory["produce:strawberry"],3);
 console.log("PASS: date boundaries/FEB, legacy migration, 28 steps, late start/missed day/month reset, full bag + signed-out blocked, single atomic item/coins/medal grant, lost response and cross-device conflict.");
})().catch(e=>{console.error(e);process.exitCode=1;});
