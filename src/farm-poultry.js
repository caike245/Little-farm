/* A nest holds one egg per hen. Nothing writes to the save until a player action succeeds. */
const POULTRY_COPY={
  es:{
    "eggSelect":"¿Qué huevo quieres incubar?",
    "eggCommon":"Huevo normal",
    "eggDetails":"{n} en inventario · {chance}% de probabilidad",
    "animals":"Animales",
    "coop":"Gallinero pequeño",
    "incubator":"Incubadora de huevos",
    "hen":"Gallina",
    "egg":"Huevo",
    "chick":"Pollito",
    "coopInfo":"Aloja hasta 5 gallinas. Cada gallina alimentada pone 1 o 2 huevos en 24 minutos.",
    "incubatorInfo":"Admite hasta 3 huevos. Gana un puzle de combinar 3 para incubar uno o llenar varias plazas. La incubación tarda 21 minutos de base.",
    "henInfo":"Va directamente al gallinero. Alimenta a las gallinas para que empiecen a poner huevos.",
    "eggInfo":"Se recoge en el gallinero. Véndelo por 33 monedas o incúbalo para obtener un pollito.",
    "animalProduct":"Producto animal",
    "build":"Construir por {price} monedas",
    "buy":"Comprar por {price} monedas",
    "built":"Construido en tu granja",
    "added":"¡Gallina comprada!",
    "level":"Se desbloquea en el nivel {level}",
    "poor":"No tienes suficientes monedas.",
    "clean":"Termina la limpieza inicial de la granja.",
    "space":"No hay espacio libre en el mapa.",
    "noCoop":"Construye primero un gallinero pequeño.",
    "needHen":"Compra gallinas en la sección Animales de la tienda.",
    "full":"El gallinero está lleno.",
    "busy":"La incubadora ya tiene 3 huevos.",
    "save":"No se pudo guardar. Inténtalo de nuevo.",
    "unavailable":"Esta acción no está disponible ahora.",
    "inventory":"Tu inventario está lleno.",
    "coopCount":"{n}/5 gallinas",
    "incubatorCount":"{n}/3 huevos incubándose",
    "eggStock":"Huevos en el inventario: {n}",
    "layWait":"Próximo huevo en {time}",
    "eggReady":"Huevos en los nidos: {n}",
    "mapEgg":"Huevos listos",
    "mapChick":"Pollito listo",
    "batch":"Incubar todos a la vez",
    "batchCount":"Incubar todos a la vez ({n})",
    "batchContents":"Esta tanda: {normal} normales y {gold} dorados.",
    "batchMix":"Llenar los espacios restantes con huevos del otro tipo",
    "playCollect":"Jugar para recoger todos los huevos",
    "playIncubate":"Jugar para incubar 1 huevo",
    "noEgg":"Necesitas un huevo en el inventario.",
    "slot":"Huevo {n}",
    "empty":"Espacio vacío",
    "wait":"Eclosiona en {time}",
    "ready":"Pollito listo para salir del cascarón",
    "hatch":"Eclosionar huevo",
    "hatched":"¡El pollito salió del cascarón y se fue al gallinero!",
    "close":"Cerrar"
  },
  ja:{
    "eggSelect":"どの卵をふ化させますか？",
    "eggCommon":"普通の卵",
    "eggDetails":"在庫{n}個 · 確率{chance}%",
    "animals":"動物",
    "coop":"小さな鶏小屋",
    "incubator":"ふ卵器",
    "hen":"鶏",
    "egg":"卵",
    "chick":"ひよこ",
    "coopInfo":"鶏を5羽まで飼えます。餌を食べた鶏は24分で1～2個の卵を産みます。",
    "incubatorInfo":"卵を3個まで入れられます。マッチ3パズルで卵1個または複数の卵のふ化を始めます。基本時間は21分です。",
    "henInfo":"鶏小屋に入ります。餌を与えると卵を産み始めます。",
    "eggInfo":"鶏小屋で受け取れます。33コインで売るか、ふ卵器でひよこにできます。",
    "animalProduct":"畜産物",
    "build":"{price}コインで建設",
    "buy":"{price}コインで購入",
    "built":"農場に建設済み",
    "added":"鶏を購入しました！",
    "level":"レベル{level}で解放",
    "poor":"コインが足りません。",
    "clean":"農場の最初の片付けを終えてください。",
    "space":"マップに空きがありません。",
    "noCoop":"先に小さな鶏小屋を建ててください。",
    "needHen":"ショップの「動物」で鶏を購入してください。",
    "full":"鶏小屋に空きがありません。",
    "busy":"ふ卵器にはすでに卵が3個入っています。",
    "save":"保存できませんでした。もう一度お試しください。",
    "unavailable":"今はこの操作を実行できません。",
    "inventory":"持ち物に空きがありません。",
    "coopCount":"鶏：{n}/5羽",
    "incubatorCount":"ふ化中：{n}/3個",
    "eggStock":"卵の在庫：{n}個",
    "layWait":"次の卵まで{time}",
    "eggReady":"巣にある卵：{n}個",
    "mapEgg":"卵を受け取れます",
    "mapChick":"ひよこを受け取れます",
    "batch":"まとめてふ化させる",
    "batchCount":"まとめてふ化させる（{n}個）",
    "batchContents":"今回：普通の卵{normal}個、黄金の卵{gold}個。",
    "batchMix":"残りの枠をもう一方の種類の卵で埋める",
    "playCollect":"パズルですべての卵を受け取る",
    "playIncubate":"パズルで卵を1個ふ化させる",
    "noEgg":"持ち物に卵が1個必要です。",
    "slot":"卵 {n}",
    "empty":"空き枠",
    "wait":"ふ化まで{time}",
    "ready":"ひよこがふ化できます",
    "hatch":"卵をふ化させる",
    "hatched":"ひよこが生まれ、鶏小屋に入りました！",
    "close":"閉じる"
  },
  "pt-BR":{
    eggSelect:"Qual ovo incubar?",eggCommon:"Ovo comum",eggDetails:"{n} no estoque · {chance}% de chance",
    animals:"Animais",coop:"Galinheiro pequeno",incubator:"Incubadora de ovos",hen:"Galinha",egg:"Ovo",chick:"Pintinho",
    coopInfo:"Abriga até 5 galinhas. Cada galinha alimentada põe de 1 a 2 ovos em 24 minutos.",
    incubatorInfo:"Incuba até 3 ovos por vez. Vença um Match 3 para incubar um ovo ou preencher várias vagas. O tempo base é de 21 minutos.",
    henInfo:"Vai direto para o seu galinheiro. Alimente para começar a produzir.",
    eggInfo:"Recolhido no galinheiro. Pode ser vendido por 33 moedas ou virar um pintinho na incubadora.",animalProduct:"Produto animal",
    build:"Construir por {price} moedas",buy:"Comprar por {price} moedas",built:"Construído na sua fazenda",added:"Galinha comprada!",
    level:"Libera no nível {level}",poor:"Moedas insuficientes.",clean:"Termine a limpeza inicial da fazenda.",space:"Não há espaço livre no mapa.",
    noCoop:"Construa um galinheiro pequeno primeiro.",needHen:"Compre galinhas na aba Animais da loja.",
    full:"O galinheiro está cheio.",busy:"A incubadora já está com 3 ovos.",
    save:"Não foi possível salvar. Tente de novo.",unavailable:"Ação indisponível agora.",inventory:"Não há espaço no inventário.",
    coopCount:"{n}/5 galinhas",incubatorCount:"{n}/3 ovos incubando",eggStock:"Ovos no inventário: {n}",
    layWait:"Próximo ovo em {time}",eggReady:"Ovos no ninho: {n}",mapEgg:"Ovos prontos",mapChick:"Pintinho pronto",
    batch:"Incubar todos de uma vez",batchCount:"Incubar todos de uma vez ({n})",batchContents:"Ovos comuns: {normal} · Ovos dourados: {gold}",batchMix:"Completar as vagas com ovos do outro tipo",
    playCollect:"Jogar para recolher todos os ovos",playIncubate:"Jogar para incubar 1 ovo",noEgg:"Você precisa de um ovo no inventário.",
    slot:"Ovo {n}",empty:"Espaço livre",wait:"Choca em {time}",ready:"Pintinho pronto para nascer",hatch:"Chocar ovo",
    hatched:"O pintinho nasceu e foi para o galinheiro!",close:"Fechar"
  },
  en:{
    eggSelect:"Which egg to incubate?",eggCommon:"Ordinary egg",eggDetails:"{n} in stock · {chance}% chance",
    animals:"Animals",coop:"Small chicken coop",incubator:"Egg incubator",hen:"Hen",egg:"Egg",chick:"Chick",
    coopInfo:"Houses up to 5 hens. Each fed hen lays 1 or 2 eggs in 24 minutes.",
    incubatorInfo:"Holds up to 3 eggs at a time. Win one Match 3 to incubate one egg or fill several slots. Base hatch time is 21 minutes.",
    henInfo:"Goes straight to your coop. Feed the hens to begin production.",
    eggInfo:"Collected at the coop. Sell it for 33 coins or hatch a chick in the incubator.",animalProduct:"Animal product",
    build:"Build for {price} coins",buy:"Buy for {price} coins",built:"Built on your farm",added:"Hen purchased!",
    level:"Unlocks at level {level}",poor:"Not enough coins.",clean:"Finish the initial farm cleanup.",space:"There is no free space on the map.",
    noCoop:"Build a small chicken coop first.",needHen:"Buy hens under Animals in the shop.",
    full:"The coop is full.",busy:"The incubator is already holding 3 eggs.",
    save:"Couldn't save. Please try again.",unavailable:"Action currently unavailable.",inventory:"Your inventory is full.",
    coopCount:"{n}/5 hens",incubatorCount:"{n}/3 eggs incubating",eggStock:"Eggs in inventory: {n}",
    layWait:"Next egg in {time}",eggReady:"Eggs in the nests: {n}",mapEgg:"Eggs ready",mapChick:"Chick ready",
    batch:"Incubate all at once",batchCount:"Incubate all at once ({n})",batchContents:"This batch: {normal} regular and {gold} golden.",batchMix:"Fill remaining slots with eggs of the other type",
    playCollect:"Play to collect all eggs",playIncubate:"Play to incubate 1 egg",noEgg:"You need an egg in your inventory.",
    slot:"Egg {n}",empty:"Empty slot",wait:"Hatches in {time}",ready:"Chick ready to hatch",hatch:"Hatch egg",
    hatched:"The chick hatched and moved into the coop!",close:"Close"
  },
  zh:{
    eggSelect:"选择要孵化的蛋",eggCommon:"普通蛋",eggDetails:"库存 {n} 枚 · 概率 {chance}%",
    animals:"动物",coop:"小鸡舍",incubator:"鸡蛋孵化器",hen:"母鸡",egg:"鸡蛋",chick:"小鸡",
    coopInfo:"最多容纳 5 只母鸡。每只喂饱的母鸡在 24 分钟内产 1 至 2 枚蛋。",
    incubatorInfo:"一次最多孵化 3 枚鸡蛋。赢一局三消即可孵化一枚蛋或填满多个空位。基础孵化时间为 21 分钟。",
    henInfo:"购买后直接入住鸡舍，喂饱后开始产蛋。",
    eggInfo:"从鸡舍收取。可售 33 金币，也可在孵化器里孵化成小鸡。",animalProduct:"动物产品",
    build:"花费 {price} 金币建造",buy:"花费 {price} 金币购买",built:"已在农场建造",added:"已购买母鸡！",
    level:"{level} 级解锁",poor:"金币不足。",clean:"请先完成农场初始清理。",space:"地图上没有空地。",
    noCoop:"请先建造小鸡舍。",needHen:"可在商店的动物页购买母鸡。",
    full:"鸡舍已满。",busy:"孵化器已有 3 枚蛋。",
    save:"保存失败，请重试。",unavailable:"目前无法执行。",inventory:"背包已满。",
    coopCount:"{n}/5 只母鸡",incubatorCount:"孵化中：{n}/3 枚",eggStock:"背包鸡蛋：{n}",
    layWait:"下一枚鸡蛋：{time}",eggReady:"巢中鸡蛋：{n}",mapEgg:"鸡蛋可收取",mapChick:"小鸡待孵化",
    batch:"一次孵化全部",batchCount:"一次孵化全部（{n} 枚）",batchContents:"本批：{normal} 枚普通蛋、{gold} 枚金蛋。",batchMix:"用另一种蛋填补剩余空位",
    playCollect:"玩三消收取所有鸡蛋",playIncubate:"玩三消孵化 1 枚蛋",noEgg:"背包中需要一枚鸡蛋。",
    slot:"第 {n} 枚蛋",empty:"空位",wait:"剩余孵化时间：{time}",ready:"小鸡可以孵化了",hatch:"孵化",
    hatched:"小鸡孵化成功，已入住鸡舍！",close:"关闭"
  }
};
const poultryText=(key,values={})=>((POULTRY_COPY[language]||POULTRY_COPY["pt-BR"])[key]||"").replace(/\{(\w+)\}/g,(_,name)=>values[name]??"");
const poultryArt=id=>"assets/farm-poultry/"+id+".webp";
const poultryOwned=kind=>window.LittleFarmWorld?.hasPoultryBuilding?.(kind)===true;
const poultryCanPlay=()=>window.LittleFarmCanPlay?.()===true&&farmState.phase>CLEANUP_PHASES&&
  !document.getElementById("farmScreen").classList.contains("is-world-editing");
