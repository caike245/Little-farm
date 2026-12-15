/* Ellie uses one normal campfire job, even when the diary is closed. */
let ellieCampfireBlocked=false;
const ELLIE_COOK_COPY={
  "pt-BR":{
    diary:"Diário",skills:"Habilidades da Ellie",title:"Cozinheira",afk:"Cozinha AFK",afkHelp:"Ao voltar, receba os pratos que Ellie preparou durante até 8 horas da sua ausência. A pausa vale também offline.",afkOwned:"Habilidade aprendida",afkToast:"Enquanto você estava fora, Ellie guardou {n} pratos.",afkToastOne:"Enquanto você estava fora, Ellie guardou 1 prato.",intro:"Na fogueira, Ellie cozinha o prato comum de maior valor de venda entre as receitas liberadas que ela consegue preparar. Não usa itens dourados nem precisa de Match-3.",
    help:"Ela decide a cada preparo, de acordo com os ingredientes e a madeira comum disponíveis. Você pode pausar quando quiser.",
    buy:"Aprender por {price} moedas",poor:"Faltam moedas.",noRecipes:"As primeiras receitas liberam no nível 5.",
    start:"Retomar cozinha",pause:"Pausar",paused:"Cozinha pausada.",save:"Não foi possível salvar. Nada foi gasto.",
    noFire:"Construa uma Fogueira com panela na loja para a Ellie cozinhar.",busy:"A fogueira está com um prato que você colocou. Ellie vai esperar.",
    cooking:"Ellie está preparando {name}.",ready:"{name} pronto. Ellie guarda o prato assim que houver espaço.",missing:"Faltam ingredientes comuns ou madeira comum para cozinhar.",waiting:"Ellie vai até a fogueira para começar {name}.",blocked:"Deixe um caminho livre até a fogueira para a Ellie."
  },
  en:{
    diary:"Diary",skills:"Ellie’s skills",title:"Cook",afk:"AFK Cooking",afkHelp:"On your return, Ellie catches up on up to 8 hours of cooking. Pausing also applies offline.",afkOwned:"Skill learned",afkToast:"While you were away, Ellie stored {n} dishes.",afkToastOne:"While you were away, Ellie stored 1 dish.",intro:"At the campfire, Ellie cooks the highest-selling regular dish she can make from unlocked recipes, without golden items or Match-3.",
    help:"She chooses again for every dish based on the regular ingredients and wood available. You can pause anytime.",buy:"Learn for {price} coins",poor:"Not enough coins.",noRecipes:"The first recipes unlock at level 5.",
    start:"Resume cooking",pause:"Pause",paused:"Cooking paused.",save:"Couldn’t save. Nothing was spent.",
    noFire:"Build a campfire with a pot from the shop so Ellie can cook.",busy:"Your own dish is in the campfire. Ellie will wait.",
    cooking:"Ellie is cooking {name}.",ready:"{name} is ready. Ellie will put it away when there’s room.",missing:"Ellie needs regular ingredients or regular wood to cook.",waiting:"Ellie will go to the campfire to start {name}.",blocked:"Clear a path to the campfire for Ellie."
  },
  zh:{
    diary:"日记",skills:"艾莉的技能",title:"厨师",afk:"离线烹饪",afkHelp:"回到游戏时，艾莉最多补做离线 8 小时的菜肴。暂停也适用于离线。",afkOwned:"已学习技能",afkToast:"离线期间，艾莉存放了 {n} 份菜肴。",afkToastOne:"离线期间，艾莉存放了 1 份菜肴。",intro:"艾莉在篝火上制作已解锁且能够制作的售价最高的普通菜肴，无需三消，也不会使用黄金物品。",
    help:"每道菜开始前，她会根据现有的普通食材和木材重新挑选。可随时暂停。",buy:"花费 {price} 金币学习",poor:"金币不足。",noRecipes:"首批食谱在 5 级解锁。",
    start:"继续烹饪",pause:"暂停",paused:"已暂停烹饪。",save:"无法保存，没有消耗资源。",
    noFire:"请先在商店建造带锅篝火。",busy:"锅里有你放入的菜肴，艾莉会等待。",
    cooking:"艾莉正在准备{name}。",ready:"{name}已完成，有空位时艾莉会收取。",missing:"烹饪还需要普通食材或普通木材。",waiting:"艾莉会去篝火旁制作{name}。",blocked:"请为艾莉清出一条通往篝火的小路。"
  },
    es: {
      "diary": "Diario",
      "skills": "Habilidades de Ellie",
      "title": "Cocinera",
      "afk": "Cocina sin conexión",
      "afkHelp": "Al volver, recibirás los platos que Ellie preparó durante un máximo de 8 horas de ausencia. Si pausas la habilidad, también se pausa sin conexión.",
      "afkOwned": "Habilidad aprendida",
      "afkToast": "Mientras no estabas, Ellie guardó {n} platos.",
      "afkToastOne": "Mientras no estabas, Ellie guardó 1 plato.",
      "intro": "En la hoguera, Ellie prepara el plato normal más caro que pueda hacer entre las recetas desbloqueadas. No usa objetos dorados ni necesita jugar al Match-3.",
      "help": "Cada vez elige qué preparar según los ingredientes normales y la madera normal disponibles. Puedes pausarla cuando quieras.",
      "buy": "Aprender por {price} monedas",
      "poor": "No tienes suficientes monedas.",
      "noRecipes": "Las primeras recetas se desbloquean en el nivel 5.",
      "start": "Reanudar cocina",
      "pause": "Pausar",
      "paused": "Cocina en pausa.",
      "save": "No se pudo guardar. No se gastó nada.",
      "noFire": "Construye una hoguera con olla en la tienda para que Ellie pueda cocinar.",
      "busy": "La hoguera está ocupada con tu plato. Ellie esperará.",
      "cooking": "Ellie está preparando {name}.",
      "ready": "El plato {name} está listo. Ellie lo guardará cuando haya espacio.",
      "missing": "Faltan ingredientes normales o madera normal.",
      "waiting": "Ellie irá a la hoguera para empezar a preparar {name}.",
      "blocked": "Deja libre el camino a la hoguera para Ellie."
    },
    ja: {
      "diary": "日記",
      "skills": "エリーのスキル",
      "title": "料理人",
      "afk": "オフライン料理",
      "afkHelp": "ゲームに戻ると、不在中にエリーが作った料理を最大8時間分受け取れます。一時停止中はオフラインでも作りません。",
      "afkOwned": "習得済み",
      "afkToast": "留守の間にエリーが料理を{n}品しまいました。",
      "afkToastOne": "留守の間にエリーが料理を1品しまいました。",
      "intro": "エリーは焚き火で、解放済みのレシピのうち、手持ちの材料で作れる最も売値の高い通常の料理を作ります。金のアイテムは使わず、マッチ3も不要です。",
      "help": "作るたびに、手持ちの通常の食材と木材から料理を選びます。いつでも一時停止できます。",
      "buy": "{price}コインで習得",
      "poor": "コインが足りません。",
      "noRecipes": "最初のレシピはレベル5で解放されます。",
      "start": "料理を再開",
      "pause": "一時停止",
      "paused": "料理を一時停止しました。",
      "save": "保存できませんでした。アイテムやコインは消費されていません。",
      "noFire": "エリーが料理できるように、ショップで鍋付きの焚き火を建ててください。",
      "busy": "焚き火ではあなたの料理を作っています。エリーは空くまで待ちます。",
      "cooking": "エリーが「{name}」を作っています。",
      "ready": "「{name}」ができました。空きができたらエリーが収納します。",
      "missing": "通常の食材か木材が足りません。",
      "waiting": "エリーが焚き火へ行き、「{name}」を作り始めます。",
      "blocked": "エリーが焚き火まで行けるように道を空けてください。"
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
  state.ellieCooking={unlocked:true,enabled:true};
  if(!persistFarmState()){
    state.coins=coins;
    if(previous===undefined)delete state.ellieCooking;else state.ellieCooking=previous;
    return false;
  }
  updateFarmScreen();return true;
}
function setEllieCookingEnabled(enabled){
  const state=farmState,previous=state.ellieCooking;
  if(!farmCookingCanPlay()||!previous?.unlocked)return false;
  const next={...previous,enabled:enabled===true};
  if(next.enabled===previous.enabled)return true;
  state.ellieCooking=next;
  if(!persistFarmState()){state.ellieCooking=previous;return false;}
  return true;
}
function purchaseEllieAfk(now=Date.now()){
  const state=farmState,previous=state.ellieCooking,coins=state.coins;
  if(!farmCookingCanPlay()||!previous?.unlocked||previous.afk||coins<FARM_ELLIE_AFK_PRICE)return false;
  state.coins-=FARM_ELLIE_AFK_PRICE;state.ellieCooking={...previous,afk:true,afkAt:now};
  if(!persistFarmState()){state.coins=coins;state.ellieCooking=previous;return false;}
  updateFarmScreen();return true;
}
function startEllieCookingRecipe(state,recipe,now){
  const rollback=farmRecipeDebit(state,recipe);
  state.wood--;
  const bonus=farmExtraDishes(1);
  state.cookingJob={id:recipe.id,readyAt:now+Math.max(1000,farmRecipeDurationMs(recipe)),ellie:true,...(bonus?{bonus}:{})};
  return rollback;
}
function bestEllieCookingRecipe(){
  if(!(farmState.wood>=1))return null;
  const level=levelFromXp(farmState.xp);
  return FARM_ELLIE_COOK_RECIPES.find(recipe=>recipe.level<=level&&farmRecipeHasIngredients(recipe))||null;
}
function ellieOwnsCookingJob(job){
  return job?.ellie===true&&!job.gold&&farmEllieCommonRecipe(FARM_RECIPE_MAP.get(job.id));
}
function planEllieCooking(now=Date.now()){
  if(!farmCookingCanPlay()||!hasFarmCampfire()||document.hidden||
     window.LittleFarmCanAutomate?.()===false||
     document.querySelector("dialog[open]:not(#farmEllieDialog), .overlay.show, #seedShop.show, #farmInventory.show"))return {block:"unavailable"};
  const {ellieCooking:config,cookingJob:previous}=farmState;
  if(!config?.unlocked)return {block:"unavailable"};
  if(previous&&(!ellieOwnsCookingJob(previous)||now<previous.readyAt))return {block:"busy"};
  const amount=previous?1+(previous.bonus||0):0;
  if(previous&&!farmCanStoreOutput("dish",previous.id,amount,0))return {block:"noRoom"};
  const recipe=config.enabled?bestEllieCookingRecipe():null;
  if(!previous&&!recipe)return {block:"waiting"};
  return {kind:previous?"collect":"start",recipe,previous,amount};
}
function stepEllieCooking(now=Date.now()){
  const plan=planEllieCooking(now);
  if(plan.block)return plan.block;
  const state=farmState,{previous,recipe,amount}=plan;
  const oldWood=state.wood,oldMissions=previous?structuredClone(state.missions):null;
  const oldCount=previous?state.cookedInventory[previous.id]:undefined;
  let rollbackIngredients=null;
  if(previous){
    state.cookedInventory[previous.id]=(oldCount||0)+amount;
    state.cookingJob=null;
    FarmMissionState.record("cook",amount,previous.id);
  }
  if(recipe){
    rollbackIngredients=startEllieCookingRecipe(state,recipe,now);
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
function mountEllieCookingSkills(panel){
  let shape="",status=null,error=null;
  function sync(now=Date.now()){
    if(!status||panel.hidden)return;
    const cfg=farmState.ellieCooking,job=farmState.cookingJob;
    let key,item;
    if(!hasFarmCampfire())key="noFire";
    else if(ellieOwnsCookingJob(job)){key=now<job.readyAt?"cooking":ellieCampfireBlocked?"blocked":"ready";item=job.id;}
    else if(!cfg?.enabled)key="paused";
    else if(job)key="busy";
    else if(!FARM_ELLIE_COOK_RECIPES.some(recipe=>recipe.level<=levelFromXp(farmState.xp)))key="noRecipes";
    else{
      const recipe=bestEllieCookingRecipe();
      key=recipe?(ellieCampfireBlocked?"blocked":"waiting"):"missing";item=recipe?.id;
    }
    const text=ellieCookText(key,{name:item?farmCookingName(item):""});
    if(status.textContent!==text)status.textContent=text;
  }
  function render(force=false){
    const cfg=farmState.ellieCooking,level=levelFromXp(farmState.xp);
    const marker=JSON.stringify([language,level,cfg?.unlocked,cfg?.enabled,cfg?.afk,farmState.coins>=FARM_ELLIE_COOK_PRICE,farmState.coins>=FARM_ELLIE_AFK_PRICE]);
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
    const actions=farmCookNode(panel,"div","farm-ellie-cook-actions");
    const toggle=farmCookButton(actions,ellieCookText(cfg.enabled?"pause":"start"),()=>{
      if(setEllieCookingEnabled(!cfg.enabled))render(true);
      else error.textContent=ellieCookText("save");
    });
    toggle.id=cfg.enabled?"farmEllieCookPause":"farmEllieCookStart";
    status=farmCookNode(panel,"p","farm-ellie-diary-tip");status.setAttribute("role","status");
    sync();
    const afk=farmCookNode(panel,"section","farm-ellie-afk");
    farmCookNode(afk,"h3","",ellieCookText("afk"));
    farmCookNode(afk,"p","",ellieCookText("afkHelp"));
    if(cfg.afk)farmCookNode(afk,"strong","",ellieCookText("afkOwned"));
    else{
      const price=FARM_ELLIE_AFK_PRICE;
      const buy=farmCookButton(afk,ellieCookText("buy",{price:farmQuantity(price)}),null);
      buy.id="farmEllieAfkBuy";buy.disabled=farmState.coins<price;
      bindFarmShopPurchase(buy,{item:ellieCookText("afk"),price},()=>{
        if(purchaseEllieAfk())render(true);else error.textContent=ellieCookText("save");
      });
    }
  }
  return {render,sync};
}
