/* Textile furniture and production. State stays in the existing private poultry save. */
const FARM_TEXTILE_LEVEL=25,FARM_WHITE_THREAD="thread-white";
const FARM_TEXTILE=Object.freeze({
  loom:{price:2000,ms:9*60_000,w:2,h:2,art:"assets/farm-painted/loom.webp"},
  basin:{price:500,ms:5*60_000,w:2,h:1,art:"assets/farm-painted/dye-basin.webp"}
});
// Deliberate shared pigments follow the visible color, not the crop category.
const FARM_THREAD_DYES=Object.freeze({
  carrot:"orange",tomato:"red",strawberry:"red",blueberry:"blue",
  corn:"yellow",banana:"yellow",potato:"brown",orange:"orange",grape:"purple",
  broccoli:"forest",apple:"red",cucumber:"green",pumpkin:"orange",pear:"lime",
  eggplant:"aubergine",peach:"peach",pepper:"red",pineapple:"amber",
  lettuce:"lime",watermelon:"pink",sugarcane:"olive",hay:"straw",wheat:"straw"
});
const textileCropCanDye=crop=>crop?.category==="fruit"||crop?.category==="vegetable";
const TEXTILE_COPY={
  es:{
    "loom":"Telar",
    "basin":"Tina de teñido",
    "loomInfo":"Hila 1 unidad de lana para obtener 1 carrete. La lana dorada produce hilo dorado. Tiempo base: 9 min.",
    "basinInfo":"Usa 1 hilo blanco y 1 fruta o verdura para teñirlo. Una fruta o verdura dorada produce hilo dorado. Tiempo base: 5 min.",
    "unlock":"Se desbloquea en el nivel {n}",
    "owned":"Comprado. Colócalo dentro de la casa.",
    "installed":"Instalado dentro de la casa",
    "place":"Colocar {name}",
    "move":"Mover {name}",
    "editHint":"Elige dónde colocar este mueble. El suelo agrietado y los espacios ocupados están bloqueados.",
    "fits":"Cabe aquí. Guarda para confirmar.",
    "start":"Jugar al puzle de combinar 3",
    "collect":"Recoger",
    "ready":"Listo para recoger",
    "working":"Listo en {time}",
    "white":"Lana normal",
    "gold":"Lana dorada",
    "ordinary":"Frutas y verduras",
    "rare":"Cosechas doradas",
    "empty":"No tienes ingredientes de este tipo en el inventario.",
    "threadNeed":"Necesitas 1 hilo blanco.",
    "used":"Los materiales solo se gastan si ganas el puzle.",
    "unavailable":"Esta acción no está disponible ahora.",
    "level":"Este edificio todavía está bloqueado.",
    "busy":"Recoge la tanda anterior primero.",
    "ingredients":"No hay suficientes ingredientes.",
    "full":"Haz sitio en el inventario para recoger la tanda.",
    "save":"No se pudo guardar. Inténtalo de nuevo.",
    "done":"¡Tanda recogida!",
    "wait":"La tanda todavía no está lista.",
    "spin":"Hilar lana",
    "dye":"Teñir hilo",
    "goal":"Combina 9 piezas de hilo",
    "warn":"Gana para empezar. Si pierdes no gastarás materiales.",
    "success":"¡Producción iniciada!",
    "successInfo":"Vuelve cuando termine el tiempo para recoger.",
    "lost":"Sin movimientos",
    "lostInfo":"No se gastaron materiales. Puedes volver a intentarlo.",
    "fail":"No se pudo iniciar",
    "failInfo":"Comprueba los ingredientes y la conexión.",
    "back":"Volver al taller",
    "pieceThread":"Hilo",
    "pieceWool":"Lana",
    "pieceDye":"Tinte",
    "pieceWater":"Agua",
    "pieceMachine":"Máquina"
  },
  ja:{
    "loom":"織り機",
    "basin":"染色桶",
    "loomInfo":"羊毛1個から糸1巻を作ります。黄金の羊毛からは金の糸ができます。基本時間：9分。",
    "basinInfo":"白い糸1巻と果物または野菜1個を使います。黄金の作物を使うと金の糸になります。基本時間：5分。",
    "unlock":"レベル{n}で解放",
    "owned":"購入済み。家の中に置いてください。",
    "installed":"家の中に設置済み",
    "place":"{name}を置く",
    "move":"{name}を移動",
    "editHint":"家具を置く場所を選んでください。ひびのある床や埋まっているマスには置けません。",
    "fits":"ここに置けます。保存して確定してください。",
    "start":"マッチ3で遊ぶ",
    "collect":"受け取る",
    "ready":"受け取れます",
    "working":"完成まで{time}",
    "white":"普通の羊毛",
    "gold":"黄金の羊毛",
    "ordinary":"果物と野菜",
    "rare":"黄金の作物",
    "empty":"持ち物にこの種類の材料がありません。",
    "threadNeed":"白い糸が1巻必要です。",
    "used":"パズルをクリアしたときだけ材料を消費します。",
    "unavailable":"今はこの操作を実行できません。",
    "level":"この建物はまだ解放されていません。",
    "busy":"先に前回の生産物を受け取ってください。",
    "ingredients":"材料が足りません。",
    "full":"持ち物を整理して受け取るための空きを作ってください。",
    "save":"保存できませんでした。もう一度お試しください。",
    "done":"受け取りました！",
    "wait":"まだ完成していません。",
    "spin":"羊毛を紡ぐ",
    "dye":"糸を染める",
    "goal":"糸のピースを9個そろえる",
    "warn":"クリアすると生産が始まります。失敗しても材料は消費されません。",
    "success":"生産を始めました！",
    "successInfo":"時間が経ったら受け取りに戻ってきてください。",
    "lost":"手数がなくなりました",
    "lostInfo":"材料は消費していません。もう一度挑戦できます。",
    "fail":"開始できませんでした",
    "failInfo":"材料と通信状況を確認してください。",
    "back":"作業台に戻る",
    "pieceThread":"糸",
    "pieceWool":"羊毛",
    "pieceDye":"染料",
    "pieceWater":"水",
    "pieceMachine":"作業台"
  },
 "pt-BR":{loom:"Máquina de Tear",basin:"Bacia de Tingimento",loomInfo:"Fie 1 lã para obter 1 linha. Lã dourada produz linha dourada. O tempo base é de 9 min.",basinInfo:"Use 1 linha branca e 1 fruta ou legume para tingir. Uma fruta ou legume dourado produz linha dourada. O tempo base é de 5 min.",
 unlock:"Libera no nível {n}",owned:"Comprado. Posicione dentro da casa.",installed:"Instalado dentro da casa",place:"Posicionar {name}",move:"Mover {name}",editHint:"Escolha onde posicionar esta construção. Ela não pode ficar sobre piso quebrado nem sobre outro móvel.",fits:"Cabe neste espaço. Salve para confirmar.",
 start:"Jogar Match-3",collect:"Recolher",ready:"Pronto para recolher",working:"Pronto em {time}",white:"Lã comum",gold:"Lã dourada",ordinary:"Frutas e legumes",rare:"Dourados",empty:"Não há ingredientes desse tipo no inventário.",threadNeed:"Você precisa de 1 linha branca.",used:"Só gasta material se vencer o Match-3.",
 unavailable:"Essa ação não está disponível agora.",level:"Esta construção ainda não foi liberada.",busy:"Recolha o lote anterior primeiro.",ingredients:"Não há ingredientes suficientes.",full:"Libere espaço para recolher a produção.",save:"Não foi possível salvar. Tente novamente.",done:"Produção recolhida!",wait:"A produção ainda não está pronta.",
 spin:"Fiar lã",dye:"Tingir linha",goal:"Combine 9 peças de linha",warn:"Vença para começar. Nenhum material é gasto se perder.",success:"Produção iniciada!",successInfo:"Volte à máquina após a espera para recolher.",lost:"Acabaram as jogadas",lostInfo:"Nenhum material foi gasto. Você pode tentar novamente.",fail:"Não foi possível começar",failInfo:"Confira os ingredientes e a conexão.",back:"Voltar à construção",
 pieceThread:"Linha",pieceWool:"Lã",pieceDye:"Corante",pieceWater:"Água",pieceMachine:"Construção"},
 en:{loom:"Loom",basin:"Dye Basin",loomInfo:"Spin 1 wool into 1 spool. Golden wool makes golden thread. Base time: 9 min.",basinInfo:"Use 1 white thread and 1 fruit or vegetable to dye it. A golden fruit or vegetable makes golden thread. Base time: 5 min.",
 unlock:"Unlocks at level {n}",owned:"Purchased. Place it inside the house.",installed:"Installed inside the house",place:"Place {name}",move:"Move {name}",editHint:"Choose where to place this furniture. Broken floors and occupied spaces are blocked.",fits:"It fits here. Save to confirm.",
 start:"Play Match-3",collect:"Collect",ready:"Ready to collect",working:"Ready in {time}",white:"Regular wool",gold:"Golden wool",ordinary:"Fruit & vegetables",rare:"Golden crops",empty:"There are no ingredients of this kind in the inventory.",threadNeed:"You need 1 white thread.",used:"Materials are only spent if you win Match-3.",
 unavailable:"That action isn't available now.",level:"This building is still locked.",busy:"Collect the previous batch first.",ingredients:"Not enough ingredients.",full:"Free up inventory space to collect the batch.",save:"Couldn't save. Try again.",done:"Batch collected!",wait:"The batch isn't ready yet.",
 spin:"Spin wool",dye:"Dye thread",goal:"Match 9 thread pieces",warn:"Win to begin. You lose no materials if you fail.",success:"Production started!",successInfo:"Come back after the timer to collect.",lost:"Out of moves",lostInfo:"No materials were spent. You can try again.",fail:"Couldn't start",failInfo:"Check your ingredients and connection.",back:"Back to the station",
 pieceThread:"Thread",pieceWool:"Wool",pieceDye:"Dye",pieceWater:"Water",pieceMachine:"Station"},
 zh:{loom:"织布机",basin:"染色盆",loomInfo:"将 1 份羊毛纺成 1 卷线。金色羊毛可制成金线。基础耗时 9 分钟。",basinInfo:"用 1 卷白线和 1 份水果或蔬菜染色。金色水果或蔬菜可制成金线。基础耗时 5 分钟。",
 unlock:"{n} 级解锁",owned:"已购买。请放置在农舍内。",installed:"已安装在农舍内",place:"放置{name}",move:"移动{name}",editHint:"请选择家具位置，不能放在破损或已占用的地板上。",fits:"可以放在这里，保存以确认。",
 start:"玩三消",collect:"收取",ready:"可收取",working:"剩余 {time}",white:"普通羊毛",gold:"金色羊毛",ordinary:"水果和蔬菜",rare:"金色作物",empty:"背包中没有此类材料。",threadNeed:"需要 1 卷白线。",used:"赢得三消才会消耗材料。",
 unavailable:"目前无法执行。",level:"该建筑尚未解锁。",busy:"请先收取上一批。",ingredients:"材料不足。",full:"请腾出背包空间。",save:"保存失败，请重试。",done:"已收取产物！",wait:"尚未完成。",
 spin:"纺羊毛",dye:"染线",goal:"消除 9 个线轴",warn:"获胜后开始生产，失败不会消耗材料。",success:"已开始生产！",successInfo:"计时结束后可回来收取。",lost:"步数用尽",lostInfo:"未消耗材料，可重试。",fail:"未能开始",failInfo:"请检查材料和网络。",back:"返回工坊",
 pieceThread:"线轴",pieceWool:"羊毛",pieceDye:"染料",pieceWater:"水",pieceMachine:"工坊"}
};
const textileText=(key,values={})=>((TEXTILE_COPY[language]||TEXTILE_COPY["pt-BR"])[key]||"").replace(/\{(\w+)\}/g,(_,n)=>values[n]??"");
const textileKind=kind=>Object.hasOwn(FARM_TEXTILE,kind);
function normalizeFarmTextile(raw,now=Date.now()){
  const normalized={};
  for(const kind of Object.keys(FARM_TEXTILE)){
    const entry=raw?.[kind];if(entry?.purchased!==true)continue;
    const {w,h,ms}=FARM_TEXTILE[kind];
    const position=houseFootprint(entry.position,w,h).length===w*h?entry.position:null;
    const source=entry.job,id=source?.id,readyAt=source?.readyAt;
    const validId=kind==="loom"?id===FARM_WHITE_THREAD:FARM_THREAD_IDS.includes(id);
    const gold=source?.gold===true;
    const job=validId&&(!gold||id===FARM_WHITE_THREAD)&&Number.isSafeInteger(readyAt)&&readyAt>0?
      {id,readyAt:Math.min(readyAt,now+ms),count:kind==="loom"&&source.count===2?2:1,...(gold?{gold:true}:{})}:null;
    normalized[kind]={purchased:true,position,job};
  }
  return normalized;
}
const getFarmTextile=kind=>farmState.poultry?.textile?.[kind]||null;
function textileBuyBlock(kind){
  if(!textileKind(kind)||!farmCookingCanPlay()||farmState.phase<=CLEANUP_PHASES||getFarmTextile(kind))return "unavailable";
  if(levelFromXp(farmState.xp)<FARM_TEXTILE_LEVEL)return "level";
  if(farmState.coins<FARM_TEXTILE[kind].price)return "poor";
  return null;
}
function purchaseTextile(kind){
  const block=textileBuyBlock(kind);if(block)return block;
  const state=farmState,poultry=state.poultry,before=poultry.textile,coins=state.coins;
  state.coins-=FARM_TEXTILE[kind].price;
  poultry.textile={...before,[kind]:{purchased:true,position:null,job:null}};
  if(!persistFarmState()){
    state.coins=coins;
    if(before===undefined)delete poultry.textile;else poultry.textile=before;
    return "save";
  }
  updateFarmScreen();return "ok";
}
function textileDyeFor(crop){
  if(!textileCropCanDye(crop)||!Object.hasOwn(FARM_THREAD_DYES,crop.id))return null;
  return "thread-"+FARM_THREAD_DYES[crop.id];
}
function textileRecipe(kind,key){
  if(kind==="loom"&&(key==="normal"||key==="gold"))
    return {id:FARM_WHITE_THREAD,gold:key==="gold",inputs:key==="gold"?[["gold",farmGoldKey("wool",null),1]]:[["wool","wool",1]]};
  if(kind!=="basin"||typeof key!=="string")return null;
  const rare=key.startsWith("gold:"),crop=Object.hasOwn(CROP_BY_ID,rare?key.slice(5):key)?CROP_BY_ID[rare?key.slice(5):key]:null;
  if(!textileCropCanDye(crop))return null;
  const id=rare?FARM_WHITE_THREAD:textileDyeFor(crop);
  if(!id)return null;
  return {id,gold:rare,crop:crop.id,
    inputs:[["thread",FARM_WHITE_THREAD,1],rare?["gold",farmGoldKey("produce",crop.id),1]:["produce",crop.id,1]]};
}
function textileBlocked(kind,recipe,fromPuzzle=false){
  const machine=getFarmTextile(kind);
  const active=fromPuzzle?window.LittleFarmCanPlay?.()===true&&
    !document.querySelector("#farmLoginGate[open],.farm-visits-dialog[open]"):
    interiorCanOpen()&&houseRoom&&!houseRoom.hidden&&!housePlacing;
  if(!textileKind(kind)||!active||!machine?.purchased||!Number.isInteger(machine.position)||!houseFurnitureFits(kind,machine.position))return "unavailable";
  if(levelFromXp(farmState.xp)<FARM_TEXTILE_LEVEL)return "level";
  if(machine.job)return "busy";
  return recipe?.inputs.every(([type,id,n])=>inventoryStock(type,id)>=n)?null:"ingredients";
}
function textileTimeMs(kind){
  const reduction=kind==="loom"&&typeof farmThreadTimeReduction==="function"?farmThreadTimeReduction():0;
  const duration=Math.round(FARM_TEXTILE[kind].ms*(1-Math.min(.9,Math.max(0,reduction))));
  return globalThis.LittleFarmPracticeTimers?.duration(duration)??duration;
}
function textileOutputCount(kind,rng=Math.random){
  const chance=kind==="loom"&&typeof farmThreadDoubleChance==="function"?farmThreadDoubleChance():0;
  return chance>0&&rng()<chance?2:1;
}
const textileMode=mode=>mode==="loom-spin"||mode==="basin-dye";
const textileKindForMode=mode=>mode==="loom-spin"?"loom":"basin";
function startFarmTextilePuzzle(kind,key){
  if(!textileKind(kind)||textileBlocked(kind,textileRecipe(kind,key))||!puzzleScreen.classList.contains("screen-hidden")||
    !window.LittleFarmProfileUid||!suspendFarmInteriorForPuzzle(kind))return false;
  closeOtherMenus();
  pendingPlant=null;pendingHarvest=null;pendingCleanupDebris=null;pendingPlotClean=null;farmReward=null;
  gameMode=kind==="loom"?"loom-spin":"basin-dye";
  pendingPoultryPuzzle={mode:gameMode,key,state:farmState,uid:window.LittleFarmProfileUid};
  farmScreen.classList.add("screen-hidden");puzzleScreen.classList.remove("screen-hidden");document.body.classList.remove("farm-view");
  createBoard();startMusic();return true;
}
function commitTextilePuzzle(mode,now=Date.now()){
  const attempt=pendingPoultryPuzzle;
  if(gameMode!==mode||!textileMode(mode)||attempt?.mode!==mode||attempt.state!==farmState||
     attempt.uid!==window.LittleFarmProfileUid||attempt.result||!finished||!resultWon||quitRun||!missionComplete()||
     puzzleScreen.classList.contains("screen-hidden"))return "unavailable";
  const kind=textileKindForMode(mode),recipe=textileRecipe(kind,attempt.key),block=textileBlocked(kind,recipe,true);
  if(block)return block;
  const readyAt=now+textileTimeMs(kind);
  if(!Number.isSafeInteger(now)||now<=0||!Number.isSafeInteger(readyAt))return "unavailable";
  return poultryTransaction(poultry=>{
    const textile=poultry.textile,entry=textile[kind];
    for(const [type,id,n] of recipe.inputs){
      if(type==="gold")farmState.goldenInventory[id]-=n;
      else if(type==="produce")farmState.harvestInventory[id]-=n;
      else poultry.items[id]-=n;
    }
    poultry.textile={...textile,[kind]:{...entry,job:{id:recipe.id,readyAt,count:textileOutputCount(kind),...(recipe.gold?{gold:true}:{})}}};
  });
}
function collectFarmTextile(kind,now=Date.now()){
  if(!Number.isSafeInteger(now)||now<=0)return "unavailable";
  const job=getFarmTextile(kind)?.job,block=textileBlocked(kind,null);
  if(block!=="busy"||!job||job.readyAt>now)return block==="busy"?"wait":block;
  const gold=job.gold?job.count:0;
  const current=gold?inventoryStock("gold",farmGoldKey("thread",job.id)):inventoryStock("thread",job.id);
  if(!Number.isSafeInteger(current+job.count)||!farmCanStoreOutput("thread",job.id,job.count,gold))return "full";
  return poultryTransaction(poultry=>{
    creditFarmOutput("thread",job.id,job.count,gold,poultry.items,job.id);
    poultry.textile={...poultry.textile,[kind]:{...poultry.textile[kind],job:null}};
  });
}
function textileMatchRule(mode){
  return {kinds:["textile-thread","textile-wool","textile-dye","textile-water","textile-machine"],weights:[32,17,17,17,17],goal:9,danger:null,
    copy:key=>textileText(key==="title"?mode==="loom-spin"?"spin":"dye":key),commit:()=>commitTextilePuzzle(mode)};
}
function textileMatchText(type){
  return textileText("piece"+type.charAt(0).toUpperCase()+type.slice(1));
}
function textileThreadName(id,gold){
  return gold?farmGoldItemInfo("thread",id).name:farmThreadItem(id).name;
}
function textileThreadArt(id,gold){
  return gold?"assets/farm-painted/thread-gold.webp":farmThreadItem(id).art;
}
function textileMatchArt(type){
  const kind=textileKindForMode(gameMode),recipe=textileRecipe(kind,pendingPoultryPuzzle?.key);
  if(type==="textile-machine")return FARM_TEXTILE[kind].art;
  if(type==="textile-thread")return textileThreadArt(recipe?.id||FARM_WHITE_THREAD,!!recipe?.gold);
  if(type==="textile-wool")return "assets/farm-painted/wool"+(recipe?.gold&&kind==="loom"?"-gold":"")+".webp";
  if(type==="textile-dye")return cropRasterSprite(recipe?.crop||"strawberry","produce",!!recipe?.gold&&kind==="basin");
  return "assets/game-sprites/tools/water.webp";
}
function renderTextileShopCards(parent){
  for(const [kind,{price,art}] of Object.entries(FARM_TEXTILE)){
    const card=farmCookNode(parent,"article","house-shop-card farm-cooking-shop");
    farmCookArt(card,art,"farm-cooking-shop-art");
    const info=farmCookNode(card,"div","farm-cooking-shop-info");
    farmCookNode(info,"h3","",textileText(kind));farmCookNode(info,"p","",textileText(kind+"Info"));
    const entry=getFarmTextile(kind);
    if(entry){farmCookNode(info,"strong","farm-cooking-built",textileText(entry.position===null?"owned":"installed"));continue;}
    const button=farmCookButton(info,interiorText("buy",{price:farmQuantity(price)}),null);
    const block=textileBuyBlock(kind);
    button.id="shopBuy"+(kind==="loom"?"Loom":"DyeBasin");button.disabled=shopBrowseOnly()||!!block;
    const status=farmCookNode(info,"p","farm-cooking-shop-status",block==="level"?
      textileText("unlock",{n:FARM_TEXTILE_LEVEL}):textileText(block)||interiorText(block));
    status.setAttribute("role","status");
    bindFarmShopPurchase(button,{item:textileText(kind),price},()=>{
      const result=purchaseTextile(kind);
      if(result==="ok"){updateSeedShop();showFarmToast(textileText("owned"));}
      else status.textContent=textileText(result)||interiorText(result);
    });
  }
}
let textileDialog=null,textileDialogKind=null,textileGoldTab=false,textileMessage="";
function closeFarmTextile(){if(textileDialog?.open)textileDialog.close();}
function openFarmTextile(kind){
  if(!textileKind(kind)||!getFarmTextile(kind)?.purchased||!Number.isInteger(getFarmTextile(kind).position)||
    !interiorCanOpen()||!houseRoom||houseRoom.hidden||housePlacing||document.querySelector("dialog[open]"))return false;
  if(!textileDialog){
    textileDialog=farmCookNode(document.body,"dialog","farm-account-dialog farm-cooking-dialog");
    textileDialog.id="farmTextileDialog";textileDialog.setAttribute("aria-labelledby","farmTextileTitle");
  }
  textileDialogKind=kind;textileGoldTab=false;textileMessage="";
  renderFarmTextile();textileDialog.showModal();return true;
}
function renderTextileChoice(list,kind,key,source,sourceArt,sourceCount){
  const recipe=textileRecipe(kind,key),block=textileBlocked(kind,recipe);
  const row=farmCookNode(list,"article","farm-cooking-recipe "+(block?"is-unavailable":"is-cookable"));
  farmCookArt(row,textileThreadArt(recipe.id,recipe.gold),"farm-cooking-dish");
  const info=farmCookNode(row,"div","farm-cooking-recipe-info");
  farmCookNode(info,"h3","",textileThreadName(recipe.id,recipe.gold));
  const inputs=farmCookNode(info,"ul","farm-cooking-ingredients"),li=farmCookNode(inputs,"li",sourceCount?"":"is-missing");
  farmCookArt(li,sourceArt);li.append(source+" · "+farmQuantity(sourceCount));
  if(kind==="basin"){
    const stock=inventoryStock("thread",FARM_WHITE_THREAD);
    const item=farmCookNode(inputs,"li",stock?"":"is-missing");farmCookArt(item,textileThreadArt(FARM_WHITE_THREAD,false));
    item.append(textileThreadName(FARM_WHITE_THREAD,false)+" · "+farmQuantity(stock));
  }
  const button=farmCookButton(row,textileText("start"),()=>{
    if(!startFarmTextilePuzzle(kind,key)){textileMessage=textileText("unavailable");renderFarmTextile();}
  });
  button.dataset.textileRecipe=key;button.setAttribute("aria-label",textileText("start")+" · "+source);button.disabled=!!block;
}
function renderFarmTextile(){
  const kind=textileDialogKind,entry=getFarmTextile(kind),dialog=textileDialog;
  dialog.replaceChildren();
  const head=farmCookNode(dialog,"header","farm-cooking-heading"),info=farmCookNode(head,"div","farm-cooking-title-wrap");
  head.prepend(farmCookArt(head,FARM_TEXTILE[kind].art,"farm-cooking-heading-art"));
  farmCookNode(info,"h2","",textileText(kind)).id="farmTextileTitle";
  farmCookNode(info,"p","",textileText(kind+"Info"));
  const close=farmCookButton(head,"×",closeFarmTextile);close.classList.add("farm-cooking-close");close.setAttribute("aria-label",interiorText("close"));close.autofocus=true;
  farmCookNode(dialog,"p","farm-cooking-status",textileMessage).setAttribute("role","status");
  const job=entry?.job;
  if(job){
    const row=farmCookNode(dialog,"div","farm-cooking-job");
    farmCookArt(row,textileThreadArt(job.id,job.gold));
    const detail=farmCookNode(row,"div","");
    farmCookNode(detail,"strong","",textileThreadName(job.id,job.gold)+" ×"+farmQuantity(job.count));
    farmCookNode(detail,"div","farm-cooking-job-time").id="textileTimer";
    const button=farmCookButton(row,textileText("collect"),()=>{
      const result=collectFarmTextile(kind);
      textileMessage=textileText(result==="ok"?"done":result);renderFarmTextile();
    });
    button.id="textileCollect";button.classList.add("farm-cooking-job-collect");
    syncFarmTextileVisuals();return;
  }
  if(kind==="basin"){
    const nav=farmCookNode(dialog,"div","farm-cooking-tabs");
    for(const gold of [false,true]){
      const button=farmCookButton(nav,textileText(gold?"rare":"ordinary"),()=>{
        textileGoldTab=gold;renderFarmTextile();
        textileDialog.querySelector('.farm-cooking-tabs [aria-pressed="true"]')?.focus();
      });
      button.setAttribute("aria-pressed",String(textileGoldTab===gold));
    }
  }
  const list=farmCookNode(dialog,"section","farm-cooking-list");
  if(kind==="loom"){
    for(const gold of [false,true]){
      const source=gold?inventoryStock("gold",farmGoldKey("wool",null)):inventoryStock("wool","wool");
      renderTextileChoice(list,kind,gold?"gold":"normal",textileText(gold?"gold":"white"),
        "assets/farm-painted/wool"+(gold?"-gold":"")+".webp",source);
    }
  }else{
    let showed=false;
    for(const crop of CROP_CATALOG){
      const key=textileGoldTab?"gold:"+crop.id:crop.id,recipe=textileRecipe(kind,key);
      if(!recipe)continue;
      const source=textileGoldTab?inventoryStock("gold",farmGoldKey("produce",crop.id)):inventoryStock("produce",crop.id);
      if(!source)continue;
      showed=true;
      const name=cropName(crop.id);
      renderTextileChoice(list,kind,key,textileGoldTab?farmGoldText("name",{name}):name,cropRasterSprite(crop.id,"produce",textileGoldTab),source);
    }
    if(!showed)farmCookNode(list,"p","farm-cooking-empty",textileText("empty"));
  }
}
function syncFarmTextileVisuals(now=Date.now()){
  if(!houseRoom||houseRoom.hidden)return;
  for(const kind of Object.keys(FARM_TEXTILE)){
    const job=getFarmTextile(kind)?.job,ready=!!job&&job.readyAt<=now;
    const appliance=houseRoom.querySelector('[data-house-furniture="'+kind+'"]');
    if(appliance){
      const badge=appliance.querySelector(".interior-ready");if(badge)badge.hidden=!ready;
      appliance.setAttribute("aria-label",textileText(kind)+(ready?" · "+textileText("ready"):""));
      appliance.classList.toggle("is-making-textile",!!job&&!ready);
    }
    if(textileDialogKind!==kind||!textileDialog)continue;
    const timer=textileDialog.querySelector("#textileTimer"),collect=textileDialog.querySelector("#textileCollect");
    if(timer&&job)timer.textContent=textileText(ready?"ready":"working",{time:formatGrowthTime(job.readyAt-now)});
    if(collect)collect.disabled=!ready;
  }
}
window.addEventListener("offline",closeFarmTextile);
