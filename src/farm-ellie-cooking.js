/* Ellie uses one normal campfire job, even when the diary is closed. */
const ELLIE_COOK_COPY={
  "pt-BR":{
    diary:"Diário",skills:"Habilidades da Ellie",title:"Cozinheira",intro:"Ellie cozinha na fogueira sem Match-3. Usa só ingredientes e madeira comuns e guarda apenas pratos comuns.",
    help:"Escolha o prato que ela deve repetir enquanto você estiver no jogo. Você pode pausar quando quiser.",
    buy:"Aprender por {price} moedas",poor:"Faltam moedas.",recipe:"Receita da Ellie",select:"Escolha uma receita",noRecipes:"As primeiras receitas liberam no nível 10.",
    start:"Começar a cozinhar",change:"Trocar receita",pause:"Pausar",paused:"Cozinha pausada.",save:"Não foi possível salvar. Nada foi gasto.",
    noFire:"Construa uma Fogueira com panela na loja para a Ellie cozinhar.",busy:"A fogueira está com um prato que você colocou. Ellie vai esperar.",
    cooking:"Ellie está preparando {name}.",ready:"{name} pronto. Ellie guarda o prato assim que houver espaço.",missing:"Faltam ingredientes comuns ou madeira comum para {name}.",waiting:"Ellie vai começar {name} assim que a fogueira estiver disponível."
  },
  en:{
    diary:"Diary",skills:"Ellie’s skills",title:"Cook",intro:"Ellie cooks at the campfire without Match-3. She uses only regular ingredients and wood, and stores only regular dishes.",
    help:"Choose the dish she should repeat while you play. You can pause anytime.",buy:"Learn for {price} coins",poor:"Not enough coins.",recipe:"Ellie’s recipe",select:"Choose a recipe",noRecipes:"The first recipes unlock at level 10.",
    start:"Start cooking",change:"Change recipe",pause:"Pause",paused:"Cooking paused.",save:"Couldn’t save. Nothing was spent.",
    noFire:"Build a campfire with a pot from the shop so Ellie can cook.",busy:"Your own dish is in the campfire. Ellie will wait.",
    cooking:"Ellie is cooking {name}.",ready:"{name} is ready. Ellie will put it away when there’s room.",missing:"Ellie needs regular ingredients or regular wood for {name}.",waiting:"Ellie will start {name} when the campfire is free."
  },
  zh:{
    diary:"日记",skills:"艾莉的技能",title:"厨师",intro:"艾莉在篝火上烹饪，无需三消。她只用普通食材和木材，也只收取普通菜肴。",
    help:"选择一份食谱，游玩时艾莉会重复制作。可随时暂停。",buy:"花费 {price} 金币学习",poor:"金币不足。",recipe:"艾莉的食谱",select:"选择食谱",noRecipes:"首批食谱在 10 级解锁。",
    start:"开始烹饪",change:"更换食谱",pause:"暂停",paused:"已暂停烹饪。",save:"无法保存，没有消耗资源。",
    noFire:"请先在商店建造带锅篝火。",busy:"锅里有你放入的菜肴，艾莉会等待。",
    cooking:"艾莉正在准备{name}。",ready:"{name}已完成，有空位时艾莉会收取。",missing:"制作{name}需要普通食材或普通木材。",waiting:"篝火空闲后，艾莉就会开始制作{name}。"
  }
};
function ellieCookText(key,values={}){
  return (ELLIE_COOK_COPY[language]||ELLIE_COOK_COPY["pt-BR"])[key].replace(/\{(\w+)\}/g,(_,k)=>values[k]??"");
}
function purchaseEllieCooking(){
  const state=farmState;
  if(!farmCookingCanPlay()||state.ellieCooking?.unlocked||state.coins<FARM_ELLIE_COOK_PRICE)return false;
  const coins=state.coins,previous=state.ellieCooking;
  state.coins-=FARM_ELLIE_COOK_PRICE;
  state.ellieCooking={unlocked:true,recipeId:null,enabled:false};
  if(!persistFarmState()){
    state.coins=coins;
    if(previous===undefined)delete state.ellieCooking;else state.ellieCooking=previous;
    return false;
  }
  updateFarmScreen();return true;
}
function ellieCookingRecipe(id){
  const recipe=FARM_RECIPE_MAP.get(id);
  return farmEllieCommonRecipe(recipe)&&levelFromXp(farmState.xp)>=recipe.level?recipe:null;
}
function setEllieCooking(id,enabled){
  const state=farmState,previous=state.ellieCooking;
  if(!farmCookingCanPlay()||!previous?.unlocked)return false;
  const recipe=enabled?ellieCookingRecipe(id):null;
  if(enabled&&!recipe)return false;
  const next={unlocked:true,recipeId:recipe?.id??previous.recipeId,enabled:!!recipe};
  if(next.recipeId===previous.recipeId&&next.enabled===previous.enabled)return true;
  state.ellieCooking=next;
  if(!persistFarmState()){state.ellieCooking=previous;return false;}
  return true;
}
function ellieCookingHasSupplies(recipe){
  return farmState.wood>=1&&farmRecipeHasIngredients(recipe);
}
function ellieOwnsCookingJob(job){
  return job?.ellie===true&&!job.gold&&farmEllieCommonRecipe(FARM_RECIPE_MAP.get(job.id));
}
function stepEllieCooking(now=Date.now()){
  if(!farmCookingCanPlay()||!hasFarmCampfire()||document.hidden||
     window.LittleFarmCanAutomate?.()===false||
     document.querySelector("dialog[open]:not(#farmEllieDialog), .overlay.show, #seedShop.show, #farmInventory.show"))return "unavailable";
  const state=farmState,config=state.ellieCooking,previous=state.cookingJob;
  if(!config?.unlocked)return "unavailable";
  if(previous&&(!ellieOwnsCookingJob(previous)||now<previous.readyAt))return "busy";
  const amount=previous?1+(previous.bonus||0):0;
  if(previous&&!farmCanStoreOutput("dish",previous.id,amount,0))return "noRoom";
  const recipe=config.enabled?ellieCookingRecipe(config.recipeId):null;
  const start=!!recipe&&ellieCookingHasSupplies(recipe);
  if(!previous&&!start)return "waiting";
  const oldWood=state.wood,oldMissions=previous?structuredClone(state.missions):null;
  const oldCount=previous?state.cookedInventory[previous.id]:undefined;
  let rollbackIngredients=null;
  if(previous){
    state.cookedInventory[previous.id]=(oldCount||0)+amount;
    state.cookingJob=null;
    FarmMissionState.record("cook",amount,previous.id);
  }
  if(start){
    rollbackIngredients=farmRecipeDebit(state,recipe);
    state.wood--;
    const bonus=farmExtraDishes(1);
    state.cookingJob={id:recipe.id,readyAt:now+farmRecipeDurationMs(recipe),ellie:true,...(bonus?{bonus}:{})};
  }
  if(!persistFarmState()){
    rollbackIngredients?.();
    state.wood=oldWood;state.cookingJob=previous;
    if(previous){
      state.missions=oldMissions;
      if(oldCount===undefined)delete state.cookedInventory[previous.id];
      else state.cookedInventory[previous.id]=oldCount;
    }
    return "save";
  }
  updateFarmScreen();syncFarmCookingTimer();
  if(previous)window.dispatchEvent(new Event("littlefarm-missions-change"));
  return previous?"collected":"started";
}
let ellieCookingRetryAt=0,ellieCookingLastState=null;
window.addEventListener("DOMContentLoaded",()=>setInterval(()=>{
  if(ellieCookingLastState!==farmState){ellieCookingLastState=farmState;ellieCookingRetryAt=0;}
  if(!farmState.ellieCooking?.unlocked||Date.now()<ellieCookingRetryAt)return;
  if(stepEllieCooking()==="save")ellieCookingRetryAt=Date.now()+10000;
},1500));
function mountEllieCookingSkills(panel){
  let shape="",select=null,start=null,status=null,error=null;
  function sync(now=Date.now()){
    if(!status||panel.hidden)return;
    const cfg=farmState.ellieCooking,job=farmState.cookingJob,recipe=ellieCookingRecipe(cfg?.recipeId);
    let key,item;
    if(!hasFarmCampfire())key="noFire";
    else if(ellieOwnsCookingJob(job)){key=now<job.readyAt?"cooking":"ready";item=job.id;}
    else if(!cfg?.enabled)key=cfg?.recipeId?"paused":"select";
    else if(job)key="busy";
    else if(recipe){key=ellieCookingHasSupplies(recipe)?"waiting":"missing";item=recipe.id;}
    else key="select";
    const text=ellieCookText(key,{name:item?farmCookingName(item):""});
    if(status.textContent!==text)status.textContent=text;
  }
  function render(force=false){
    const cfg=farmState.ellieCooking,level=levelFromXp(farmState.xp);
    const marker=JSON.stringify([language,cfg,level,cfg?.unlocked?null:farmState.coins>=FARM_ELLIE_COOK_PRICE]);
    if(!force&&shape===marker){sync();return;}
    shape=marker;
    panel.replaceChildren();status=null;
    const header=farmCookNode(panel,"div","farm-ellie-cook-heading");
    farmCookArt(header,FARM_COOKING_ASSETS.fire);
    farmCookNode(header,"h3","",ellieCookText("title"));
    farmCookNode(panel,"p","",ellieCookText("intro"));
    error=farmCookNode(panel,"p","farm-ellie-cook-error");error.setAttribute("role","alert");
    if(!cfg?.unlocked){
      const buy=farmCookButton(panel,ellieCookText("buy",{price:farmQuantity(FARM_ELLIE_COOK_PRICE)}),null);
      buy.id="farmEllieCookBuy";buy.disabled=farmState.coins<FARM_ELLIE_COOK_PRICE;
      if(buy.disabled)farmCookNode(panel,"p","",ellieCookText("poor"));
      bindFarmShopPurchase(buy,{item:ellieCookText("title"),price:FARM_ELLIE_COOK_PRICE},()=>{
        if(purchaseEllieCooking())render(true);else error.textContent=ellieCookText("save");
      });
      return;
    }
    farmCookNode(panel,"p","",ellieCookText("help"));
    const recipes=FARM_RECIPES.filter(recipe=>recipe.level<=level&&farmEllieCommonRecipe(recipe));
    const label=farmCookNode(panel,"label","",ellieCookText("recipe"));label.htmlFor="farmEllieCookRecipe";
    select=farmCookNode(panel,"select","");select.id="farmEllieCookRecipe";select.disabled=!recipes.length;
    const placeholder=farmCookNode(select,"option","",ellieCookText(recipes.length?"select":"noRecipes"));
    placeholder.value="";placeholder.disabled=true;
    for(const recipe of recipes)farmCookNode(select,"option","",farmCookingName(recipe.id)).value=recipe.id;
    select.value=recipes.some(r=>r.id===cfg.recipeId)?cfg.recipeId:"";
    const actions=farmCookNode(panel,"div","farm-ellie-cook-actions");
    start=farmCookButton(actions,ellieCookText(cfg.enabled?"change":"start"),()=>{
      if(setEllieCooking(select.value,true)){render(true);stepEllieCooking();sync();}
      else error.textContent=ellieCookText("save");
    });
    start.id="farmEllieCookStart";
    const reflect=()=>{start.disabled=!select.value||(cfg.enabled&&cfg.recipeId===select.value);};
    select.addEventListener("change",reflect);reflect();
    if(cfg.enabled){
      const pause=farmCookButton(actions,ellieCookText("pause"),()=>{
        if(setEllieCooking(null,false))render(true);else error.textContent=ellieCookText("save");
      });
      pause.id="farmEllieCookPause";
    }
    status=farmCookNode(panel,"p","farm-ellie-diary-tip");status.setAttribute("role","status");
    sync();
  }
  return {render,sync};
}