const poultryLevel=kind=>POULTRY_BUILDINGS[kind]?.level;
const poultryUnlocked=kind=>levelFromXp(farmState.xp)>=poultryLevel(kind);
const poultryUsedCoop=()=>farmState.poultry.flock.length;
const poultryReadyEggs=(now=Date.now())=>farmState.poultry.flock.reduce((n,readyAt,i)=>
  n+(readyAt>0&&readyAt<=now?farmState.poultry.henYield[i]:0),0);
const poultryReadyGoldEggs=(now=Date.now())=>farmState.poultry.flock.reduce((n,time,i)=>
  n+(time>0&&time<=now?(farmState.poultry.henGoldenYield[i]||0):0),0);
const poultryHenName=index=>farmState.poultry.henGolden[index]?farmGoldText("hen"):poultryText("hen");
const poultryReadyChicks=(now=Date.now())=>farmState.poultry.incubation.filter(readyAt=>readyAt<=now).length;
function poultryBuildBlock(kind){
  if(!poultryUnlocked(kind))return "level";
  if(farmState.phase<=CLEANUP_PHASES)return "clean";
  if(!poultryCanPlay()||shopBrowseOnly()||poultryOwned(kind))return "unavailable";
  return farmState.coins<POULTRY_BUILDINGS[kind].price?"poor":null;
}
function purchasePoultryBuilding(kind){
  if(!Object.hasOwn(POULTRY_BUILDINGS,kind))return "unavailable";
  const block=poultryBuildBlock(kind);if(block)return block;
  const reservation=window.LittleFarmWorld?.reservePoultryBuilding?.(kind);
  if(!reservation)return "space";
  const coins=farmState.coins;
  try{
    reservation.apply();
    farmState.coins-=POULTRY_BUILDINGS[kind].price;
    if(!persistFarmState())throw new Error("Poultry purchase could not be saved");
  }catch(_){
    farmState.coins=coins;
    try{reservation.rollback();}catch(error){console.warn("Poultry construction rollback failed",error);}
    return "save";
  }
  reservation.refresh();updateFarmScreen();return "ok";
}
function poultryHenBlock(){
  if(!poultryUnlocked("coop"))return "level";
  if(!poultryOwned("coop"))return "noCoop";
  if(!poultryCanPlay()||shopBrowseOnly())return "unavailable";
  if(poultryUsedCoop()>=POULTRY_COOP_LIMIT)return "full";
  return farmState.coins<POULTRY_HEN_PRICE?"poor":null;
}
function poultryTransaction(change){
  const before=structuredClone(farmState.poultry),coins=farmState.coins,harvestInventory={...farmState.harvestInventory},goldenInventory=farmState.goldenInventory?{...farmState.goldenInventory}:undefined;
  const carry=farmState.skillCarry;
  change(farmState.poultry);
  if(!persistFarmState()){
    farmState.poultry=before;farmState.coins=coins;farmState.harvestInventory=harvestInventory;
    if(goldenInventory)farmState.goldenInventory=goldenInventory;else delete farmState.goldenInventory;
    if(carry===undefined)delete farmState.skillCarry;else farmState.skillCarry=carry;
    return "save";
  }
  updateFarmScreen();return "ok";
}
function buyPoultryHen(){
  const block=poultryHenBlock();if(block)return block;
  return poultryTransaction(({flock,henYield,henGolden,henGoldenYield})=>{farmState.coins-=POULTRY_HEN_PRICE;flock.push(0);henYield.push(0);henGolden.push(false);henGoldenYield.push(0);});
}
function poultryEggCollectionBlock(now=Date.now()){
  if(!poultryCanPlay()||!poultryOwned("coop"))return "unavailable";
  const ready=poultryReadyEggs(now);
  if(!ready)return "unavailable";
  return farmCanStoreOutput("egg",null,ready,poultryReadyGoldEggs(now))?null:"inventory";
}
const poultryCanCollectEggs=()=>!poultryEggCollectionBlock();
function commitPoultryEggCollection(now=Date.now()){
  const block=poultryEggCollectionBlock(now);if(block)return block;
  const gold=poultryReadyGoldEggs(now);
  const result=poultryTransaction(({flock,henYield,henGoldenYield,items})=>{
    flock.forEach((time,index)=>{
      if(!time||time>now)return;
      creditFarmOutput("egg",null,henYield[index],henGoldenYield[index]||0,items,"egg");henYield[index]=0;henGoldenYield[index]=0;flock[index]=0;
    }); // A victory collects the ready output of the whole coop.
  });
  return result==="ok"&&gold?"gold":result;
}
function poultryIncubationAvailability(){
  if(!poultryCanPlay()||!poultryUnlocked("incubator")||!poultryOwned("incubator"))return "unavailable";
  if(!poultryOwned("coop"))return "noCoop";
  if(farmState.poultry.incubation.length>=POULTRY_INCUBATOR_LIMIT)return "busy";
  return null;
}
const poultryIncubationStock=kind=>kind==="gold"?farmGoldStock("egg"):inventoryStock("egg");
function poultryIncubationBlock(eggKind="egg"){
  if(eggKind!=="egg"&&eggKind!=="gold")return "unavailable";
  return poultryIncubationAvailability()||(poultryIncubationStock(eggKind)<1?"noEgg":null);
}
const poultryCanIncubate=eggKind=>!poultryIncubationBlock(eggKind);
function planPoultryIncubationBatch(eggKind,allowMixed=false){
  if(poultryIncubationAvailability()||(eggKind!=="egg"&&eggKind!=="gold"))return [];
  const free=POULTRY_INCUBATOR_LIMIT-farmState.poultry.incubation.length;
  const preferred=Math.min(free,poultryIncubationStock(eggKind));
  const other=eggKind==="egg"?"gold":"egg";
  const extra=allowMixed?Math.min(free-preferred,poultryIncubationStock(other)):0;
  return [...Array(preferred).fill(eggKind),...Array(extra).fill(other)];
}
function poultryIncubationPlanBlock(eggs){
  if(!Array.isArray(eggs)||!eggs.length||eggs.length>POULTRY_INCUBATOR_LIMIT||
    !eggs.every(kind=>kind==="egg"||kind==="gold"))return "unavailable";
  const block=poultryIncubationAvailability();
  if(block)return block;
  if(farmState.poultry.incubation.length+eggs.length>POULTRY_INCUBATOR_LIMIT)return "busy";
  const gold=eggs.filter(kind=>kind==="gold").length;
  return gold>poultryIncubationStock("gold")||eggs.length-gold>poultryIncubationStock("egg")?"noEgg":null;
}
function commitPoultryIncubation(now=Date.now(),eggKind="egg"){
  return commitPoultryIncubationBatch(now,[eggKind]);
}
function commitPoultryIncubationBatch(now,eggs){
  const block=poultryIncubationPlanBlock(eggs);
  if(block)return block;
  const readyAt=now+farmAnimalProductionMs(POULTRY_INCUBATE_MS);
  return poultryTransaction(({incubation,incubationGolden,incubationGoldEgg,items})=>{
    for(const kind of eggs){
      const goldEgg=kind==="gold";
      if(goldEgg)changeFarmGold("egg",null,-1);else items.egg--;
      incubation.push(readyAt);
      incubationGoldEgg.push(goldEgg);
      incubationGolden.push(rollFarmGold(1,goldEgg?GOLD_EGG_HATCH_ROLL:FARM_GOLD_ROLL,Math.random,false)>0);
    }
  });
}
function stashFarmAnimal(state,animal,now=Date.now()){
  const stored=state.stored??={};
  const prefix="a"+now.toString(36)+"-";
  let suffix=0;
  while(Object.hasOwn(stored,prefix+suffix.toString(36)))suffix++;
  stored[prefix+suffix.toString(36)]=animal;
}
function putFarmAnimalInBuilding(state,animal){
  if(animal.kind==="hen"){
    state.flock.push(animal.readyAt||0);state.henYield.push(animal.amount||0);
    state.henGolden.push(!!animal.golden);state.henGoldenYield.push(animal.gold||0);
  }else (animal.kind==="sheep"?(state.sheep??=[]):state.cows).push({readyAt:animal.readyAt||0,amount:animal.amount||0,...(animal.gold?{gold:animal.gold}:{}),...(animal.golden?{golden:true}:{})});
}
function poultryHatchDestination(){
  if(poultryOwned("coop")&&poultryUsedCoop()<POULTRY_COOP_LIMIT)return "coop";
  return inventoryFree()>0?"inventory":null;
}
function hatchPoultryEgg(index,now=Date.now()){
  const {incubation,incubationGolden}=farmState.poultry;
  if(!poultryCanPlay()||shopBrowseOnly()||!poultryOwned("incubator")||
     !Number.isInteger(index)||!incubation[index]||incubation[index]>now)return "unavailable";
  const destination=poultryHatchDestination();
  if(!destination)return "inventory";
  const golden=incubationGolden[index]===true,animal={kind:"hen",...(golden?{golden:true}:{})};
  const result=poultryTransaction(state=>{
    state.incubation.splice(index,1);state.incubationGolden.splice(index,1);state.incubationGoldEgg.splice(index,1);
    if(destination==="coop")putFarmAnimalInBuilding(state,animal);
    else stashFarmAnimal(state,animal,now);
  });
  if(result!=="ok")return result;
  return destination==="inventory"?(golden?"storedGold":"stored"):(golden?"gold":"ok");
}

