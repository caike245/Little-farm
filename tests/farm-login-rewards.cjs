const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const core=require("../src/farm-login-rewards.js");
const time=s=>Date.parse(s);
assert.equal(core.date(time("2026-02-14T23:59:59Z")).day,14);
assert.equal(core.date(time("2026-02-15T00:00:00Z")).day,15);
assert.equal(core.reward(28,28),10000);assert.equal(core.reward(29,29),10000);assert.equal(core.reward(28,29),2500);
for(const [day,coins] of [[7,250],[14,600],[21,1200],[28,2500],[30,10000],[31,40]])assert.equal(core.reward(day,31),coins);
assert.equal(core.claim({month:"2026-01",days:[30]},time("2026-01-30")),null);
assert.equal(core.claim({month:"2026-01",days:[30]},time("2026-01-29")),null);
assert.deepEqual(core.claim({month:"2026-01",days:[30]},time("2026-02-01")).state,{month:"2026-02",days:[1]});
assert.deepEqual(core.normalize({month:"2026-02",days:[31,2,2,-2,1,1.3]}),{month:"2026-02",days:[1,2]});
const src=fs.readFileSync("src/farm-account.mjs","utf8").split("function rewardAvailability(){")[1].split("function sleepLimit")[0];
let authoritative={revision:1,snapshot:JSON.stringify({progress:{coins:50},world:null})},writes=0,reads=0;
function context(behavior){
  const state={coins:50},active={revision:1,dirty:false,uid:"test",resetId:null};
  const w={},f=()=>{};
  let guest=false,network=true;
  const c=vm.createContext({window:w,document:{querySelector:()=>null},canPlay:()=>network,online:()=>network,
   resetting:false,attaching:false,resuming:false,paused:false,writing:null,active,guest,
   farmState:state,FarmLoginRewards:{...core,claim(value){return core.claim(value,time("2026-12-30"));},assess(value){return core.assess(value,time("2026-12-30"));}},
   live:()=>({progress:state,world:null}),
   api:{write:async(uid,rev,snapshot)=>{
     writes++;
     if(rev!==authoritative.revision)return {conflict:authoritative};
     authoritative={revision:rev+1,snapshot};
     if(behavior==="lose-response")throw Error("timeout");
     return {revision:rev+1};
   },read:async()=>{reads++; if(behavior==="lose-response-and-read")throw Error("offline"); return {...authoritative,snapshot:JSON.stringify({...JSON.parse(authoritative.snapshot),progress:Object.fromEntries(Object.entries(JSON.parse(authoritative.snapshot).progress).reverse())})};}},
   update:f,clearSyncTimer:f,matchRunning:()=>false,queue:f,queuePublic:f,stageLocal:f,setStatus:f,
   hydrate:(u,s)=>Object.assign(state,s.progress),remoteValue:r=>r?.snapshot?JSON.parse(r.snapshot):null,updateFarmScreen:f,
   visitUi:{noteSaved:f},TextEncoder});
  vm.runInContext("function rewardAvailability(){"+src,c);
  return {w,state,c};
}
(async()=>{
 const a=context("lose-response"), b=context();
 assert.equal((await a.w.claimLittleFarmLoginReward()).coins,10000);
 assert.equal(a.state.coins,10050);assert.equal(writes,1);assert.equal(reads,1);
 assert.equal((await a.w.claimLittleFarmLoginReward()).error,"taken");assert.equal(writes,1);
 assert.equal((await b.w.claimLittleFarmLoginReward()).error,"taken");
 assert.equal(b.state.coins,10050);assert.equal(JSON.parse(authoritative.snapshot).progress.coins,10050);
 const g=context();g.c.guest=true;assert.equal((await g.w.claimLittleFarmLoginReward()).error,"guest");assert.equal(writes,2);
 console.log("PASS: calendar UTC boundary/FEB/rollover and grand prize; one write; lost response confirmed despite key order; retry/tab conflict no second credit; guest blocked.");
})().catch(e=>{console.error(e);process.exitCode=1;});