/* Ellie can alternate river and compost errands; AFK rolls are reconciled on return. */
const FARM_ELLIE_WORM_PRICE=8000,FARM_ELLIE_WORM_AFK_PRICE=10000,FARM_ELLIE_FISH_AFK_PRICE=15000;
const FARM_ELLIE_GATHER_COPY={
  "pt-BR":{
    worm:"Criadora de minhocas",wormAfk:"Criadora de minhocas AFK",fishAfk:"Pesca AFK",
    intro:"Ellie só inicia um lote se não houver nenhuma minhoca no inventário. Ela usa uma unidade da fruta ou do legume comum que você tem em maior quantidade e recolhe as 10 minhocas quando estiverem prontas e houver espaço.",
    wormAway:"Ao voltar ao jogo, receba as minhocas que a Ellie preparou em até 8 horas. Mesmo offline, ela só inicia um lote com zero minhocas no inventário e espera se faltar espaço.",
    fishAway:"Ao voltar ao jogo, receba as pescarias de até 8 horas. A Ellie mantém o intervalo de 5 a 10 minutos, precisa de minhocas e espaço e não pesca na chuva, na neve ou em seca.",
    buy:"Aprender por {price} moedas",level:"Libera no nível 5.",active:"Criação ativa.",paused:"Criação pausada.",pause:"Pausar criação",resume:"Retomar criação",
    learned:"Habilidade aprendida",noBuilding:"Construa o Criadouro de minhocas na loja para a Ellie começar.",waiting:"A Ellie aguarda frutas, legumes ou espaço no inventário.",stocked:"A Ellie espera acabar o estoque de minhocas antes de começar outro lote.",
    started:"Ellie colocou {food} no criadouro.",collected:"Ellie guardou 10 minhocas.",away:"Enquanto você estava fora, Ellie guardou {worms} minhocas e {fish} peixes."
  },
  en:{
    worm:"Worm Keeper",wormAfk:"AFK Worm Keeper",fishAfk:"AFK Fishing",
    intro:"Ellie starts a batch only when you have no worms in your inventory. She uses one of your most abundant regular fruit or vegetable and stores the 10 worms when ready if there’s room.",
    wormAway:"When you return, Ellie catches up on up to 8 hours of worm raising. Even offline, she only starts a batch at zero worms and waits if there is no inventory room.",
    fishAway:"When you return, Ellie catches up on up to 8 hours of fishing. She still waits 5–10 minutes between catches, needs worms and room, and stops during rain, snow or drought.",
    buy:"Learn for {price} coins",level:"Unlocks at level 5.",active:"Worm raising enabled.",paused:"Worm raising paused.",pause:"Pause raising worms",resume:"Resume raising worms",
    learned:"Skill learned",noBuilding:"Build a Worm Farm in the shop before Ellie can start.",waiting:"Ellie is waiting for produce or inventory room.",stocked:"Ellie waits until you run out of worms before starting another batch.",
    started:"Ellie added {food} to the worm farm.",collected:"Ellie stored 10 worms.",away:"While you were away, Ellie stored {worms} worms and {fish} fish."
  },
  zh:{
    worm:"蚯蚓养殖员",wormAfk:"离线养殖蚯蚓",fishAfk:"离线钓鱼",
    intro:"只有背包里没有蚯蚓时，艾莉才会开始新一批。她使用一份数量最多的普通水果或蔬菜，并在成熟且背包有空间时收取 10 条蚯蚓。",
    wormAway:"返回游戏时，艾莉可以补做最多 8 小时的蚯蚓养殖。离线时她也只在背包里没有蚯蚓时开始新一批，没有空间时会等待。",
    fishAway:"返回游戏时，艾莉可以补做最多 8 小时的钓鱼。每次仍间隔 5 到 10 分钟，需要蚯蚓和背包空位，且下雨、下雪或干旱时不会钓鱼。",
    buy:"花费 {price} 金币学习",level:"5 级解锁。",active:"养殖已启用。",paused:"养殖已暂停。",pause:"暂停养殖",resume:"继续养殖",
    learned:"已学习",noBuilding:"请先在商店建造蚯蚓养殖箱。",waiting:"艾莉正在等待食材或背包空间。",stocked:"艾莉会等背包里的蚯蚓用完，再开始下一批。",
    started:"艾莉把{food}放入养殖箱。",collected:"艾莉已存放 10 条蚯蚓。",away:"离线期间艾莉收集了 {worms} 条蚯蚓和 {fish} 条鱼。"
  },
    es: {
      "worm": "Criadora de lombrices",
      "wormAfk": "Cría de lombrices sin conexión",
      "fishAfk": "Pesca sin conexión",
      "intro": "Ellie solo empieza una tanda si no tienes lombrices en el inventario. Usa una unidad de la fruta o verdura normal que más tengas. Recoge las 10 lombrices cuando están listas, si hay espacio.",
      "wormAway": "Al volver, recibirás hasta 8 horas de cría. Sin conexión también empieza solo cuando no quedan lombrices y espera si no hay espacio.",
      "fishAway": "Al volver, recibirás hasta 8 horas de pesca. Ellie espera entre 5 y 10 minutos por captura, necesita lombrices y espacio, y no pesca con lluvia, nieve ni sequía.",
      "buy": "Aprender por {price} monedas",
      "level": "Se desbloquea en el nivel 5.",
      "active": "Cría activa.",
      "paused": "Cría en pausa.",
      "pause": "Pausar cría",
      "resume": "Reanudar cría",
      "learned": "Habilidad aprendida",
      "noBuilding": "Construye un criadero de lombrices en la tienda para que Ellie pueda empezar.",
      "waiting": "Ellie está esperando frutas, verduras o espacio en el inventario.",
      "stocked": "Ellie espera a que se acaben las lombrices para iniciar otra tanda.",
      "started": "Ellie puso {food} en el criadero.",
      "collected": "Ellie guardó 10 lombrices.",
      "away": "Mientras no estabas, Ellie guardó {worms} lombrices y {fish} peces."
    },
    ja: {
      "worm": "ミミズ飼育係",
      "wormAfk": "オフライン飼育",
      "fishAfk": "オフライン釣り",
      "intro": "エリーは持ち物にミミズが1匹もいないときだけ飼育を始めます。最も多く持っている通常の果物か野菜を1個使い、ミミズ10匹が育ったら空きがあるときに回収します。",
      "wormAway": "ゲームに戻ると最大8時間分のミミズを受け取れます。オフラインでもミミズが0匹のときだけ飼育を始め、空きがなければ待ちます。",
      "fishAway": "ゲームに戻ると最大8時間分の釣果を受け取れます。間隔は5〜10分で、ミミズと空きが必要です。雨・雪・干ばつのときは釣りをしません。",
      "buy": "{price}コインで習得",
      "level": "レベル5で解放されます。",
      "active": "飼育中。",
      "paused": "飼育は一時停止中。",
      "pause": "飼育を一時停止",
      "resume": "飼育を再開",
      "learned": "習得済み",
      "noBuilding": "エリーが飼育を始められるように、ショップでミミズ飼育箱を建ててください。",
      "waiting": "エリーは果物、野菜、または持ち物の空きを待っています。",
      "stocked": "エリーはミミズを使い切るまで次の飼育を始めません。",
      "started": "エリーが「{food}」を飼育箱に入れました。",
      "collected": "エリーがミミズを10匹しまいました。",
      "away": "留守の間にエリーがミミズを{worms}匹、魚を{fish}匹しまいました。"
    }
};
function ellieGatherText(key,values={}){
  return (FARM_ELLIE_GATHER_COPY[language]||FARM_ELLIE_GATHER_COPY["pt-BR"])[key].replace(/\{(\w+)\}/g,(_,key)=>values[key]??"");
}
function hasEllieGatherAfk(state=farmState){return !!(state.poultry?.wormRaising?.afk||state.poultry?.fishing?.afk);}
function setEllieWormRaising(enabled){
  if(!farmFishingCanPlay()||levelFromXp(farmState.xp)<FARM_FISHING_MIN_LEVEL)return false;
  const poultry=farmState.poultry,prior=poultry.wormRaising,coins=farmState.coins;
  if(!prior&&(!enabled||coins<FARM_ELLIE_WORM_PRICE))return false;
  if(!prior)farmState.coins-=FARM_ELLIE_WORM_PRICE;
  poultry.wormRaising={...prior,enabled:enabled===true};
  if(!persistFarmState()){
    if(prior)poultry.wormRaising=prior;else delete poultry.wormRaising;
    farmState.coins=coins;return false;
  }
  updateFarmScreen();return true;
}
function purchaseEllieGatherAfk(key,now=Date.now()){
  if(key!=="wormRaising"&&key!=="fishing")return false;
  const price=key==="wormRaising"?FARM_ELLIE_WORM_AFK_PRICE:FARM_ELLIE_FISH_AFK_PRICE;
  const poultry=farmState.poultry,prior=poultry[key],coins=farmState.coins,at=poultry.ellieGatherAt;
  if(!farmFishingCanPlay()||levelFromXp(farmState.xp)<FARM_FISHING_MIN_LEVEL||!prior||prior.afk||coins<price)return false;
  poultry[key]={...prior,afk:true};poultry.ellieGatherAt=Math.max(at||0,now);farmState.coins-=price;
  if(!persistFarmState()){
    poultry[key]=prior;farmState.coins=coins;
    if(at===undefined)delete poultry.ellieGatherAt;else poultry.ellieGatherAt=at;
    return false;
  }
  updateFarmScreen();return true;
}
function bestEllieWormFood(){
  let best=null,most=0;
  for(const [id,amount] of Object.entries(farmState.harvestInventory||{})){
    if(!Number.isSafeInteger(amount)||amount<1||!Object.hasOwn(CROP_BY_ID,id)||!wormFarmFood(CROP_BY_ID[id]))continue;
    if(amount>most||(amount===most&&id<best)){best=id;most=amount;}
  }
  return best;
}
function ellieWormAction(now=Date.now()){
  const {poultry}=farmState;
  const previous=poultry.wormJob;
  if(!poultry.wormRaising?.enabled||!wormFarmAccessible())return null;
  // An enabled keeper treats every batch in this building as available to collect.
  if(previous)return wormFarmCollectBlock(now)?null:{kind:"worm-collect",previous};
  // A ready batch is collected above; only new batches wait for the stock to run out.
  if((poultry.items?.worm??0)!==0)return null;
  const id=bestEllieWormFood();
  return id&&inventoryCanApply([["produce",id,-1],["worm","worm",FARM_WORM_BATCH]])?
    {kind:"worm-start",id}:null;
}
function planEllieWorms(footprint,now=Date.now()){
  if(!footprint||!farmFishingCanPlay()||document.hidden||window.LittleFarmCanAutomate?.()===false||
      !puzzleScreen.classList.contains("screen-hidden")||
      document.querySelector("dialog[open],.overlay.show,#seedShop.show,#farmInventory.show"))return null;
  return ellieWormAction(now);
}
function stepEllieWorms(footprint,now=Date.now()){
  const task=planEllieWorms(footprint,now);
  if(!task)return "waiting";
  const {poultry}=farmState,priorJob=poultry.wormJob,priorWorms=poultry.items.worm,
    priorFood=task.id?farmState.harvestInventory[task.id]:undefined;
  const collecting=task.kind==="worm-collect";
  const result=collecting?collectWormFarmJob(now):startWormFarmJob(task.id,now,true);
  if(result!=="ok")return result;
  if(!persistFarmState()){
    if(priorJob)poultry.wormJob=priorJob;else delete poultry.wormJob;
    if(priorWorms===undefined)delete poultry.items.worm;else poultry.items.worm=priorWorms;
    if(task.id)farmState.harvestInventory[task.id]=priorFood;
    return "save";
  }
  updateFarmScreen();showFarmToast(ellieGatherText(collecting?"collected":"started",{food:task.id?cropName(task.id):""}));
  return "ok";
}
function prepareEllieGatherAfk(since,now){
  const state=farmState,p=state.poultry;
  const worms=!!(p?.wormRaising?.enabled&&p.wormRaising.afk&&wormFarmAccessible());
  const fish=!!(p?.fishing?.enabled&&p.fishing.afk);
  if(!worms&&!fish)return null;
  const spot=fish?window.LittleFarmWorld?.fishingSpots()?.[0]:null;
  if(!worms&&(!spot||!(p.items?.worm>0)||inventoryFree()<1))return null;
  const from=Math.max(Number(since)||0,p.ellieGatherAt||0);
  if(!Number.isSafeInteger(from)||from<=0||!Number.isSafeInteger(now)||now-from<3000)return null;
  const end=Math.min(now,from+FARM_ELLIE_AFK_LIMIT);
  const inventory={...state.harvestInventory},items={...p.items},golden=state.goldenInventory?{...state.goldenInventory}:state.goldenInventory,
    beforeJob=p.wormJob,beforeFishing=p.fishing,beforeAt=p.ellieGatherAt;
  let cursor=from,fishTick=spot?Math.max(from,p.fishing.nextAt||0):Infinity;
  const outputs=[];let wormCount=0,fishCount=0,changed=false;
  // Keep the producer and consumer in time order. Only a successful catch
  // advances the persisted schedule. Failed checks can retry sooner without
  // shortening the 5–10 minute cooldown between successful catches.
  for(let i=0;i<6000&&cursor<=end;i++){
    if(worms&&p.wormJob&&p.wormJob.readyAt<=cursor&&collectWormFarmJob(cursor)==="ok"){
      wormCount+=FARM_WORM_BATCH;changed=true;
    }
    if(spot&&cursor>=fishTick){
      const caught=produceEllieFish(spot,cursor,FarmWeather.kindAt(cursor));
      if(caught){
        outputs.push({kind:"fish",id:caught.id,gold:caught.gold,amount:1});
        fishCount++;changed=true;fishTick=p.fishing.nextAt;
      }else{
        fishTick=cursor+60_000;
      }
    }
    if(worms&&cursor<end){
      const task=ellieWormAction(cursor);
      if(task?.kind==="worm-start"&&startWormFarmJob(task.id,cursor,true)==="ok")changed=true;
    }
    const wormAt=worms&&p.wormJob&&p.wormJob.readyAt>cursor?p.wormJob.readyAt:Infinity;
    cursor=Math.min(wormAt,fishTick);
  }
  if(!changed)return null;
  if(p.wormJob&&p.wormJob!==beforeJob&&p.wormJob.readyAt>end&&now>end)
    p.wormJob={...p.wormJob,readyAt:p.wormJob.readyAt+now-end};
  p.ellieGatherAt=now;
  const kept=Math.max(0,Math.min(wormCount,p.items.worm||0));
  if(kept)outputs.push({kind:"worm",id:"worm",amount:kept});
  return {worms:wormCount,fish:fishCount,outputs,undo(){
    state.harvestInventory=inventory;state.goldenInventory=golden;p.items=items;
    if(beforeJob)p.wormJob=beforeJob;else delete p.wormJob;
    if(beforeFishing)p.fishing=beforeFishing;else delete p.fishing;
    if(beforeAt===undefined)delete p.ellieGatherAt;else p.ellieGatherAt=beforeAt;
  }};
}
function mountEllieGatherAfkOffer(parent,key,onChange,status){
  const worm=key==="wormRaising";
  const price=worm?FARM_ELLIE_WORM_AFK_PRICE:FARM_ELLIE_FISH_AFK_PRICE;
  const title=ellieGatherText(worm?"wormAfk":"fishAfk");
  const section=farmCookNode(parent,"section","farm-ellie-afk");
  farmCookNode(section,"h3","",title);
  farmCookNode(section,"p","",ellieGatherText(worm?"wormAway":"fishAway"));
  if(farmState.poultry?.[key]?.afk){farmCookNode(section,"strong","",ellieGatherText("learned"));return;}
  const buy=farmCookButton(section,ellieGatherText("buy",{price:farmQuantity(price)}),null);
  buy.id=worm?"farmEllieWormAfkBuy":"farmEllieFishAfkBuy";buy.disabled=farmState.coins<price;
  bindFarmShopPurchase(buy,{item:title,price},()=>{
    if(purchaseEllieGatherAfk(key))onChange();else status.textContent=farmFishingText("fail");
  });
}
function mountEllieWormSkills(panel){
  let shape="";
  function render(force=false){
    const cfg=farmState.poultry?.wormRaising,locked=levelFromXp(farmState.xp)<FARM_FISHING_MIN_LEVEL;
    const owned=poultryOwned("wormFarm"),affordable=farmState.coins>=FARM_ELLIE_WORM_PRICE;
    const next=JSON.stringify([language,locked,owned,affordable,cfg?.enabled,cfg?.afk,farmState.coins>=FARM_ELLIE_WORM_AFK_PRICE]);
    if(!force&&next===shape)return;
    shape=next;panel.replaceChildren();
    const heading=farmCookNode(panel,"div","farm-ellie-cook-heading");
    farmCookArt(heading,FARM_WORM_FARM_ART);
    farmCookNode(heading,"h3","",ellieGatherText("worm"));
    farmCookNode(panel,"p","",ellieGatherText("intro"));
    const status=farmCookNode(panel,"p","",locked?ellieGatherText("level"):cfg?
      ellieGatherText(cfg.enabled?(owned?"active":"noBuilding"):"paused"):affordable?"":farmFishingText("poor"));
    status.setAttribute("role","status");
    const action=farmCookButton(panel,cfg?ellieGatherText(cfg.enabled?"pause":"resume"):
      ellieGatherText("buy",{price:farmQuantity(FARM_ELLIE_WORM_PRICE)}),null);
    action.id=cfg?"farmEllieWormToggle":"farmEllieWormBuy";action.disabled=locked||(!cfg&&!affordable);
    const apply=()=>{
      if(setEllieWormRaising(cfg?!cfg.enabled:true))render(true);else status.textContent=farmFishingText("fail");
    };
    if(cfg)action.addEventListener("click",apply);
    else bindFarmShopPurchase(action,{item:ellieGatherText("worm"),price:FARM_ELLIE_WORM_PRICE},apply);
    if(cfg)mountEllieGatherAfkOffer(panel,"wormRaising",()=>render(true),status);
  }
  return render;
}
