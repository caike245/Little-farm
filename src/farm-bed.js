/* Rest is personal to this farm. The cooldown and brief clear spells travel with its private save. */
const FARM_BED=Object.freeze({price:0,w:2,h:2,art:"assets/farm-interior/ellie-bed.webp",asleepArt:"assets/farm-interior/ellie-bed-asleep.webp",wood:12,wool:10});
const FARM_BED_COOLDOWN=3_600_000,FARM_BED_CLEAR=180_000,FARM_BED_NAP=15_000,FARM_BED_HISTORY=128;
const FARM_BED_COPY={
  "pt-BR":{bed:"Cama da Ellie",info:"À noite, a Ellie descansa na cama. Você também pode pô-la para dormir para amanhecer às 06:00, com sol por 3 minutos na sua fazenda.",craft:"Construir · 0 moedas",materials:"10 lãs e 12 madeiras comuns",missing:"Faltam materiais para construir a cama.",owned:"Construída. Posicione dentro da casa.",installed:"Instalada dentro da casa",rest:"Colocar Ellie para dormir",ready:"Pode usar agora. Sem habilidade, o descanso recarrega em 1 hora.",remaining:"Disponível em {time}",busy:"A Ellie está costurando agora.",success:"Ellie foi descansar. São 06:00 e o sol saiu na sua fazenda!",save:"Não foi possível salvar. Tente de novo.",unavailable:"Ação indisponível agora.",sleeping:"Ellie está dormindo"},
  en:{bed:"Ellie’s bed",info:"Ellie sleeps here at night. You can also put her to bed to start the morning at 06:00, with 3 minutes of clear skies on your farm.",craft:"Build · 0 coins",materials:"10 wool and 12 common wood",missing:"Not enough materials to build the bed.",owned:"Built. Place it inside the house.",installed:"Placed inside the house",rest:"Put Ellie to bed",ready:"Ready to use. The base cooldown is 1 hour.",remaining:"Ready in {time}",busy:"Ellie is sewing right now.",success:"Ellie is resting. It’s 06:00 and the sun is out on your farm!",save:"Couldn't save. Please try again.",unavailable:"Action unavailable now.",sleeping:"Ellie is asleep"},
  zh:{bed:"艾莉的床",info:"艾莉夜里会在这里睡觉。也可以让她休息，让农场迎来早上 06:00，天气放晴 3 分钟。",craft:"建造 · 0 金币",materials:"10 份羊毛和 12 根普通木材",missing:"建造床所需的材料不足。",owned:"已建造。请放置在农舍内。",installed:"已放置在农舍内",rest:"让艾莉睡觉",ready:"可以使用。基础冷却时间为 1 小时。",remaining:"剩余 {time}",busy:"艾莉正在缝纫。",success:"艾莉去休息了，你的农场迎来了晴朗的早上 06:00！",save:"保存失败，请重试。",unavailable:"目前无法执行。",sleeping:"艾莉正在睡觉"},
  es:{"bed":"Cama de Ellie","info":"Ellie duerme aquí de noche. Si la acuestas, amanecerá a las 06:00 y tu granja tendrá 3 minutos de sol.","craft":"Construir · 0 monedas","materials":"10 de lana y 12 de madera común","missing":"Te faltan materiales para construir la cama.","owned":"Construida. Colócala dentro de la casa.","installed":"Colocada dentro de la casa","rest":"Acostar a Ellie","ready":"Disponible. El tiempo base entre usos es de 1 hora.","remaining":"Disponible en {time}","busy":"Ellie está cosiendo ahora.","success":"Ellie se ha ido a descansar. ¡Son las 06:00 y hace sol en tu granja!","save":"No se pudo guardar. Inténtalo de nuevo.","unavailable":"Acción no disponible en este momento.","sleeping":"Ellie está durmiendo"},
  ja:{"bed":"エリーのベッド","info":"夜になるとエリーはここで眠ります。エリーを寝かせると朝6時になり、農場が3分間晴れます。","craft":"作る · 0コイン","materials":"羊毛10個、通常の木材12個","missing":"ベッドを作る材料が足りません。","owned":"完成しました。家の中に置いてください。","installed":"家の中に設置済み","rest":"エリーを寝かせる","ready":"今すぐ使えます。通常は1時間に1回使えます。","remaining":"次に使えるまで{time}","busy":"エリーは今、裁縫をしています。","success":"エリーが休みに入りました。朝6時、農場に日が差しています！","save":"保存できませんでした。もう一度お試しください。","unavailable":"今は実行できません。","sleeping":"エリーは眠っています"}
};
const farmBedText=(key,values={})=>FARM_BED_COPY[language in FARM_BED_COPY?language:"pt-BR"][key].replace(/\{(\w+)\}/g,(_,k)=>values[k]??"");
function normalizeFarmBed(raw,now=Date.now()){
  if(raw?.purchased!==true)return null;
  const position=houseFootprint(raw.position,FARM_BED.w,FARM_BED.h).length===4?raw.position:null;
  const clear=Array.isArray(raw.clear)?[...new Set(raw.clear.filter(n=>Number.isSafeInteger(n)&&n>0&&n<=now))].sort((a,b)=>a-b).slice(-FARM_BED_HISTORY):[];
  const readyAt=Number.isSafeInteger(raw.readyAt)&&raw.readyAt>0?Math.min(raw.readyAt,now+FARM_BED_COOLDOWN):0;
  const morningAt=Number.isSafeInteger(raw.morningAt)&&raw.morningAt>0&&raw.morningAt<=now?raw.morningAt:0;
  return {purchased:true,position,...(readyAt?{readyAt}:{}),...(clear.length?{clear}:{}),...(morningAt?{morningAt}:{})};
}
const farmBedState=()=>typeof farmState==="undefined"?null:farmState.poultry?.bed||null;
function farmBedClearStarts(){return farmBedState()?.clear||[];}
function farmBedClearDuration(){return FARM_BED_CLEAR;}
function farmBedInstalled(){
  const bed=farmBedState();
  return bed?.purchased===true&&Number.isInteger(bed.position)&&houseFurnitureFits("bed",bed.position);
}
function farmBedSewing(now){
  return typeof farmSewingJob==="function"&&farmSewingJob()?.readyAt>now;
}
function farmEllieInBed(now=Date.now()){
  const night=farmGameClock(now).night,last=farmBedState()?.clear?.at(-1);
  return (night||(last<=now&&now<last+FARM_BED_NAP))&&farmBedInstalled()&&!farmBedSewing(now)&&window.LittleFarmTrainingActive!==true;
}
function farmBedBuildBlock(){
  if(!wardrobeOperationAllowed()||farmBedState())return "unavailable";
  return inventoryStock("wool")<FARM_BED.wool||inventoryStock("wood")<FARM_BED.wood?"missing":null;
}
function craftFarmBed(){
  const reason=farmBedBuildBlock();if(reason)return reason;
  const p=farmState.poultry,wood=farmState.wood,items=p.items;
  const nextItems={...items,wool:items.wool-FARM_BED.wool};
  if(!nextItems.wool)delete nextItems.wool;
  p.bed={purchased:true,position:null};p.items=nextItems;farmState.wood=wood-FARM_BED.wood;
  if(!persistFarmState()){
    delete p.bed;p.items=items;farmState.wood=wood;return "save";
  }
  updateFarmScreen();return "ok";
}
function startFarmBedRest(now=Date.now()){
  const bed=farmBedState();
  if(!Number.isSafeInteger(now)||now<=0||!wardrobeOperationAllowed()||!farmBedInstalled()||
     !houseRoom||houseRoom.hidden||housePlacing)return "unavailable";
  if(now<(bed.readyAt||0))return "cooldown";
  if(farmBedSewing(now))return "busy";
  const reduction=typeof farmBedCooldownReduction==="function"?farmBedCooldownReduction():0;
  const duration=Math.round(FARM_BED_COOLDOWN*(1-Math.max(0,Math.min(.9,reduction||0))));
  const readyAt=now+(globalThis.LittleFarmPracticeTimers?.duration(duration)??duration);
  const p=farmState.poultry;p.bed={...bed,readyAt,morningAt:now,clear:[...(bed.clear||[]),now].slice(-FARM_BED_HISTORY)};
  if(!persistFarmState()){p.bed=bed;return "save";}
  window.dispatchEvent(new Event("littlefarm-clock-change"));
  window.dispatchEvent(new Event("littlefarm-weather-change"));
  window.dispatchEvent(new Event("littlefarm-ellie-rest"));
  updateFarmScreen();syncFarmBed();
  return "ok";
}
function renderFarmBedShopCard(parent){
  const card=farmCookNode(parent,"article","house-shop-card farm-cooking-shop");
  farmCookArt(card,FARM_BED.art,"farm-cooking-shop-art");
  const info=farmCookNode(card,"div","farm-cooking-shop-info");
  farmCookNode(info,"h3","",farmBedText("bed"));farmCookNode(info,"p","",farmBedText("info"));
  const bed=farmBedState();
  if(bed){farmCookNode(info,"strong","farm-cooking-built",farmBedText(bed.position===null?"owned":"installed"));return;}
  const inputs=farmCookNode(info,"ul","farm-cooking-ingredients");
  for(const [kind,art,name,n] of [["wool",farmWoolItem().art,farmWoolItem().name,FARM_BED.wool],["wood",FARM_COOKING_ASSETS.wood,farmCookingText("wood"),FARM_BED.wood]]){
    const available=inventoryStock(kind),row=farmCookNode(inputs,"li",available>=n?"":"is-missing");
    farmCookArt(row,art);row.append(name+" "+farmQuantity(Math.min(available,n))+"/"+farmQuantity(n));
  }
  const button=farmCookButton(info,farmBedText("craft"),null);button.id="shopBuildBed";
  const block=farmBedBuildBlock();
  button.disabled=shopBrowseOnly()||!!block;
  const status=farmCookNode(info,"p","farm-cooking-shop-status",block?farmBedText(block):"");status.setAttribute("role","status");
  bindFarmShopPurchase(button,{item:farmBedText("bed"),price:FARM_BED.price,materials:farmBedText("materials")},()=>{
    const result=craftFarmBed();
    if(result==="ok"){updateSeedShop();showFarmToast(farmBedText("owned"));}
    else status.textContent=farmBedText(result);
  });
}
let farmBedDialog=null;
function closeFarmBed(){if(farmBedDialog?.open)farmBedDialog.close();}
function openFarmBed(){
  if(!farmBedInstalled()||!interiorCanOpen()||!houseRoom||houseRoom.hidden||housePlacing||document.querySelector("dialog[open]"))return false;
  if(!farmBedDialog){
    farmBedDialog=farmCookNode(document.body,"dialog","farm-account-dialog farm-cooking-dialog farm-bed-dialog");
    farmBedDialog.id="farmBedDialog";farmBedDialog.setAttribute("aria-labelledby","farmBedTitle");
  }
  farmBedDialog.replaceChildren();
  const head=farmCookNode(farmBedDialog,"header","farm-cooking-heading");
  farmCookArt(head,FARM_BED.art,"farm-cooking-heading-art");
  const copy=farmCookNode(head,"div","farm-cooking-title-wrap");
  farmCookNode(copy,"h2","",farmBedText("bed")).id="farmBedTitle";
  farmCookNode(copy,"p","",farmBedText("info"));
  const close=farmCookButton(head,"×",closeFarmBed);close.classList.add("farm-cooking-close");
  close.setAttribute("aria-label",interiorText("close"));close.autofocus=true;
  const status=farmCookNode(farmBedDialog,"p","farm-cooking-status");status.id="farmBedStatus";
  const message=farmCookNode(farmBedDialog,"p","farm-cooking-status");message.setAttribute("role","status");
  const controls=farmCookNode(farmBedDialog,"div","farm-account-buttons");
  farmCookButton(controls,farmBedText("rest"),()=>{
    const result=startFarmBedRest();
    message.textContent=result==="ok"?farmBedText("success"):result==="cooldown"?"":farmBedText(result);
    syncFarmBed();
  }).id="farmBedRest";
  farmBedDialog.showModal();syncFarmBed();return true;
}
function syncFarmBed(now=Date.now()){
  if(typeof houseRoom!=="undefined"&&houseRoom&&!houseRoom.hidden){
    const period=farmGameClock(now).night?"night":"day";
    if(houseRoom.dataset.gamePeriod!==period)houseRoom.dataset.gamePeriod=period;
    const bed=houseRoom.querySelector("#houseInteriorBed"), asleep=!!bed&&!housePlacing&&farmEllieInBed(now);
    if(bed){
      bed.classList.toggle("has-sleeping-ellie",asleep);
      const label=farmBedText("bed")+(asleep?" · "+farmBedText("sleeping"):"");
      if(bed.getAttribute("aria-label")!==label)bed.setAttribute("aria-label",label);
    }
  }
  if(farmBedDialog?.open){
    const wait=(farmBedState()?.readyAt||0)-now,busy=farmBedSewing(now),button=farmBedDialog.querySelector("#farmBedRest");
    button.disabled=wait>0||busy||!farmBedInstalled();
    farmBedDialog.querySelector("#farmBedStatus").textContent=wait>0?farmBedText("remaining",{time:formatGrowthTime(wait)}):farmBedText(busy?"busy":"ready");
  }
}
window.addEventListener("DOMContentLoaded",()=>setInterval(()=>syncFarmBed(),500));
window.addEventListener("offline",closeFarmBed);
