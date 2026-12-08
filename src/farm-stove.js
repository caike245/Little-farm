/* Each stove job fills every burner with one portion of the same recipe. */
const HOUSE_STOVE_PRICE=750;
const HOUSE_STOVE_BATCH=4;

function normalizeFarmStove(raw,houseLevel,now=Date.now()){
  const purchased=raw?.purchased===true;
  const candidate=purchased?houseMigrateStovePosition(raw.position,raw.layoutVersion):null;
  const position=purchased&&houseCanPlaceStove(candidate,houseLevel)?candidate:null;
  const recipe=purchased&&FARM_RECIPE_MAP.get(raw.job?.recipeId),readyAt=raw?.job?.readyAt;
  const bonus=Number.isInteger(raw?.job?.bonus)&&raw.job.bonus>0&&raw.job.bonus<=HOUSE_STOVE_BATCH?raw.job.bonus:0;
  const gold=normalizeFarmGoldCount(raw?.job?.gold,HOUSE_STOVE_BATCH+bonus);
  // Preserve a valid paid-for job even if its placement needs to be corrected.
  const job=recipe&&Number.isSafeInteger(readyAt)&&readyAt>0?
    {recipeId:recipe.id,readyAt:Math.min(readyAt,now+recipe.prepSeconds*1000),...(bonus?{bonus}:{}),...(gold?{gold}:{})}:null;
  return {purchased,position,job,layoutVersion:HOUSE_INTERIOR_LAYOUT_VERSION};
}
function stovePurchase(){
  if(!farmCookingCanPlay()||farmState.phase<=CLEANUP_PHASES)return "unavailable";
  if(farmState.stove.purchased)return "owned";
  if(farmState.coins<HOUSE_STOVE_PRICE)return "poor";
  const state=farmState,coins=state.coins,stove=state.stove;
  state.coins-=HOUSE_STOVE_PRICE;
  state.stove={purchased:true,position:null,job:null,layoutVersion:HOUSE_INTERIOR_LAYOUT_VERSION};
  if(!persistFarmState()){Object.assign(state,{coins,stove});return "save";}
  updateFarmScreen();return "ok";
}
function stovePlace(index){
  const state=farmState;
  if(!farmCookingCanPlay()||!state.stove.purchased)return "unavailable";
  if(!Number.isInteger(index)||!(typeof houseFurnitureFits==="function"?houseFurnitureFits("stove",index):houseCanPlaceStove(index,state.houseLevel)))return "space";
  if(index===state.stove.position)return "ok";
  const stove=state.stove;
  state.stove={...stove,position:index,layoutVersion:HOUSE_INTERIOR_LAYOUT_VERSION};
  if(!persistFarmState()){state.stove=stove;return "save";}
  return "ok";
}
function stoveIsUsable(fromWonPuzzle=false){
  const {stove,houseLevel}=farmState;
  const allowed=fromWonPuzzle?
    window.LittleFarmCanPlay?.()===true&&!document.querySelector("#farmLoginGate[open],.farm-visits-dialog[open]"):
    farmCookingCanPlay();
  return !!stove?.purchased&&Number.isInteger(stove.position)&&houseCanPlaceStove(stove.position,houseLevel)&&allowed;
}
function stoveRecipeBlock(recipe,fromWonPuzzle=false){
  if(!stoveIsUsable(fromWonPuzzle))return "unavailable";
  if(!recipe||levelFromXp(farmState.xp)<recipe.level)return "level";
  if(farmState.stove.job)return "busy";
  if(!farmRecipeHasIngredients(recipe,HOUSE_STOVE_BATCH))
    return "ingredients";
  if(!recipe.goldenFuel&&farmCookingWood()<HOUSE_STOVE_BATCH)return "wood";
  return null;
}
function commitFarmStovePuzzleWin(id,now=Date.now()){
  if(gameMode!=="cook"||pendingCook?.source!=="stove"||pendingCook.recipeId!==id||pendingCook.state!==farmState||
    pendingCook.uid!==window.LittleFarmProfileUid||pendingCook.result||!finished||!resultWon||quitRun||!missionComplete()||
    puzzleScreen.classList.contains("screen-hidden"))return "unavailable";
  const recipe=FARM_RECIPE_MAP.get(id),block=stoveRecipeBlock(recipe,true);
  if(block)return block;
  const readyAt=now+farmRecipeDurationMs(recipe);
  if(!Number.isSafeInteger(now)||now<1||!Number.isSafeInteger(readyAt))return "unavailable";
  const state=farmState;
  const before={stove:state.stove};
  const fuel=recipe.goldenFuel?{gold:HOUSE_STOVE_BATCH,restore:()=>{}}:debitFarmCookingWood(state,HOUSE_STOVE_BATCH,pendingCook.preferGold===true);
  const restoreIngredients=farmRecipeDebit(state,recipe,HOUSE_STOVE_BATCH);
  const bonus=farmExtraDishes(HOUSE_STOVE_BATCH),gold=rollFarmCookingGold(HOUSE_STOVE_BATCH+bonus,fuel.gold);
  state.stove={...state.stove,job:{recipeId:recipe.id,readyAt,...(bonus?{bonus}:{}),...(gold?{gold}:{})}};
  if(!persistFarmState()){restoreIngredients();fuel.restore();Object.assign(state,before);return "save";}
  updateFarmScreen();return "ok";
}
function stoveCollect(now=Date.now()){
  if(!stoveIsUsable()||!Number.isSafeInteger(now)||now<1)return "unavailable";
  const state=farmState,job=state.stove.job;
  if(!job||now<job.readyAt)return "wait";
  const id=job.recipeId;
  const amount=HOUSE_STOVE_BATCH+(job.bonus||0),gold=job.gold||0;
  if(!farmCanStoreOutput("dish",id,amount,gold))return "inventory";
  const before={cookedInventory:{...state.cookedInventory},missions:structuredClone(state.missions),stove:state.stove};
  creditFarmOutput("dish",id,amount,gold,state.cookedInventory,id);
  state.stove={...state.stove,job:null};
  FarmMissionState.record("cook",amount,id);
  if(!persistFarmState()){changeFarmGold("dish",id,-gold);Object.assign(state,before);return "save";}
  updateFarmScreen();
  window.dispatchEvent(new Event("littlefarm-missions-change"));
  return gold?"gold":"ok";
}
