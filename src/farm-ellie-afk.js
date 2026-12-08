/* Reconcile time away on return, in one ordinary farm save. No background network work. */
function settleEllieAfk(since,now=Date.now()){
  const state=farmState,config=state.ellieCooking;
  if(!config?.unlocked||!config.afk||!config.enabled||!hasFarmCampfire())return {count:0};
  const initial=state.cookingJob;
  if(initial&&!ellieOwnsCookingJob(initial))return {count:0}; // Never touch the player's pan.
  const from=Math.max(Number(since)||0,config.afkAt||0);
  if(!Number.isSafeInteger(from)||from<=0||!Number.isSafeInteger(now)||now-from<3000)return {count:0};
  const end=Math.min(now,from+FARM_ELLIE_AFK_LIMIT);
  if(initial?.readyAt>end)return {count:0};
  if(!initial&&!bestEllieCookingRecipe())return {count:0};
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
  if(!changed)return {count:0};
  const last=state.cookingJob;
  if(last&&last!==initial&&last.readyAt>end&&now>end){
    // A partial dish keeps only the remaining counter beyond the absence cap.
    last.readyAt+=now-end;
  }
  for(const [id,amount] of cooked)FarmMissionState.record("cook",amount,id);
  state.ellieCooking={...config,afkAt:now};
  if(!persistFarmState()){
    Object.assign(state,restore);
    if(oldPantry)state.poultry.items=oldPantry;
    return {count:0,retry:true};
  }
  updateFarmScreen();syncFarmCookingTimer();
  if(count)window.dispatchEvent(new Event("littlefarm-missions-change"));
  return {count};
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
    if(document.hidden||window.LittleFarmCanAutomate?.()!==true){leave();return;}
    const uid=window.LittleFarmProfileUid;
    if(!uid||!farmState.ellieCooking?.afk){leave();return;}
    const now=Date.now();
    if(activeUid!==uid||seenState!==farmState){
      leave();activeUid=uid;seenState=farmState;resumeAt=now;
    }
    if(resumeAt){
      if(now<retryAt||!farmCookingCanPlay()||document.querySelector("dialog[open]:not(#farmEllieDialog),.overlay.show,#seedShop.show,#farmInventory.show"))return;
      const result=settleEllieAfk(local(uid),resumeAt);
      if(result.retry){retryAt=now+10000;return;}
      if(result.count)showFarmToast(ellieCookText(result.count===1?"afkToastOne":"afkToast",{n:farmQuantity(result.count)}));
      resumeAt=0;
    }
    lastSeen=now;
    if(now-storedAt>=20000){stamp(uid,now);storedAt=now;}
  }
  // Check immediately before Ellie can start a live campfire task.
  window.syncEllieAfk=sample;
  window.addEventListener("pagehide",leave);
  window.addEventListener("offline",leave);
  document.addEventListener("visibilitychange",sample);
  window.addEventListener("DOMContentLoaded",()=>setInterval(sample,1000));
})();
