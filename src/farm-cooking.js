/* Farm cooking uses the existing per-account save and coalesced online sync. */
const FARM_COOK_COPY={
  es:{"title":"Hoguera con olla","shopInfo":"Cocina con lo que cosechas. Cada plato consume 1 leña.","build":"Construir · {price} monedas","built":"Construida en tu granja","builtToast":"¡Hoguera construida! Tócala en la granja para cocinar.","noSpace":"No hay espacio libre. Despeja un lugar en tierra firme.","poor":"Te faltan monedas para construir la hoguera.","clean":"Termina la limpieza inicial para construir.","save":"No se pudo guardar. No se gastaron recursos.","close":"Cerrar","recipes":"Recetas desbloqueadas","locked":"Próximos niveles","level":"Nivel {n}","cook":"Cocinar","wood":"Leña","material":"Material","woodHint":"Planta una semilla de árbol (nivel 10). Crece en 10 minutos y da entre 10 y 20 unidades de leña.","chop":"Talar árbol","woodGain":"+{n} de leña","woodFull":"Tu almacén de leña está lleno.","details":"Usa tus ingredientes y 1 leña para preparar un plato.","noRecipes":"Las primeras recetas se desbloquean en el nivel 5.","allUnlocked":"Ya desbloqueaste todas las recetas.","notEnough":"Faltan ingredientes o leña.","noRoom":"No hay espacio en el inventario para el plato.","cooked":"Preparado: {name}","food":"Plato preparado","foodInfo":"Plato hecho en la hoguera o en la cocina. Puedes usarlo en misiones culinarias.","fuel":"1 leña"},
  ja:{"title":"鍋付きのたき火","shopInfo":"収穫した食材で料理します。1皿につき薪を1個使います。","build":"建てる · {price}コイン","built":"農場に設置済み","builtToast":"たき火が完成しました！農場でたき火をタップすると料理できます。","noSpace":"空きがありません。乾いた土地に場所を空けてください。","poor":"たき火を作るにはコインが足りません。","clean":"建てるには最初の片付けを終えてください。","save":"保存できませんでした。資材は消費されていません。","close":"閉じる","recipes":"作れるレシピ","locked":"今後解放されるレシピ","level":"レベル{n}","cook":"料理する","wood":"薪","material":"材料","woodHint":"レベル10で解放される木の種を植えましょう。10分で育ち、薪が10～20個手に入ります。","chop":"木を切る","woodGain":"薪 +{n}","woodFull":"薪の保管量が上限に達しました。","details":"食材と薪1個を使って料理を作ります。","noRecipes":"最初のレシピはレベル5で解放されます。","allUnlocked":"すべてのレシピを解放しました。","notEnough":"食材または薪が足りません。","noRoom":"持ち物に料理を入れる空きがありません。","cooked":"完成：{name}","food":"料理","foodInfo":"たき火かコンロで作った料理です。料理のミッションに使えます。","fuel":"薪1個"},
  "pt-BR":{
    title:"Fogueira com panela",shopInfo:"Cozinhe com suas colheitas. Cada prato usa 1 madeira.",build:"Construir · {price} moedas",built:"Construída na sua fazenda",builtToast:"Fogueira construída! Toque nela na fazenda para cozinhar.",noSpace:"Não há espaço livre. Libere um lugar em terra firme.",poor:"Faltam moedas para construir a fogueira.",clean:"Conclua a limpeza inicial para construir.",save:"Não foi possível salvar. Nenhum recurso foi gasto.",close:"Fechar",recipes:"Receitas liberadas",locked:"Próximos níveis",level:"Nível {n}",cook:"Cozinhar",wood:"Madeira",material:"Material",woodHint:"Plante a semente de árvore (nível 10). Ela cresce em 10 minutos e rende de 10 a 20 madeiras.",chop:"Cortar árvore",woodGain:"+{n} madeiras",woodFull:"Seu estoque de madeira está cheio.",details:"Use seus ingredientes e 1 madeira para preparar um prato.",noRecipes:"As primeiras receitas são liberadas no nível 5.",allUnlocked:"Todas as receitas foram liberadas.",notEnough:"Faltam ingredientes ou madeira.",noRoom:"Não há espaço no inventário para o prato.",cooked:"Preparado: {name}",food:"Prato preparado",foodInfo:"Prato feito na fogueira ou no fogão. Pode ser usado nas missões de culinária.",fuel:"1 madeira"
  },
  en:{
    title:"Campfire with cooking pot",shopInfo:"Cook with your harvest. Each dish uses 1 wood.",build:"Build · {price} coins",built:"Built on your farm",builtToast:"Campfire built! Tap it on your farm to cook.",noSpace:"No free space. Clear a spot on dry land.",poor:"You need more coins to build the campfire.",clean:"Finish the initial cleanup to build.",save:"Could not save. No resources were spent.",close:"Close",recipes:"Unlocked recipes",locked:"Upcoming levels",level:"Level {n}",cook:"Cook",wood:"Wood",material:"Material",woodHint:"Plant a timber seed (level 10). It grows in 10 minutes and yields 10–20 wood.",chop:"Cut down tree",woodGain:"+{n} wood",woodFull:"Your wood stock is full.",details:"Use your ingredients and 1 wood to make a dish.",noRecipes:"Your first recipes unlock at level 5.",allUnlocked:"All recipes are unlocked.",notEnough:"You need more ingredients or wood.",noRoom:"There is no room in your inventory for the dish.",cooked:"Cooked: {name}",food:"Cooked dish",foodInfo:"A dish made at the campfire or stove. Use it in cooking missions.",fuel:"1 wood"
  },
  zh:{
    title:"篝火煮锅",shopInfo:"用收获的作物烹饪。每道菜消耗 1 根木材。",build:"建造 · {price} 金币",built:"已在农场建造",builtToast:"篝火已建好！点击农场中的篝火即可烹饪。",noSpace:"没有空地。请清理一片干燥地面。",poor:"金币不足，无法建造篝火。",clean:"请完成初始清理后再建造。",save:"无法保存，未消耗资源。",close:"关闭",recipes:"已解锁食谱",locked:"待解锁食谱",level:"{n} 级",cook:"烹饪",wood:"木材",material:"材料",woodHint:"种下木材树种子（10 级解锁），10 分钟后可获得 10–20 根木材。",chop:"砍树",woodGain:"+{n} 根木材",woodFull:"木材库存已满。",details:"使用食材和 1 根木材制作菜肴。",noRecipes:"首批食谱在 5 级解锁。",allUnlocked:"所有食谱均已解锁。",notEnough:"食材或木材不足。",noRoom:"背包没有多余空间存放菜肴。",cooked:"已制作：{name}",food:"已烹饪菜肴",foodInfo:"用篝火煮锅或炉灶制作的菜肴，可用于烹饪任务。",fuel:"1 根木材"
  }
};
function farmCookingText(key,values={}){
  return ((FARM_COOK_COPY[language]||FARM_COOK_COPY["pt-BR"])[key]||key)
    .replace(/\{(\w+)\}/g,(_,name)=>String(values[name]??""));
}
function hasFarmCampfire(){return window.LittleFarmWorld?.hasCampfire?.()===true;}
function farmCookingCanPlay(){
  return window.LittleFarmCanPlay?.()===true&&!shopBrowseOnly()&&
    !farmScreen.classList.contains("is-world-editing")&&
    !document.querySelector(".farm-visits-dialog[open], #farmLoginGate[open]");
}
function farmCookNode(parent,tag,className,text){
  const node=document.createElement(tag);
  if(className)node.className=className;
  if(text!==undefined)node.textContent=text;
  parent.append(node);return node;
}
function farmCookArt(parent,src,className=""){
  const art=farmCookNode(parent,"img",className);
  art.src=src;art.alt="";art.decoding="async";return art;
}
function renderFarmGoldFuelChoice(parent,amount){
  const gold=farmGoldStock("wood");
  if(!gold)return ()=>false;
  const choice=farmCookNode(parent,"div","farm-cooking-gold-fuel");
  const label=farmCookNode(choice,"label","");
  const control=farmCookNode(label,"input","");
  control.type="checkbox";
  label.append(farmGoldText("fuelSelect"));
  farmCookNode(choice,"small","",farmGoldText("fuelCounts",{normal:farmQuantity(farmState.wood),gold:farmQuantity(gold)}));
  const hint=farmCookNode(choice,"small","");
  hint.setAttribute("role","status");
  const sync=()=>{
    const total=Math.min(amount,farmCookingWood()),boosted=farmCookingGoldFuel(farmState,total,control.checked);
    hint.textContent=farmGoldText("fuelUse",{normal:farmQuantity(total-boosted),gold:farmQuantity(boosted)});
  };
  control.addEventListener("change",sync);sync();
  return ()=>control.checked;
}
function farmCookButton(parent,text,action){
  const button=farmCookNode(parent,"button","farm-cooking-action",text);
  button.type="button";button.addEventListener("click",action);return button;
}
function purchaseFarmCampfire(){
  if(!farmCookingCanPlay()||hasFarmCampfire())return "unavailable";
  if(farmState.phase<=CLEANUP_PHASES)return "clean";
  if(farmState.coins<FARM_CAMPFIRE_PRICE)return "poor";
  const reservation=window.LittleFarmWorld?.reserveCampfire?.();
  if(!reservation)return "noSpace";
  const coins=farmState.coins;
  try{
    reservation.apply();
    farmState.coins=coins-FARM_CAMPFIRE_PRICE;
    if(!persistFarmState())throw new Error("Campfire purchase could not be saved");
  }catch(_){
    farmState.coins=coins;
    try{reservation.rollback();}catch(error){console.warn("Campfire rollback could not persist",error);}
    return "save";
  }
  reservation.refresh();updateFarmScreen();
  return "ok";
}
function renderCookingShopCard(catalog){
  const card=farmCookNode(catalog,"article","house-shop-card farm-cooking-shop");
  farmCookArt(card,FARM_COOKING_ASSETS.fire,"farm-cooking-shop-art");
  const info=farmCookNode(card,"div","farm-cooking-shop-info");
  farmCookNode(info,"h3","",farmCookingText("title"));
  farmCookNode(info,"p","",farmCookingText("shopInfo"));
  if(hasFarmCampfire()){farmCookNode(info,"strong","farm-cooking-built",farmCookingText("built"));return;}
  const button=farmCookButton(info,farmCookingText("build",{price:farmQuantity(FARM_CAMPFIRE_PRICE)}),null);
  bindFarmShopPurchase(button,{item:farmCookingText("title"),price:FARM_CAMPFIRE_PRICE},()=>{
    const result=purchaseFarmCampfire();
    if(result==="ok"){updateSeedShop();showFarmToast(farmCookingText("builtToast"));}
    else if(result!=="unavailable")status.textContent=farmCookingText(result);
  });
  const blocked=farmState.phase<=CLEANUP_PHASES?"clean":farmState.coins<FARM_CAMPFIRE_PRICE?"poor":null;
  button.disabled=!!blocked||shopBrowseOnly();
  const status=farmCookNode(info,"p","farm-cooking-shop-status",blocked?farmCookingText(blocked):"");
  status.setAttribute("role","status");
}
function harvestFarmWood(ref){
  if(!farmCookingCanPlay())return false;
  const target=getHarvestTarget(typeof ref==="object"?ref:{plotIndex:ref},FARM_WOOD_CROP);
  const plant=target?.list[target.index],crop=CROP_BY_ID[FARM_WOOD_CROP];
  if(!plant||Date.now()<FarmWeather.growth(plant,crop).readyAt)return false;
  const original=farmState.wood||0,oldPending=plant.pendingYield,oldGold=plant.pendingGold;
  const total=oldPending||(crop.minHarvest+Math.floor(Math.random()*(crop.maxHarvest-crop.minHarvest+1))+
    Number(typeof farmSkillRoll==="function"&&farmSkillRoll("extraCrop")));
  const oldGuarantee=plant.guaranteedGold;
  const golden=typeof farmSeedFirstYield==="function"?farmSeedFirstYield(plant,total).gold:oldPending?(oldGold||0):rollFarmGold(total);
  const rare=Math.min(golden,inventorySpaceFor("gold",farmGoldKey("wood")));
  changeFarmGold("wood",null,rare);
  const normal=Math.min(total-golden,inventorySpaceFor("wood")),amount=rare+normal,left=total-amount;
  if(!amount){showFarmToast(houseText("full"));return false;}
  delete plant.guaranteedGold;farmState.wood=original+normal;
  if(left){plant.pendingYield=left;plant.pendingGold=golden-rare;}
  else if(target.field)target.list.splice(target.index,1);
  else target.list[target.index]=null;
  if(!persistFarmState()){
    farmState.wood=original;changeFarmGold("wood",null,-rare);if(oldGuarantee)plant.guaranteedGold=true;
    if(left){if(oldPending)plant.pendingYield=oldPending;else delete plant.pendingYield;if(oldGold!==undefined)plant.pendingGold=oldGold;else delete plant.pendingGold;}
    else if(target.field)target.list.splice(target.index,0,plant);
    else target.list[target.index]=plant;
    showFarmToast(farmCookingText("save"));return false;
  }
  updateFarmScreen();
  showFarmToast(farmCookingText("woodGain",{n:farmQuantity(amount)})+(rare?" · "+farmGoldText("found"):"")+(left?" · "+houseText("left",{count:left}):""));return true;
}

