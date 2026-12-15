/* Missions are a part of the existing per-account farm save. No Firestore reads here. */
const FarmMissionState=(()=>{
  const DAY_MS=86400000, MAX=1000000000;
  const kinds=["earn","match","harvest","deliver","cook","deliverFood","deliverGold"];
  const totals=["match","seed","plant","harvestAny","decorate","cookAny","deliverFoodAny"];
  const milestones=[
    ["match-1","match",1,12,20],["clear-3","clear",3,20,20],["clear-all","clear",CLEANUP_PHASES,40,35],
    ["seed-1","seed",1,15,20],["plant-1","plant",1,20,25],["harvest-3","harvestAny",3,20,35],
    ["level-5","level",5,35,30],["decorate-1","decorate",1,20,25],["match-15","match",15,35,40],
    ["plant-5","plant",5,40,45],["harvest-20","harvestAny",20,45,50],
    ["expand-1","expand",1,65,55],["house-1","house",1,65,55],["level-10","level",10,80,65],
    ["level-20","level",20,120,100],["expand-3","expand",3,120,85],["house-3","house",3,100,100],
    ["cook-1","cookAny",1,25,30],["cook-5","cookAny",5,60,50],["cook-15","cookAny",15,145,95],
    ["deliver-food-3","deliverFoodAny",3,65,55],["deliver-food-10","deliverFoodAny",10,135,90],
    ["skill-node-1","skillNodes",1,40,30],["skill-node-3","skillNodes",3,85,50],["skill-node-10","skillNodes",10,220,110],
    ["skill-upgrade-1","skillUpgrades",1,25,25],["skill-upgrade-5","skillUpgrades",5,70,50],
    ["skill-upgrade-15","skillUpgrades",15,175,100],["skill-upgrade-30","skillUpgrades",30,330,180],
    ["skill-level-3","skillNodeLevel",3,40,35],["skill-level-5","skillNodeLevel",5,100,65],["skill-level-10","skillNodeLevel",10,280,130],
    ["skill-direct-plant","skillDirectPlant",1,250,110],["skill-direct-feed","skillDirectFeed",1,480,170]
  ];
  const skillKinds=new Set(["skillNodes","skillUpgrades","skillNodeLevel","skillDirectPlant","skillDirectFeed"]);
  // Keep the original IDs and rewards so past claims never become available twice.
  const legacyGoldMilestones=[
    ["gold-carrot","produce","carrot",20,30],["gold-firewood","wood",undefined,45,36],
    ["gold-carrot-soup","dish","carrot-soup",30,45],["gold-sugar","sugar",undefined,30,48],
    ["gold-egg","egg",undefined,45,55],["gold-candied-strawberry","dish","farm-candied-strawberry",45,65]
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
  const goldEntries=()=>typeof farmGoldEntries==="function"?farmGoldEntries():[];
  const goldKey=(kind,id)=>typeof farmGoldKey==="function"?farmGoldKey(kind,id):kind+":"+String(id??"");
  const legacyGoldByItem=new Map(legacyGoldMilestones.map(([step,kind,item,coins,xp])=>
    [goldKey(kind,item),{step,coins,xp}]));
  const goldAccountStep=(kind,id)=>legacyGoldByItem.get(goldKey(kind,id))?.step||"gold-item:"+goldKey(kind,id);
  function goldEntry(key){
    return typeof key==="string"&&/^[a-z]+:[a-z0-9_-]{0,79}$/.test(key)?
      goldEntries().find(([kind,id])=>goldKey(kind,id)===key):undefined;
  }
  const goldStock=(kind,id)=>normalizeGoldStock(typeof farmGoldStock==="function"?farmGoldStock(kind,id):farmState.goldenInventory?.[goldKey(kind,id)]);
  function normalizeGoldStock(value){return Number.isSafeInteger(value)&&value>0?value:0;}
  function goldMissionInfo(kind,id){
    const info=typeof farmGoldItemInfo==="function"?farmGoldItemInfo(kind,id):null;
    if(info)return info;
    // Old cached item helpers can coexist during deploy. Keep mission gates
    // and rewards coherent until the browser refreshes the shared item data.
    const crop=kind==="produce"?CROP_BY_ID[id]:null,recipe=kind==="dish"?recipes().find(row=>row.id===id):null;
    const stockType={wood:[10,0],egg:[20,330],milk:[20,1000],feed:[20,0],flour:[25,80],sugar:[18,50]}[kind];
    if(crop||recipe){const item=crop||recipe;return {level:crop?crop.unlockLevel:recipe.level,price:10*(item.salePrice||0)};}
    return stockType?{level:stockType[0],price:stockType[1]}:null;
  }
  function goldGoal(id,entry,claimed,coins,xp,info=goldMissionInfo(...entry)){
    const [kind,item]=entry;
    if(!info)return null;
    return formatGoal({
      id,kind:"deliverGold",target:1,coins:coins+count(info.price),xp,level:info.level,
      goldItem:{kind,id:item,key:goldKey(kind,item)}
    },goldStock(kind,item),claimed);
  }
  function goldenAccountGoals(state=farmState.missions,onlyReady=false,onlyStep=null){
    const level=count(farmState.level),cleared=farmState.phase>CLEANUP_PHASES,kitchen=cookingOwned();
    if(onlyReady&&(!cleared||!Object.keys(farmState.goldenInventory||{}).length))return [];
    const claimedSteps=new Set(state.claimed);
    return goldEntries().flatMap(entry=>{
      const [kind,item]=entry,key=goldKey(kind,item),step=goldAccountStep(kind,item);
      if(onlyStep&&step!==onlyStep)return [];
      const stock=goldStock(kind,item),claimed=claimedSteps.has(step);
      if(onlyReady&&(!stock||claimed))return [];
      const info=goldMissionInfo(kind,item);
      if(!info||(!claimed&&!(cleared&&level>=info.level&&(kind!=="dish"||kitchen||stock))))return [];
      const old=legacyGoldByItem.get(key),tier=Math.min(12,Math.floor(count(info.level)/5));
      return [goldGoal("a:"+step,entry,claimed,old?.coins??24+tier*3,old?.xp??30+tier*4,info)];
    });
  }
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
      claimed:ids(rawDay.claimed,kinds),
      ...(goldEntry(rawDay.goldDelivery)?{goldDelivery:rawDay.goldDelivery}:{})
    }:null;
    const dishes=normalizeDishes(old.dishes);
    const accountClaims=[...milestones.map(([id])=>id),...legacyGoldMilestones.map(([id])=>id),
      ...goldEntries().map(([kind,item])=>goldAccountStep(kind,item))];
    const claimed=ids(old.claimed,accountClaims);
    // Old saves only retained one day of dailies. Count the claims still
    // recorded there, plus account milestones and each claimed recipe tier.
    const recipeClaims=Object.values(dishes).reduce((n,v)=>n+Number(!!(dishFlags(v)&1))+Number(!!(dishFlags(v)&2)),0);
    const completedCount=Math.max(count(old.completedCount),claimed.length+recipeClaims+(daily?.claimed.length||0));
    return {totals:history,claimed,daily,...(completedCount?{completedCount}:{}),
      ...(Object.keys(dishes).length?{dishes}:{}),
      tutorial:old.tutorial==="pending"||old.tutorial==="done"?old.tutorial:null};
  }
  function drawDailyDish(day,level,startedCleaning){
    if(startedCleaning||level<10||!cookingOwned())return null;
    // The full recipe catalog is the pool, including new recipes, as soon as
    // they unlock. Sort so catalog display order doesn't affect the draw.
    const target=level>=20?2:1;
    const pool=recipes().filter(row=>safeRecipeId(row?.id)&&row.level<=level&&
      (row.kind!=="gold-special"||normalizeGoldStock(farmState.goldenInventory?.[row.goldInput])>=target))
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
  function maybeAssignGoldDelivery(entry){
    if(entry.goldDelivery||entry.claimed.includes("deliverGold")||farmState.phase<=CLEANUP_PHASES||
      !Object.keys(farmState.goldenInventory||{}).length)return;
    const cooking=entry.cooking&&recipes().find(row=>row.id===entry.cooking.recipe);
    const cookingReserve=cooking?.kind==="gold-special"?Math.max(0,(entry.level>=20?2:1)-entry.cooking.cooked):0;
    const held=goldEntries().filter(([kind,id])=>{
      const stock=goldStock(kind,id),reserved=cookingReserve&&goldKey(kind,id)===cooking.goldInput?cookingReserve:0;
      if(stock<=reserved)return false;
      const info=goldMissionInfo(kind,id);
      return info&&info.level<=entry.level;
    }).map(([kind,id])=>goldKey(kind,id)).sort();
    if(held.length){
      let roll=seedFor((window.LittleFarmProfileUid||"")+":daily-gold-item",entry.day);
      roll=Math.imul(roll^(roll>>>16),0x85ebca6b);
      roll=Math.imul(roll^(roll>>>13),0xc2b2ae35);
      roll=(roll^(roll>>>16))>>>0;
      entry.goldDelivery=held[Math.floor(roll/4294967296*held.length)];
    }
  }
  function today(now=Date.now()){
    const missions=farmState.missions,day=dayNumber(now);
    if(!missions.daily||missions.daily.day<day){
      const level=boundedLevel(farmState.level),startedCleaning=farmState.phase<=CLEANUP_PHASES;
      // Keep the assigned dish through reloads and level/catalog changes.
      const recipe=drawDailyDish(day,level,startedCleaning);
      missions.daily={day,level,startedCleaning,earn:0,match:0,harvest:{},claimed:[],cooking:recipe?{recipe:recipe.id,cooked:0}:null};
    }
    maybeAssignGoldDelivery(missions.daily);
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
    const gold=goldEntry(entry.goldDelivery);
    if(gold){
      const delivery=goldGoal("d:"+day+":deliverGold",gold,entry.claimed.includes("deliverGold"),14+tier*4,24+tier*4);
      if(delivery)goals.push(delivery);
    }
    return {day:dayText(day),nextReset:(day+1)*DAY_MS,goals};
  }
  function chooseForMatch(day){
    const rng=random(seedFor(window.LittleFarmProfileUid||"",day));rng();
    return 1+Math.floor(rng()*3);
  }
  function skillMissionProgress(){
    const result={skillNodes:0,skillUpgrades:0,skillNodeLevel:0,skillDirectPlant:0,skillDirectFeed:0};
    if(typeof FarmSkillTree==="undefined"||!farmState.skills)return result;
    for(const def of FarmSkillTree.defs){
      const bought=FarmSkillTree.level(def.id,farmState.skills);
      result.skillNodes+=bought;
      if(def.max>1&&bought>0)result.skillNodeLevel=1;
    }
    result.skillDirectPlant=FarmSkillTree.level("directPlant",farmState.skills);
    result.skillDirectFeed=FarmSkillTree.level("directFeed",farmState.skills);
    // The resolved map only counts correctly tagged levels of purchased nodes.
    // Derive from the existing save, including upgrades already made.
    if(farmState.skillNodeLevels&&typeof farmSkillMap==="function")for(const node of farmSkillMap()){
      const nodeLevel=Math.min(10,count(node.nodeLevel));
      if(!node.bought||nodeLevel<2)continue;
      result.skillUpgrades+=nodeLevel-1;
      result.skillNodeLevel=Math.max(result.skillNodeLevel,nodeLevel);
    }
    return result;
  }
  function accountMilestones(){
    const {totals,claimed}=farmState.missions;
    const actual={
      ...totals,clear:Math.min(CLEANUP_PHASES,Math.max(0,count(farmState.phase)-1)),level:count(farmState.level),
      expand:(farmState.landPlots?.length||0)+Object.values(farmState.landSides||{}).reduce((sum,n)=>sum+count(n),0),
      house:count(farmState.houseLevel),...skillMissionProgress()
    };
    const kitchenVisible=cookingOwned()||actual.cookAny>0||actual.deliverFoodAny>0;
    return milestones.filter(([step,kind])=>!["cookAny","deliverFoodAny"].includes(kind)||kitchenVisible||claimed.includes(step))
      .map(([step,kind,target,coins,xp])=>{
      const id="a:"+step;
      return formatGoal({id,kind,target,coins,xp,...(skillKinds.has(kind)?{group:"skills"}:{})},actual[kind]||0,claimed.includes(step));
    });
  }
  function account(){
    const state=farmState.missions,level=count(farmState.level),kitchen=cookingOwned();
    return accountMilestones().concat(goldenAccountGoals(state),recipes().flatMap(recipe=>
      safeRecipeId(recipe?.id)&&dishVisible(recipe,level,kitchen,state)?
        [dishGoal(recipe,1,state),dishGoal(recipe,2,state)]:[]));
  }
  function accountReadyCount(){
    const state=farmState.missions,base=accountMilestones().filter(goal=>goal.ready).length+
      goldenAccountGoals(state,true).length;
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
    window.LittleFarmSeasonPass?.record(kind,n);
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
      (isDaily?daily().goals:id.startsWith("a:gold-")?goldenAccountGoals(state,false,id.slice(2)):accountMilestones()).find(row=>row.id===id);
    if(!mission)return {ok:false,reason:isDaily?"expired":"notReady"};
    if(mission.claimed)return {ok:false,reason:"claimed"};
    if(!mission.ready)return {ok:false,reason:"notReady"};
    if(!Number.isSafeInteger(farmState.coins+mission.coins))return {ok:false,reason:"wallet"};
    const claims=isDaily?state.daily.claimed:state.claimed;
    const before={coins:farmState.coins,xp:farmState.xp,level:farmState.level},beforeCarry=farmState.skillCarry;
    const rawXp=BigInt(mission.xp),earned=typeof farmSkillReward==="function"?farmSkillReward("xp",rawXp):{amount:rawXp};
    const isFood=mission.kind==="deliverFood",isGold=mission.kind==="deliverGold";
    const item=mission.kind==="deliver"?mission.crop:isFood?mission.recipe:isGold?mission.goldItem.key:null;
    const inventory=isGold?farmState.goldenInventory:isFood?farmState.cookedInventory:farmState.harvestInventory;
    const stock=item?(isGold?normalizeGoldStock(inventory?.[item]):count(inventory?.[item])):0;
    if(item&&stock<mission.target)return {ok:false,reason:"notReady"};
    const beforeFood=state.totals.deliverFoodAny;
    const beforeDish=dish?dishValue(state,mission.recipe):0,beforeCompleted=state.completedCount;
    if(dish)state.dishes[mission.recipe]=beforeDish|Number(dish[2]);
    else claims.push(isDaily?mission.kind:id.slice(2));
    state.completedCount=count(count(beforeCompleted)+1);
    if(item){
      const left=stock-mission.target;
      if(isGold&&!left)delete inventory[item];
      else inventory[item]=left;
    }
    if(isFood)state.totals.deliverFoodAny=count(beforeFood+mission.target);
    farmState.coins+=mission.coins;
    if(typeof applyFarmSkillCarry==="function")applyFarmSkillCarry("xp",earned.carry);
    farmState.xp=storedFarmInteger(farmInteger(farmState.xp)+earned.amount);
    if(!persistFarmState()){
      if(dish)state.dishes[mission.recipe]=beforeDish;
      else claims.pop();
      if(beforeCompleted===undefined)delete state.completedCount;
      else state.completedCount=beforeCompleted;
      if(item)inventory[item]=stock;
      if(isFood)state.totals.deliverFoodAny=beforeFood;
      Object.assign(farmState,before);
      if(beforeCarry===undefined)delete farmState.skillCarry;
      else farmState.skillCarry=beforeCarry;
      return {ok:false,reason:"save"};
    }
    updateFarmScreen();
    const current=exactLevelFromXp(farmState.xp);
    if(current>BigInt(before.level))showLevelUp(current,LEVEL_REWARDS.find(row=>row.level>BigInt(before.level)&&row.level<=current));
    window.dispatchEvent(new Event("littlefarm-missions-change"));
    return {ok:true,coins:mission.coins,xp:storedFarmInteger(earned.amount)};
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
