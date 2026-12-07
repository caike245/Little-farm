/* A nest holds one egg per hen. Nothing writes to the save until a player action succeeds. */
const POULTRY_COPY={
  "pt-BR":{
    animals:"Animais",coop:"Galinheiro pequeno",incubator:"Incubadora de ovos",hen:"Galinha",egg:"Ovo",chick:"Pintinho",
    coopInfo:"Abriga até 5 galinhas. Cada galinha alimentada põe de 1 a 2 ovos em 24 minutos.",
    incubatorInfo:"Incuba até 3 ovos por vez. Vença o Match 3 para iniciar cada ovo; ele leva 21 minutos para chocar.",
    henInfo:"Vai direto para o seu galinheiro. Alimente para começar a produzir.",
    eggInfo:"Recolhido no galinheiro. Pode ser vendido por 33 moedas ou virar um pintinho na incubadora.",animalProduct:"Produto animal",
    build:"Construir por {price} moedas",buy:"Comprar por {price} moedas",built:"Construído na sua fazenda",added:"Galinha comprada!",
    level:"Libera no nível {level}",poor:"Moedas insuficientes.",clean:"Termine a limpeza inicial da fazenda.",space:"Não há espaço livre no mapa.",
    noCoop:"Construa um galinheiro pequeno primeiro.",needHen:"Compre galinhas na aba Animais da loja.",
    full:"O galinheiro está cheio ou com vagas reservadas para os ovos em incubação.",busy:"A incubadora já está com 3 ovos.",
    save:"Não foi possível salvar. Tente de novo.",unavailable:"Ação indisponível agora.",inventory:"Não há espaço no inventário.",
    coopCount:"{n}/5 galinhas",reserved:"Vagas reservadas para pintinhos: {n}",incubatorCount:"{n}/3 ovos incubando",eggStock:"Ovos no inventário: {n}",
    layWait:"Próximo ovo em {time}",eggReady:"Ovos no ninho: {n}",mapEgg:"Ovos prontos",mapChick:"Pintinho pronto",
    playCollect:"Jogar para recolher ovos",playIncubate:"Jogar para incubar 1 ovo",noEgg:"Você precisa de um ovo no inventário.",
    slot:"Ovo {n}",empty:"Espaço livre",wait:"Choca em {time}",ready:"Pintinho pronto para nascer",hatch:"Chocar ovo",
    hatched:"O pintinho nasceu e foi para o galinheiro!",close:"Fechar"
  },
  en:{
    animals:"Animals",coop:"Small chicken coop",incubator:"Egg incubator",hen:"Hen",egg:"Egg",chick:"Chick",
    coopInfo:"Houses up to 5 hens. Each fed hen lays 1 or 2 eggs in 24 minutes.",
    incubatorInfo:"Holds up to 3 eggs at a time. Win a Match 3 to start each egg; it takes 21 minutes to hatch.",
    henInfo:"Goes straight to your coop. Feed the hens to begin production.",
    eggInfo:"Collected at the coop. Sell it for 33 coins or hatch a chick in the incubator.",animalProduct:"Animal product",
    build:"Build for {price} coins",buy:"Buy for {price} coins",built:"Built on your farm",added:"Hen purchased!",
    level:"Unlocks at level {level}",poor:"Not enough coins.",clean:"Finish the initial farm cleanup.",space:"There is no free space on the map.",
    noCoop:"Build a small chicken coop first.",needHen:"Buy hens under Animals in the shop.",
    full:"The coop is full or has spaces reserved for incubating eggs.",busy:"The incubator is already holding 3 eggs.",
    save:"Couldn't save. Please try again.",unavailable:"Action currently unavailable.",inventory:"Your inventory is full.",
    coopCount:"{n}/5 hens",reserved:"Spaces reserved for chicks: {n}",incubatorCount:"{n}/3 eggs incubating",eggStock:"Eggs in inventory: {n}",
    layWait:"Next egg in {time}",eggReady:"Eggs in the nests: {n}",mapEgg:"Eggs ready",mapChick:"Chick ready",
    playCollect:"Play to collect eggs",playIncubate:"Play to incubate 1 egg",noEgg:"You need an egg in your inventory.",
    slot:"Egg {n}",empty:"Empty slot",wait:"Hatches in {time}",ready:"Chick ready to hatch",hatch:"Hatch egg",
    hatched:"The chick hatched and moved into the coop!",close:"Close"
  },
  zh:{
    animals:"动物",coop:"小鸡舍",incubator:"鸡蛋孵化器",hen:"母鸡",egg:"鸡蛋",chick:"小鸡",
    coopInfo:"最多容纳 5 只母鸡。每只喂饱的母鸡在 24 分钟内产 1 至 2 枚蛋。",
    incubatorInfo:"一次最多孵化 3 枚鸡蛋。每枚蛋需要赢一局三消才能开始，21 分钟后可孵化。",
    henInfo:"购买后直接入住鸡舍，喂饱后开始产蛋。",
    eggInfo:"从鸡舍收取。可售 33 金币，也可在孵化器里孵化成小鸡。",animalProduct:"动物产品",
    build:"花费 {price} 金币建造",buy:"花费 {price} 金币购买",built:"已在农场建造",added:"已购买母鸡！",
    level:"{level} 级解锁",poor:"金币不足。",clean:"请先完成农场初始清理。",space:"地图上没有空地。",
    noCoop:"请先建造小鸡舍。",needHen:"可在商店的动物页购买母鸡。",
    full:"鸡舍已满，或剩余位置已为孵化中的小鸡预留。",busy:"孵化器已有 3 枚蛋。",
    save:"保存失败，请重试。",unavailable:"目前无法执行。",inventory:"背包已满。",
    coopCount:"{n}/5 只母鸡",reserved:"预留小鸡位置：{n}",incubatorCount:"孵化中：{n}/3 枚",eggStock:"背包鸡蛋：{n}",
    layWait:"下一枚鸡蛋：{time}",eggReady:"巢中鸡蛋：{n}",mapEgg:"鸡蛋可收取",mapChick:"小鸡待孵化",
    playCollect:"玩三消收取鸡蛋",playIncubate:"玩三消孵化 1 枚蛋",noEgg:"背包中需要一枚鸡蛋。",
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
const poultryUsedCoop=()=>farmState.poultry.flock.length+farmState.poultry.incubation.length;
const poultryReadyEggs=(now=Date.now())=>farmState.poultry.flock.reduce((n,readyAt,i)=>
  n+(readyAt>0&&readyAt<=now?farmState.poultry.henYield[i]:0),0);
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
  const before=structuredClone(farmState.poultry),coins=farmState.coins,harvestInventory={...farmState.harvestInventory};
  change(farmState.poultry);
  if(!persistFarmState()){farmState.poultry=before;farmState.coins=coins;farmState.harvestInventory=harvestInventory;return "save";}
  updateFarmScreen();return "ok";
}
function buyPoultryHen(){
  const block=poultryHenBlock();if(block)return block;
  return poultryTransaction(({flock,henYield})=>{farmState.coins-=POULTRY_HEN_PRICE;flock.push(0);henYield.push(0);});
}
function poultryEggCollectionBlock(now=Date.now()){
  if(!poultryCanPlay()||!poultryOwned("coop"))return "unavailable";
  if(!poultryReadyEggs(now))return "unavailable";
  return inventorySpaceFor("egg")<1?"inventory":null;
}
const poultryCanCollectEggs=()=>!poultryEggCollectionBlock();
function commitPoultryEggCollection(now=Date.now()){
  const block=poultryEggCollectionBlock(now);if(block)return block;
  return poultryTransaction(({flock,henYield,items})=>{
    const first=flock.indexOf(Math.min(...flock.filter(time=>time>0&&time<=now)));
    const count=Math.min(henYield[first],inventorySpaceFor("egg"));
    items.egg+=count;henYield[first]-=count;
    if(!henYield[first])flock[first]=0; // Another feeding starts the next cycle.
  });
}
function poultryIncubationBlock(){
  if(!poultryCanPlay()||!poultryUnlocked("incubator")||!poultryOwned("incubator"))return "unavailable";
  if(!poultryOwned("coop"))return "noCoop";
  if(farmState.poultry.incubation.length>=POULTRY_INCUBATOR_LIMIT)return "busy";
  if(poultryUsedCoop()>=POULTRY_COOP_LIMIT)return "full";
  return inventoryStock("egg")<1?"noEgg":null;
}
const poultryCanIncubate=()=>!poultryIncubationBlock();
function commitPoultryIncubation(now=Date.now()){
  const block=poultryIncubationBlock();if(block)return block;
  return poultryTransaction(({incubation,items})=>{items.egg--;incubation.push(now+POULTRY_INCUBATE_MS);});
}
function hatchPoultryEgg(index,now=Date.now()){
  const {flock,incubation}=farmState.poultry;
  if(!poultryCanPlay()||!poultryOwned("coop")||!poultryOwned("incubator")||
     !Number.isInteger(index)||!incubation[index]||incubation[index]>now)return "unavailable";
  if(flock.length>=POULTRY_COOP_LIMIT)return "full";
  return poultryTransaction(state=>{state.incubation.splice(index,1);state.flock.push(0);state.henYield.push(0);});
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
      if(i<flock.length){farmCookArt(slot,poultryArt("hen"));slot.title=poultryText("hen");}
      else if(i<flock.length+incubation.length){farmCookArt(slot,poultryArt("chick"));slot.classList.add("is-reserved");slot.title=poultryText("chick");}
      else {slot.textContent="·";slot.title=poultryText("empty");}
    });
    if(incubation.length)farmCookNode(body,"p","",poultryText("reserved",{n:incubation.length}));
    farmCookNode(body,"p","farm-poultry-coop-timer");
    renderHenFeedAction(body);
    const collect=farmCookButton(body,poultryText("playCollect"),()=>{
      if(poultryCanCollectEggs()&&!startPoultryEggCollectionPuzzle())syncPoultryDialog(Date.now());
    });
    collect.id="poultryCollectEgg";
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
          if(result==="ok"){renderPoultryDialog();showFarmToast(poultryText("hatched"));}
          else poultryDialog.querySelector(".farm-poultry-action-status").textContent=poultryText(result);
        });
        hatch.classList.add("farm-poultry-hatch");
      }else row.classList.add("is-empty");
    }
    farmCookNode(body,"p","",poultryText("eggStock",{n:inventoryStock("egg")}));
    const start=farmCookButton(body,poultryText("playIncubate"),()=>{
      if(poultryCanIncubate()&&!startPoultryIncubationPuzzle())syncPoultryDialog(Date.now());
    });
    start.id="poultryStartIncubation";
  }
  farmCookNode(body,"p","farm-poultry-action-status").setAttribute("role","status");
  syncPoultryDialog(Date.now(),true);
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
    const rows=poultryDialog.querySelectorAll(".farm-poultry-slot");
    rows.forEach((row,i)=>{
      const time=incubation[i],ready=!!time&&time<=now,hatch=row.querySelector(".farm-poultry-hatch");
      row.querySelector(".farm-poultry-slot-timer").textContent=time?(ready?poultryText("ready"):poultryText("wait",{time:formatGrowthTime(time-now)})):poultryText("empty");
      const image=row.querySelector("img"),art=poultryArt(ready?"chick":"egg");
      if(image.getAttribute("src")!==art)image.src=art;
      if(hatch){hatch.hidden=!ready;hatch.disabled=!ready;}
    });
    const blocked=poultryIncubationBlock(),start=poultryDialog.querySelector("#poultryStartIncubation");
    start.disabled=!!blocked;
    const note=blocked?poultryText(blocked):"";
    if(status.textContent!==note)status.textContent=note;
  }
}
function syncPoultryMap(now=Date.now()){
  const eggs=poultryReadyEggs(now),chicks=poultryReadyChicks(now);
  for(const building of document.querySelectorAll(".farm-poultry-button[data-poultry-kind]")){
    const kind=building.dataset.poultryKind,coop=kind==="coop",count=coop?eggs:chicks;
    if(coop){
      const visible=Math.min(3,farmState.poultry.flock.length);
      let flock=building.querySelector(".farm-poultry-map-flock");
      if(visible&&!flock){
        flock=farmCookNode(building,"span","farm-poultry-map-flock");
        flock.setAttribute("aria-hidden","true");
      }
      if(flock&&flock.childElementCount!==visible){
        flock.replaceChildren();
        for(let i=0;i<visible;i++)farmCookArt(flock,poultryArt("hen"));
      }
    }
    let marker=building.querySelector(".farm-poultry-ready");
    if(!marker){
      marker=farmCookNode(building,"span","farm-poultry-ready");marker.setAttribute("aria-hidden","true");
      farmCookArt(marker,poultryArt(coop?"egg":"chick"));farmCookNode(marker,"b","");
    }
    const note=poultryText(coop?"mapEgg":"mapChick");
    marker.hidden=!count;marker.lastElementChild.textContent=count?note+" · "+count:"";
    const label=poultryText(kind)+(count?" · "+note+" · "+count:"");
    if(building.getAttribute("aria-label")!==label)building.setAttribute("aria-label",label);
  }
}
window.addEventListener("DOMContentLoaded",()=>setInterval(()=>{
  const now=Date.now();syncPoultryMap(now);syncPoultryDialog(now);
},1000));
