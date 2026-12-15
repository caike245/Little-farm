/* Mill automation uses common crops, the normal mill yields, and the ordinary farm save. */
const FARM_ELLIE_MILL_PRICE=5000,FARM_ELLIE_MILL_AFK_PRICE=10000;
const FARM_ELLIE_MILL_COPY={
  "pt-BR":{
    mill:"Moedora",afk:"Moedora AFK",
    intro:"A Ellie faz um lote a cada 5 minutos no moinho. Ela alterna entre ração, açúcar e farinha, pulando receitas bloqueadas ou sem ingredientes comuns no inventário. Se não couber o lote, ela espera.",
    away:"Ao voltar ao jogo, receba até 8 horas de moagem, com um lote a cada 5 minutos enquanto houver ingredientes e espaço no inventário.",
    noMill:"Construa o Moinho na loja para a Ellie começar.",
    noMaterials:"Faltam ingredientes comuns. Você precisa de um destes: {recipes}.",
    noRoom:"Não há espaço para um lote no inventário.",
    countdown:"Próxima moagem em {n} min.",ready:"A Ellie está pronta para ir ao Moinho. Volte à fazenda para vê-la trabalhar.",
    milled:"Ellie guardou {n} × {item}.",awayToast:"Enquanto você estava fora, Ellie produziu {n} sacos no moinho."
  },
  en:{
    mill:"Miller",afk:"AFK Miller",
    intro:"Ellie makes one batch at the mill every 5 minutes. She rotates between feed, sugar and flour, skipping locked recipes or those without enough regular ingredients. She waits if the batch won't fit.",
    away:"When you return, receive up to 8 hours of milling, at one batch every 5 minutes as long as there are ingredients and inventory space.",
    noMill:"Build the Windmill in the shop before Ellie can start.",
    noMaterials:"Missing regular ingredients. You need one of: {recipes}.",
    noRoom:"Not enough inventory space for a batch.",
    countdown:"Next batch in {n} min.",ready:"Ellie is ready to go to the Windmill. Return to the farm to watch her work.",
    milled:"Ellie stored {n} × {item}.",awayToast:"While you were away, Ellie made {n} bags at the windmill."
  },
  zh:{
    mill:"磨坊帮手",afk:"离线磨坊",
    intro:"艾莉每 5 分钟在磨坊制作一批物品，在饲料、糖和面粉之间轮换。她会跳过尚未解锁或普通原料不足的配方，背包放不下时会等待。",
    away:"返回游戏时，补做最多 8 小时的磨坊生产。只要有足够的原料和背包空间，每 5 分钟制作一批。",
    noMill:"请先在商店建造磨坊。",
    noMaterials:"普通原料不足。需要以下任一种：{recipes}。",
    noRoom:"背包空间不足。",
    countdown:"下次磨制还需 {n} 分钟。",ready:"艾莉准备去磨坊。返回农场即可查看。",
    milled:"艾莉已存放 {n} × {item}。",awayToast:"离线期间，艾莉在磨坊制作了 {n} 袋物品。"
  },
    es: {
      "mill": "Molinera",
      "afk": "Molienda sin conexión",
      "intro": "Ellie prepara una tanda en el molino cada 5 minutos. Alterna entre pienso, azúcar y harina. Omite las recetas bloqueadas o sin suficientes ingredientes normales. Si no cabe la tanda, espera.",
      "away": "Al volver, recibirás hasta 8 horas de molienda, con una tanda cada 5 minutos mientras haya ingredientes y espacio en el inventario.",
      "noMill": "Construye un molino en la tienda para que Ellie empiece.",
      "noMaterials": "Faltan ingredientes normales. Necesitas preparar una de estas recetas: {recipes}.",
      "noRoom": "No hay espacio para una tanda en el inventario.",
      "countdown": "Próxima tanda en {n} min.",
      "ready": "Ellie está lista para ir al molino. Vuelve a la granja para verla trabajar.",
      "milled": "Ellie guardó {n} × {item}.",
      "awayToast": "Mientras no estabas, Ellie produjo {n} sacos en el molino."
    },
    ja: {
      "mill": "粉ひき係",
      "afk": "オフライン加工",
      "intro": "エリーは風車小屋で5分ごとに1回加工します。エサ、砂糖、小麦粉を順番に作り、解放されていないレシピや通常の材料が足りないレシピは飛ばします。持ち物に空きがないときは待ちます。",
      "away": "ゲームに戻ると最大8時間分の加工品を受け取れます。材料と空きがあれば5分ごとに1回加工します。",
      "noMill": "エリーが作業できるように、ショップで風車小屋を建ててください。",
      "noMaterials": "通常の材料が足りません。次のいずれかを作れる材料が必要です：{recipes}。",
      "noRoom": "加工品を入れる空きがありません。",
      "countdown": "次の加工まで{n}分。",
      "ready": "エリーは風車小屋へ向かうところです。作業を見るには農場へ戻ってください。",
      "milled": "エリーが「{item}」を{n}個しまいました。",
      "awayToast": "留守の間にエリーが風車小屋で{n}袋作りました。"
    }
};
const ellieMillText=(key,values={})=>(FARM_ELLIE_MILL_COPY[language]||FARM_ELLIE_MILL_COPY["pt-BR"])[key]
  .replace(/\{(\w+)\}/g,(_,name)=>values[name]??"");
