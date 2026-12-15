/* Fishing: one bait per declared attempt, independent catch and gold rolls. */
const FARM_FISHING_MIN_LEVEL=5,FARM_ELLIE_FISHING_PRICE=3000;
const FARM_FISH_WEIGHTS=Object.freeze([["traira",50],["tilapia",20],["tuna",18],["salmon",12]]);
const FISH_MATCH_KINDS=["fish-fish","fish-worm","fish-hook","fish-algae","fish-frog","fish-old-shoe"];
const FARM_FISHING_MATCH={kinds:FISH_MATCH_KINDS,weights:[27,16,16,16,15,10],goal:9,danger:"fish-old-shoe",copy:farmFishingText};
const FARM_FISHING_COPY={
  es:{
    "title":"Pesca",
    "fish":"Pez",
    "worm":"Lombriz",
    "hook":"Anzuelo",
    "algae":"Algas",
    "frog":"Rana",
    "old-shoe":"Zapato viejo",
    "button":"Pescar",
    "start":"Combina 9 piezas de pez. Si combinas 3 zapatos viejos, termina el intento.",
    "goal":"Combina piezas de pez",
    "warn":"Usas una lombriz por intento. No combines 3 zapatos viejos.",
    "back":"Volver a la granja",
    "retry":"Volver a pescar",
    "level":"La pesca se desbloquea en el nivel 5.",
    "bait":"Necesitas una lombriz. Consigue más en un criadero de lombrices.",
    "space":"Deja un espacio libre en el inventario para el pez.",
    "dry":"El río está seco o congelado.",
    "river":"Busca un tramo de río en tu terreno.",
    "success":"¡Has pescado un pez!",
    "bad":"¡Has pescado un zapato!",
    "lost":"¡El pez se escapó!",
    "fail":"No se pudo guardar la captura.",
    "found":"{name} se guardó en tu inventario.",
    "used":"Se usó 1 lombriz.",
    "saved":"No se gastó la lombriz.",
    "ellie":"Pescadora",
    "blurb":"Mientras estás en línea, Ellie va al río a pescar. Espera entre 5 y 10 minutos antes de la primera captura y entre capturas. Necesita una lombriz y un espacio libre. No pesca si llueve, nieva o el río está seco.",
    "buy":"Aprender por 3.000 monedas",
    "pause":"Pausar pesca",
    "resume":"Reanudar pesca",
    "active":"Pesca activada",
    "paused":"Pesca en pausa",
    "poor":"No tienes suficientes monedas.",
    "ellieCatch":"¡Ellie ha pescado {name}!"
  },
  ja:{
    "title":"釣り",
    "fish":"魚",
    "worm":"ミミズ",
    "hook":"釣り針",
    "algae":"水草",
    "frog":"カエル",
    "old-shoe":"古い靴",
    "button":"釣る",
    "start":"魚のピースを9個そろえてください。古い靴を3個そろえると失敗になります。",
    "goal":"魚のピースをそろえる",
    "warn":"1回につきミミズを1匹使います。古い靴を3個そろえないでください。",
    "back":"農場に戻る",
    "retry":"もう一度釣る",
    "level":"釣りはレベル5で解放されます。",
    "bait":"ミミズが1匹必要です。ミミズの飼育場で増やせます。",
    "space":"魚を入れるために持ち物を1枠空けてください。",
    "dry":"川が干上がっているか凍っています。",
    "river":"自分の土地にある川を探してください。",
    "success":"魚が釣れました！",
    "bad":"靴が釣れてしまいました！",
    "lost":"魚に逃げられました！",
    "fail":"釣果を保存できませんでした。",
    "found":"{name}を持ち物に入れました。",
    "used":"ミミズを1匹使いました。",
    "saved":"ミミズは消費していません。",
    "ellie":"釣り",
    "blurb":"オンライン中、エリーが川で釣りをします。初回も以降も1匹釣るまで5～10分かかり、ミミズ1匹と持ち物の空きが必要です。雨や雪の日、川が干上がっているときは釣りをしません。",
    "buy":"3,000コインで習得",
    "pause":"釣りを一時停止",
    "resume":"釣りを再開",
    "active":"釣りを有効にしました",
    "paused":"釣りを一時停止しました",
    "poor":"コインが足りません。",
    "ellieCatch":"エリーが{name}を釣りました！"
  },
  "pt-BR":{
    title:"Pesca",fish:"Peixe",worm:"Minhoca",hook:"Anzol",algae:"Alga",frog:"Sapo","old-shoe":"Sapato velho",button:"Pescar",start:"Combine 9 peças de peixe. Juntar 3 sapatos velhos encerra a tentativa.",
    goal:"Junte peças de peixe",warn:"Uma minhoca por tentativa. Não junte 3 sapatos velhos.",back:"Voltar à fazenda",retry:"Pescar de novo",
    level:"A pesca libera no nível 5.",bait:"Você precisa de uma minhoca. Use o Criadouro de minhocas para conseguir mais.",space:"Deixe um espaço livre no inventário para o peixe.",dry:"Este rio está seco ou congelado.",river:"Encontre um trecho de rio no seu terreno.",
    success:"Peixe no anzol!",bad:"Você pescou um sapato!",lost:"O peixe escapou!",fail:"A pesca não foi salva.",found:"{name} foi para o inventário.",used:"1 minhoca usada.",saved:"Você não gastou a minhoca.",
    ellie:"Pescadora",blurb:"Quando você está online, a Ellie vai ao rio pescar. Ela espera de 5 a 10 minutos antes da primeira pesca e entre pescas, e precisa de uma minhoca e um espaço livre. Ela não pesca na chuva, na neve ou com o rio seco.",
    buy:"Aprender por 3.000 moedas",pause:"Pausar pesca",resume:"Retomar pesca",active:"Pesca ativa",paused:"Pesca pausada",poor:"Faltam moedas.",ellieCatch:"Ellie pescou {name}!"
  },
  en:{
    title:"Fishing",fish:"Fish",worm:"Worm",hook:"Hook",algae:"Algae",frog:"Frog","old-shoe":"Old shoe",button:"Fish",start:"Match 9 fish pieces. Matching 3 old shoes ends the attempt.",
    goal:"Match fish pieces",warn:"One worm per attempt. Don't match 3 old shoes.",back:"Back to the farm",retry:"Fish again",
    level:"Fishing unlocks at level 5.",bait:"You need a worm. Use a Worm Farm to get more.",space:"Keep an inventory slot open for the fish.",dry:"This river is dry or frozen.",river:"Find a section of river on your land.",
    success:"You caught a fish!",bad:"You caught a shoe!",lost:"The fish got away!",fail:"The catch couldn't be saved.",found:"{name} went into your inventory.",used:"1 worm used.",saved:"You saved your worm.",
    ellie:"Angler",blurb:"While you're online, Ellie heads to the river to fish. She waits 5–10 minutes before the first catch and between catches, and needs a worm and a free slot. She doesn't fish when it rains or snows, or when the river is dry.",
    buy:"Learn for 3,000 coins",pause:"Pause fishing",resume:"Resume fishing",active:"Fishing enabled",paused:"Fishing paused",poor:"Not enough coins.",ellieCatch:"Ellie caught {name}!"
  },
  zh:{
    title:"钓鱼",fish:"鱼",worm:"蚯蚓",hook:"鱼钩",algae:"水藻",frog:"青蛙","old-shoe":"旧鞋",button:"钓鱼",start:"消除 9 个鱼棋子。消除 3 只旧鞋会结束本次钓鱼。",
    goal:"消除鱼棋子",warn:"每次消耗一条蚯蚓，不要消除 3 只旧鞋。",back:"返回农场",retry:"再钓一次",
    level:"5 级解锁钓鱼。",bait:"需要蚯蚓。可在蚯蚓养殖箱获得。",space:"请留一个背包空位。",dry:"河流已干涸或结冰。",river:"请在已解锁土地上找一处水域。",
    success:"钓到鱼了！",bad:"钓到了一只鞋！",lost:"鱼逃走了！",fail:"保存失败。",found:"{name}已放入背包。",used:"已使用 1 条蚯蚓。",saved:"这次没有消耗蚯蚓。",
    ellie:"钓鱼能手",blurb:"在线时，艾莉会自行到河边钓鱼。首次钓鱼前和每次钓鱼之间都要等待 5 到 10 分钟，并且需要蚯蚓和背包空位。下雨、下雪或河床干涸时不钓鱼。",
    buy:"花费 3000 金币学习",pause:"暂停钓鱼",resume:"恢复钓鱼",active:"钓鱼已启用",paused:"钓鱼已暂停",poor:"金币不足。",ellieCatch:"艾莉钓到了{name}！"
  },
    es: {
      "title": "Pesca",
      "fish": "Pez",
      "worm": "Lombriz",
      "hook": "Anzuelo",
      "algae": "Alga",
      "frog": "Rana",
      "old-shoe": "Zapato viejo",
      "button": "Pescar",
      "start": "Combina 9 fichas de pez. Si juntas 3 zapatos viejos, termina el intento.",
      "goal": "Combina fichas de pez",
      "warn": "Una lombriz por intento. No juntes 3 zapatos viejos.",
      "back": "Volver a la granja",
      "retry": "Volver a pescar",
      "level": "La pesca se desbloquea en el nivel 5.",
      "bait": "Necesitas una lombriz. Usa el criadero de lombrices para conseguir más.",
      "space": "Deja un espacio libre en el inventario para el pez.",
      "dry": "Este río está seco o congelado.",
      "river": "Busca un tramo del río en tu terreno.",
      "success": "¡Un pez picó!",
      "bad": "¡Pescaste un zapato!",
      "lost": "¡Se escapó el pez!",
      "fail": "No se pudo guardar la pesca.",
      "found": "Se añadió {name} al inventario.",
      "used": "Usaste 1 lombriz.",
      "saved": "No gastaste la lombriz.",
      "ellie": "Pescadora",
      "blurb": "Mientras estás en el juego, Ellie va al río a pescar. Espera de 5 a 10 minutos antes de pescar por primera vez y entre capturas. Necesita una lombriz y un espacio libre. No pesca con lluvia, nieve ni con el río seco.",
      "buy": "Aprender por 3000 monedas",
      "pause": "Pausar pesca",
      "resume": "Reanudar pesca",
      "active": "Pesca activa",
      "paused": "Pesca en pausa",
      "poor": "No tienes suficientes monedas.",
      "ellieCatch": "¡Ellie pescó {name}!"
    },
    ja: {
      "title": "釣り",
      "fish": "魚",
      "worm": "ミミズ",
      "hook": "釣り針",
      "algae": "水草",
      "frog": "カエル",
      "old-shoe": "古い靴",
      "button": "釣る",
      "start": "魚のピースを9個そろえよう。古い靴を3個そろえると失敗になります。",
      "goal": "魚のピースをそろえる",
      "warn": "1回につきミミズ1匹を使います。古い靴を3個そろえないように。",
      "back": "農場へ戻る",
      "retry": "もう一度釣る",
      "level": "レベル5で釣りが解放されます。",
      "bait": "ミミズが必要です。ミミズ飼育箱で増やしましょう。",
      "space": "魚を入れるため、持ち物に空きを1枠作ってください。",
      "dry": "川が干上がっているか、凍っています。",
      "river": "自分の土地にある川を探してください。",
      "success": "魚が釣れた！",
      "bad": "靴が釣れた！",
      "lost": "魚が逃げた！",
      "fail": "釣果を保存できませんでした。",
      "found": "「{name}」を持ち物に入れました。",
      "used": "ミミズを1匹使いました。",
      "saved": "ミミズは消費されませんでした。",
      "ellie": "釣り名人",
      "blurb": "プレイ中、エリーは川で釣りをします。最初の釣りまでと釣果の間隔は5〜10分です。ミミズ1匹と空き1枠が必要で、雨や雪のときや川が干上がっているときは釣りをしません。",
      "buy": "3000コインで習得",
      "pause": "釣りを一時停止",
      "resume": "釣りを再開",
      "active": "釣りは有効です",
      "paused": "釣りは一時停止中",
      "poor": "コインが足りません。",
      "ellieCatch": "エリーが「{name}」を釣りました！"
    }
};
function farmFishingText(key,values={}){
  return (FARM_FISHING_COPY[language]||FARM_FISHING_COPY["pt-BR"])[key]?.replace(/\{(\w+)\}/g,(_,name)=>values[name]??"")||"";
}
function fishMatchArt(type){
  return "assets/farm-fishing/"+type.slice(5)+".webp"+(type==="fish-fish"||type==="fish-worm"?"?v=painted-3":"");
}
function rollFarmFish(rng=Math.random){
  let roll=rng()*100;
  for(const [id,weight] of FARM_FISH_WEIGHTS)if((roll-=weight)<0)return id;
  return "salmon";
}
function farmFishingWeather(){return farmScreen.dataset.weather||"sun";}
function farmFishingWeatherBlocked(weather,automatic=false){
  return weather==="snow"||weather==="heat"||(automatic&&weather==="rain");
}
function farmFishingBlock(spot,automatic=false,weather=farmFishingWeather()){
  if(levelFromXp(farmState.xp)<FARM_FISHING_MIN_LEVEL)return "level";
  if(!spot)return "river";
  if(farmFishingWeatherBlocked(weather,automatic))return "dry";
  if(!(farmState.poultry?.items?.worm>0))return "bait";
  if(inventoryFree()<1)return "space";
  return null;
}
function farmFishingCanPlay(){
  return farmCookingCanPlay()&&farmState.phase>CLEANUP_PHASES&&!!window.LittleFarmProfileUid&&
    !document.body.classList.contains("farm-interior-view")&&window.LittleFarmTrainingActive!==true;
}
function farmFishingOdds(id){return typeof farmSkillRoll==="function"&&farmSkillRoll(id);}
function getFarmFishName(id,gold){
  return gold?farmGoldItemInfo("fish",id).name:farmFishItem(id).name;
}
function fishAttempt(spotId){
  if(!farmFishingCanPlay()||!puzzleScreen.classList.contains("screen-hidden"))return false;
  const spot=window.LittleFarmWorld?.fishingSpots()?.find(s=>s.id===spotId);
  const blocked=farmFishingBlock(spot);
  if(blocked){showFarmToast(farmFishingText(blocked));return false;}
  const stock=farmState.poultry.items;
  stock.worm--;
  if(!persistFarmState()){stock.worm++;showFarmToast(farmFishingText("fail"));return false;}
  closeOtherMenus();pendingPlant=null;pendingHarvest=null;pendingCleanupDebris=null;pendingPlotClean=null;farmReward=null;
  pendingFishing={spotId,state:farmState,uid:window.LittleFarmProfileUid};
  gameMode="fish";
  farmScreen.classList.add("screen-hidden");puzzleScreen.classList.remove("screen-hidden");document.body.classList.remove("farm-view");
  createBoard();startMusic();return true;
}
function fishAttemptCurrent(attempt){
  return !!attempt&&attempt.state===farmState&&attempt.uid===window.LittleFarmProfileUid&&window.LittleFarmCanPlay?.()===true;
}
function settleFishAttempt(attempt,won,reason="moves"){
  if(!fishAttemptCurrent(attempt)||attempt.result)return attempt?.result||null;
  if(won&&(farmFishingWeatherBlocked(farmFishingWeather())||
       (typeof FarmWeather!=="undefined"&&farmFishingWeatherBlocked(FarmWeather.kindAt(Date.now()))))){
    won=false;reason="dry";
  }
  const stock=farmState.poultry.items;
  const id=won?rollFarmFish():null,gold=!!id&&rollFarmGold(1)>0;
  const spare=farmFishingOdds(won?"fishBaitWin":"fishBaitLoss");
  const priorWorm=stock.worm,priorFish=id?stock[id]:undefined,goldKey=id?farmGoldKey("fish",id):null;
  const priorGold=farmState.goldenInventory?.[goldKey],previousGoldInventory=farmState.goldenInventory;
  const rollback=()=>{
    stock.worm=priorWorm;
    if(id){if(priorFish===undefined)delete stock[id];else stock[id]=priorFish;}
    if(gold){
      if(!previousGoldInventory)farmState.goldenInventory=previousGoldInventory;
      else if(priorGold===undefined)delete previousGoldInventory[goldKey];else previousGoldInventory[goldKey]=priorGold;
    }
  };
  const changes=[];
  if(spare)changes.push(["worm","worm",1]);
  if(id)changes.push([gold?"gold":"fish",gold?goldKey:id,1]);
  if(changes.length){
    if(!inventoryCanApply(changes)||changes.some(([kind,id])=>inventoryStock(kind,id)>=Number.MAX_SAFE_INTEGER))return attempt.result={key:"space",won:false,spare:false};
    if(spare)stock.worm++;
    if(id)creditFarmOutput("fish",id,1,Number(gold),stock,id);
    if(!persistFarmState()){rollback();return attempt.result={key:"fail",won:false,spare:false};}
  }
  return attempt.result={key:won?"success":reason==="old-shoe"?"bad":reason==="dry"?"dry":"lost",won,spare,id,gold};
}
function renderFishingResult(outcome){
  if(!outcome)return;
  const title=outcome.key==="space"?"fail":outcome.key;
  document.getElementById("resultTitle").textContent=farmFishingText(title);
  const detail=outcome.id?farmFishingText("found",{name:getFarmFishName(outcome.id,outcome.gold)}):outcome.key==="space"?farmFishingText("space"):"";
  document.getElementById("resultText").textContent=[detail,farmFishingText(outcome.spare?"saved":"used")].filter(Boolean).join(" ");
  document.getElementById("playAgain").textContent=farmFishingText(outcome.won?"back":"retry");
  document.getElementById("goFarmLabel").textContent=farmFishingText("back");
  const retry=document.getElementById("playAgain");
  if(!outcome.won)retry.disabled=!!farmFishingBlock(window.LittleFarmWorld?.fishingSpots()?.find(s=>s.id===pendingFishing?.spotId));
  if(outcome.id)document.querySelector("#resultArt img")?.setAttribute("src",farmFishItem(outcome.id).art.replace(".webp",outcome.gold?"-gold.webp":".webp"));
}
function leaveFishAttempt(){
  if(gameMode!=="fish")return;
  if(!pendingFishing?.result)settleFishAttempt(pendingFishing,false,"quit");
  pendingFishing=null;gameMode="cleanup";quitRun=true;boardRunId++;busy=false;
}
function retryFishAttempt(){
  if(gameMode!=="fish")return false;
  const spot=pendingFishing?.spotId;
  returnToFarm();
  return spot?fishAttempt(spot):false;
}
// A spot belongs to one connected owned water area, with an accessible bank.
function farmFishingSpots(tiles,cols,rows,owned,anchor){
  const checked=new Set(),spots=[],neighbors=i=>{
    const x=i%cols,y=Math.floor(i/cols);
    return [x?i-1:-1,x<cols-1?i+1:-1,y?i-cols:-1,y<rows-1?i+cols:-1].filter(n=>n>=0);
  },waterNeighbors=i=>{
    const x=i%cols,y=Math.floor(i/cols);
    return [...neighbors(i),...(x&&y?[i-cols-1]:[]),...(x<cols-1&&y?[i-cols+1]:[]),
      ...(x&&y<rows-1?[i+cols-1]:[]),...(x<cols-1&&y<rows-1?[i+cols+1]:[])];
  },isOwned=i=>owned(i%cols+.5,Math.floor(i/cols)+.5);
  for(let i=0;i<tiles.length;i++){
    if(tiles[i]!=="water_tile"||checked.has(i)||!isOwned(i))continue;
    const stack=[i],banks=[];checked.add(i);
    for(let head=0;head<stack.length;head++){
      const tile=stack[head],x=tile%cols,y=Math.floor(tile/cols);
      for(const n of waterNeighbors(tile)){
        if(!checked.has(n)&&tiles[n]==="water_tile"&&isOwned(n)){checked.add(n);stack.push(n);}
      }
      for(const n of neighbors(tile)){
        if(!isOwned(n)||tiles[n]==="water_tile")continue;
        const bx=n%cols+.5,by=Math.floor(n/cols)+.5;
        const distance=(bx-anchor.x)**2+(by-anchor.y)**2;
        banks.push({x,y,bx,by,distance});
      }
    }
    if(!banks.length)continue;
    banks.sort((a,b)=>a.distance-b.distance);
    const bank=banks[0];
    spots.push({id:String(i),...bank,banks:banks.filter((b,j)=>j<20)});
  }
  return spots;
}
function mountFarmFishingMap(workspace,screen,suppressClick=()=>false){
  const layer=document.createElement("div");layer.className="farm-fishing-spots";workspace.append(layer);
  let key="";
  return (spots,cols,rows)=>{
    const next=JSON.stringify([spots.map(({id,x,y})=>[id,x,y]),cols,rows,language,farmState.phase>CLEANUP_PHASES]);
    if(next===key)return;
    key=next;layer.replaceChildren();
    if(farmState.phase<=CLEANUP_PHASES)return;
    for(const {id,x,y} of spots){
      const btn=document.createElement("button");btn.type="button";btn.className="farm-fish-spot";btn.dataset.fishingSpot=id;
      btn.style.left=((x+.5)*100/cols)+"%";btn.style.top=((y+.5)*100/rows)+"%";
      const icon=document.createElement("img");icon.src=fishMatchArt("fish-hook");icon.alt="";
      btn.append(icon,farmFishingText("button"));
      btn.addEventListener("click",()=>{if(!screen.classList.contains("is-world-editing")&&!suppressClick())fishAttempt(id);});
      layer.append(btn);
    }
  };
}
function setEllieFishing(enable,now=Date.now()){
  if(!farmFishingCanPlay()||levelFromXp(farmState.xp)<FARM_FISHING_MIN_LEVEL)return false;
  const poultry=farmState.poultry,config=poultry.fishing,coins=farmState.coins;
  if(!config&&(!enable||coins<FARM_ELLIE_FISHING_PRICE))return false;
  if(!config)farmState.coins-=FARM_ELLIE_FISHING_PRICE;
  const schedule=config?normalizeEllieFishing(config,now):
    {nextAt:now+rollEllieFishingDelay(),cadence:FARM_ELLIE_FISHING_CADENCE};
  poultry.fishing={...schedule,enabled:enable===true};
  if(!persistFarmState()){
    if(config)poultry.fishing=config;else delete poultry.fishing;
    farmState.coins=coins;return false;
  }
  updateFarmScreen();return true;
}
function ellieFishingReady(config,now){
  return config?.enabled===true&&config.cadence===FARM_ELLIE_FISHING_CADENCE&&
    Number.isSafeInteger(config.nextAt)&&config.nextAt>0&&config.nextAt<=now;
}
const FARM_ELLIE_FISHING_APPROACH_MS=60_000;
// The lead is only for walking to shore; catches always use the zero-lead validation.
function planEllieFishing(spots,now=Date.now(),leadMs=0){
  const cfg=farmState.poultry?.fishing;
  const presentationLead=Math.min(FARM_ELLIE_FISHING_APPROACH_MS,Math.max(0,Number(leadMs)||0));
  if(!ellieFishingReady(cfg,now+presentationLead)||!farmFishingCanPlay()||document.hidden||window.LittleFarmCanAutomate?.()===false||
     !puzzleScreen.classList.contains("screen-hidden")||
     document.querySelector("dialog[open], .overlay.show, #seedShop.show, #farmInventory.show"))return null;
  return spots?.length&&!farmFishingBlock(spots[0],true)?spots:null;
}
// No save here: both the live and offline callers commit in one transaction.
function produceEllieFish(spot,now,weather=farmFishingWeather()){
  const poultry=farmState.poultry,config=poultry.fishing,stock=poultry.items;
  if(!ellieFishingReady(config,now)||farmFishingBlock(spot,true,weather))return null;
  const id=rollFarmFish(),gold=rollFarmGold(1)>0;
  if(!farmCanStoreOutput("fish",id,1,Number(gold)))return null;
  if(!farmFishingOdds("fishBaitWin"))stock.worm--;
  creditFarmOutput("fish",id,1,Number(gold),stock,id);
  poultry.fishing={...config,nextAt:now+rollEllieFishingDelay()};
  return {id,gold};
}
function stepEllieFishing(spot,now=Date.now()){
  if(!spot||!planEllieFishing([spot],now))return false;
  const poultry=farmState.poultry,priorConfig=poultry.fishing,priorStock={...poultry.items},priorGold=farmState.goldenInventory?{...farmState.goldenInventory}:farmState.goldenInventory;
  const caught=produceEllieFish(spot,now);
  if(!caught)return false;
  if(!persistFarmState()){
    poultry.fishing=priorConfig;poultry.items=priorStock;farmState.goldenInventory=priorGold;
    return false;
  }
  updateFarmScreen();showFarmToast(farmFishingText("ellieCatch",{name:getFarmFishName(caught.id,caught.gold)}));
  return caught;
}
function mountEllieFishingSkills(panel){
  let shape="";
  return (force=false)=>{
    const cfg=farmState.poultry?.fishing;
    const locked=levelFromXp(farmState.xp)<FARM_FISHING_MIN_LEVEL;
    const affordable=farmState.coins>=FARM_ELLIE_FISHING_PRICE;
    const next=JSON.stringify([language,locked,affordable,cfg?.enabled,cfg?.afk,farmState.coins>=FARM_ELLIE_FISH_AFK_PRICE]);
    if(!force&&next===shape)return;
    shape=next;panel.replaceChildren();
    const heading=farmCookNode(panel,"div","farm-ellie-cook-heading");
    farmCookArt(heading,fishMatchArt("fish-hook"));
    farmCookNode(heading,"h3","",farmFishingText("ellie"));
    farmCookNode(panel,"p","",farmFishingText("blurb"));
    const status=farmCookNode(panel,"p","",farmFishingText(locked?"level":cfg?cfg.enabled?"active":"paused":affordable?"":"poor"));
    status.setAttribute("role","status");
    const action=farmCookButton(panel,farmFishingText(cfg?cfg.enabled?"pause":"resume":"buy"),null);
    action.id=cfg?"farmEllieFishToggle":"farmEllieFishBuy";action.disabled=locked||(!cfg&&!affordable);
    const apply=()=>{
      if(!setEllieFishing(cfg?!cfg.enabled:true))status.textContent=farmFishingText("fail");
      else shape="";
    };
    if(cfg)action.addEventListener("click",apply);
    else bindFarmShopPurchase(action,{item:farmFishingText("ellie"),price:FARM_ELLIE_FISHING_PRICE},apply);
    if(cfg)mountEllieGatherAfkOffer(panel,"fishing",()=>{shape="";},status);
  };
}
