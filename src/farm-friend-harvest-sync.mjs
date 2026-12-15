import {createFarmHarvestHelp,harvestMailLifetime} from "./farm-harvest-help-store.mjs?v=daily-help-1";
const mailError=code=>Object.assign(new Error(code),{code});

export async function openFarmSocialSession(expected){
  const path="https://www.gstatic.com/firebasejs/13.4.0/";
  const [A,U,R]=await Promise.all([import(path+"firebase-app.js"),import(path+"firebase-auth.js"),import(path+"firebase-database.js")]);
  for(const app of A.getApps().filter(app=>app.options.projectId==="little-farm-26e7d")){
    const auth=U.getAuth(app);
    if(auth.currentUser?.uid===expected.uid)return {auth,R,db:R.getDatabase(app)};
  }
  throw new Error("Farm account unavailable");
}

export function mountFarmHarvestSync({account,ready,save,mailbox=()=>{},onHarvest=()=>{},openSession=openFarmSocialSession,makeTransport=createFarmHarvestHelp}){
  let current=null,pending=[],rewards=[],unsubscribe=null,Connecting=null,lastFailed=0,working=false,cooldown=0;
  let expiryTimer=0,pruning=null,claiming=null;
  const notified=new Set();
  const expired=r=>r.createdAt+harvestMailLifetime<=Date.now();
  function publish(){
    const uid=current?.uid;
    mailbox({uid:uid||null,rewards:uid?rewards.filter(r=>!expired(r)):[],claim:id=>claim(uid,id)});
  }
  function scheduleExpiry(delay){
    clearTimeout(expiryTimer);
    if(!current||!rewards.length)return;
    const soon=Math.min(...rewards.map(r=>r.createdAt+harvestMailLifetime-Date.now()));
    expiryTimer=setTimeout(()=>void prune(),delay??Math.max(10,soon));
  }
  async function prune(){
    const session=current;
    if(!session||document.hidden||pruning)return;
    publish();
    const ids=rewards.filter(r=>expired(r)&&r.id!==claiming?.id).map(r=>r.id);
    if(!ids.length){scheduleExpiry(claiming?1500:undefined);return;}
    pruning=session;
    try{
      await session.api.consume(ids);
      if(current===session){rewards=rewards.filter(r=>!ids.includes(r.id));publish();}
    }catch(_){if(current===session)scheduleExpiry(30000);return;}
    finally{if(pruning===session)pruning=null;}
    if(current===session)scheduleExpiry();
  }
  function incoming(a,b){pending=a;rewards=b;publish();scheduleExpiry();}
  async function claim(uid,id){
    const session=current,state=farmState;
    const still=()=>current===session&&account()?.uid===uid&&farmState===state;
    if(!session||session.uid!==uid||!still())throw mailError("expired");
    if(working||claiming)throw mailError("busy");
    if(!rewards.some(r=>r.id===id&&!expired(r)))throw mailError("expired");
    claiming={uid,id};working=true;
    try{
      const reward=await session.api.reward(id);
      if(!still())throw mailError("expired");
      const previous=state.friendHarvest,journal=FarmFriendHarvest.normalize(previous);
      if(!journal.helper.includes(id)){
        const inventory=structuredClone(state.harvestInventory);
        if(journal.helper.length>=250)throw mailError("busy");
        if(!FarmFriendHarvest.applyHelper(reward))throw mailError("full");
        journal.helper.push(id);state.friendHarvest=journal;
        if(!persistFarmState()){
          state.harvestInventory=inventory;
          if(previous===undefined)delete state.friendHarvest;else state.friendHarvest=previous;
          throw mailError("save");
        }
        updateFarmScreen();
      }
      const saved=await save();
      if(!still()||!saved?.helper?.includes(id))throw mailError("save");
      // If removing the already-delivered item fails, its saved receipt prevents another credit.
      await session.api.consume([id]);
      if(still()){rewards=rewards.filter(r=>r.id!==id);publish();scheduleExpiry();}
      return {ok:true};
    }finally{working=false;claiming=null;if(still())scheduleExpiry();}
  }
  const eligible=u=>u&&!u.isAnonymous&&u.emailVerified===true;
  async function transport(){
    const user=account();
    if(!eligible(user))throw new Error("Verified farm account required");
    if(current?.uid===user.uid)return current.api;
    if(Connecting?.uid===user.uid)return Connecting.promise;
    const promise=openSession(user).then(options=>{
      if(account()?.uid!==user.uid)throw new Error("Farm account changed");
      const api=makeTransport(options);
      current={uid:user.uid,api};
      if(typeof api.watch==="function"){
        unsubscribe=api.watch(data=>{
          if(current?.api!==api)return;
          const changed=JSON.stringify([data.pending,data.rewards])!==JSON.stringify([pending,rewards]);
          incoming(data.pending,data.rewards);
          if(changed)cooldown=0;
          void process();
        },()=>{lastFailed=Date.now();reset();});
      }else{
        Promise.all([api.pending(),api.rewards()]).then(([a,b])=>{
          if(current?.api===api){incoming(a,b);void process();}
        }).catch(()=>{lastFailed=Date.now();reset();});
      }
      return api;
    }).finally(()=>{if(Connecting?.promise===promise)Connecting=null;});
    Connecting={uid:user.uid,promise};
    return promise;
  }
  function reset(){
    unsubscribe?.();unsubscribe=null;current=null;pending=[];rewards=[];cooldown=0;clearTimeout(expiryTimer);publish();
  }
  async function process(){
    if(working||!ready()||Date.now()<cooldown||!current||(!pending.length&&!rewards.length))return;
    const {uid,api}=current,state=farmState;
    const still=()=>current?.api===api&&account()?.uid===uid&&farmState===state;
    working=true;
    try{
      const journal=FarmFriendHarvest.normalize(state.friendHarvest),previous=state.friendHarvest;
      if(!pending.length&&!Object.keys(journal.owner).length&&!journal.helper.length)return;
      const fields=["plots","fieldCrops","harvestInventory","goldenInventory","missions","skillCarry","seasonPass"];
      const before=Object.fromEntries(fields.map(k=>[k,structuredClone(state[k])]));
      let changed=false;
      const finish=[],consume=[];
      for(const job of pending.slice(0,30)){
        if(Object.hasOwn(journal.owner,job.key)){finish.push([job,journal.owner[job.key]===1]);continue;}
        if(job.expired){finish.push([job,false]);continue;}
        if(!FarmFriendHarvest.valid(job.key)||Object.keys(journal.owner).length>=250)continue;
        const result=FarmFriendHarvest.applyOwner(job,Date.now(),items=>{
          (journal.ownerItems??={})[job.key]=items;
        });
        if(result==="wait")continue;
        if(result==="gone"){finish.push([job,false]);continue;}
        journal.owner[job.key]=result==="credited"?1:0;changed=true;
        finish.push([job,journal.owner[job.key]===1]);
      }
      for(const reward of rewards.slice(0,30)){
        if(journal.helper.includes(reward.id))consume.push(reward.id);
      }
      // Trim only against a complete bounded query; confirmed missing docs cannot pay again.
      if(pending.length<30)for(const id of Object.keys(journal.owner))
        if(!pending.some(j=>j.key===id)){
          delete journal.owner[id];if(journal.ownerItems)delete journal.ownerItems[id];changed=true;
        }
      if(journal.ownerItems&&!Object.keys(journal.ownerItems).length)delete journal.ownerItems;
      if(rewards.length<30){
        const remaining=journal.helper.filter(id=>rewards.some(j=>j.id===id));
        if(remaining.length!==journal.helper.length){journal.helper=remaining;changed=true;}
      }
      if(changed){
        state.friendHarvest=journal;
        if(!persistFarmState()){
          for(const [k,v] of Object.entries(before)){if(v===undefined)delete state[k];else state[k]=v;}
          if(previous===undefined)delete state.friendHarvest;else state.friendHarvest=previous;
          return;
        }
        updateFarmScreen();
      }
      if(!finish.length&&!consume.length)return;
      // A receipt must never be issued or deleted before the matching owner/private save is confirmed.
      const saved=await save();
      if(!still()||!saved)return;
      const confirmedHarvests=[];
      for(const [job,reward] of finish){
        if(!still())return;
        if(Object.hasOwn(journal.owner,job.key)&&saved.owner?.[job.key]!==journal.owner[job.key])continue;
        const receipt=await api.finish(job,{reward}).catch(()=>null);
        if(reward&&receipt?.rewarded===true&&saved.owner?.[job.key]===1)
          confirmedHarvests.push(saved.ownerItems?.[job.key]?{...job,items:saved.ownerItems[job.key]}:job);
      }
      const harvested=confirmedHarvests.filter(job=>!notified.has(uid+":"+job.key));
      if(still()&&harvested.length){
        for(const job of harvested)notified.add(uid+":"+job.key);
        while(notified.size>250)notified.delete(notified.values().next().value);
        void Promise.resolve().then(()=>onHarvest(harvested,uid,
          ()=>account()?.uid===uid&&farmState===state)).catch(()=>{});
      }
      const confirmed=consume.filter(id=>saved.helper?.includes(id));
      if(still()&&confirmed.length)await api.consume(confirmed);
      if(still()&&typeof api.watch!=="function")await Promise.all([api.pending(),api.rewards()]).then(([a,b])=>{if(still())incoming(a,b);});
    }catch(_){/* Leave cloud requests pending; private save journals make retry safe. */}
    finally{working=false;cooldown=Date.now()+10000;}
  }
  function refresh(){
    const user=account();
    if(current&&current.uid!==user?.uid)reset();
    if(!eligible(user)||(!current&&document.hidden))return;
    if(!current&&Date.now()-lastFailed>30000)void transport().catch(()=>{lastFailed=Date.now();});
    else if(current&&!unsubscribe&&!working&&Date.now()>=cooldown){
      const ref=current;cooldown=Date.now()+120000;
      void Promise.all([ref.api.pending(),ref.api.rewards()]).then(([a,b])=>{
        if(current!==ref)return;incoming(a,b);cooldown=0;return process();
      }).catch(()=>{lastFailed=Date.now();});
    }else void process();
  }
  window.addEventListener("littlefarm-login-reward-account",refresh);
  document.addEventListener("visibilitychange",()=>{if(!document.hidden){void prune();refresh();}});
  setInterval(refresh,2000);
  return {transport};
}
