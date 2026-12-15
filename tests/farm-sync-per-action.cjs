const a=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const source=fs.readFileSync("src/farm-account.mjs","utf8");
const section=(from,to)=>source.slice(source.indexOf(from),source.indexOf(to));
const work=section("function clearSyncTimer()","async function performReset(")+
 section("function flush(interactive","function rewardAvailability(");
const state={progress:{schemaVersion:1,coins:300,xp:0,plots:Array(10).fill("ready"),harvestInventory:{carrot:0}},world:null};
const calls=[],timers=new Map();let id=0,playing=false;
const account={uid:"alice",revision:1,dirty:false,syncedSnapshot:JSON.stringify(state),retryAt:0,
 backend:{write:async(uid,revision,snapshot)=>{calls.push({uid,revision,value:JSON.parse(snapshot)});return {revision:revision+1};}}};
const view=vm.createContext({
 resetting:false,active:account,timer:0,publicTimer:0,writing:null,paused:false,reconnect:false,visitsConfigured:false,
 document:{hidden:false},online:()=>true,matchRunning:()=>playing,canPlay:()=>true,TextEncoder,
 visitUi:{noteSaved(){}},live:()=>state,stageLocal(){},persistMeta(){},setStatus(){},update(){},
 setTimeout:(task,ms)=>{timers.set(++id,{task,ms});return id;},clearTimeout:i=>timers.delete(i)
});
vm.runInContext(work,view);
const queue=()=>{account.dirty=true;vm.runInContext("queue()",view);};
const drain=async()=>{
 for(const [key,job] of [...timers]){
  timers.delete(key);a.equal(job.ms,0);
  job.task();await view.writing;
 }
};
(async()=>{
 playing=true;
 for(let i=0;i<5;i++){state.progress.xp+=3;queue();await drain();}
 a.equal(calls.length,0,"finished cascades must remain local during the round");
 state.progress.plots=state.progress.plots.map(()=>null);queue();
 state.progress.harvestInventory.carrot=30;queue();
 state.progress.xp+=20;playing=false;queue();await drain();
 a.equal(calls.length,1,"harvest-all sends one completed snapshot");
 a.deepEqual(calls[0].value.progress,state.progress);
 state.progress.coins++;queue();await drain();
 a.equal(calls.length,2,"later stand-alone sale sends right away");
 a.equal(calls[1].revision,2);
 queue();await drain();a.equal(calls.length,2,"unchanged snapshots do not write");
 view.document.hidden=true;
 state.progress.harvestInventory.carrot++;
 queue();await drain();a.equal(calls.length,2,"ordinary writes still wait for the tab");
 a.equal(await vm.runInContext("flush(false,{backgroundHarvest:true})",view),true);
 a.equal(calls.length,3,"a confirmed friend harvest can sync in a background tab");
 a.equal(calls[2].value.progress.harvestInventory.carrot,31);
 console.log("Cloud account: one immediate sync for ten plots plus XP/items; no intermediate Match-3 writes.");
})().catch(e=>{console.error(e);process.exitCode=1;});
