/* Missions are a part of the existing per-account farm save. No Firestore reads here. */
const FarmMissionState=(()=>{
  const DAY_MS=86400000, MAX=1000000000;
  const kinds=["earn","match","harvest","deliver","cook","deliverFood"];
  const totals=["match","seed","plant","harvestAny","decorate","cookAny","deliverFoodAny"];
  const milestones=[
    ["match-1","match",1,12,20],["clear-3","clear",3,20,20],["clear-all","clear",CLEANUP_PHASES,40,35],
    ["seed-1","seed",1,15,20],["plant-1","plant",1,20,25],["harvest-3","harvestAny",3,20,35],
    ["level-5","level",5,35,30],["decorate-1","decorate",1,20,25],["match-15","match",15,35,40],
    ["plant-5","plant",5,40,45],["harvest-20","harvestAny",20,45,50],
    ["expand-1","expand",1,65,55],["house-1","house",1,65,55],["level-10","level",10,80,65],
    ["level-20","level",20,120,100],["expand-3","expand",3,120,85],["house-3","house",3,100,100],
    ["cook-1","cookAny",1,25,30],["cook-5","cookAny",5,60,50],["cook-15","cookAny",15,145,95],
    ["deliver-food-3","deliverFoodAny",3,65,55],["deliver-food-10","deliverFoodAny",10,135,90]
  ];
  const count=value=>Math.max(0,Math.min(MAX,Math.floor(Number(value)||0)));
  const ids=(raw,allowed)=>Array.isArray(raw)?[...new Set(raw.filter(id=>allowed.includes(id)))]:[];
  // UTC midnight is 21h in Brasília. Keep the same keys so existing mission
  // progress and already-claimed rewards survive the rollout.
  const dayNumber=now=>Math.floor(now/DAY_MS);
  const dayText=day=>new Date(day*DAY_MS).toISOString().slice(0,10);
  const isCrop=id=>typeof id==="string"&&Object.hasOwn(CROP_BY_ID,id);
  const isProduce=id=>isCrop(id)&&id!=="wood-tree"&&CROP_BY_ID[id].category!=="wood";
  const safeRecipeId=id=>typeof id==="string"&&/^[a-z][a-z0-9_-]{0,79}$/.test(id);
  const cookingOwned=()=>farmState.stove?.purchased===true||(typeof hasFarmCampfire==="function"&&hasFarmCampfire());
  const recipes=()=>typeof farmCookingRecipes==="function"?farmCookingRecipes():[];
  const boundedLevel=level=>Math.max(1,Math.min(100,count(level)));
  const seedFor=(uid,day)=>{
    let hash=2166136261;
    for(const ch of uid+":"+day)hash=Math.imul(hash^ch.charCodeAt(0),16777619);
    return hash>>>0;
  };
  const random=seed=>()=>{
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/4294967296;
  };
  function normalize(raw,saved){
    const old=raw&&typeof raw==="object"?raw:{};
    const history=Object.fromEntries(totals.map(kind=>[kind,count(old.totals?.[kind])]));
    if(!old.totals){
      // These already-earned achievements can be safely recovered from older saves.
      history.match=Math.min(CLEANUP_PHASES,Math.max(0,count(saved.phase)-1));
      history.plant=[saved.plots,saved.fieldCrops].reduce((n,list)=>n+(Array.isArray(list)?list.filter(entry=>isCrop(entry?.crop)).length:0),0);
      history.harvestAny=CROP_CATALOG.reduce((n,crop)=>Math.min(MAX,n+(isProduce(crop.id)?count(saved.harvestInventory?.[crop.id]):0)),0);
    }
    const rawDay=old.daily,day=rawDay?.day;
    const daily=Number.isInteger(day)&&day>=0&&day<=1000000?{
      day,level:boundedLevel(rawDay.level),startedCleaning:rawDay.startedCleaning===true,
      earn:count(rawDay.earn),match:count(rawDay.match),
      harvest:Object.fromEntries(CROP_CATALOG.flatMap(({id})=>count(rawDay.harvest?.[id])?[[id,count(rawDay.harvest[id])]]:[])),
      cooking:safeRecipeId(rawDay.cooking?.recipe)?{recipe:rawDay.cooking.recipe,cooked:count(rawDay.cooking.cooked)}:null,
      claimed:ids(rawDay.claimed,kinds)
    }:null;
    return {totals:history,claimed:ids(old.claimed,milestones.map(([id])=>id)),daily,
      tutorial:old.tutorial==="pending"||old.tutorial==="done"?old.tutorial:null};
  }
  function today(now=Date.now()){
    const missions=farmState.missions,day=dayNumber(now);
    if(!missions.daily||missions.daily.day<day){
      const level=boundedLevel(farmState.level),startedCleaning=farmState.phase<=CLEANUP_PHASES;
      const candidates=!startedCleaning&&level>=10&&cookingOwned()?
        recipes().filter(row=>safeRecipeId(row?.id)&&row.level<=level).sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0):[];
      // Snapshot the chosen dish. New levels, catalog changes or reloads must not replace today's assignment.
      const draw=random(seedFor((window.LittleFarmProfileUid||"")+":cooking",day));
      const recipe=candidates[Math.floor(draw()*candidates.length)];
      missions.daily={day,level,startedCleaning,earn:0,match:0,harvest:{},claimed:[],cooking:recipe?{recipe:recipe.id,cooked:0}:null};
    }
    return missions.daily;
  }
  function formatGoal(def,progress,claimed){
    return {...def,progress:Math.min(def.target,progress),ready:!claimed&&progress>=def.target,claimed};
  }
  function daily(now=Date.now()){
    const entry=today(now),{day,level}=entry;
    const rng=random(seedFor(window.LittleFarmProfileUid||"",day));
    const tier=Math.min(5,Math.floor(level/10));
    const choose=list=>list[Math.floor(rng()*list.length)];
    const goals=[];
    const basic=(kind,target,coins,xp,progress,subject={})=>{
      goals.push(formatGoal({id:"d:"+day+":"+kind,kind,target,coins,xp,...subject},progress,entry.claimed.includes(kind)));
    };
    basic("earn",choose([16,24,32])+tier*8,8+tier*3,12+tier*3,entry.earn);
    if(farmState.phase<=CLEANUP_PHASES){
      basic("match",choose([1,2,3]),12,18,entry.match);
    }else{
      const crops=CROP_CATALOG.filter(crop=>crop.unlockLevel<=level&&isProduce(crop.id));
      const harvest=choose(crops);
      const delivery=choose(crops);
      basic("harvest",choose([2,3,4])+Math.min(2,tier),12+tier*4,17+tier*4,count(entry.harvest[harvest.id]),{crop:harvest.id});
      const deliverTarget=choose([1,2,3])+Math.min(2,tier);
      basic("deliver",deliverTarget,Math.max(12,deliverTarget*delivery.salePrice+6+tier),13+tier*3,count(farmState.harvestInventory?.[delivery.id]),{crop:delivery.id});
      // Keep earned/claimed clearing-era match goals visible until reset.
      if(entry.startedCleaning)basic("match",chooseForMatch(day),12,18,entry.match);
    }
    if(entry.cooking){
      const {recipe,cooked}=entry.cooking;
      const target=level>=20?2:1;
      basic("cook",target,18+tier*5,20+tier*4,cooked,{recipe});
      basic("deliverFood",1,20+tier*6,22+tier*4,count(farmState.cookedInventory?.[recipe]),{recipe});
    }
    return {day:dayText(day),nextReset:(day+1)*DAY_MS,goals};
  }
  function chooseForMatch(day){
    const rng=random(seedFor(window.LittleFarmProfileUid||"",day));rng();
    return 1+Math.floor(rng()*3);
  }
  function account(){
    const {totals,claimed}=farmState.missions;
    const actual={
      ...totals,clear:Math.min(CLEANUP_PHASES,Math.max(0,count(farmState.phase)-1)),level:count(farmState.level),
      expand:(farmState.landPlots?.length||0)+Object.values(farmState.landSides||{}).reduce((sum,n)=>sum+count(n),0),
      house:count(farmState.houseLevel)
    };
    const kitchenVisible=cookingOwned()||actual.cookAny>0||actual.deliverFoodAny>0;
    return milestones.filter(([step,kind])=>!["cookAny","deliverFoodAny"].includes(kind)||kitchenVisible||claimed.includes(step))
      .map(([step,kind,target,coins,xp])=>{
      const id="a:"+step;
      return formatGoal({id,kind,target,coins,xp},actual[kind]||0,claimed.includes(step));
    });
  }
  function record(kind,amount=1,crop){
    if(!window.LittleFarmProfileUid||!farmState?.missions)return;
    const n=count(amount);if(!n)return;
    const {totals}=farmState.missions;
    if(Object.hasOwn(totals,kind))totals[kind]=count(totals[kind]+n);
    if(kind==="earn"||kind==="match"){
      const entry=today();entry[kind]=count(entry[kind]+n);
    }else if(kind==="harvest"&&isProduce(crop)){
      const entry=today();entry.harvest[crop]=count((entry.harvest[crop]||0)+n);
      totals.harvestAny=count(totals.harvestAny+n);
    }else if(kind==="cook"&&safeRecipeId(crop)&&recipes().some(recipe=>recipe.id===crop)){
      const entry=today();
      if(entry.cooking?.recipe===crop)entry.cooking.cooked=count(entry.cooking.cooked+n);
      totals.cookAny=count(totals.cookAny+n);
    }
  }
  function claim(id){
    if(!window.LittleFarmCanPlay?.())return {ok:false,reason:"unavailable"};
    if(typeof id!=="string")return {ok:false,reason:"notReady"};
    const isDaily=id.startsWith("d:"),mission=(isDaily?daily().goals:account()).find(row=>row.id===id);
    if(!mission)return {ok:false,reason:isDaily?"expired":"notReady"};
    if(mission.claimed)return {ok:false,reason:"claimed"};
    if(!mission.ready)return {ok:false,reason:"notReady"};
    if(!Number.isSafeInteger(farmState.coins+mission.coins))return {ok:false,reason:"wallet"};
    const state=farmState.missions,claims=isDaily?state.daily.claimed:state.claimed;
    const before={coins:farmState.coins,xp:farmState.xp,level:farmState.level};
    const isFood=mission.kind==="deliverFood";
    const item=mission.kind==="deliver"?mission.crop:isFood?mission.recipe:null;
    const inventory=isFood?farmState.cookedInventory:farmState.harvestInventory;
    const stock=item?count(inventory?.[item]):0;
    if(item&&stock<mission.target)return {ok:false,reason:"notReady"};
    const beforeFood=state.totals.deliverFoodAny;
    claims.push(isDaily?mission.kind:id.slice(2));
    if(item)inventory[item]-=mission.target;
    if(isFood)state.totals.deliverFoodAny=count(beforeFood+mission.target);
    farmState.coins+=mission.coins;
    farmState.xp=storedFarmInteger(farmInteger(farmState.xp)+BigInt(mission.xp));
    if(!persistFarmState()){
      claims.pop();if(item)inventory[item]=stock;
      if(isFood)state.totals.deliverFoodAny=beforeFood;
      Object.assign(farmState,before);
      return {ok:false,reason:"save"};
    }
    updateFarmScreen();
    const current=exactLevelFromXp(farmState.xp);
    if(current>BigInt(before.level))showLevelUp(current,LEVEL_REWARDS.find(row=>row.level>BigInt(before.level)&&row.level<=current));
    window.dispatchEvent(new Event("littlefarm-missions-change"));
    return {ok:true,coins:mission.coins,xp:mission.xp};
  }
  function finishTutorial(){
    const state=farmState.missions;
    if(state.tutorial!=="pending"||!window.LittleFarmCanPlay?.())return;
    state.tutorial="done";
    if(!persistFarmState())state.tutorial="pending";
  }
  return Object.freeze({normalize,record,daily,account,claim,finishTutorial});
})();
window.LittleFarmMissions=FarmMissionState;
function addFarmMissionCoins(amount){farmState.coins+=amount;FarmMissionState.record("earn",amount);}