function poultryShopCard(parent,kind,block,price,onBuy){
  const card=farmCookNode(parent,"article","house-shop-card farm-cooking-shop farm-poultry-shop");
  farmCookArt(card,poultryArt(kind),"farm-cooking-shop-art");
  const info=farmCookNode(card,"div","farm-cooking-shop-info");
  farmCookNode(info,"h3","",poultryText(kind));
  farmCookNode(info,"p","",poultryText(kind+"Info"));
  if(kind!=="hen"&&poultryOwned(kind)){farmCookNode(info,"strong","farm-cooking-built",poultryText("built"));return;}
  const button=farmCookButton(info,poultryText(kind==="hen"?"buy":"build",{price:farmQuantity(price)}),null);
  bindFarmShopPurchase(button,{item:poultryText(kind),price},()=>{
    const result=onBuy();
    if(result==="ok"){
      updateSeedShop();document.querySelector("#poultryBuy-"+kind)?.focus({preventScroll:true});
      showFarmToast(poultryText(kind==="hen"?"added":"built"));
    }else{status.textContent=poultryText(result,{level:poultryLevel(kind==="hen"?"coop":kind)});}
  });
  button.id="poultryBuy-"+kind;button.disabled=!!block;
  const status=farmCookNode(info,"p","farm-cooking-shop-status",block?poultryText(block,{level:poultryLevel(kind==="hen"?"coop":kind)}):"");
  status.setAttribute("role","status");
}
function renderPoultryBuildingCards(parent){
  for(const kind of ["coop","incubator"])poultryShopCard(parent,kind,poultryBuildBlock(kind),POULTRY_BUILDINGS[kind].price,()=>purchasePoultryBuilding(kind));
}
function renderPoultryAnimalsCard(parent){
  parent.replaceChildren();
  poultryShopCard(parent,"hen",poultryHenBlock(),POULTRY_HEN_PRICE,buyPoultryHen);
}

