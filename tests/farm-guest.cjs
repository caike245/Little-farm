const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
const root=require("node:path").join(__dirname,"..");
const read=path=>fs.readFileSync(require("node:path").join(root,path),"utf8");
class Control extends EventTarget {
  append(){}
  querySelector(){return new Control();}
  setAttribute(){}
  showModal(){this.open=true;}
  close(){this.open=false;}
}
(async()=>{
  const window=new EventTarget(),document=new EventTarget(),locals=new Map(),cloudCalls=[];
  document.getElementById=id=>controls[id]??=(new Control());
  document.createElement=()=>new Control();
  document.body=new Control();
  const controls={};
  const api={
    user:()=>null,visits:{},watch:signed=>signed(null),read:()=>cloudCalls.push("read"),
    write:()=>cloudCalls.push("write"),logout:()=>cloudCalls.push("logout")
  };
  const context=vm.createContext({
    window,document,MutationObserver:class{observe(){}},navigator:{onLine:true},Event,
    localStorage:{getItem:k=>locals.get(k)??null,setItem:(k,v)=>locals.set(k,v),removeItem:k=>locals.delete(k)},
    language:"pt-BR",farmState:{},FARM_SAVE_KEY:"progress",FARM_BACKUP_KEY:"backup",FARM_SAVE_VERSION:8,
    applyLanguage(){},cloudConfigured:true,facebookConfigured:false,visitsConfigured:true,
    mountFarmReset:()=>({cancel(){}}),resetButtonText:()=>'',connectFarmFirebase:async()=>api, mountFarmPlayerName:()=>({refresh(){}}),
    mountFarmVisits:({access})=>{window.rankingAccess=access;return {refresh(){},resetPublication(){}}},
    setTimeout,clearTimeout
  });
  window.applyFarmAccountSave=s=>{context.farmState=s.progress;};
  window.openFarmTutorial=()=>{window.starts=(window.starts||0)+1;};
  vm.runInContext(read("src/farm-save-store.js"),context);
  const run=s=>vm.runInContext(s,context);
  const moduleSource=read("src/farm-account.mjs").replace(/^import .*;\n/gm,"");
  await run("(async()=>{"+moduleSource+";window.guestTest={enterGuest,leave};})()");
  const store=window.FarmSaveStore;
  store.set("progress",'{"coins":999}',{uid:"google-user",quiet:true});
  store.set("progress",'{"coins":777}',{uid:null,quiet:true});
  window.guestTest.enterGuest();
  assert.equal(window.LittleFarmCanPlay(),true);
  assert.equal(window.starts,1);
  assert.equal(window.rankingAccess(),null);
  store.set("progress",'{"coins":20,"missions":{"tutorial":"done"}}');
  context.navigator.onLine=false;
  window.dispatchEvent(new Event("offline"));
  assert.equal(window.LittleFarmCanPlay(),false);
  assert.equal(controls.farmLoginGate.open,true);
  context.navigator.onLine=true;
  window.dispatchEvent(new Event("online"));
  assert.equal(window.LittleFarmCanPlay(),true);
  await window.guestTest.leave();
  assert.equal(window.LittleFarmCanPlay(),false);
  assert.equal(controls.farmLoginGate.open,true);
  window.guestTest.enterGuest();
  assert.equal(context.farmState.coins,20);
  assert.equal(JSON.parse(store.get("progress","google-user")).coins,999);
  assert.equal(JSON.parse(store.get("progress",null)).coins,777);
  assert.equal(window.starts,2); // once on entry and once when a pending tutorial resumes online
  assert.deepEqual(cloudCalls,[]);
  console.log("Guest: tutorial, persistence, account isolation, offline gate and no cloud calls");
})().catch(error=>{console.error(error);process.exitCode=1;});