const FARM_TIMED_COOK_COPY={
  es:{"prepare":"Jugar para cocinar","time":"Preparación: {time}","puzzleHelp":"Gana el puzle de combinar 3 para empezar a cocinar. Si pierdes, no gastas ingredientes.","busy":"Ya hay un plato en la olla.","waiting":"Cocinando · {time}","ready":"Plato listo","mapReady":"{name}: listo para recoger","collect":"Recoger plato","collected":"Recogido: {name}","still":"El plato aún se está cocinando.","save":"No se pudo guardar. El progreso de cocción se conservó."},
  ja:{"prepare":"パズルで料理する","time":"調理時間：{time}","puzzleHelp":"マッチ3パズルをクリアすると調理が始まります。失敗しても食材は消費されません。","busy":"鍋にはすでに料理が入っています。","waiting":"調理中 · {time}","ready":"料理が完成","mapReady":"{name}を受け取れます","collect":"料理を受け取る","collected":"受け取りました：{name}","still":"まだ調理中です。","save":"保存できませんでした。調理の進行状況は保たれています。"},
  "pt-BR":{prepare:"Jogar para preparar",time:"Preparo: {time}",puzzleHelp:"Vença o match-3 para iniciar o preparo. Perder não gasta ingredientes.",busy:"Já tem um prato na panela.",waiting:"Preparando · {time}",ready:"Prato pronto",mapReady:"{name} pronto para recolher",collect:"Recolher prato",collected:"Recolhido: {name}",still:"O prato ainda está no fogo.",save:"Não foi possível salvar. O preparo foi preservado."},
  en:{prepare:"Play to cook",time:"Prep: {time}",puzzleHelp:"Win the match-3 to start cooking. Losing does not use ingredients.",busy:"There is already a dish in the pot.",waiting:"Cooking · {time}",ready:"Dish ready",mapReady:"{name} ready to collect",collect:"Collect dish",collected:"Collected: {name}",still:"The dish is still cooking.",save:"Could not save. Your cooking progress was kept."},
  zh:{prepare:"挑战后烹饪",time:"制作时间：{time}",puzzleHelp:"完成三消即可开始制作。失败不会消耗食材。",busy:"锅里已经有一道菜。",waiting:"制作中 · {time}",ready:"菜肴已完成",mapReady:"{name} 已完成，可领取",collect:"领取菜肴",collected:"已领取：{name}",still:"这道菜仍在制作中。",save:"无法保存，烹饪进度已保留。"}
};
function timedCookText(key,values={}){
  const line=(FARM_TIMED_COOK_COPY[language]||FARM_TIMED_COOK_COPY["pt-BR"])[key];
  return line?line.replace(/\{(\w+)\}/g,(_,name)=>values[name]??""):farmCookingText(key,values);
}
function farmRecipeBlock(recipe){
  if(!recipe||levelFromXp(farmState.xp)<recipe.level)return "locked";
  if((!recipe.goldenFuel&&farmCookingWood()<1)||!farmRecipeHasIngredients(recipe))return "notEnough";
  return null;
}
function farmCookingMenuRecipes(level,showLocks=false,golden=false){
  return FARM_RECIPES.filter(recipe=>(recipe.level>level)===showLocks&&!!recipe.goldInput===golden)
    .map(recipe=>({recipe,block:showLocks?"locked":farmRecipeBlock(recipe)}))
    .sort((a,b)=>Number(!!a.block)-Number(!!b.block)||a.recipe.level-b.recipe.level);
}
// Call only from the successful cooking puzzle result. A loss has not reserved anything.
function commitFarmCookPuzzleWin(id,now=Date.now(),preferGold=false){
  if(window.LittleFarmCanPlay?.()!==true||!hasFarmCampfire())return "unavailable";
  if(farmState.cookingJob)return "busy";
  const recipe=FARM_RECIPE_MAP.get(id),block=farmRecipeBlock(recipe);
  if(block)return block;
  const state=farmState,previous=state.cookingJob;
  const fuel=recipe.goldenFuel?{gold:1,restore:()=>{}}:debitFarmCookingWood(state,1,preferGold);
  const restoreIngredients=farmRecipeDebit(state,recipe);
  const bonus=farmExtraDishes(1),gold=rollFarmCookingGold(1+bonus,fuel.gold);
  state.cookingJob={id,readyAt:now+farmRecipeDurationMs(recipe),...(bonus?{bonus}:{}),...(gold?{gold}:{})};
  if(!persistFarmState()){
    restoreIngredients();fuel.restore();state.cookingJob=previous;return "save";
  }
  updateFarmScreen();syncFarmCookingTimer();return "ok";
}
function collectFarmCookedDish(now=Date.now()){
  if(!farmCookingCanPlay()||!hasFarmCampfire())return "unavailable";
  const state=farmState,job=state.cookingJob;
  if(!job||now<job.readyAt)return "still";
  const amount=1+(job.bonus||0),gold=job.gold||0;
  if(!farmCanStoreOutput("dish",job.id,amount,gold))return "noRoom";
  const before={cookedInventory:{...state.cookedInventory},missions:structuredClone(state.missions),cookingJob:job};
  creditFarmOutput("dish",job.id,amount,gold,state.cookedInventory,job.id);
  state.cookingJob=null;
  FarmMissionState.record("cook",amount,job.id);
  if(!persistFarmState()){changeFarmGold("dish",job.id,-gold);Object.assign(state,before);return "save";}
  updateFarmScreen();syncFarmCookingTimer();
  window.dispatchEvent(new Event("littlefarm-missions-change"));
  return "ok";
}
function farmCookingInventoryItems(){
  return FARM_RECIPES.flatMap(recipe=>{
    const amount=farmState.cookedInventory?.[recipe.id]||0;
    return amount?[{id:recipe.id,amount,name:farmCookingName(recipe.id),art:farmCookingArt(recipe.id),
      category:farmCookingText("food"),description:farmCookingText("foodInfo")}]:[];
  });
}
function syncFarmCampfireReady(button,now){
  const marker=button.querySelector(".farm-campfire-ready");
  if(!marker)return;
  const job=farmState.cookingJob,ready=!!job&&now>=job.readyAt;
  if(marker.hidden===ready)marker.hidden=!ready;
  const base=farmCookingText("title");
  const label=ready?base+" · "+timedCookText("mapReady",{name:farmCookingName(job.id)}):base;
  if(button.getAttribute("aria-label")!==label)button.setAttribute("aria-label",label);
  if(button.title!==label)button.title=label;
  if(!ready)return;
  const picture=farmCookingArt(job.id),image=marker.firstElementChild,text=marker.lastElementChild;
  if(image.getAttribute("src")!==picture)image.src=picture;
  decorateFarmGold(image,!!job.gold);
  if(text.textContent!==timedCookText("ready"))text.textContent=timedCookText("ready");
}
// Use the same layered art on the map and in the cooking dialog.
function farmCampfireArt(parent,extraClass=""){
  const art=farmCookNode(parent,"span",("farm-campfire-art "+extraClass).trim());
  art.setAttribute("aria-hidden","true");
  art.classList.toggle("is-preparing",!!farmState.cookingJob&&Date.now()<farmState.cookingJob.readyAt);
  for(const layer of ["frame","flames","pan"]){
    const image=farmCookArt(art,"assets/farm-painted/campfire-"+layer+".webp","farm-campfire-"+layer);
    image.draggable=false;
  }
  farmCookNode(art,"span","farm-campfire-embers");
  if(parent.classList.contains("farm-campfire-button")){
    const marker=farmCookNode(parent,"span","farm-campfire-ready");
    marker.hidden=true;marker.setAttribute("aria-hidden","true");
    const image=farmCookNode(marker,"img");image.alt="";image.draggable=false;
    farmCookNode(marker,"span");
    syncFarmCampfireReady(parent,Date.now());
  }
  return art;
}
function syncFarmCookingTimer(now=Date.now()){
  const job=farmState.cookingJob,preparing=!!job&&now<job.readyAt;
  for(const art of document.querySelectorAll(".farm-campfire-art"))art.classList.toggle("is-preparing",preparing);
  for(const button of document.querySelectorAll(".farm-campfire-button"))syncFarmCampfireReady(button,now);
  if(!job||!farmCookingDialog?.open)return;
  const timer=farmCookingDialog.querySelector(".farm-cooking-job-time");
  const collect=farmCookingDialog.querySelector(".farm-cooking-job-collect");
  if(timer){decorateFarmGold(farmCookingDialog.querySelector(".farm-cooking-job img"),!preparing&&!!job.gold);timer.textContent=preparing?timedCookText("waiting",{time:formatGrowthTime(job.readyAt-now)}):timedCookText("ready");}
  if(collect)collect.disabled=preparing;
}
window.addEventListener("DOMContentLoaded",()=>setInterval(()=>syncFarmCookingTimer(),1000));
let farmCookingDialog=null,farmCookingTab="recipes",farmCookingMessage="";
function openFarmCooking(){
  if(!farmCookingCanPlay()||!hasFarmCampfire())return false;
  if(farmCookingDialog?.open)return true;
  closeOtherMenus();
  if(!farmCookingDialog){
    const dialog=farmCookNode(document.body,"dialog","farm-account-dialog farm-cooking-dialog");
    dialog.id="farmCookingDialog";dialog.setAttribute("aria-labelledby","farmCookingTitle");
    farmCookingDialog=dialog;
  }
  farmCookingTab=FARM_RECIPE_MAP.get(farmState.cookingJob?.id)?.goldInput?"gold":"recipes";farmCookingMessage="";renderFarmCooking();
  farmCookingDialog.showModal();farmCookingDialog.scrollTop=0;syncFarmCookingTimer();
  farmCookingDialog.querySelector(".farm-cooking-close")?.focus({preventScroll:true});return true;
}
function closeFarmCooking(){if(farmCookingDialog?.open)farmCookingDialog.close();}
window.addEventListener("offline",closeFarmCooking);
function renderFarmCooking(restoreRecipe=""){
  const dialog=farmCookingDialog,level=levelFromXp(farmState.xp),oldScroll=dialog.scrollTop;
  dialog.replaceChildren();
  const head=farmCookNode(dialog,"header","farm-cooking-heading");
  farmCampfireArt(head,"farm-cooking-heading-art");
  const heading=farmCookNode(head,"div","farm-cooking-title-wrap");
  const title=farmCookNode(heading,"h2","",farmCookingText("title"));title.id="farmCookingTitle";
  farmCookNode(heading,"p","",timedCookText("puzzleHelp"));
  const close=farmCookButton(head,"×",closeFarmCooking);
  close.classList.add("farm-cooking-close");close.setAttribute("aria-label",farmCookingText("close"));
  const fuel=farmCookNode(dialog,"div","farm-cooking-fuel");
  farmCookArt(fuel,FARM_COOKING_ASSETS.wood);
  farmCookNode(fuel,"strong","",farmCookingText("wood")+": "+farmQuantity(farmCookingWood()));
  farmCookNode(fuel,"span","",farmCookingText("woodHint"));
  const preferGold=renderFarmGoldFuelChoice(fuel,1);
  const job=farmState.cookingJob;
  if(job){
    const card=farmCookNode(dialog,"section","farm-cooking-job");
    farmCookArt(card,farmCookingArt(job.id));
    const info=farmCookNode(card,"div");
    farmCookNode(info,"strong","",farmCookingName(job.id)+(job.bonus?" ×"+farmQuantity(1+job.bonus):""));
    const preparing=job.readyAt>Date.now();
    farmCookNode(info,"div","farm-cooking-job-time",preparing?timedCookText("waiting",{time:formatGrowthTime(job.readyAt-Date.now())}):timedCookText("ready"));
    const collect=farmCookButton(card,timedCookText("collect"),()=>{
      const result=collectFarmCookedDish();
      farmCookingMessage=result==="ok"?timedCookText("collected",{name:job.gold?farmGoldText("name",{name:farmCookingName(job.id)}):farmCookingName(job.id)}):timedCookText(result);
      renderFarmCooking();
    });
    collect.classList.add("farm-cooking-job-collect");
    collect.disabled=preparing;
  }
  const nav=farmCookNode(dialog,"div","farm-cooking-tabs farm-cooking-gold-tabs");
  for(const tab of ["recipes","gold","locked"]){
    const button=farmCookButton(nav,tab==="gold"?farmGoldCookText("recipes"):farmCookingText(tab),()=>{
      farmCookingTab=tab;farmCookingMessage="";renderFarmCooking();
      dialog.querySelector('.farm-cooking-tabs [aria-pressed="true"]')?.focus();
    });
    button.setAttribute("aria-pressed",String(tab===farmCookingTab));
  }
  const status=farmCookNode(dialog,"p","farm-cooking-status",farmCookingMessage);
  status.setAttribute("role","status");
  const golden=farmCookingTab==="gold",locked=farmCookingTab==="locked";
  if(golden)farmCookNode(dialog,"p","farm-cooking-gold-hint",farmGoldCookText("yieldHint"));
  const list=farmCookNode(dialog,"section","farm-cooking-list");
  list.setAttribute("aria-label",golden?farmGoldCookText("recipes"):farmCookingText(farmCookingTab));
  const visible=farmCookingMenuRecipes(level,locked,golden);
  if(!visible.length)farmCookNode(list,"p","farm-cooking-empty",golden?farmGoldCookText("noRecipes"):farmCookingText(locked?"allUnlocked":"noRecipes"));
  let restoreButton=null;
  for(const {recipe,block} of visible){
    const available=!block&&!job;
    const row=farmCookNode(list,"article","farm-cooking-recipe "+(available?"is-cookable":"is-unavailable"));
    if(recipe.goldInput)row.classList.add("farm-cooking-gold-recipe");
    farmCookArt(row,farmCookingArt(recipe.id),"farm-cooking-dish");
    const info=farmCookNode(row,"div","farm-cooking-recipe-info");
    farmCookNode(info,"h3","",farmCookingName(recipe.id));
    farmCookNode(info,"p","farm-cooking-reason",timedCookText("time",{time:formatGrowthTime(farmRecipeDurationMs(recipe))}));
    const ingredients=farmCookNode(info,"ul","farm-cooking-ingredients");
    for(const [crop,count] of Object.entries(recipe.ingredients)){
      const held=farmRecipeIngredientStock(crop),entry=farmCookNode(ingredients,"li",held<count?"is-missing":"");
      decorateFarmGold(farmCookArt(entry,farmRecipeIngredientArt(crop)),!!farmRecipeIngredient(crop)?.goldKey);
      entry.append(farmRecipeIngredientName(crop)+" "+farmQuantity(held)+"/"+farmQuantity(count));
    }
    if(!recipe.goldenFuel){
      const fuelChip=farmCookNode(ingredients,"li",farmCookingWood()<1?"is-missing":"");
      farmCookArt(fuelChip,FARM_COOKING_ASSETS.wood);
      fuelChip.append(farmCookingText("fuel"));
    }
    if(locked)farmCookNode(row,"b","farm-cooking-level",farmCookingText("level",{n:recipe.level}));
    else {
      const button=farmCookButton(row,timedCookText("prepare"),()=>{
        if(!farmCookingCanPlay()||farmState.cookingJob||farmRecipeBlock(recipe))return;
        closeFarmCooking();
        if(!startFarmCookingPuzzle(recipe.id,preferGold()))openFarmCooking();
      });
      button.disabled=!available;
      button.setAttribute("aria-label",timedCookText("prepare")+" · "+farmCookingName(recipe.id));
      if(block){const reason=farmCookNode(info,"p","farm-cooking-reason",timedCookText(block));button.title=reason.textContent;}
      if(recipe.id===restoreRecipe&&!button.disabled)restoreButton=button;
    }
  }
  dialog.scrollTop=oldScroll;
  if(restoreRecipe)(restoreButton||close).focus({preventScroll:true});
}
