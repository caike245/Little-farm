const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const read=name=>fs.readFileSync(require("node:path").join(__dirname,"..",name),"utf8");
class Control extends EventTarget{
 constructor(){super();this.classList={contains:key=>key==="screen-hidden",add(){},remove(){}};}
 append(){} querySelector(){return new Control();} setAttribute(){} showModal(){this.open=true;} close(){this.open=false;}
}
(async()=>{
 const window=new EventTarget(),document=new EventTarget(),locals=new Map(),googleCalls=[],cloudCalls=[];
 const controls={};document.getElementById=id=>controls[id]??=new Control();document.createElement=()=>new Control();document.body=new Control();
 let remote=null;
 const savedUser={uid:"anonymous-device",isAnonymous:true,providerData:[]};
 const google={user:()=>null,visits:{},watch:f=>f(null),read:()=>googleCalls.push("read"),write:()=>googleCalls.push("write"),logout:()=>googleCalls.push("logout")};
 const backend={user:()=>savedUser,visits:{rank:async()=>[{id:"rank",score:1}]},
  read:async uid=>{assert.equal(uid,savedUser.uid);cloudCalls.push("read");return remote;},
  write:async(uid,rev,snapshot)=>{assert.equal(uid,savedUser.uid);assert.equal(rev,remote?.revision||0);cloudCalls.push("write");remote={revision:rev+1,version:1,snapshot};return {revision:rev+1};}};
 const context=vm.createContext({window,document,MutationObserver:class{observe(){}},navigator:{onLine:true},Event,TextEncoder,
  localStorage:{getItem:k=>locals.get(k)??null,setItem:(k,v)=>locals.set(k,v),removeItem:k=>locals.delete(k)},
  language:"pt-BR",farmState:{},FARM_SAVE_KEY:"progress",FARM_BACKUP_KEY:"backup",FARM_SAVE_VERSION:8,
  applyLanguage(){},cloudConfigured:true,facebookConfigured:false,visitsConfigured:true,
  acceptedTerms:x=>x?.version===1,latestAcceptance:(a,b)=>a||b,
  mountFarmTerms:()=>({refresh(){}}),mountFarmGuestExit:()=>({openReminder(){window.reminds=(window.reminds||0)+1;return true;}}),
  mountFarmReset:()=>({cancel(){}}),resetButtonText:()=>'',connectFarmFirebase:async()=>google,connectGuestFarmFirebase:async()=>backend,mountFarmPlayerName:()=>({refresh(){}}),
  mountFarmVisits:({access})=>{window.rankingAccess=access;return {refresh(){},resetPublication(){}}},setTimeout,clearTimeout
 });
 window.LittleFarmWorld={getState:()=>null};
 window.applyFarmAccountSave=s=>{context.farmState=s.progress;};
 vm.runInContext(read("src/farm-save-store.js"),context);
 const src=read("src/farm-account.mjs").replace(/^import .*;\r?\n/gm,"");
 await vm.runInContext("(async()=>{"+src+";window.guestTest={enterGuest,leave,flush,retryGate};})()",context);
 const store=window.FarmSaveStore;
 store.set("progress",'{"coins":999}',{uid:"google-user",quiet:true});
 store.set("progress",JSON.stringify({schemaVersion:8,coins:20,missions:{tutorial:"done"},termsAccepted:{version:1,at:1}}),{uid:store.guestScope,quiet:true});
 await window.guestTest.enterGuest();
 assert.equal(window.LittleFarmCanPlay(),true);
 assert.equal(window.LittleFarmProfileUid,"anonymous-device");
 assert.equal(window.reminds,1);
 assert.equal(window.rankingAccess(),backend.visits);
 assert.equal(window.LittleFarmCanPurchaseWithGoogle(),false);
 assert.equal(context.farmState.coins,20);
 await window.guestTest.flush(true);
 assert.equal(JSON.parse(remote.snapshot).progress.coins,20);
 context.farmState.coins=35;store.set("progress",JSON.stringify(context.farmState));
 await window.guestTest.flush(true);
 assert.equal(JSON.parse(remote.snapshot).progress.coins,35);
 context.navigator.onLine=false;window.dispatchEvent(new Event("offline"));assert.equal(window.LittleFarmCanPlay(),false);
 context.navigator.onLine=true;await window.guestTest.retryGate();assert.equal(window.LittleFarmCanPlay(),true);
 await window.guestTest.leave();assert.equal(window.LittleFarmCanPlay(),false);assert.equal(window.rankingAccess(),null);
 await window.guestTest.enterGuest();assert.equal(context.farmState.coins,35);assert.equal(window.reminds,2);
 assert.equal(JSON.parse(store.get("progress","google-user")).coins,999);
 assert.equal(JSON.parse(store.get("progress",store.guestScope)).coins,20);
 assert.deepEqual(googleCalls,[]);
 assert(cloudCalls.includes("read")&&cloudCalls.includes("write"));
 console.log("Guest: legacy migration, private cloud backup, offline gate, same-device return and reminder, read-only ranking, no Google data changes");
})().catch(e=>{console.error(e);process.exitCode=1;});