const hasEllieMillAfk=(state=farmState)=>state.poultry?.milling?.afk===true;
function setEllieMilling(enabled,now=Date.now()){
  const prior=farmState.poultry.milling;
  if(!poultryCanPlay()||shopBrowseOnly()||!poultryUnlocked("mill")||
      (prior?prior.enabled===enabled:(!enabled||farmState.coins<FARM_ELLIE_MILL_PRICE)))return false;
  return poultryTransaction(p=>{
    if(!prior)farmState.coins-=FARM_ELLIE_MILL_PRICE;
    p.milling={...prior,enabled,...(enabled?{nextAt:now+FARM_ELLIE_MILL_MS}:{})};
  })==="ok";
}
function purchaseEllieMillAfk(now=Date.now()){
  const prior=farmState.poultry.milling;
  if(!poultryCanPlay()||shopBrowseOnly()||!poultryUnlocked("mill")||!prior||prior.afk||
      farmState.coins<FARM_ELLIE_MILL_AFK_PRICE)return false;
  return poultryTransaction(p=>{
    p.milling={...prior,afk:true,afkAt:now};farmState.coins-=FARM_ELLIE_MILL_AFK_PRICE;
  })==="ok";
}
function ellieMillRecipes(now){
  const cfg=farmState.poultry.milling;
  if(!cfg?.enabled||now<cfg.nextAt||!poultryOwned("mill"))return [];
  const start=LIVESTOCK_MILL_RECIPES.findIndex(recipe=>recipe.item===cfg.lastItem)+1;
  return LIVESTOCK_MILL_RECIPES.map((_,i)=>LIVESTOCK_MILL_RECIPES[(start+i)%LIVESTOCK_MILL_RECIPES.length])
    .filter(recipe=>!livestockPuzzleBlock(recipe.mode,now));
}
function ellieMillStatus(now=Date.now()){
  if(!poultryOwned("mill"))return ellieMillText("noMill");
  const unlocked=LIVESTOCK_MILL_RECIPES.filter(recipe=>levelFromXp(farmState.xp)>=recipe.level);
  const materials=unlocked.filter(recipe=>inventoryStock("produce",recipe.ingredient)>=recipe.quantity);
  if(!materials.length)return ellieMillText("noMaterials",{recipes:unlocked.map(r=>r.quantity+" × "+cropName(r.ingredient)).join(", ")});
  if(!materials.some(recipe=>inventoryCanApply([["produce",recipe.ingredient,-recipe.quantity],
      [recipe.item,null,livestockMillOutput(recipe.max).amount]])))return ellieMillText("noRoom");
  const nextAt=farmState.poultry.milling?.nextAt||0;
  if(now<nextAt)return ellieMillText("countdown",{n:Math.max(1,Math.ceil((nextAt-now)/60_000))});
  return ellieMillText("ready");
}
function planEllieMill(footprint,now=Date.now()){
  if(!footprint||!poultryCanPlay()||document.hidden||shopBrowseOnly()||window.LittleFarmCanAutomate?.()!==true||
      !puzzleScreen.classList.contains("screen-hidden")||
      document.querySelector("dialog[open],.overlay.show,#seedShop.show,#farmInventory.show"))return null;
  const recipe=ellieMillRecipes(now)[0];
  return recipe?{kind:"mill",recipe}:null;
}
function ellieMillQuote(now){
  for(const recipe of ellieMillRecipes(now)){
    const quote=livestockMillBatch(recipe);
    if(quote)return {recipe,quote};
  }
  return null;
}
function applyEllieMill(p,recipe,quote,now){
  applyLivestockMillBatch(p,recipe,quote);
  p.milling={...p.milling,nextAt:now+FARM_ELLIE_MILL_MS,lastItem:recipe.item};
}
function stepEllieMill(footprint,now=Date.now()){
  if(!planEllieMill(footprint,now))return {result:"waiting"};
  const batch=ellieMillQuote(now);
  if(!batch)return {result:"waiting"};
  const {recipe,quote}=batch;
  const result=poultryTransaction(p=>applyEllieMill(p,recipe,quote,now));
  if(result==="ok")showFarmToast(ellieMillText("milled",{n:farmQuantity(quote.amount),item:livestockText(recipe.item)}));
  return {result,recipe};
}
function prepareEllieMillAfk(since,now){
  const {poultry:p}=farmState,cfg=p?.milling;
  if(!cfg?.enabled||!cfg.afk||!poultryOwned("mill")||!poultryCanPlay())return null;
  const from=Math.max(Number(since)||0,cfg.afkAt||0);
  if(!Number.isSafeInteger(from)||from<=0||!Number.isSafeInteger(now)||now-from<3000)return null;
  const end=Math.min(now,from+FARM_ELLIE_AFK_LIMIT);
  // An overdue slot may run after a full five minutes away, not immediately on each reopen.
  let at=cfg.nextAt>from?cfg.nextAt:from+FARM_ELLIE_MILL_MS,count=0;
  const before={harvest:{...farmState.harvestInventory},items:{...p.items},
    golden:farmState.goldenInventory?{...farmState.goldenInventory}:undefined,carry:farmState.skillCarry};
  const outputs=[];
  while(at<=end){
    const batch=ellieMillQuote(at);
    if(!batch)break;
    applyEllieMill(p,batch.recipe,batch.quote,at);
    const ordinary=batch.quote.amount-batch.quote.rare;
    if(ordinary>0)outputs.push({kind:batch.recipe.item,id:null,amount:ordinary});
    if(batch.quote.rare>0)outputs.push({kind:batch.recipe.item,id:null,gold:true,amount:batch.quote.rare});
    count+=batch.quote.amount;at=p.milling.nextAt;
  }
  if(!count)return null;
  p.milling={...p.milling,nextAt:at+now-end,afkAt:now};
  return {count,outputs,undo(){
    p.milling=cfg;p.items=before.items;farmState.harvestInventory=before.harvest;
    if(before.golden===undefined)delete farmState.goldenInventory;else farmState.goldenInventory=before.golden;
    if(before.carry===undefined)delete farmState.skillCarry;else farmState.skillCarry=before.carry;
  }};
}
