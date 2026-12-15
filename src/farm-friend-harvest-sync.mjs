import {createFarmHarvestHelp} from "./farm-harvest-help-store.mjs?v=1";

export async function openFarmSocialSession(expected){
  const path="https://www.gstatic.com/firebasejs/13.4.0/";
  const [A,U,R]=await Promise.all([import(path+"firebase-app.js"),import(path+"firebase-auth.js"),import(path+"firebase-database.js")]);
  for(const app of A.getApps().filter(app=>app.options.projectId==="little-farm-26e7d")){
    const auth=U.getAuth(app);
    if(auth.currentUser?.uid===expected.uid)return {auth,R,db:R.getDatabase(app)};
  }
  throw new Error("Farm account unavailable");
}

export function mountFarmHarvestSync({account,ready,save}){
  let current=null,pending=[],rewards=[],unsubscribe=null,Connecting=null,lastFailed=0,working=false,cooldown=0;
  const eligible=u=>u&&!u.isAnonymous&&u.emailVerified===true;
  async function transport(){
    const user=account();
    if(!eligible(user))throw new Error("Verified farm account required");
    if(current?.uid===user.uid)return current.api;
    if(Connecting?.uid===user.uid)return Connecting.promise;
    const promise=openFarmSocialSession(user).then(options=>{
      if(account()?.uid!==user.uid)throw new Error("Farm account changed");
      const api=createFarmHarvestHelp(options);
      current={uid:user.uid,api};
      if(typeof api.watch==="function"){
        unsubscribe=api.watch(data=>{
          if(current?.api!==api)return;
          const changed=JSON.stringify([data.pending,data.rewards])!==JSON.stringify([pending,rewards]);
          pending=data.pending;rewards=data.rewards;
          if(changed)cooldown=0;
          void process();
        },()=>{lastFailed=Date.now();unsubscribe?.();unsubscribe=null;current=null;});
      }else{
        Promise.all([api.pending(),api.rewards()]).then(([a,b])=>{
          if(current?.api===api){pending=a;rewards=b;void process();}
        }).catch(()=>{lastFailed=Date.now();current=null;});
      }
      return api;
    }).finally(()=>{if(Connecting?.promise===promise)Connecting=null;});
    Connecting={uid:user.uid,promise};
    return promise;
  }
  function reset(){
    unsubscribe?.();unsubscribe=null;current=null;pending=[];rewards=[];cooldown=0;
  }
  async function process(){
    if(working||!ready()||Date.now()<cooldown||!current||(!pending.length&&!rewards.length))return;
    const {uid,api}=current,state=farmState;
    const still=()=>current?.api===api&&account()?.uid===uid&&farmState===state;
    working=true;
    try{
      const journal=FarmFriendHarvest.normalize(state.friendHarvest),previous=state.friendHarvest;
      const fields=["plots","fieldCrops","harvestInventory","goldenInventory","missions","skillCarry","seasonPass"];
      const before=Object.fromEntries(fields.map(k=>[k,structuredClone(state[k])]));
      let changed=false,bonus=0;
      const finish=[],consume=[];
      for(const job of pending.slice(0,30)){
        if(Object.hasOwn(journal.owner,job.key)){finish.push([job,journal.owner[job.key]===1]);continue;}
        if(job.expired){finish.push([job,false]);continue;}
        if(!FarmFriendHarvest.valid(job.key)||Object.keys(journal.owner).length>=250)continue;
        const result=FarmFriendHarvest.applyOwner(job);
        if(result==="wait")continue;
        if(result==="gone"){finish.push([job,false]);continue;}
        journal.owner[job.key]=result==="credited"?1:0;changed=true;
        finish.push([job,journal.owner[job.key]===1]);
      }
      for(const reward of rewards.slice(0,30)){
        if(!FarmFriendHarvest.valid(reward.id))continue;
        if(journal.helper.includes(reward.id)){consume.push(reward.id);continue;}
        if(journal.helper.length>=250||!FarmFriendHarvest.applyHelper(reward))continue;
        journal.helper.push(reward.id);consume.push(reward.id);changed=true;bonus++;
      }
      // Trim only against a complete bounded query; confirmed missing docs cannot pay again.
      if(pending.length<30)for(const id of Object.keys(journal.owner))
        if(!pending.some(j=>j.key===id)){delete journal.owner[id];changed=true;}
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
      for(const [job,reward] of finish){
        if(!still())return;
        if(Object.hasOwn(journal.owner,job.key)&&saved.owner?.[job.key]!==journal.owner[job.key])continue;
        await api.finish(job,{reward}).catch(()=>null);
      }
      const confirmed=consume.filter(id=>saved.helper?.includes(id));
      if(still()&&confirmed.length)await api.consume(confirmed);
      if(still()&&bonus&&confirmed.length){
        const copy={"pt-BR":"Bônus de ajuda recebido!",en:"Harvest help bonus received!",es:"¡Bono de ayuda recibido!",ja:"お手伝いボーナスを受け取りました！",zh:"已收到助收奖励！"};
        showFarmToast(copy[language]||copy["pt-BR"]);
      }
      if(still()&&typeof api.watch!=="function")await Promise.all([api.pending(),api.rewards()]).then(([a,b])=>{if(still()){pending=a;rewards=b;}});
    }catch(_){/* Leave cloud requests pending; private save journals make retry safe. */}
    finally{working=false;cooldown=Date.now()+10000;}
  }
  function refresh(){
    const user=account();
    if(current&&current.uid!==user?.uid)reset();
    if(!eligible(user)||document.hidden||!ready())return;
    if(!current&&Date.now()-lastFailed>30000)void transport().catch(()=>{lastFailed=Date.now();});
    else if(current&&!unsubscribe&&!working&&Date.now()>=cooldown){
      const ref=current;cooldown=Date.now()+120000;
      void Promise.all([ref.api.pending(),ref.api.rewards()]).then(([a,b])=>{
        if(current!==ref)return;pending=a;rewards=b;cooldown=0;return process();
      }).catch(()=>{lastFailed=Date.now();});
    }else void process();
  }
  window.addEventListener("littlefarm-login-reward-account",refresh);
  document.addEventListener("visibilitychange",()=>{if(document.hidden)reset();else refresh();});
  setInterval(refresh,2000);
  return {transport};
}
