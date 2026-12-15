/* Reconcile time away on return, in one ordinary farm save. No background network work. */
function prepareEllieCookingAfk(since,now){
  const state=farmState,config=state.ellieCooking;
  if(!config?.unlocked||!config.afk||!config.enabled||!hasFarmCampfire())return null;
  const initial=state.cookingJob;
  if(initial&&!ellieOwnsCookingJob(initial))return null; // Never touch the player's pan.
  const from=Math.max(Number(since)||0,config.afkAt||0);
  if(!Number.isSafeInteger(from)||from<=0||!Number.isSafeInteger(now)||now-from<3000)return null;
  const end=Math.min(now,from+FARM_ELLIE_AFK_LIMIT);
  if(initial?.readyAt>end)return null;
  if(!initial&&!bestEllieCookingRecipe())return null;
  const restore={
    wood:state.wood,cookedInventory:{...state.cookedInventory},cookingJob:initial,
    harvestInventory:{...state.harvestInventory},missions:structuredClone(state.missions),ellieCooking:config
  };
  const pantry=state.poultry?.items,oldPantry=pantry?{...pantry}:null;
  const cooked=new Map();
  let cursor=from,count=0,changed=false;
  for(let i=0;i<1200;i++){
    const job=state.cookingJob;
    if(job){
      if(job.readyAt>end)break;
      const amount=1+(job.bonus||0);
      if(!farmCanStoreOutput("dish",job.id,amount,0))break;
      state.cookedInventory[job.id]=(state.cookedInventory[job.id]||0)+amount;
      state.cookingJob=null;
      cooked.set(job.id,(cooked.get(job.id)||0)+amount);
      cursor=Math.max(cursor,job.readyAt);count+=amount;changed=true;
    }
    if(cursor>=end)break;
    const recipe=bestEllieCookingRecipe();
    if(!recipe)break;
    startEllieCookingRecipe(state,recipe,cursor);changed=true;
  }
  if(!changed)return null;
  const last=state.cookingJob;
  if(last&&last!==initial&&last.readyAt>end&&now>end){
    // A partial dish keeps only the remaining counter beyond the absence cap.
    last.readyAt+=now-end;
  }
  for(const [id,amount] of cooked)FarmMissionState.record("cook",amount,id);
  state.ellieCooking={...config,afkAt:now};
  return {count,cooked,undo(){
    Object.assign(state,restore);
    if(oldPantry)state.poultry.items=oldPantry;
  }};
}
function settleEllieAfk(since,now=Date.now(),report){
  const cooking=prepareEllieCookingAfk(since,now);
  const gathering=typeof prepareEllieGatherAfk==="function"?prepareEllieGatherAfk(since,now):null;
  const milling=typeof prepareEllieMillAfk==="function"?prepareEllieMillAfk(since,now):null;
  if(!cooking&&!gathering&&!milling)return {count:0};
  if(!persistFarmState()){
    milling?.undo();gathering?.undo();cooking?.undo();
    return {count:0,retry:true};
  }
  updateFarmScreen();
  if(cooking)syncFarmCookingTimer();
  if(cooking?.count)window.dispatchEvent(new Event("littlefarm-missions-change"));
  report?.([...(cooking?Array.from(cooking.cooked,([id,amount])=>({kind:"dish",id,amount})):[]),...(gathering?.outputs||[]),...(milling?.outputs||[])]);
  return {count:cooking?.count||0,...(gathering?{worms:gathering.worms,fish:gathering.fish}:{}),...(milling?{milled:milling.count}:{})};
}
(function(){
  const key="ellie-afk-presence";
  let activeUid=null,seenState=null,lastSeen=0,storedAt=0,resumeAt=0,retryAt=0;
  function local(uid){
    try{return Number(FarmSaveStore.get(key,uid))||0;}catch(_){return 0;}
  }
  function stamp(uid,at){
    if(!uid||!Number.isSafeInteger(at)||at<1)return;
    try{
      if(at>local(uid))FarmSaveStore.set(key,String(at),{uid,quiet:true});
    }catch(_){/* The saved farm checkpoint still covers the next login. */}
  }
  function leave(){
    if(activeUid&&lastSeen&&!resumeAt)stamp(activeUid,lastSeen);
    activeUid=null;seenState=null;lastSeen=0;storedAt=0;resumeAt=0;retryAt=0;
  }
  function sample(){
    if(document.hidden||window.LittleFarmCanAutomate?.()!==true){leave();return false;}
    const uid=window.LittleFarmProfileUid;
    if(!uid||(!farmState.ellieCooking?.afk&&!(typeof hasEllieGatherAfk==="function"&&hasEllieGatherAfk())&&!(typeof hasEllieMillAfk==="function"&&hasEllieMillAfk()))){leave();return true;}
    const now=Date.now();
    if(activeUid!==uid||seenState!==farmState){
      leave();activeUid=uid;seenState=farmState;resumeAt=now;
    }
    window.LittleFarmEllieSummary?.flush(uid,farmState);
    if(resumeAt){
      if(now<retryAt||!farmCookingCanPlay()||document.querySelector("dialog[open]:not(#farmEllieDialog),.overlay.show,#seedShop.show,#farmInventory.show"))return false;
      const result=settleEllieAfk(local(uid),resumeAt,outputs=>window.LittleFarmEllieSummary?.queue(uid,farmState,outputs));
      if(result.retry){retryAt=now+10000;return false;}
      if(!window.LittleFarmEllieSummary){
      const notices=[];
      if(result.count)notices.push(ellieCookText(result.count===1?"afkToastOne":"afkToast",{n:farmQuantity(result.count)}));
      if(result.worms||result.fish)notices.push(ellieGatherText("away",{worms:farmQuantity(result.worms||0),fish:farmQuantity(result.fish||0)}));
      if(result.milled)notices.push(ellieMillText("awayToast",{n:farmQuantity(result.milled)}));
      if(notices.length)showFarmToast(notices.join(" "));
      }
      resumeAt=0;
    }
    lastSeen=now;
    if(now-storedAt>=20000){stamp(uid,now);storedAt=now;}
    return true;
  }
  // Check immediately before Ellie can start a live campfire task.
  window.syncEllieAfk=sample;
  window.addEventListener("pagehide",leave);
  window.addEventListener("offline",leave);
  document.addEventListener("visibilitychange",sample);
  window.addEventListener("DOMContentLoaded",()=>setInterval(sample,1000));
})();