let poultryDialog=null,poultryDialogKind=null,poultryDialogState=null;
function closePoultryDialog(){if(poultryDialog?.open)poultryDialog.close();}
window.addEventListener("offline",closePoultryDialog);
function openPoultryDialog(kind){
  if(!Object.hasOwn(POULTRY_BUILDINGS,kind)||!poultryCanPlay()||!poultryOwned(kind)||shopBrowseOnly())return false;
  closeOtherMenus();
  if(!poultryDialog){
    poultryDialog=farmCookNode(document.body,"dialog","farm-account-dialog farm-poultry-dialog");
    poultryDialog.id="farmPoultryDialog";poultryDialog.setAttribute("aria-labelledby","poultryDialogTitle");
  }
  poultryDialogKind=kind;poultryDialogState=farmState;
  renderPoultryDialog();if(!poultryDialog.open)poultryDialog.showModal();return true;
}
function renderPoultryDialog(){
  const kind=poultryDialogKind,coop=kind==="coop",dialog=poultryDialog;
  dialog.replaceChildren();
  const head=farmCookNode(dialog,"header","farm-cooking-heading");
  farmCookArt(head,poultryArt(kind),"farm-poultry-heading-art");
  const heading=farmCookNode(head,"div","farm-cooking-title-wrap");
  farmCookNode(heading,"h2","",poultryText(kind)).id="poultryDialogTitle";
  farmCookNode(heading,"p","",poultryText(kind+"Info"));
  const close=farmCookButton(head,"×",closePoultryDialog);
  close.classList.add("farm-cooking-close");close.setAttribute("aria-label",poultryText("close"));
  const body=farmCookNode(dialog,"section","farm-poultry-body");
  const {flock,incubation}=farmState.poultry;
  farmCookNode(body,"strong","farm-poultry-count",poultryText(coop?"coopCount":"incubatorCount",{n:coop?flock.length:incubation.length}));
  const list=farmCookNode(body,"div","farm-poultry-slots");
  if(coop){
    list.classList.add("farm-poultry-flock");
    Array.from({length:POULTRY_COOP_LIMIT},(_,i)=>{
      const slot=farmCookNode(list,"span","farm-poultry-perch");
      if(i<flock.length){
        const golden=farmState.poultry.henGolden[i];
        decorateFarmGold(farmCookArt(slot,poultryArt("hen")),!!golden);
        slot.title=golden?farmGoldText("hen")+" · "+farmGoldText("henInfo"):poultryHenName(i);
      }
      else {slot.textContent="·";slot.title=poultryText("empty");}
    });
    if(farmState.poultry.henGolden.some(Boolean)){
      const rare=farmCookNode(body,"details","farm-gold-hen-info");
      farmCookNode(rare,"summary","",farmGoldText("hen"));
      farmCookNode(rare,"p","",farmGoldText("henInfo"));
    }
    farmCookNode(body,"p","farm-poultry-coop-timer");
    renderHenFeedAction(body);
    const collect=farmCookButton(body,poultryText("playCollect"),()=>{
      if(poultryCanCollectEggs()&&!startPoultryEggCollectionPuzzle())syncPoultryDialog(Date.now());
    });
    collect.id="poultryCollectEgg";
    renderLivestockRemoval(body,"coop",renderPoultryDialog);
  }else{
    for(let i=0;i<POULTRY_INCUBATOR_LIMIT;i++){
      const row=farmCookNode(list,"article","farm-poultry-slot");
      farmCookArt(row,poultryArt("egg"));
      const info=farmCookNode(row,"div","");
      farmCookNode(info,"strong","",poultryText("slot",{n:i+1}));
      farmCookNode(info,"p","farm-poultry-slot-timer");
      if(incubation[i]){
        const hatch=farmCookButton(row,poultryText("hatch"),()=>{
          const result=hatchPoultryEgg(i);
          if(["ok","gold","stored","storedGold"].includes(result)){
            renderPoultryDialog();
            showFarmToast(result==="gold"?farmGoldText("hatched"):result==="ok"?poultryText("hatched"):livestockStorageText(result));
          }else poultryDialog.querySelector(".farm-poultry-action-status").textContent=poultryText(result);
        });
        hatch.classList.add("farm-poultry-hatch");
      }else row.classList.add("is-empty");
    }
    const picker=farmCookNode(body,"fieldset","farm-gold-egg-choice");
    farmCookNode(picker,"legend","",poultryText("eggSelect"));
    const options=farmCookNode(picker,"div","farm-egg-options");
    const normal=inventoryStock("egg"),gold=farmGoldStock("egg");
    for(const [kind,amount] of [["egg",normal],["gold",gold]]){
      const golden=kind==="gold";
      const label=farmCookNode(options,"label","farm-egg-option"+(golden?" is-golden":"")+(amount?"":" is-empty"));
      decorateFarmGold(farmCookArt(label,poultryArt("egg")),golden);
      const radio=farmCookNode(label,"input","");
      radio.type="radio";radio.name="poultryEggChoice";radio.value=kind;radio.disabled=!amount;
      radio.checked=kind===(normal?"egg":gold?"gold":"");
      farmCookNode(label,"strong","",golden?farmGoldText("name",{name:poultryText("egg")}):poultryText("eggCommon"));
      farmCookNode(label,"small","",poultryText("eggDetails",{n:farmQuantity(amount),chance:golden?50:1}));
    }
    picker.addEventListener("change",()=>syncPoultryDialog(Date.now()));
    const start=farmCookButton(body,poultryText("playIncubate"),()=>{
      const kind=selectedPoultryEgg();
      if(poultryCanIncubate(kind)&&!startPoultryIncubationPuzzle(kind))syncPoultryDialog(Date.now());
    });
    start.id="poultryStartIncubation";
    const batchArea=farmCookNode(body,"div","farm-incubation-batch");
    const mixLabel=farmCookNode(batchArea,"label","farm-incubation-mix");
    const mix=farmCookNode(mixLabel,"input","");mix.type="checkbox";mix.id="poultryMixEggs";
    farmCookNode(mixLabel,"span","",poultryText("batchMix"));
    mix.addEventListener("change",()=>syncPoultryDialog(Date.now()));
    const preview=farmCookNode(batchArea,"p","");preview.id="poultryBatchPreview";preview.setAttribute("aria-live","polite");
    const batch=farmCookButton(batchArea,poultryText("batch"),()=>{
      const eggs=selectedPoultryBatch();
      if(eggs.length>1&&!startPoultryBatchIncubationPuzzle(eggs))syncPoultryDialog(Date.now());
    });
    batch.id="poultryStartIncubationBatch";
    batch.setAttribute("aria-describedby",preview.id);
  }
  farmCookNode(body,"p","farm-poultry-action-status").setAttribute("role","status");
  syncPoultryDialog(Date.now(),true);
}
function selectedPoultryEgg(){return poultryDialog?.querySelector('input[name="poultryEggChoice"]:checked')?.value||"egg";}
function selectedPoultryBatch(){
  return planPoultryIncubationBatch(selectedPoultryEgg(),poultryDialog?.querySelector("#poultryMixEggs")?.checked===true);
}
function syncPoultryDialog(now,rendering=false){
  if(!poultryDialog?.open&&!rendering)return;
  if(poultryDialogState!==farmState||!poultryCanPlay()){closePoultryDialog();return;}
  const {flock,incubation}=farmState.poultry,coop=poultryDialogKind==="coop";
  const status=poultryDialog.querySelector(".farm-poultry-action-status");
  if(coop){
    const count=poultryReadyEggs(now),blocked=poultryEggCollectionBlock(now);
    const timer=poultryDialog.querySelector(".farm-poultry-coop-timer");
    const times=flock.filter(Boolean),notice=count?poultryText("eggReady",{n:count}):times.length?
      poultryText("layWait",{time:formatGrowthTime(Math.min(...times)-now)}):flock.length?livestockText("hungryHen"):poultryText("needHen");
    if(timer.textContent!==notice)timer.textContent=notice;
    poultryDialog.querySelector("#poultryCollectEgg").disabled=!!blocked;
    const feedBlock=syncLivestockPuzzleButton(poultryDialog,"feed-hens");
    const note=blocked==="inventory"?poultryText(blocked):feedBlock==="noFeed"?livestockText(feedBlock):"";
    if(status.textContent!==note)status.textContent=note;
  }else{
    const rows=poultryDialog.querySelectorAll(".farm-poultry-slot"),destination=poultryHatchDestination();
    rows.forEach((row,i)=>{
      const time=incubation[i],ready=!!time&&time<=now,hatch=row.querySelector(".farm-poultry-hatch");
      row.querySelector(".farm-poultry-slot-timer").textContent=time?(ready?poultryText("ready"):poultryText("wait",{time:formatGrowthTime(time-now)})):poultryText("empty");
      const image=row.querySelector("img"),art=poultryArt(ready?"chick":"egg");
      if(image.getAttribute("src")!==art)image.src=art;
      decorateFarmGold(image,!!(time&&(ready?farmState.poultry.incubationGolden[i]:farmState.poultry.incubationGoldEgg[i])));
      if(ready&&farmState.poultry.incubationGolden[i]){
        row.querySelector(".farm-poultry-slot-timer").textContent=farmGoldText("chick");
        row.title=farmGoldText("henInfo");
      }else row.removeAttribute("title");
      if(hatch){
        hatch.hidden=!ready;hatch.disabled=!ready||!destination;
        hatch.textContent=destination==="inventory"?livestockStorageText("hatchToBag"):poultryText("hatch");
      }
    });
    const blocked=poultryIncubationBlock(selectedPoultryEgg()),start=poultryDialog.querySelector("#poultryStartIncubation");
    start.disabled=!!blocked;
    const mix=poultryDialog.querySelector("#poultryMixEggs"),batch=poultryDialog.querySelector("#poultryStartIncubationBatch");
    const kind=selectedPoultryEgg();
    const mixed=planPoultryIncubationBatch(kind,true),singleType=planPoultryIncubationBatch(kind);
    mix.parentElement.hidden=mixed.length<2||mixed.length===singleType.length;
    if(mix.parentElement.hidden)mix.checked=false;
    const eggs=selectedPoultryBatch(),gold=eggs.filter(k=>k==="gold").length;
    batch.disabled=eggs.length<2;
    const label=poultryText(eggs.length>=2?"batchCount":"batch",{n:eggs.length});
    if(batch.textContent!==label)batch.textContent=label;
    const preview=poultryDialog.querySelector("#poultryBatchPreview");
    const contents=eggs.length>=2?poultryText("batchContents",{normal:eggs.length-gold,gold}):"";
    if(preview.textContent!==contents)preview.textContent=contents;
    preview.hidden=!contents;
    const note=!destination&&incubation.some(t=>t<=now)?livestockStorageText("hatchWaiting"):blocked?poultryText(blocked):"";
    if(status.textContent!==note)status.textContent=note;
  }
}
function syncPoultryMap(now=Date.now()){
  const eggs=poultryReadyEggs(now),chicks=poultryReadyChicks(now);
  for(const building of document.querySelectorAll(".farm-poultry-button[data-poultry-kind]")){
    const kind=building.dataset.poultryKind,coop=kind==="coop",count=coop?eggs:chicks;
    if(coop){
      const visible=farmState.poultry.flock.length;
      let flock=building.querySelector(".farm-poultry-map-flock");
      if(visible&&!flock){
        flock=farmCookNode(building,"span","farm-poultry-map-flock");
        flock.setAttribute("aria-hidden","true");
      }
      if(flock&&flock.childElementCount!==visible){
        flock.replaceChildren();
        for(let i=0;i<visible;i++){
          const hen=farmCookNode(flock,"span","farm-map-hen");
          farmCookArt(hen,poultryArt("hen"),"farm-hen-awake");
          farmCookArt(hen,poultryArt("hen-asleep"),"farm-hen-asleep");
          farmCookNode(hen,"span","farm-sleep-z","zzz");
        }
      }
      if(flock)Array.from(flock.children).forEach((hen,i)=>{
        const golden=!!farmState.poultry.henGolden[i];
        for(const image of hen.querySelectorAll("img"))decorateFarmGold(image,golden);
      });
    }
    let marker=building.querySelector(".farm-poultry-ready");
    if(!marker){
      marker=farmCookNode(building,"span","farm-poultry-ready");marker.setAttribute("aria-hidden","true");
      farmCookArt(marker,poultryArt(coop?"egg":"chick"));farmCookNode(marker,"b","");
    }
    decorateFarmGold(marker.querySelector("img"),coop?poultryReadyGoldEggs(now)>0:farmState.poultry.incubation.some((t,i)=>t<=now&&farmState.poultry.incubationGolden[i]));
    const note=poultryText(coop?"mapEgg":"mapChick");
    marker.hidden=!count;marker.lastElementChild.textContent=count?note+" · "+count:"";
    const label=poultryText(kind)+(count?" · "+note+" · "+count:"");
    if(building.getAttribute("aria-label")!==label)building.setAttribute("aria-label",label);
  }
}
window.addEventListener("DOMContentLoaded",()=>setInterval(()=>{
  const now=Date.now();syncPoultryMap(now);syncPoultryDialog(now);
},1000));
