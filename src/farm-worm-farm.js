/* Each job takes one regular harvested crop and yields ten worms after collection. */
const FARM_WORM_BATCH=10,FARM_WORM_BASE_MS=60_000;
const FARM_WORM_FARM_ART="assets/farm-fishing/worm-farm.webp?v=painted-2";
const FARM_WORM_FARM_COPY={
  es:{
    "name":"Criadero de lombrices",
    "help":"Usa 1 fruta o verdura normal. Gana un puzle de combinar 3 para empezar, espera 1 minuto y gana otro para recoger 10 lombrices.",
    "stock":"Lombrices en el inventario: {n}",
    "owned":"{n} en el inventario",
    "make":"Jugar para preparar",
    "directMake":"Preparar directamente",
    "collect":"Jugar para recoger",
    "directCollect":"Recoger directamente",
    "empty":"Cosecha una fruta o verdura para usarla como alimento.",
    "missing":"Este objeto ya no está en el inventario.",
    "full":"No hay espacio para guardar las 10 lombrices.",
    "done":"¡Has conseguido 10 lombrices para pescar!",
    "busy":"Ya hay una tanda en el criadero.",
    "wait":"Lombrices listas en {time}",
    "ready":"Hay 10 lombrices listas para recoger",
    "started":"La cría de lombrices ha comenzado.",
    "close":"Cerrar",
    "startTitle":"Preparar el criadero",
    "collectTitle":"Recoger lombrices",
    "goal":"Combina 9 piezas del objetivo",
    "startPrep":"Combina 9 piezas de la fruta o verdura elegida.",
    "startCollect":"Combina 9 piezas de lombriz.",
    "warn":"Combinar 3 bichos termina el intento.",
    "back":"Volver al criadero",
    "prepSuccess":"¡Criadero preparado!",
    "collectSuccess":"¡Lombrices recogidas!",
    "bad":"¡Los bichos arruinaron el intento!",
    "lost":"¡Sin movimientos!",
    "noFoodLost":"No se gastó ninguna fruta ni verdura.",
    "stillReady":"Las lombrices siguen listas en el criadero.",
    "fail":"No se pudo completar la tarea",
    "failInfo":"Comprueba el criadero, el espacio en el inventario y la conexión.",
    "food":"Alimento",
    "worm":"Lombriz",
    "soil":"Tierra",
    "leaf":"Hoja",
    "water":"Agua",
    "bug":"Bicho"
  },
  ja:{
    "name":"ミミズの飼育場",
    "help":"普通の果物か野菜を1個使います。マッチ3で飼育を始め、1分待ってからもう一度クリアするとミミズを10匹受け取れます。",
    "stock":"ミミズの在庫：{n}匹",
    "owned":"持ち物：{n}個",
    "make":"パズルで飼育を始める",
    "directMake":"すぐに飼育を始める",
    "collect":"パズルで受け取る",
    "directCollect":"すぐに受け取る",
    "empty":"餌にする果物や野菜を収穫してください。",
    "missing":"この材料は持ち物にありません。",
    "full":"持ち物にミミズ10匹分の空きがありません。",
    "done":"釣り餌のミミズを10匹手に入れました！",
    "busy":"すでに飼育中です。",
    "wait":"ミミズを受け取れるまで{time}",
    "ready":"ミミズを10匹受け取れます",
    "started":"ミミズの飼育を始めました。",
    "close":"閉じる",
    "startTitle":"ミミズの飼育を準備",
    "collectTitle":"ミミズを受け取る",
    "goal":"指定のピースを9個そろえる",
    "startPrep":"選んだ果物か野菜のピースを9個そろえてください。",
    "startCollect":"ミミズのピースを9個そろえてください。",
    "warn":"害虫を3個そろえると失敗になります。",
    "back":"飼育場に戻る",
    "prepSuccess":"飼育を始めました！",
    "collectSuccess":"ミミズを受け取りました！",
    "bad":"害虫に邪魔されました！",
    "lost":"手数がなくなりました！",
    "noFoodLost":"果物や野菜は消費していません。",
    "stillReady":"飼育場には受け取れるミミズが残っています。",
    "fail":"完了できませんでした",
    "failInfo":"飼育場、持ち物の空き、通信状況を確認してください。",
    "food":"餌",
    "worm":"ミミズ",
    "soil":"土",
    "leaf":"葉",
    "water":"水",
    "bug":"害虫"
  },
  "pt-BR":{name:"Criadouro de minhocas",help:"Use 1 fruta ou legume comum. Vença um Match-3 para começar, espere 1 minuto e vença outro para recolher 10 minhocas.",stock:"Minhocas no inventário: {n}",owned:"{n} no inventário",make:"Jogar para preparar",directMake:"Preparar direto",collect:"Jogar para recolher",directCollect:"Recolher direto",empty:"Colha uma fruta ou legume para servir de alimento.",missing:"Esse item não está mais no inventário.",full:"Não há espaço para guardar as 10 minhocas.",done:"Você ganhou 10 minhocas para pescar!",busy:"Já tem um lote no criadouro.",wait:"Minhocas prontas em {time}",ready:"10 minhocas prontas para recolher",started:"O lote de minhocas começou.",close:"Fechar",
    startTitle:"Preparar o criadouro",collectTitle:"Recolher minhocas",goal:"Junte 9 peças do objetivo",startPrep:"Junte 9 peças da fruta ou do legume escolhido.",startCollect:"Junte 9 peças de minhoca.",warn:"Se juntar 3 insetos, a tentativa termina.",back:"Voltar ao criadouro",prepSuccess:"Criadouro preparado!",collectSuccess:"Minhocas recolhidas!",bad:"Os insetos atrapalharam!",lost:"Acabaram as jogadas!",noFoodLost:"Nenhuma fruta ou legume foi gasto.",stillReady:"O lote continua pronto no criadouro.",fail:"Não foi possível concluir",failInfo:"Confira o criadouro, o espaço no inventário e a conexão.",food:"Alimento",worm:"Minhoca",soil:"Terra",leaf:"Folha",water:"Água",bug:"Inseto"},
  en:{name:"Worm farm",help:"Use 1 regular fruit or vegetable. Win a Match-3 to start, wait 1 minute, then win another to collect 10 worms.",stock:"Worms in inventory: {n}",owned:"{n} in inventory",make:"Play to prepare",directMake:"Prepare directly",collect:"Play to collect",directCollect:"Collect directly",empty:"Harvest a fruit or vegetable to use as food.",missing:"That item is no longer in the inventory.",full:"There isn't room to store all 10 worms.",done:"You got 10 worms to fish with!",busy:"There's already a batch in the worm farm.",wait:"Worms ready in {time}",ready:"10 worms are ready to collect",started:"Your worm batch has started.",close:"Close",
    startTitle:"Prepare the worm farm",collectTitle:"Collect worms",goal:"Match 9 target pieces",startPrep:"Match 9 pieces of the chosen fruit or vegetable.",startCollect:"Match 9 worm pieces.",warn:"Matching 3 bugs ends the attempt.",back:"Back to the worm farm",prepSuccess:"Worm farm prepared!",collectSuccess:"Worms collected!",bad:"Bugs spoiled the attempt!",lost:"Out of moves!",noFoodLost:"No fruit or vegetables were spent.",stillReady:"The batch is still ready in the worm farm.",fail:"Couldn't complete the task",failInfo:"Check the worm farm, inventory space and connection.",food:"Food",worm:"Worm",soil:"Soil",leaf:"Leaf",water:"Water",bug:"Bug"},
  zh:{name:"蚯蚓养殖箱",help:"投入 1 个普通水果或蔬菜。赢一局三消开始养殖，等待 1 分钟，再赢一局三消收取 10 条蚯蚓。",stock:"背包中的蚯蚓：{n} 条",owned:"背包：{n} 个",make:"玩三消开始养殖",directMake:"直接养殖",collect:"玩三消收取",directCollect:"直接收取",empty:"请收获水果或蔬菜作为饲料。",missing:"背包中已没有该物品。",full:"背包没有空间存放 10 条蚯蚓。",done:"已获得 10 条蚯蚓，可用来钓鱼！",busy:"已经有一批蚯蚓正在养殖。",wait:"蚯蚓将在 {time} 后完成",ready:"可收取 10 条蚯蚓",started:"蚯蚓开始养殖。",close:"关闭",
    startTitle:"准备蚯蚓养殖",collectTitle:"收取蚯蚓",goal:"消除 9 个目标棋子",startPrep:"消除 9 个所选水果或蔬菜棋子。",startCollect:"消除 9 条蚯蚓棋子。",warn:"消除 3 只昆虫会结束此次尝试。",back:"返回养殖箱",prepSuccess:"养殖已开始！",collectSuccess:"蚯蚓已收取！",bad:"昆虫妨碍了养殖！",lost:"步数用尽！",noFoodLost:"没有消耗水果或蔬菜。",stillReady:"蚯蚓仍可在养殖箱收取。",fail:"未能完成",failInfo:"请检查养殖箱、背包空间及网络连接。",food:"饲料",worm:"蚯蚓",soil:"泥土",leaf:"叶子",water:"水",bug:"昆虫"}
};
function wormFarmText(key,values={}){
  return (FARM_WORM_FARM_COPY[language]||FARM_WORM_FARM_COPY["pt-BR"])[key]?.replace(/\{(\w+)\}/g,(_,name)=>values[name]??"")||"";
}
function renderWormFarmShopCard(parent){
  const kind="wormFarm",{level,price}=POULTRY_BUILDINGS[kind],name=wormFarmText("name");
  const card=farmCookNode(parent,"article","house-shop-card farm-cooking-shop");
  farmCookArt(card,FARM_WORM_FARM_ART,"farm-cooking-shop-art");
  const info=farmCookNode(card,"div","farm-cooking-shop-info");
  farmCookNode(info,"h3","",name);farmCookNode(info,"p","",wormFarmText("help"));
  if(poultryOwned(kind)){farmCookNode(info,"strong","farm-cooking-built",poultryText("built"));return;}
  const block=poultryBuildBlock(kind);
  const button=farmCookButton(info,poultryText("build",{price:farmQuantity(price)}),null);
  button.id="wormFarmBuy";button.disabled=!!block;
  const status=farmCookNode(info,"p","farm-cooking-shop-status",block?poultryText(block,{level}):"");
  status.setAttribute("role","status");
  bindFarmShopPurchase(button,{item:name,price},()=>{
    const result=purchasePoultryBuilding(kind);
    if(result==="ok"){
      updateSeedShop();document.getElementById("shopBuildTab")?.focus({preventScroll:true});
      showFarmToast(poultryText("built"));
    }else status.textContent=poultryText(result,{level});
  });
}
function wormFarmAccessible(){
  return poultryCanPlay()&&poultryOwned("wormFarm")&&poultryUnlocked("wormFarm")&&
    !document.querySelector(".farm-interior-view,#farmLoginGate[open],.farm-visits-dialog[open]");
}
function wormFarmAvailable(){return wormFarmAccessible()&&!shopBrowseOnly();}
function wormFarmFood(crop){return crop?.category==="fruit"||crop?.category==="vegetable";}
function wormFarmJobDuration(){
  const reduction=typeof farmSkillLevel==="function"?farmSkillLevel("wormTime"):0;
  const duration=Math.round(FARM_WORM_BASE_MS*(1-Math.min(90,Math.max(0,reduction))/100));
  return globalThis.LittleFarmPracticeTimers?.duration(duration)??duration;
}
function wormFarmStartBlock(id){
  if(!wormFarmAccessible())return "unavailable";
  if(farmState.poultry.wormJob)return "busy";
  const quantity=farmState.harvestInventory?.[id];
  if(typeof id!=="string"||!Object.hasOwn(CROP_BY_ID,id)||!wormFarmFood(CROP_BY_ID[id])||
    !Number.isSafeInteger(quantity)||quantity<1)return "missing";
  return null;
}
function wormFarmCollectBlock(now,ellieOnly=false){
  if(!wormFarmAccessible())return "unavailable";
  const job=farmState.poultry.wormJob;
  if(!job||job.readyAt>now||(ellieOnly&&job.ellie!==true))return "busy";
  const worms=farmState.poultry.items.worm||0;
  if(!Number.isSafeInteger(worms+FARM_WORM_BATCH)||
    !inventoryCanApply([["worm","worm",FARM_WORM_BATCH]]))return "full";
  return null;
}
function startWormFarmJob(id,now=Date.now(),ellie=false){
  const block=wormFarmStartBlock(id);if(block)return block;
  farmState.harvestInventory[id]--;
  farmState.poultry.wormJob={readyAt:now+wormFarmJobDuration(),...(ellie===true?{ellie:true}:{})};
  return "ok";
}
function collectWormFarmJob(now=Date.now(),ellieOnly=false){
  const block=wormFarmCollectBlock(now,ellieOnly);if(block)return block;
  const poultry=farmState.poultry;
  poultry.items.worm=(poultry.items.worm||0)+FARM_WORM_BATCH;
  delete poultry.wormJob;
  return "ok";
}
const wormFarmMode=mode=>mode==="worm-start"||mode==="worm-collect";
function wormFarmSkip(mode){
  const skill=mode==="worm-start"?"directWormStart":"directWormCollect";
  return typeof farmSkillLevel==="function"&&farmSkillLevel(skill)>0;
}
function commitWormFarmAction(mode,id,now=Date.now()){
  if(!wormFarmMode(mode))return "unavailable";
  const start=mode==="worm-start",block=start?wormFarmStartBlock(id):wormFarmCollectBlock(now);
  if(block)return block;
  const job=farmState.poultry.wormJob;
  const result=poultryTransaction(()=>{if(start)startWormFarmJob(id,now);else collectWormFarmJob(now);});
  if(result!=="ok"&&job)farmState.poultry.wormJob=job; // preserve the pending collection's identity on a failed save
  return result;
}
function commitWormFarmPuzzle(mode){
  const attempt=pendingPoultryPuzzle;
  if(!attempt||attempt.mode!==mode||attempt.state!==farmState||attempt.uid!==window.LittleFarmProfileUid||
    (mode==="worm-collect"&&attempt.wormJob!==farmState.poultry.wormJob))return "unavailable";
  return commitWormFarmAction(mode,attempt.cropId);
}
function runWormFarmAction(mode,id){
  if(!wormFarmAvailable()||!wormFarmMode(mode))return "unavailable";
  if(wormFarmSkip(mode))return commitWormFarmAction(mode,id);
  const now=Date.now(),block=mode==="worm-start"?wormFarmStartBlock(id):wormFarmCollectBlock(now);
  if(block)return block;
  if(farmScreen.classList.contains("screen-hidden")||!puzzleScreen.classList.contains("screen-hidden")||
    !window.LittleFarmProfileUid)return "unavailable";
  closeWormFarm();closeOtherMenus();
  pendingPlant=null;pendingHarvest=null;pendingCleanupDebris=null;pendingPlotClean=null;farmReward=null;
  pendingPoultryPuzzle={mode,cropId:id,state:farmState,uid:window.LittleFarmProfileUid,wormJob:farmState.poultry.wormJob};
  gameMode=mode;
  farmScreen.classList.add("screen-hidden");puzzleScreen.classList.remove("screen-hidden");document.body.classList.remove("farm-view");
  createBoard();startMusic();return "board";
}
function wormFarmMatchText(mode,key){
  const prep=mode==="worm-start";
  const keys={title:prep?"startTitle":"collectTitle",start:prep?"startPrep":"startCollect",success:prep?"prepSuccess":"collectSuccess",
    successInfo:prep?"started":"done",badInfo:prep?"noFoodLost":"stillReady",lostInfo:prep?"noFoodLost":"stillReady"};
  if(key==="food"&&pendingPoultryPuzzle?.cropId)return cropName(pendingPoultryPuzzle.cropId);
  return wormFarmText(keys[key]||key);
}
function wormFarmMatchArt(type){
  if(type==="worm-food")return cropRasterSprite(pendingPoultryPuzzle?.cropId||"carrot");
  if(type==="worm-worm")return "assets/farm-fishing/worm.webp?v=painted-3";
  if(type==="worm-leaf")return "assets/farm-weather/piece-leaves.webp";
  return "assets/game-sprites/tools/"+type.slice(5)+".webp";
}
function wormFarmMatchRule(mode){
  const pieces=["worm-food","worm-worm","worm-soil","worm-leaf","worm-water","worm-bug"];
  if(mode==="worm-collect")[pieces[0],pieces[1]]=[pieces[1],pieces[0]];
  return {kinds:pieces,weights:[30,16,16,15,14,9],goal:9,danger:"worm-bug",
    copy:key=>wormFarmMatchText(mode,key),commit:()=>commitWormFarmPuzzle(mode)};
}
let wormFarmDialog=null,wormFarmMessage="";
function closeWormFarm(){if(wormFarmDialog?.open)wormFarmDialog.close();}
function openWormFarm(){
  if(!wormFarmAvailable())return false;
  if(wormFarmDialog?.open)return true;
  closeOtherMenus();
  if(!wormFarmDialog){
    wormFarmDialog=farmCookNode(document.body,"dialog","farm-account-dialog farm-cooking-dialog");
    wormFarmDialog.id="wormFarmDialog";wormFarmDialog.setAttribute("aria-labelledby","wormFarmTitle");
    wormFarmDialog.addEventListener("close",()=>{
      if(!farmScreen.classList.contains("screen-hidden"))document.querySelector('[data-worm-farm="true"]')?.focus({preventScroll:true});
    });
  }
  wormFarmMessage="";renderWormFarm();wormFarmDialog.showModal();return true;
}
function renderWormFarm(focusId,restoreFocus=false){
  const dialog=wormFarmDialog,scroll=dialog.querySelector(".farm-cooking-list")?.scrollTop||0;
  dialog.replaceChildren();
  const head=farmCookNode(dialog,"header","farm-cooking-heading");
  farmCookArt(head,FARM_WORM_FARM_ART,"farm-cooking-heading-art");
  const text=farmCookNode(head,"div","farm-cooking-title-wrap");
  farmCookNode(text,"h2","",wormFarmText("name")).id="wormFarmTitle";
  farmCookNode(text,"p","",wormFarmText("help"));
  const close=farmCookButton(head,"×",closeWormFarm);
  close.classList.add("farm-cooking-close");close.setAttribute("aria-label",wormFarmText("close"));close.autofocus=true;
  const stock=farmCookNode(dialog,"p","farm-cooking-fuel");
  farmCookArt(stock,"assets/farm-fishing/worm.webp?v=painted-3");
  farmCookNode(stock,"strong","",wormFarmText("stock",{n:farmQuantity(inventoryStock("worm","worm"))}));
  const status=farmCookNode(dialog,"p","farm-cooking-status",wormFarmMessage);
  status.setAttribute("role","status");
  const list=farmCookNode(dialog,"section","farm-cooking-list");
  const job=farmState.poultry.wormJob;
  const action=(mode,id)=>{
    const result=runWormFarmAction(mode,id);
    if(result==="board")return;
    wormFarmMessage=result==="ok"?wormFarmText(mode==="worm-start"?"started":"done"):
      wormFarmText(result)||poultryText(result);
    renderWormFarm(id,true);
  };
  let focusButton;
  if(job){
    const now=Date.now(),waiting=job.readyAt>now;
    const row=farmCookNode(list,"article","farm-cooking-recipe "+(waiting?"is-unavailable":"is-cookable"));
    farmCookArt(row,"assets/farm-fishing/worm.webp?v=painted-3","farm-cooking-dish");
    const info=farmCookNode(row,"div","farm-cooking-recipe-info");
    const heading=farmCookNode(info,"h3","",waiting?wormFarmText("wait",{time:formatGrowthTime(job.readyAt-now)}):wormFarmText("ready"));
    if(waiting)heading.dataset.wormTimer="true";
    if(!waiting){
      const block=wormFarmCollectBlock(now);
      if(block)farmCookNode(info,"p","farm-cooking-reason",wormFarmText(block)||poultryText(block));
      const button=farmCookButton(row,wormFarmText(wormFarmSkip("worm-collect")?"directCollect":"collect"),()=>action("worm-collect"));
      button.id="wormFarmCollect";button.disabled=!!block;
      if(!block)focusButton=button;
    }
  }else{
    const foods=CROP_CATALOG.filter(crop=>wormFarmFood(crop)&&inventoryStock("produce",crop.id)>0);
    if(!foods.length)farmCookNode(list,"p","farm-cooking-empty",wormFarmText("empty"));
    for(const crop of foods){
      const row=farmCookNode(list,"article","farm-cooking-recipe is-cookable");
      farmCookArt(row,cropRasterSprite(crop.id),"farm-cooking-dish");
      const info=farmCookNode(row,"div","farm-cooking-recipe-info");
      const name=cropName(crop.id);
      farmCookNode(info,"h3","",name);
      farmCookNode(info,"p","farm-cooking-reason",wormFarmText("owned",{n:farmQuantity(inventoryStock("produce",crop.id))}));
      const label=wormFarmText(wormFarmSkip("worm-start")?"directMake":"make");
      const button=farmCookButton(row,label,()=>action("worm-start",crop.id));
      button.dataset.wormFood=crop.id;button.setAttribute("aria-label",name+" · "+label);
      if(focusId===crop.id)focusButton=button;
    }
  }
  list.scrollTop=scroll;
  if(focusId||restoreFocus)(focusButton||close).focus({preventScroll:true});
}
window.addEventListener("offline",closeWormFarm);
window.addEventListener("DOMContentLoaded",()=>setInterval(()=>{
  const ready=!!farmState.poultry.wormJob&&farmState.poultry.wormJob.readyAt<=Date.now();
  const building=document.querySelector('[data-worm-farm="true"]');
  if(building){
    let mark=building.querySelector(".farm-poultry-ready");
    if(ready&&!mark){
      mark=farmCookNode(building,"span","farm-poultry-ready");
      mark.style.cssText="top:auto;bottom:8%;translate:-50% 0";
      mark.setAttribute("aria-hidden","true");
      farmCookArt(mark,"assets/farm-fishing/worm.webp?v=painted-3");farmCookNode(mark,"b","","10");
    }
    if(mark)mark.hidden=!ready;
    const label=wormFarmText("name")+(ready?" · "+wormFarmText("ready"):"");
    if(building.getAttribute("aria-label")!==label)building.setAttribute("aria-label",label);
  }
  if(!wormFarmDialog?.open)return;
  if(!wormFarmAvailable()){closeWormFarm();return;}
  const timer=wormFarmDialog.querySelector("[data-worm-timer]");
  if(!timer)return;
  const left=(farmState.poultry.wormJob?.readyAt||0)-Date.now();
  if(left<=0)renderWormFarm();
  else timer.textContent=wormFarmText("wait",{time:formatGrowthTime(left)});
},500));
