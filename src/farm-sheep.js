/* Sheep are part of the same private farm save as the rest of the livestock. */
const FARM_SHEEP_COPY={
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
  const readyAt=now+Math.max(60_000,Math.round(farmAnimalProductionMs(LIVESTOCK_WOOL_MS)*(1-reduction)));
  // Accumulate bonus wool across animals and cycles rather than rounding each roll.
  const scale=10_000,bonusUnits=Math.round(scale*bonus);
  return poultryTransaction(p=>{
    farmState.harvestInventory.hay--;
    let carry=p.sheepCarry||0;
    p.sheep=p.sheep.map(()=>{
      const base=livestockRoll(1,5),extra=bonusUnits+carry;
      const amount=base+Math.floor(extra/scale);
      carry=extra%scale;
      const gold=rollFarmGold(amount);
      return {readyAt,amount,...(gold?{gold}:{})};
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
    p.sheep=p.sheep.map(sheep=>sheep.readyAt&&sheep.readyAt<=now?{readyAt:0,amount:0}:sheep);
  });
  return result==="ok"&&ready.gold?"gold":result;
}
function renderSheepfoldBody(body){
  farmCookNode(body,"strong","",sheepText("sheepCount",{n:farmSheepFlock().length}));
  const herd=farmCookNode(body,"div","farm-poultry-slots farm-poultry-flock");
  for(let i=0;i<LIVESTOCK_SHEEP_LIMIT;i++){
    const slot=farmCookNode(herd,"span","farm-poultry-perch");
    if(i<farmSheepFlock().length){farmCookArt(slot,livestockArt("sheep"));slot.title=sheepText("sheep");}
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
const sheepPastures=new WeakMap();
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
      herd.replaceChildren();
      const used=new Set();
      for(let i=0;i<count;i++){
        const point=FarmCowRoaming.start(available,i,used);
        if(!point||!available.includes(point)||used.has(point))continue; // Hide sheep that cannot stand safely outside.
        used.add(point);
        const art=farmCookArt(herd,livestockArt("sheep"),"farm-sheep-map-art");
        Object.assign(art.style,{position:"absolute",width:"23%",height:"23%",objectFit:"contain",
          left:point.x+"%",top:point.y+"%",transform:"translate(-50%,-90%) scaleX("+(i%2?"-1":"1")+")"});
      }
      // Cache count too: a crowded map can hide some of the animals.
      herd.dataset.count=String(count);
    }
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
