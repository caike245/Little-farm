/* Sheep are part of the same private farm save as the rest of the livestock. */
const FARM_SHEEP_COPY={
  es:{
    "sheep":"Oveja",
    "sheepfold":"Corral de ovejas",
    "wool":"Lana",
    "sheepfoldInfo":"Aloja hasta 5 ovejas. Cada oveja alimentada produce de 1 a 5 unidades de lana en 30 minutos.",
    "sheepInfo":"Va directamente al corral. Una unidad de heno alimenta a todo el rebaño.",
    "noSheepfold":"Construye primero un corral de ovejas.",
    "sheepFull":"El corral de ovejas está lleno.",
    "sheepCount":"{n}/5 ovejas",
    "sheepEmpty":"Compra ovejas en la sección Animales de la tienda.",
    "sheepHungry":"Alimenta a las ovejas para iniciar la producción.",
    "woolWaiting":"Próxima lana en {time}",
    "woolReady":"Lana lista: {n}",
    "woolMarker":"Lana lista",
    "feedSheep":"Jugar para alimentar a las ovejas",
    "matchTitle":"Alimenta a las ovejas",
    "collectWool":"Recoger toda la lana",
    "woolCollected":"La lana se guardó en el inventario."
  },
  ja:{
    "sheep":"羊",
    "sheepfold":"羊小屋",
    "wool":"羊毛",
    "sheepfoldInfo":"羊を5頭まで飼えます。餌を食べた羊は30分で羊毛を1～5個生産します。",
    "sheepInfo":"羊小屋に入ります。干し草1個で群れ全体に餌を与えられます。",
    "noSheepfold":"先に羊小屋を建ててください。",
    "sheepFull":"羊小屋に空きがありません。",
    "sheepCount":"羊：{n}/5頭",
    "sheepEmpty":"ショップの「動物」で羊を購入してください。",
    "sheepHungry":"羊に餌を与えると生産が始まります。",
    "woolWaiting":"次の羊毛まで{time}",
    "woolReady":"受け取れる羊毛：{n}個",
    "woolMarker":"羊毛を受け取れます",
    "feedSheep":"パズルで羊に餌を与える",
    "matchTitle":"羊に餌を与えよう",
    "collectWool":"すべての羊毛を受け取る",
    "woolCollected":"羊毛を持ち物に入れました。"
  },
  "pt-BR":{
    sheep:"Ovelha",sheepfold:"Aprisco das Ovelhas",wool:"Lã",
    sheepfoldInfo:"Abriga até 5 ovelhas. Após a alimentação, cada uma produz de 1 a 5 unidades de lã em 30 minutos.",
    sheepInfo:"Vai direto para o aprisco. Um feno alimenta todo o rebanho.",
    noSheepfold:"Construa um aprisco primeiro.",sheepFull:"O aprisco está cheio.",
    sheepCount:"{n}/5 ovelhas",sheepEmpty:"Compre ovelhas na aba Animais da loja.",
    sheepHungry:"Alimente as ovelhas para começar a produção.",
    woolWaiting:"Próxima lã em {time}",woolReady:"Lã pronta: {n}",woolMarker:"Lã pronta",
    feedSheep:"Jogar para alimentar as ovelhas",matchTitle:"Alimentar ovelhas",
    collectWool:"Recolher toda a lã",woolCollected:"Lã guardada no inventário."
  },
  en:{
    sheep:"Sheep",sheepfold:"Sheepfold",wool:"Wool",
    sheepfoldInfo:"Houses up to 5 sheep. Each fed sheep produces 1 to 5 wool in 30 minutes.",
    sheepInfo:"Moves straight into the sheepfold. One hay feeds the whole flock.",
    noSheepfold:"Build a sheepfold first.",sheepFull:"The sheepfold is full.",
    sheepCount:"{n}/5 sheep",sheepEmpty:"Buy sheep in the Animals section of the shop.",
    sheepHungry:"Feed the sheep to start production.",
    woolWaiting:"Next wool in {time}",woolReady:"Wool ready: {n}",woolMarker:"Wool ready",
    feedSheep:"Play to feed the sheep",matchTitle:"Feed the sheep",
    collectWool:"Collect all wool",woolCollected:"Wool stored in your inventory."
  },
  zh:{
    sheep:"绵羊",sheepfold:"羊圈",wool:"羊毛",
    sheepfoldInfo:"最多容纳 5 只绵羊。喂食后，每只羊 30 分钟可产出 1 至 5 份羊毛。",
    sheepInfo:"购买后直接进入羊圈。一份干草可喂养整个羊群。",
    noSheepfold:"请先建造羊圈。",sheepFull:"羊圈已满。",
    sheepCount:"{n}/5 只绵羊",sheepEmpty:"可在商店的动物页购买绵羊。",
    sheepHungry:"喂养绵羊后才开始生产。",
    woolWaiting:"下次产出羊毛：{time}",woolReady:"可收取羊毛：{n} 份",woolMarker:"羊毛可收取",
    feedSheep:"玩三消喂养绵羊",matchTitle:"喂养绵羊",
    collectWool:"收取所有羊毛",woolCollected:"羊毛已放入背包。"
  }
};
function sheepText(key,values={}){
  return ((FARM_SHEEP_COPY[language]||FARM_SHEEP_COPY["pt-BR"])[key]||"").replace(/\{(\w+)\}/g,(_,name)=>values[name]??"");
}
const farmSheepFlock=()=>farmState.poultry.sheep||[];
function sheepBuyBlock(){
  if(!poultryUnlocked("sheepfold"))return "level";
  if(!poultryOwned("sheepfold"))return "noSheepfold";
  if(!poultryCanPlay()||shopBrowseOnly())return "unavailable";
  if(farmSheepFlock().length>=LIVESTOCK_SHEEP_LIMIT)return "sheepFull";
  return farmState.coins<LIVESTOCK_SHEEP_PRICE?"poor":null;
}
function buyFarmSheep(){
  const block=sheepBuyBlock();if(block)return block;
  return poultryTransaction(p=>{
    farmState.coins-=LIVESTOCK_SHEEP_PRICE;
    (p.sheep??=[]).push({readyAt:0,amount:0});
  });
}
function sheepFeedBlock(){
  if(!poultryCanPlay()||!poultryOwned("sheepfold")||!poultryUnlocked("sheepfold")||!farmSheepFlock().length)
    return "unavailable";
  if(farmSheepFlock().some(sheep=>sheep.readyAt))return "waiting";
  return inventoryStock("produce","hay")>0?null:"noHay";
}
function applySheepFeed(now){
  const block=sheepFeedBlock();if(block)return block;
  const rawBonus=typeof farmSheepWoolBonus==="function"?farmSheepWoolBonus():0;
  const rawReduction=typeof farmSheepWoolTimeReduction==="function"?farmSheepWoolTimeReduction():0;
  const bonus=Number.isFinite(rawBonus)?Math.max(0,Math.min(LIVESTOCK_WOOL_MAX-5,rawBonus)):0;
  const reduction=Number.isFinite(rawReduction)?Math.max(0,Math.min(.9,rawReduction)):0;
  const duration=Math.max(60_000,Math.round(farmAnimalProductionMs(LIVESTOCK_WOOL_MS,false)*(1-reduction)));
  const readyAt=now+(globalThis.LittleFarmPracticeTimers?.duration(duration)??duration);
  // Accumulate bonus wool across animals and cycles rather than rounding each roll.
  const scale=10_000,bonusUnits=Math.round(scale*bonus);
  return poultryTransaction(p=>{
    farmState.harvestInventory.hay--;
    let carry=p.sheepCarry||0;
    p.sheep=p.sheep.map(sheep=>{
      const base=livestockRoll(1,5),extra=bonusUnits+carry;
      const amount=base+Math.floor(extra/scale);
      carry=extra%scale;
      const gold=rollFarmGold(amount,sheep.golden?GOLD_HEN_EGG_ROLL:FARM_GOLD_ROLL);
      return {readyAt,amount,...(sheep.golden?{golden:true}:{}),...(gold?{gold}:{})};
    });
    if(carry)p.sheepCarry=carry;else delete p.sheepCarry;
  });
}
function sheepReadyWool(now){
  return farmSheepFlock().reduce((total,sheep)=>{
    if(sheep.readyAt&&sheep.readyAt<=now){
      total.amount+=sheep.amount;total.gold+=sheep.gold||0;
    }
    return total;
  },{amount:0,gold:0});
}
function sheepCollectBlock(now,ready=sheepReadyWool(now)){
  if(!poultryCanPlay()||shopBrowseOnly()||!poultryOwned("sheepfold")||!poultryUnlocked("sheepfold")||!ready.amount)return "unavailable";
  return farmCanStoreOutput("wool",null,ready.amount,ready.gold)?null:"inventory";
}
function collectSheepWool(now=Date.now()){
  const ready=sheepReadyWool(now),block=sheepCollectBlock(now,ready);
  if(block)return block;
  const result=poultryTransaction(p=>{
    // Check space for normal and gold together before touching any timer.
    creditFarmOutput("wool",null,ready.amount,ready.gold,p.items,"wool");
    p.sheep=p.sheep.map(sheep=>sheep.readyAt&&sheep.readyAt<=now?{readyAt:0,amount:0,...(sheep.golden?{golden:true}:{})}:sheep);
  });
  return result==="ok"&&ready.gold?"gold":result;
}
function renderSheepfoldBody(body){
  farmCookNode(body,"strong","",sheepText("sheepCount",{n:farmSheepFlock().length}));
  const herd=farmCookNode(body,"div","farm-poultry-slots farm-poultry-flock");
  for(let i=0;i<LIVESTOCK_SHEEP_LIMIT;i++){
    const slot=farmCookNode(herd,"span","farm-poultry-perch");
    if(i<farmSheepFlock().length){const golden=farmSheepFlock()[i].golden,art=farmCookArt(slot,livestockArt("sheep"));art.classList.toggle("farm-livestock-golden-preview",!!golden);slot.title=golden?farmGoldenAnimalName("sheep"):sheepText("sheep");}
    else slot.textContent="·";
  }
  farmCookNode(body,"p","farm-livestock-timer");
  farmCookNode(body,"p","",livestockText("hayStock",{n:inventoryStock("produce","hay")}));
  renderLivestockPuzzleButton(body,"feed-sheep","feedSheep");
  const collect=farmCookButton(body,sheepText("collectWool"),()=>{
    const result=collectSheepWool();
    if(result==="ok"||result==="gold"){
      renderLivestockDialog();livestockDialog.querySelector(".farm-cooking-close")?.focus({preventScroll:true});
      showFarmToast(sheepText("woolCollected")+(result==="gold"?" · "+farmGoldText("found"):""));
    }else{
      const note=livestockDialog.querySelector(".farm-livestock-action-error");
      if(note)note.textContent=livestockText(result);
    }
  });collect.id="livestockCollectWool";
  renderLivestockRemoval(body,"sheepfold",renderLivestockDialog);
  farmCookNode(body,"p","farm-livestock-block").setAttribute("role","status");
}
function syncSheepfoldDialog(dialog,now){
  const ready=sheepReadyWool(now),count=farmSheepFlock().length;
  const block=syncLivestockPuzzleButton(dialog,"feed-sheep"),collectBlock=sheepCollectBlock(now,ready);
  const times=farmSheepFlock().map(sheep=>sheep.readyAt).filter(t=>t>now);
  const value=ready.amount?sheepText("woolReady",{n:ready.amount}):
    times.length?sheepText("woolWaiting",{time:formatGrowthTime(Math.min(...times)-now)}):
    sheepText(count?"sheepHungry":"sheepEmpty");
  const timer=dialog.querySelector(".farm-livestock-timer");
  const note=dialog.querySelector(".farm-livestock-block");
  const msg=collectBlock==="inventory"?livestockText(collectBlock):block==="noHay"?livestockText(block):"";
  if(timer.textContent!==value)timer.textContent=value;
  if(note.textContent!==msg)note.textContent=msg;
  dialog.querySelector("#livestockCollectWool").disabled=!!collectBlock;
}
const sheepPastures=new WeakMap(),sheepRoutes=new WeakMap();
const sheepReducedMotion=typeof matchMedia==="function"?matchMedia("(prefers-reduced-motion: reduce)"):null;
function sheepMayAnimate(actor){
  const screen=actor.closest("#farmScreen");
  return !!screen&&actor.isConnected&&!document.hidden&&!sheepReducedMotion?.matches&&
    !screen.matches('.is-night,.screen-hidden,.is-world-editing,[hidden],[data-weather="rain"],[data-weather="snow"]')&&
    !document.body.classList.contains("farm-interior-view");
}
function sheepMoveTo(actor,point,ms=0){
  actor.style.setProperty("--sheep-trip",ms+"ms");
  actor.style.setProperty("--sheep-x",point.x+"%");
  actor.style.setProperty("--sheep-y",point.y+"%");
}
function stopSheepMotion(actor,route){
  clearTimeout(route.timer);route.timer=null;route.active=false;
  actor.dataset.sheepAction="idle";
  route.previous=null;route.point=route.home;
  sheepMoveTo(actor,route.home);
}
function chooseSheepStep(point,previous,reserved,rng=Math.random){
  const safe=point.edges.filter(next=>!reserved.has(next));
  const forward=safe.filter(next=>next!==previous);
  const choices=forward.length&&rng()<.82?forward:safe;
  return choices[Math.floor(rng()*choices.length)]||null;
}
function sheepPause(actor,route,ms){
  route.timer=setTimeout(()=>sheepNibble(actor,route),ms);
}
function sheepNibble(actor,route){
  if(!sheepMayAnimate(actor)){stopSheepMotion(actor,route);return;}
  // Bends, bites and lifts the head while both front hooves stay planted.
  actor.dataset.sheepAction="graze";
  const grazingMs=2700+Math.floor(Math.random()*1100);
  route.timer=setTimeout(()=>{
    if(!sheepMayAnimate(actor)){stopSheepMotion(actor,route);return;}
    actor.dataset.sheepAction="idle";
    route.timer=setTimeout(()=>sheepWalk(actor,route),450+Math.floor(Math.random()*800));
  },grazingMs);
}
function sheepWalk(actor,route){
  if(!sheepMayAnimate(actor)){stopSheepMotion(actor,route);return;}
  const reserved=new Set();
  for(const other of actor.parentElement.children){
    if(other===actor)continue;
    const peer=sheepRoutes.get(other);
    if(peer){reserved.add(peer.point);if(peer.movingFrom)reserved.add(peer.movingFrom);}
  }
  const from=route.point,to=chooseSheepStep(from,route.previous,reserved);
  if(!to){sheepPause(actor,route,480+Math.floor(Math.random()*650));return;}
  const dx=to.x-from.x,ms=FarmCowRoaming.duration(from,to)+180;
  if(Math.abs(dx)>3)actor.style.setProperty("--sheep-facing",dx<0?"-1":"1");
  actor.dataset.sheepAction="walk";
  route.movingFrom=from;route.previous=from;route.point=to;
  sheepMoveTo(actor,to,ms);
  route.timer=setTimeout(()=>{
    route.movingFrom=null;
    if(!sheepMayAnimate(actor)){stopSheepMotion(actor,route);return;}
    actor.dataset.sheepAction="idle";
    sheepPause(actor,route,260+Math.floor(Math.random()*490));
  },ms);
}
function makeSheepGrazer(herd,point,index){
  const actor=farmCookNode(herd,"span","farm-sheep-grazer");
  actor.dataset.sheepAction="idle";
  actor.style.setProperty("--sheep-facing",index%2?"-1":"1");
  actor.style.setProperty("--sheep-offset",(-index*.11)+"s");
  sheepMoveTo(actor,point);
  farmCookNode(actor,"span","farm-sheep-shadow");
  const coat=farmCookNode(actor,"span","farm-sheep-coat");
  const sprite=kind=>{
    const image=farmCookArt(coat,livestockArt("sheep"),"farm-sheep-pose farm-sheep-"+kind);
    image.draggable=false;return image;
  };
  sprite("still");
  const sleep=farmCookArt(coat,livestockArt("sheep"),"farm-sheep-sleep-art");
  sleep.draggable=false;
  farmCookNode(actor,"span","farm-sleep-z","zzz");
  actor.style.setProperty("--sleep-delay",(-index*.47)+"s");
  for(const leg of ["hind","front"])sprite("hoof-"+leg);
  sprite("body");
  sprite("head");
  sheepRoutes.set(actor,{home:point,point,previous:null,movingFrom:null,active:false,timer:null,index});
  return actor;
}
function syncSheepGrazer(actor){
  const route=sheepRoutes.get(actor);
  if(!route)return;
  if(!sheepMayAnimate(actor)){
    if(route.active)stopSheepMotion(actor,route);
    return;
  }
  if(!route.active){
    route.active=true;route.movingFrom=null;
    sheepPause(actor,route,350+route.index*400+Math.floor(Math.random()*950));
  }
}
function syncSheepfoldMap(now){
  const ready=sheepReadyWool(now),count=farmSheepFlock().length;
  for(const building of document.querySelectorAll('.farm-livestock-button[data-livestock-kind="sheepfold"]')){
    let herd=building.querySelector(".farm-livestock-map-herd");
    if(!herd&&count){
      herd=farmCookNode(building,"span","farm-livestock-map-herd");herd.setAttribute("aria-hidden","true");
    }
    if(herd&&herd.dataset.count!==String(count)){
      let available=sheepPastures.get(building);
      if(!available){
        available=window.LittleFarmWorld?.cowPasture?.(building.dataset.objectId,"sheepfold")||[];
        sheepPastures.set(building,available);
      }
      for(const actor of herd.children){
        const route=sheepRoutes.get(actor);if(route)stopSheepMotion(actor,route);
      }
      herd.replaceChildren();
      const used=new Set();
      for(let i=0;i<count;i++){
        const point=FarmCowRoaming.start(available,i,used);
        if(!point||!available.includes(point)||used.has(point))continue; // No animation in blocked ground.
        used.add(point);
        makeSheepGrazer(herd,point,i);
      }
      herd.dataset.count=String(count);
    }
    if(herd)for(const actor of herd.children){actor.classList.toggle("farm-livestock-golden-preview",!!farmSheepFlock()[sheepRoutes.get(actor)?.index]?.golden);syncSheepGrazer(actor);}
    let badge=building.querySelector(".farm-poultry-ready");
    if(!badge){
      badge=farmCookNode(building,"span","farm-poultry-ready");badge.setAttribute("aria-hidden","true");
      farmCookArt(badge,livestockArt("wool"));farmCookNode(badge,"b","");
    }
    decorateFarmGold(badge.querySelector("img"),ready.gold>0);
    badge.hidden=!ready.amount;badge.lastElementChild.textContent=ready.amount?sheepText("woolMarker")+" · "+ready.amount:"";
    building.setAttribute("aria-label",sheepText("sheepfold")+(ready.amount?" · "+sheepText("woolMarker")+" · "+ready.amount:""));
  }
}
