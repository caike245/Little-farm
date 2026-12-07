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
  // Store one number per started recipe: four times cooked quantity, plus the
  // two low claim bits. Do not expand the permanent mission catalogue into the save.
  const dishTarget=recipe=>recipe.prepSeconds>=180?5:8;
  const dishQty=value=>Math.floor(value/4);
  const dishFlags=value=>value%4;
  const dishValue=(state,id)=>Object.hasOwn(state?.dishes||{},id)?state.dishes[id]:0;
  const dishVisible=(recipe,actualLevel,kitchen,state)=>
    dishValue(state,recipe.id)>0||(kitchen&&recipe.level<=actualLevel);
  function normalizeDishes(raw){
    return Object.fromEntries(recipes().flatMap(recipe=>{
      if(!safeRecipeId(recipe?.id)||!Object.hasOwn(raw||{},recipe.id))return [];
      const current=count(raw[recipe.id]),target=dishTarget(recipe);
      const cooked=Math.min(target,dishQty(current));
      const flags=dishFlags(current)&((cooked>=1?1:0)|(cooked>=target?2:0));
      return cooked?[[recipe.id,cooked*4+flags]]:[];
    }));
  }
  function recordDish(state,recipe,n){
    const previous=dishValue(state,recipe.id);
    const cooked=Math.min(dishTarget(recipe),dishQty(previous)+n);
    if(cooked>dishQty(previous))(state.dishes??={})[recipe.id]=cooked*4+dishFlags(previous);
  }
  function dishGoal(recipe,tier,state){
    const previous=dishValue(state,recipe.id),goal=tier===1?1:dishTarget(recipe);
    const scale=Math.floor(Math.min(100,count(recipe.level))/5),slow=recipe.prepSeconds>=180;
    return formatGoal({
      id:"a:dish:"+recipe.id+":"+tier,kind:"cookDish",recipe:recipe.id,level:recipe.level,
      target:goal,coins:tier===1?15+scale+(slow?8:0):35+2*scale+(slow?15:0),
      xp:tier===1?12+scale+(slow?5:0):28+2*scale+(slow?8:0)
    },dishQty(previous),!!(dishFlags(previous)&tier));
  }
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
    const dishes=normalizeDishes(old.dishes);
    return {totals:history,claimed:ids(old.claimed,milestones.map(([id])=>id)),daily,
      ...(Object.keys(dishes).length?{dishes}:{}),
      tutorial:old.tutorial==="pending"||old.tutorial==="done"?old.tutorial:null};
  }
  function drawDailyDish(day,level,startedCleaning){
    if(startedCleaning||level<10||!cookingOwned())return null;
    // The full recipe catalog is the pool, including new recipes, as soon as
    // they unlock. Sort so catalog display order doesn't affect the draw.
    const pool=recipes().filter(row=>safeRecipeId(row?.id)&&row.level<=level)
      .sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0);
    if(!pool.length)return null;
    let roll=seedFor((window.LittleFarmProfileUid||"")+":daily-dish",day);
    // Mix nearby dates before mapping to an index so consecutive days don't
    // favor adjacent recipes in the sorted list.
    roll=Math.imul(roll^(roll>>>16),0x85ebca6b);
    roll=Math.imul(roll^(roll>>>13),0xc2b2ae35);
    roll=(roll^(roll>>>16))>>>0;
    return pool[Math.floor(roll/4294967296*pool.length)];
  }
  function today(now=Date.now()){
    const missions=farmState.missions,day=dayNumber(now);
    if(!missions.daily||missions.daily.day<day){
      const level=boundedLevel(farmState.level),startedCleaning=farmState.phase<=CLEANUP_PHASES;
      // Keep the assigned dish through reloads and level/catalog changes.
      const recipe=drawDailyDish(day,level,startedCleaning);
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
  function accountMilestones(){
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
  function account(){
    const state=farmState.missions,level=count(farmState.level),kitchen=cookingOwned();
    return accountMilestones().concat(recipes().flatMap(recipe=>
      safeRecipeId(recipe?.id)&&dishVisible(recipe,level,kitchen,state)?
        [dishGoal(recipe,1,state),dishGoal(recipe,2,state)]:[]));
  }
  function accountReadyCount(){
    const state=farmState.missions,base=accountMilestones().filter(goal=>goal.ready).length;
    const dishIds=Object.keys(state.dishes||{});
    if(!dishIds.length)return base;
    const catalogue=new Map(recipes().map(recipe=>[recipe.id,recipe]));
    return dishIds.reduce((total,id)=>{
      const recipe=catalogue.get(id);if(!recipe)return total;
      const value=dishValue(state,id),qty=dishQty(value),flags=dishFlags(value);
      return total+Number(qty>=1&&!(flags&1))+Number(qty>=dishTarget(recipe)&&!(flags&2));
    },base);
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
    }else if(kind==="cook"&&safeRecipeId(crop)){
      const recipe=recipes().find(row=>row.id===crop);
      if(!recipe)return;
      recordDish(farmState.missions,recipe,n);
      const entry=today();
      if(entry.cooking?.recipe===crop)entry.cooking.cooked=count(entry.cooking.cooked+n);
      totals.cookAny=count(totals.cookAny+n);
    }
  }
  function claim(id){
    if(!window.LittleFarmCanPlay?.())return {ok:false,reason:"unavailable"};
    if(typeof id!=="string")return {ok:false,reason:"notReady"};
    const state=farmState.missions;
    const isDaily=id.startsWith("d:"),dish=!isDaily&&/^a:dish:([a-z][a-z0-9_-]{0,79}):([12])$/.exec(id);
    const recipe=dish?recipes().find(row=>row.id===dish[1]):null;
    const mission=dish?(recipe&&dishVisible(recipe,count(farmState.level),cookingOwned(),state)?dishGoal(recipe,Number(dish[2]),state):null):
      (isDaily?daily().goals:accountMilestones()).find(row=>row.id===id);
    if(!mission)return {ok:false,reason:isDaily?"expired":"notReady"};
    if(mission.claimed)return {ok:false,reason:"claimed"};
    if(!mission.ready)return {ok:false,reason:"notReady"};
    if(!Number.isSafeInteger(farmState.coins+mission.coins))return {ok:false,reason:"wallet"};
    const claims=isDaily?state.daily.claimed:state.claimed;
    const before={coins:farmState.coins,xp:farmState.xp,level:farmState.level};
    const isFood=mission.kind==="deliverFood";
    const item=mission.kind==="deliver"?mission.crop:isFood?mission.recipe:null;
    const inventory=isFood?farmState.cookedInventory:farmState.harvestInventory;
    const stock=item?count(inventory?.[item]):0;
    if(item&&stock<mission.target)return {ok:false,reason:"notReady"};
    const beforeFood=state.totals.deliverFoodAny;
    const beforeDish=dish?dishValue(state,mission.recipe):0;
    if(dish)state.dishes[mission.recipe]=beforeDish|Number(dish[2]);
    else claims.push(isDaily?mission.kind:id.slice(2));
    if(item)inventory[item]-=mission.target;
    if(isFood)state.totals.deliverFoodAny=count(beforeFood+mission.target);
    farmState.coins+=mission.coins;
    farmState.xp=storedFarmInteger(farmInteger(farmState.xp)+BigInt(mission.xp));
    if(!persistFarmState()){
      if(dish)state.dishes[mission.recipe]=beforeDish;
      else claims.pop();
      if(item)inventory[item]=stock;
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
  return Object.freeze({normalize,record,daily,account,accountReadyCount,claim,finishTutorial});
})();
window.LittleFarmMissions=FarmMissionState;
function addFarmMissionCoins(amount){farmState.coins+=amount;FarmMissionState.record("earn",amount);}
