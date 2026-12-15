/* The wardrobe is separate from inventory. A tailoring job reserves one outfit slot. */
const FARM_WARDROBE_FURNITURE=Object.freeze({
  wardrobe:{price:3500,w:2,h:2,art:"assets/farm-interior/wardrobe.webp"},
  sewing:{price:5000,w:2,h:2,art:"assets/farm-interior/sewing-machine.webp"}
});
const FARM_SEWING_BASE_MS=60_000,FARM_ELLIE_SEWING_PRICE=1500;
const FARM_DEFAULT_OUTFITS=Object.freeze([
  {id:"house-0",level:0,stage:0},{id:"house-1",level:1,stage:1},
  {id:"house-2",level:4,stage:2},{id:"house-3",level:7,stage:3}
]);
const FARM_SEWING_RECIPES=Object.freeze({
  "sewing-blue-dress":Object.freeze({id:"sewing-blue-dress",name:"blueDress",stage:2,color:"#346cc2",trim:"#d4e9ff",buttons:"#e6c57e",tailoring:"dress",
    inputs:[["thread","thread-blue",1]]}),
  "sewing-christmas":Object.freeze({id:"sewing-christmas",name:"christmas",stage:2,color:"#d52d40",trim:"#fff8e8",buttons:"#f2be67",tailoring:"santa",month:12,
    inputs:[["thread","thread-red",2]]})
});
// All farms follow the same calendar; changing the device's time zone does not move the event.
const FARM_REWARD_OUTFITS=Object.freeze({
  "medal-bunny":Object.freeze({id:"medal-bunny",name:"bunny",stage:2,color:"#e7c5b3",trim:"#fff0d9",buttons:"#ba6776",tailoring:"bunny"}),
  "pass-red-gala":Object.freeze({id:"pass-red-gala",name:"gala",stage:2,color:"#b42d42",trim:"#efb978",buttons:"#f6d397",tailoring:"gala"})
});
const FARM_REWARD_OUTFIT_COPY={
  "pt-BR":{bunny:"Traje de Coelhinha",gala:"Vestido de Festa Vermelho",collection:"Roupas especiais",medals:"Roupas da Ellie",about:"Vai direto para a coleção de roupas do guarda-roupa."},
  en:{bunny:"Bunny Outfit",gala:"Red Evening Gown",collection:"Special outfits",medals:"Ellie’s outfits",about:"Goes straight to the wardrobe’s outfit collection."},
  es:{bunny:"Traje de conejita",gala:"Vestido de gala rojo",collection:"Trajes especiales",medals:"Trajes de Ellie",about:"Va directamente a la colección de ropa del armario."},
  ja:{bunny:"うさぎの着ぐるみ",gala:"赤いロングドレス",collection:"特別な衣装",medals:"エリーの衣装",about:"衣装はクローゼットのコレクションに追加されます。"},
  zh:{bunny:"兔兔套装",gala:"红色长礼服",collection:"特殊服装",medals:"艾莉的服装",about:"直接加入衣柜的服装收藏。"}
};
const rewardOutfitText=key=>(FARM_REWARD_OUTFIT_COPY[language]||FARM_REWARD_OUTFIT_COPY["pt-BR"])[key];
const FARM_SEWING_CALENDAR=new Intl.DateTimeFormat("en-US",{timeZone:"America/Sao_Paulo",month:"numeric"});
const farmSewingDecember=now=>Number.isFinite(now)&&Math.abs(now)<=8.64e15&&FARM_SEWING_CALENDAR.format(now)==="12";
const farmSewingInSeason=(outfit,now)=>outfit.month!==12||farmSewingDecember(now);
const WARDROBE_COPY={
 "pt-BR":{wardrobe:"Guarda-roupa",sewing:"Máquina de costura",wardrobeInfo:"Troque a roupa da Ellie. As roupas das reformas são grátis; as costuradas usam espaços.",sewingInfo:"Costure roupas para a Ellie com linhas da Bacia de Tingimento. O tempo base é de 1 minuto, e a roupa vai direto para o guarda-roupa.",
 owned:"Comprado. Posicione dentro da casa.",installed:"Instalado dentro da casa",place:"Posicionar {name}",move:"Mover {name}",editHint:"Escolha um piso livre e sem rachaduras.",fits:"Cabe neste espaço. Salve para confirmar.",
 cap:"Roupas costuradas: {used}/{max}",reserve:"1 espaço reservado para a roupa em produção.",house:"Roupas das reformas",custom:"Roupas costuradas",automatic:"Acompanhar reforma da casa",reforms:["Roupa de viagem","Avental de trabalho","Roupa da varanda","Roupa da casa reformada"],outfit:"Roupa com {thread}",christmas:"Traje de Mamãe Noel",blueDress:"Vestido azul",season:"Só em dezembro",seasonInfo:"Disponível para costura em dezembro (horário de Brasília).",wear:"Vestir",worn:"Em uso",locked:"Libera na reforma {n}",empty:"Nenhuma roupa costurada ainda.",craft:"Costurar",crafted:"Já possui",remaining:"Pronta em {time}",finished:"Roupa guardada no guarda-roupa!",readySync:"Pronta. Aguardando salvamento…",skillNeeded:"Aprenda Costureira nas habilidades do diário da Ellie.",wardrobeNeeded:"Compre e posicione o guarda-roupa antes de costurar.",full:"O guarda-roupa está cheio.",busy:"Já tem uma roupa em produção.",missing:"Falta linha.",save:"Não foi possível salvar. Tente de novo.",unavailable:"Ação indisponível agora.",stitching:"Costurando…"},
 en:{wardrobe:"Wardrobe",sewing:"Sewing machine",wardrobeInfo:"Change Ellie's outfit. Renovation outfits are free; sewn outfits take storage space.",sewingInfo:"Sew outfits for Ellie with thread from the Dye Basin. Base time is 1 minute. The outfit goes straight to the wardrobe.",
 owned:"Purchased. Place it inside the house.",installed:"Installed inside the house",place:"Place {name}",move:"Move {name}",editHint:"Pick an empty, undamaged floor space.",fits:"It fits here. Save to confirm.",
 cap:"Sewn outfits: {used}/{max}",reserve:"1 slot reserved for the outfit in production.",house:"Renovation outfits",custom:"Sewn outfits",automatic:"Follow house renovation",reforms:["Traveler’s outfit","Work apron","Porch outfit","Renovated home outfit"],outfit:"Outfit with {thread}",christmas:"Mrs. Claus outfit",blueDress:"Blue dress",season:"December only",seasonInfo:"Available to sew in December (Brasília time).",wear:"Wear",worn:"Wearing",locked:"Unlocks at renovation {n}",empty:"No sewn outfits yet.",craft:"Sew",crafted:"Already owned",remaining:"Ready in {time}",finished:"Outfit stored in the wardrobe!",readySync:"Ready. Waiting to save…",skillNeeded:"Teach Ellie Sewing under Skills in her diary.",wardrobeNeeded:"Buy and place the wardrobe before sewing.",full:"The wardrobe is full.",busy:"An outfit is already being sewn.",missing:"Not enough thread.",save:"Couldn't save. Please try again.",unavailable:"Action unavailable now.",stitching:"Sewing…"},
 zh:{wardrobe:"衣柜",sewing:"缝纫机",wardrobeInfo:"给艾莉换装。翻新服装免费；缝制服装占用衣柜空间。",sewingInfo:"用染色盆制成的线为艾莉缝制服装。基础耗时 1 分钟，完成后自动放入衣柜。",
 owned:"已购买。请放置在农舍内。",installed:"已安装在农舍内",place:"放置{name}",move:"移动{name}",editHint:"请选择完好且空闲的地板格。",fits:"放得下，保存以确认。",
 cap:"缝制服装：{used}/{max}",reserve:"正在制作的服装已预留一格。",house:"翻新服装",custom:"缝制服装",automatic:"随农舍翻新换装",reforms:["旅行服","工作围裙","门廊服","翻新农舍服"],outfit:"{thread}服装",christmas:"圣诞夫人套装",blueDress:"蓝色连衣裙",season:"仅限12月",seasonInfo:"仅在12月开放制作（巴西利亚时间）。",wear:"穿上",worn:"已穿上",locked:"翻新 {n} 级解锁",empty:"没有缝制好的服装。",craft:"缝制",crafted:"已拥有",remaining:"剩余 {time}",finished:"服装已放入衣柜！",readySync:"服装完成，等待保存…",skillNeeded:"请在艾莉日记的技能页面学习缝纫。",wardrobeNeeded:"请先购买并放置衣柜。",full:"衣柜已满。",busy:"正在缝制另一件服装。",missing:"线不足。",save:"保存失败，请重试。",unavailable:"目前无法执行。",stitching:"制作中…"},
 es:{
  "wardrobe": "Armario",
  "sewing": "Máquina de coser",
  "wardrobeInfo": "Cambia la ropa de Ellie. Los trajes de reforma son gratis; los que coses ocupan espacio.",
  "sewingInfo": "Cose ropa para Ellie con hilos de la tina de teñido. El tiempo base es de 1 minuto. La prenda va directamente al armario.",
  "owned": "Comprado. Colócalo dentro de la casa.",
  "installed": "Instalado dentro de la casa",
  "place": "Colocar {name}",
  "move": "Mover {name}",
  "editHint": "Elige una casilla libre y sin grietas.",
  "fits": "Cabe aquí. Guarda para confirmar.",
  "cap": "Prendas cosidas: {used}/{max}",
  "reserve": "Hay 1 espacio reservado para la prenda en producción.",
  "house": "Trajes de reforma",
  "custom": "Prendas cosidas",
  "automatic": "Cambiar con las reformas de la casa",
  "outfit": "Traje con {thread}",
  "christmas": "Traje de Mamá Noel",
  "blueDress": "Vestido azul",
  "season": "Solo en diciembre",
  "seasonInfo": "Disponible para coser en diciembre (hora de Brasilia).",
  "wear": "Ponérselo",
  "worn": "En uso",
  "locked": "Disponible con la reforma {n}",
  "empty": "Todavía no hay prendas cosidas.",
  "craft": "Coser",
  "crafted": "Ya lo tienes",
  "remaining": "Lista en {time}",
  "finished": "¡Prenda guardada en el armario!",
  "readySync": "Lista. Guardado pendiente…",
  "skillNeeded": "Enseña Costura a Ellie en las habilidades de su diario.",
  "wardrobeNeeded": "Compra y coloca el armario antes de coser.",
  "full": "El armario está lleno.",
  "busy": "Ya se está cosiendo otra prenda.",
  "missing": "Falta hilo.",
  "save": "No se pudo guardar. Inténtalo de nuevo.",
  "unavailable": "Acción no disponible en este momento.",
  "stitching": "Cosiendo…",
  "reforms": [
    "Ropa de viaje",
    "Delantal de trabajo",
    "Ropa del porche",
    "Ropa de la casa renovada"
  ]
},
 ja:{
  "wardrobe": "クローゼット",
  "sewing": "ミシン",
  "wardrobeInfo": "エリーの服を着替えられます。改装で手に入る服は無料で、仕立てた服だけが収納枠を使います。",
  "sewingInfo": "染色桶の糸でエリーの服を作ります。基本の所要時間は1分で、完成するとクローゼットに入ります。",
  "owned": "購入済み。家の中に置いてください。",
  "installed": "家の中に設置済み",
  "place": "「{name}」を置く",
  "move": "「{name}」を移動",
  "editHint": "ひびのない空いた床を選んでください。",
  "fits": "ここに置けます。保存すると確定します。",
  "cap": "仕立てた服：{used}/{max}",
  "reserve": "制作中の服のために1枠を確保しています。",
  "house": "改装で手に入る服",
  "custom": "仕立てた服",
  "automatic": "改装に合わせて着替える",
  "outfit": "「{thread}」を使った服",
  "christmas": "クリスマスのサンタ衣装",
  "blueDress": "青いワンピース",
  "season": "12月限定",
  "seasonInfo": "12月（ブラジリア時間）だけ仕立てられます。",
  "wear": "着替える",
  "worn": "着用中",
  "locked": "改装レベル{n}で解放",
  "empty": "仕立てた服はまだありません。",
  "craft": "仕立てる",
  "crafted": "入手済み",
  "remaining": "完成まで{time}",
  "finished": "クローゼットに服を入れました！",
  "readySync": "完成しました。保存待ちです…",
  "skillNeeded": "エリーの日記にあるスキルツリーで裁縫を習得してください。",
  "wardrobeNeeded": "仕立てる前にクローゼットを購入し、設置してください。",
  "full": "クローゼットに空きがありません。",
  "busy": "すでに別の服を作っています。",
  "missing": "糸が足りません。",
  "save": "保存できませんでした。もう一度お試しください。",
  "unavailable": "今は実行できません。",
  "stitching": "仕立て中…",
  "reforms": [
    "旅の服",
    "作業用エプロン",
    "ポーチで過ごす服",
    "改装後の服"
  ]
}
};
const wardrobeText=(key,values={})=>((WARDROBE_COPY[language]||WARDROBE_COPY["pt-BR"])[key]||"").replace(/\{(\w+)\}/g,(_,n)=>values[n]??"");
const farmWardrobeKind=kind=>Object.hasOwn(FARM_WARDROBE_FURNITURE,kind);
function normalizeFarmWardrobe(raw,now=Date.now()){
  const out={};
  for(const [kind,{w,h}] of Object.entries(FARM_WARDROBE_FURNITURE)){
    const part=raw?.[kind];if(part?.purchased!==true)continue;
    out[kind]={purchased:true,position:houseFootprint(part.position,w,h).length===w*h?part.position:null};
  }
  const outfits=Array.isArray(raw?.outfits)?[...new Set(raw.outfits.filter(id=>typeof id==="string"&&Object.hasOwn(FARM_SEWING_RECIPES,id)))]:[];
  if(outfits.length)out.outfits=outfits;
  const rewards=Array.isArray(raw?.rewardOutfits)?Object.keys(FARM_REWARD_OUTFITS).filter(id=>raw.rewardOutfits.includes(id)):[];
  if(rewards.length)out.rewardOutfits=rewards;
  if(raw?.ellieSewing===true)out.ellieSewing=true;
  const equipped=raw?.equipped;
  if(outfits.includes(equipped)||rewards.includes(equipped)||FARM_DEFAULT_OUTFITS.some(o=>o.id===equipped))out.equipped=equipped;
  const job=raw?.job,jobId=job?.outfit;
  if(out.sewing&&out.wardrobe&&typeof jobId==="string"&&Object.hasOwn(FARM_SEWING_RECIPES,jobId)&&
    !outfits.includes(jobId)&&Number.isSafeInteger(job.readyAt)&&job.readyAt>0)
    out.job={outfit:jobId,readyAt:Math.min(job.readyAt,now+FARM_SEWING_BASE_MS),...(job.ellie===true?{ellie:true}:{})};
  return out;
}
const farmWardrobeState=()=>farmState.poultry?.wardrobe||{};
const ownsFarmRewardOutfit=id=>Object.hasOwn(FARM_REWARD_OUTFITS,id)&&farmWardrobeState().rewardOutfits?.includes(id)===true;
function farmWardrobeWithRewards(ids){
  const state=farmWardrobeState();
  const rewardOutfits=Object.keys(FARM_REWARD_OUTFITS).filter(id=>state.rewardOutfits?.includes(id)||ids.includes(id));
  return {...state,rewardOutfits};
}
const getFarmWardrobeFurniture=kind=>farmWardrobeKind(kind)?farmWardrobeState()[kind]||null:null;
const farmSewingJob=()=>farmWardrobeState().job||null;
function farmWardrobeCapacity(){
  const n=typeof farmWardrobeSlotBonus==="function"?farmWardrobeSlotBonus():0;
  return 5+(Number.isSafeInteger(n)&&n>0?n:0);
}
function farmEllieSewingKnown(){return farmWardrobeState().ellieSewing===true;}
function activeFarmOutfit(){
  const state=farmWardrobeState(),id=state.equipped;
  if(typeof id!=="string")return null;
  const basic=FARM_DEFAULT_OUTFITS.find(o=>o.id===id);
  if(basic)return farmState.houseLevel>=basic.level?basic:null;
  if(ownsFarmRewardOutfit(id))return FARM_REWARD_OUTFITS[id];
  return state.outfits?.includes(id)&&Object.hasOwn(FARM_SEWING_RECIPES,id)?FARM_SEWING_RECIPES[id]:null;
}
function wardrobeOperationAllowed(){
  return window.LittleFarmCanPlay?.()===true&&!!window.LittleFarmProfileUid&&farmState.phase>CLEANUP_PHASES&&
    window.LittleFarmTrainingActive!==true&&!document.querySelector("#farmLoginGate[open],.farm-visits-dialog[open]");
}
function wardrobeFurnitureInstalled(kind){
  const entry=getFarmWardrobeFurniture(kind);
  return entry?.purchased===true&&Number.isInteger(entry.position)&&houseFurnitureFits(kind,entry.position);
}
function wardrobeSetState(next,coins=farmState.coins){
  const poultry=farmState.poultry,before=poultry.wardrobe,balance=farmState.coins;
  poultry.wardrobe=next;farmState.coins=coins;
  if(!persistFarmState()){
    if(before===undefined)delete poultry.wardrobe;else poultry.wardrobe=before;
    farmState.coins=balance;return "save";
  }
  window.dispatchEvent(new Event("littlefarm-outfit-change"));
  updateFarmScreen();return "ok";
}
function wardrobeBuyBlock(kind){
  if(!farmWardrobeKind(kind)||!wardrobeOperationAllowed()||getFarmWardrobeFurniture(kind))return "unavailable";
  return farmState.coins<FARM_WARDROBE_FURNITURE[kind].price?"poor":null;
}
function purchaseWardrobeFurniture(kind){
  const block=wardrobeBuyBlock(kind);if(block)return block;
  return wardrobeSetState({...farmWardrobeState(),[kind]:{purchased:true,position:null}},
    farmState.coins-FARM_WARDROBE_FURNITURE[kind].price);
}
function purchaseEllieSewing(){
  if(!wardrobeOperationAllowed()||farmEllieSewingKnown())return "unavailable";
  if(farmState.coins<FARM_ELLIE_SEWING_PRICE)return "poor";
  return wardrobeSetState({...farmWardrobeState(),ellieSewing:true},farmState.coins-FARM_ELLIE_SEWING_PRICE);
}
function equipFarmOutfit(id){
  if(!wardrobeOperationAllowed()||!wardrobeFurnitureInstalled("wardrobe"))return "unavailable";
  const wardrobe=farmWardrobeState();
  if(id!=="auto"&&!ownsFarmRewardOutfit(id)&&!FARM_DEFAULT_OUTFITS.some(o=>o.id===id&&farmState.houseLevel>=o.level)&&
     !(typeof id==="string"&&Object.hasOwn(FARM_SEWING_RECIPES,id)&&wardrobe.outfits?.includes(id)))return "unavailable";
  const next={...wardrobe};
  if(id==="auto")delete next.equipped;else next.equipped=id;
  return next.equipped===wardrobe.equipped?"ok":wardrobeSetState(next);
}
function farmSewingBlock(id,now=Date.now()){
  if(typeof id!=="string"||!Object.hasOwn(FARM_SEWING_RECIPES,id)||!wardrobeOperationAllowed()||
    !wardrobeFurnitureInstalled("sewing"))return "unavailable";
  if(!farmSewingInSeason(FARM_SEWING_RECIPES[id],now))return "season";
  if(!wardrobeFurnitureInstalled("wardrobe"))return "wardrobeNeeded";
  if(!farmEllieSewingKnown())return "skillNeeded";
  const state=farmWardrobeState();
  if(state.outfits?.includes(id))return "crafted";
  if(state.job)return "busy";
  if((state.outfits?.length||0)>=farmWardrobeCapacity())return "full";
  return FARM_SEWING_RECIPES[id].inputs.some(([type,id,n])=>inventoryStock(type,id)<n)?"missing":null;
}
function startFarmSewing(id,now=Date.now(),random=Math.random){
  if(!Number.isSafeInteger(now)||now<=0)return "unavailable";
  const block=farmSewingBlock(id,now);if(block)return block;
  const reduction=typeof farmSewingTimeReduction==="function"?farmSewingTimeReduction():0;
  const duration=Math.round(FARM_SEWING_BASE_MS*(1-Math.min(.9,Math.max(0,reduction))));
  const readyAt=now+(globalThis.LittleFarmPracticeTimers?.duration(duration)??duration);
  if(!Number.isSafeInteger(readyAt))return "unavailable";
  const chance=typeof farmSewingThreadSaveChance==="function"?farmSewingThreadSaveChance():0;
  const itemsBefore={...farmState.poultry.items},goldBefore=farmState.goldenInventory===undefined?undefined:{...farmState.goldenInventory};
  const saved=chance>0&&random()<chance;
  if(!saved)for(const [type,thread,n] of FARM_SEWING_RECIPES[id].inputs){
    const bucket=type==="gold"?farmState.goldenInventory:farmState.poultry.items;
    bucket[thread]-=n;
    if(bucket[thread]===0)delete bucket[thread];
  }
  const result=wardrobeSetState({...farmWardrobeState(),job:{outfit:id,readyAt,ellie:true}});
  if(result!=="ok"){
    farmState.poultry.items=itemsBefore;
    if(goldBefore===undefined)delete farmState.goldenInventory;else farmState.goldenInventory=goldBefore;
  }
  return result;
}
function settleFarmSewing(now=Date.now()){
  const wardrobe=farmWardrobeState(),job=wardrobe.job;
  if(!job||!Number.isSafeInteger(now)||now<job.readyAt||!wardrobeOperationAllowed()||
    document.hidden||window.LittleFarmCanAutomate?.()!==true)return "unavailable";
  // Capacity was reserved at the debit. Never throw away a paid outfit if
  // a future rules revision reduces the wardrobe's maximum size.
  const next={...wardrobe,outfits:[...new Set([...(wardrobe.outfits||[]),job.outfit])]};
  delete next.job;
  return wardrobeSetState(next);
}
function renderFarmWardrobeShopCards(parent){
  for(const [kind,{price,art}] of Object.entries(FARM_WARDROBE_FURNITURE)){
    const card=farmCookNode(parent,"article","house-shop-card farm-cooking-shop");
    farmCookArt(card,art,"farm-cooking-shop-art");
    const info=farmCookNode(card,"div","farm-cooking-shop-info");
    farmCookNode(info,"h3","",wardrobeText(kind));farmCookNode(info,"p","",wardrobeText(kind+"Info"));
    const existing=getFarmWardrobeFurniture(kind);
    if(existing){farmCookNode(info,"strong","farm-cooking-built",wardrobeText(existing.position===null?"owned":"installed"));continue;}
    const button=farmCookButton(info,interiorText("buy",{price:farmQuantity(price)}),null);
    button.id=kind==="wardrobe"?"shopBuyWardrobe":"shopBuySewing";
    const block=wardrobeBuyBlock(kind);
    button.disabled=shopBrowseOnly()||!!block;
    const status=farmCookNode(info,"p","farm-cooking-shop-status",block?wardrobeText(block)||interiorText(block):"");
    status.setAttribute("role","status");
    bindFarmShopPurchase(button,{item:wardrobeText(kind),price},()=>{
      const result=purchaseWardrobeFurniture(kind);
      if(result==="ok"){updateSeedShop();showFarmToast(wardrobeText("owned"));}
      else status.textContent=wardrobeText(result)||interiorText(result);
    });
  }
}
let farmWardrobeDialog=null,wardrobeDialogKind=null,wardrobeMessage="",nextWardrobeRetry=0,lastSewFinished=null,wardrobeDecemberShown=false;
function closeFarmWardrobe(){if(farmWardrobeDialog?.open)farmWardrobeDialog.close();}
function openFarmWardrobe(kind){
  if(!farmWardrobeKind(kind)||!wardrobeFurnitureInstalled(kind)||!interiorCanOpen()||!houseRoom||houseRoom.hidden||housePlacing||
     document.querySelector("dialog[open]"))return false;
  if(!farmWardrobeDialog){
    farmWardrobeDialog=farmCookNode(document.body,"dialog","farm-account-dialog farm-cooking-dialog farm-wardrobe-dialog");
    farmWardrobeDialog.id="farmWardrobeDialog";farmWardrobeDialog.setAttribute("aria-labelledby","farmWardrobeTitle");
  }
  wardrobeDialogKind=kind;wardrobeMessage="";renderFarmWardrobe();farmWardrobeDialog.showModal();return true;
}
function farmOutfitName(outfit){
  if(outfit.id.startsWith("house-"))return (WARDROBE_COPY[language]||WARDROBE_COPY["pt-BR"]).reforms[outfit.stage];
  return rewardOutfitText(outfit.name)||wardrobeText(outfit.name);
}
function farmOutfitPortrait(parent,outfit){
  const fallback="assets/farm-ellie/ellie-"+outfit.stage+"-front-idle.webp";
  const image=farmCookArt(parent,fallback,"farm-wardrobe-preview");
  if(outfit.color&&typeof paintFarmOutfitPreview==="function")paintFarmOutfitPreview(image,outfit);
  return image;
}
function wardrobeActionResult(result,focusSelector){
  wardrobeMessage=result==="ok"?"":wardrobeText(result)||interiorText(result);
  renderFarmWardrobe();
  (farmWardrobeDialog.querySelector(focusSelector)||farmWardrobeDialog.querySelector(".farm-cooking-close"))?.focus({preventScroll:true});
}
function wardrobeEquipRow(list,outfit,locked=false){
  const equippedId=farmWardrobeState().equipped||"auto",equipped=equippedId===outfit.id;
  const row=farmCookNode(list,"article","farm-cooking-recipe "+(locked?"is-unavailable":"is-cookable"));
  if(outfit.id==="auto")farmCookArt(row,"assets/farm-interior/wardrobe.webp","farm-wardrobe-preview");
  else farmOutfitPortrait(row,outfit);
  const info=farmCookNode(row,"div","farm-cooking-recipe-info"),name=outfit.id==="auto"?wardrobeText("automatic"):farmOutfitName(outfit);
  farmCookNode(info,"h3","",name);
  const button=farmCookButton(row,wardrobeText(equipped?"worn":locked?"locked":"wear",{n:outfit.level}),()=>{
    wardrobeActionResult(equipFarmOutfit(outfit.id),'[data-equip-outfit="'+outfit.id+'"]');
  });
  button.dataset.equipOutfit=outfit.id;button.setAttribute("aria-label",name+" · "+button.textContent);
  button.disabled=equipped||locked;button.dataset.outfitEquipped=String(equipped);
}
function wardrobeSewRow(list,outfit,block){
  const row=farmCookNode(list,"article","farm-cooking-recipe "+(block?"is-unavailable":"is-cookable"));
  farmOutfitPortrait(row,outfit);
  const info=farmCookNode(row,"div","farm-cooking-recipe-info"),name=farmOutfitName(outfit);
  farmCookNode(info,"h3","",name);
  if(block==="season"){
    row.classList.add("wardrobe-out-of-season");
    farmCookNode(info,"p","wardrobe-season-note",wardrobeText("seasonInfo"));
  }
  const inputs=farmCookNode(info,"ul","farm-cooking-ingredients");
  for(const [kind,id,n] of outfit.inputs){
    const available=inventoryStock(kind,id),part=kind==="gold"?farmGoldItemInfo("thread","thread-white"):farmThreadItem(id);
    const elem=farmCookNode(inputs,"li",available>=n?"":"is-missing");
    farmCookArt(elem,part.art);elem.append(part.name+" "+farmQuantity(Math.min(available,n))+"/"+farmQuantity(n));
  }
  const action=wardrobeText(block==="season"?"season":block==="crafted"?"crafted":"craft");
  const button=farmCookButton(row,action,()=>{
    const result=startFarmSewing(outfit.id);
    if(result!=="ok"){wardrobeActionResult(result,'[data-sew-outfit="'+outfit.id+'"]');return;}
    closeFarmWardrobe();syncFarmWardrobeVisuals();
    houseRoom?.querySelector("#houseInteriorSewing")?.focus({preventScroll:true});
  });
  button.dataset.sewOutfit=outfit.id;button.setAttribute("aria-label",action+" · "+name);
  button.disabled=!!block;
}
function renderFarmWardrobe(now=Date.now()){
  const dialog=farmWardrobeDialog,kind=wardrobeDialogKind,state=farmWardrobeState(),job=state.job,oldScroll=dialog.querySelector(".farm-cooking-list")?.scrollTop||0;
  dialog.replaceChildren();
  const head=farmCookNode(dialog,"header","farm-cooking-heading");
  farmCookArt(head,FARM_WARDROBE_FURNITURE[kind].art,"farm-cooking-heading-art");
  const header=farmCookNode(head,"div","farm-cooking-title-wrap");
  farmCookNode(header,"h2","",wardrobeText(kind)).id="farmWardrobeTitle";
  farmCookNode(header,"p","",wardrobeText(kind+"Info"));
  const close=farmCookButton(head,"×",closeFarmWardrobe);close.classList.add("farm-cooking-close");
  close.setAttribute("aria-label",interiorText("close"));close.autofocus=true;
  const count=farmCookNode(dialog,"div","farm-wardrobe-count");
  farmCookNode(count,"strong","",wardrobeText("cap",{used:farmQuantity(state.outfits?.length||0),max:farmQuantity(farmWardrobeCapacity())}));
  if(job)farmCookNode(count,"small","",wardrobeText("reserve"));
  farmCookNode(dialog,"p","farm-cooking-status",wardrobeMessage).setAttribute("role","status");
  if(job){
    const pending=farmCookNode(dialog,"div","farm-cooking-job");
    farmOutfitPortrait(pending,FARM_SEWING_RECIPES[job.outfit]);
    const info=farmCookNode(pending,"div","");
    farmCookNode(info,"strong","",farmOutfitName(FARM_SEWING_RECIPES[job.outfit]));
    farmCookNode(info,"div","farm-cooking-job-time",wardrobeTimerText(job)).id="wardrobeTimer";
  }
  const list=farmCookNode(dialog,"section","farm-cooking-list");
  if(kind==="wardrobe"){
    farmCookNode(list,"h3","farm-wardrobe-section",wardrobeText("house"));
    wardrobeEquipRow(list,{id:"auto",stage:0});
    for(const outfit of FARM_DEFAULT_OUTFITS)wardrobeEquipRow(list,outfit,farmState.houseLevel<outfit.level);
    farmCookNode(list,"h3","farm-wardrobe-section",wardrobeText("custom"));
    if(!state.outfits?.length)farmCookNode(list,"p","farm-cooking-empty",wardrobeText("empty"));
    for(const id of state.outfits||[])wardrobeEquipRow(list,FARM_SEWING_RECIPES[id]);
    if(state.rewardOutfits?.length){
      farmCookNode(list,"h3","farm-wardrobe-section",rewardOutfitText("collection"));
      for(const id of state.rewardOutfits)if(ownsFarmRewardOutfit(id))wardrobeEquipRow(list,FARM_REWARD_OUTFITS[id]);
    }
  }else{
    const block=!wardrobeFurnitureInstalled("wardrobe")?"wardrobeNeeded":!farmEllieSewingKnown()?"skillNeeded":!job&&(state.outfits?.length||0)>=farmWardrobeCapacity()?"full":null;
    if(block)farmCookNode(list,"p","farm-cooking-status",wardrobeText(block));
    wardrobeDecemberShown=farmSewingDecember(now);
    const rows=Object.values(FARM_SEWING_RECIPES).map(outfit=>[outfit,farmSewingBlock(outfit.id,now)]);
    rows.sort((a,b)=>Number(!!a[1])-Number(!!b[1]));
    for(const [outfit,reason] of rows)wardrobeSewRow(list,outfit,reason);
  }
  list.scrollTop=oldScroll;
}
function wardrobeTimerText(job,now=Date.now()){
  return job.readyAt<=now?wardrobeText("readySync"):wardrobeText("remaining",{time:formatGrowthTime(job.readyAt-now)});
}
function syncFarmWardrobeVisuals(now=Date.now()){
  const job=farmSewingJob(),working=!!job&&job.readyAt>now;
  if(typeof houseRoom!=="undefined"&&houseRoom&&!houseRoom.hidden){
    const machine=houseRoom.querySelector("#houseInteriorSewing");
    if(machine){
      machine.classList.toggle("is-sewing",working);
      const done=!job&&lastSewFinished?.state===farmState&&lastSewFinished.until>now;
      const status=job?wardrobeTimerText(job,now):done?wardrobeText("finished"):"";
      const badge=machine.querySelector(".interior-ready"),label=wardrobeText("sewing")+(status?" · "+status:"");
      if(badge){badge.hidden=!status;if(badge.textContent!==status)badge.textContent=status;}
      if(machine.getAttribute("aria-label")!==label)machine.setAttribute("aria-label",label);
    }
  }
  if(farmWardrobeDialog?.open&&job){
    const timer=farmWardrobeDialog.querySelector("#wardrobeTimer");
    if(timer)timer.textContent=wardrobeTimerText(job,now);
  }
}
function tickFarmWardrobe(){
  const now=Date.now(),job=farmSewingJob();
  if(job?.readyAt<=now&&now>=nextWardrobeRetry&&window.LittleFarmCanAutomate?.()===true){
    const result=settleFarmSewing(now);
    if(result==="ok"){
      lastSewFinished={state:farmState,until:now+4200};
      if(farmWardrobeDialog?.open){wardrobeMessage=wardrobeText("finished");renderFarmWardrobe();}
      else if(!document.body.classList.contains("farm-interior-view"))showFarmToast(wardrobeText("finished"));
    }else if(result==="save")nextWardrobeRetry=now+5000;
  }
  if(farmWardrobeDialog?.open&&wardrobeDialogKind==="sewing"&&wardrobeDecemberShown!==farmSewingDecember(now)){
    wardrobeMessage="";renderFarmWardrobe(now);
  }
  syncFarmWardrobeVisuals(now);
}
window.addEventListener("DOMContentLoaded",()=>setInterval(tickFarmWardrobe,750));
window.addEventListener("offline",closeFarmWardrobe);
