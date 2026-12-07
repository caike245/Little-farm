/* Rare output is rolled per unit. Timed jobs remember their roll before collection. */
const FARM_GOLD_ROLL=.01, GOLD_HEN_EGG_ROLL=.10, GOLD_EGG_HATCH_ROLL=.50, FARM_GOLD_MULTIPLIER=10;
const farmGoldKey=(kind,id)=>kind+":"+String(id??"");
function rollFarmGold(amount,chance=FARM_GOLD_ROLL,random=Math.random){
  let count=0;
  for(let i=0;i<amount;i++)if(random()<chance)count++;
  return count;
}
function normalizeFarmGoldCount(value,max){
  return Number.isSafeInteger(value)&&value>0?Math.min(value,max):0;
}
function farmGoldEntries(){
  return [
    ...CROP_CATALOG.filter(c=>c.category==="vegetable"||c.category==="fruit").map(c=>["produce",c.id]),
    ...FARM_RECIPES.map(r=>["dish",r.id]),
    ...["egg","milk","feed","flour","wood"].map(k=>[k])
  ];
}
function normalizeFarmGold(raw){
  return Object.fromEntries(farmGoldEntries().flatMap(([kind,id])=>{
    const key=farmGoldKey(kind,id),n=normalizeFarmGoldCount(raw?.[key],Number.MAX_SAFE_INTEGER);
    return n?[[key,n]]:[];
  }));
}
const farmGoldStock=(kind,id,state=farmState)=>state.goldenInventory?.[farmGoldKey(kind,id)]||0;
function changeFarmGold(kind,id,delta,state=farmState){
  if(!delta)return;
  const stock=state.goldenInventory??=(Object.create(null)),key=farmGoldKey(kind,id);
  const amount=(stock[key]||0)+delta;
  if(amount>0)stock[key]=amount;else delete stock[key];
}
function creditFarmOutput(kind,id,amount,gold,normalBucket,normalKey,state=farmState){
  if(amount>gold)normalBucket[normalKey]=(normalBucket[normalKey]||0)+amount-gold;
  changeFarmGold(kind,id,gold,state);
}
function farmOutputChanges(kind,id,amount,gold){
  return [[kind,id,amount-gold],["gold",farmGoldKey(kind,id),gold]];
}
function farmCanStoreOutput(kind,id,amount,gold){
  return gold===0?inventorySpaceFor(kind,id)>=amount:inventoryCanApply(farmOutputChanges(kind,id,amount,gold));
}
function debitFarmCookingWood(state,amount){
  const before=state.wood,ordinary=Math.min(amount,before),gold=amount-ordinary;
  state.wood-=ordinary;
  changeFarmGold("wood",null,-gold,state);
  return ()=>{state.wood=before;changeFarmGold("wood",null,gold,state);};
}
const farmCookingWood=(state=farmState)=>(state.wood||0)+farmGoldStock("wood",null,state);
const FARM_GOLD_COPY={
  "pt-BR":{name:"{name} de ouro",category:"Produção rara",base:"Cada unidade produzida tem 1% de chance de sair dourada.",price:"Vale 10× o preço da versão comum.",egg:"Galinhas comuns têm 1% de chance por ovo; galinhas de ouro têm 10%. Na chocadeira, este ovo tem 50% de chance de gerar um pintinho de ouro; um ovo comum tem 1%.",wood:"Pode ser usada como lenha, mas não pode ser vendida, assim como a madeira comum.",chick:"Pintinho de ouro",hen:"Galinha de ouro",henInfo:"Nasce na chocadeira: 1% com ovo comum, 50% com ovo de ouro. Tem 10% de chance de produzir um ovo dourado por unidade, em vez de 1%. Vale 10× o preço de mercado de uma galinha comum.",pick:"Ovo de ouro · {n} disponíveis · 50% de chance",pickNormal:"Ovo comum · {n} disponíveis · 1% de chance",found:"Produção de ouro!",hatched:"Nasceu um pintinho de ouro!"},
  en:{name:"Golden {name}",category:"Rare production",base:"Each unit produced has a 1% chance to be golden.",price:"Worth 10× the normal version.",egg:"Each egg has a 1% chance from ordinary hens, or 10% from golden hens. This egg has a 50% chance to hatch a golden chick; an ordinary egg has a 1% chance.",wood:"Usable as fuel, but cannot be sold, just like ordinary wood.",chick:"Golden chick",hen:"Golden hen",henInfo:"Hatches from an ordinary egg 1% of the time, or a golden egg 50% of the time. Each egg this hen lays has a 10% chance to be golden, instead of 1%. Worth 10× an ordinary hen.",pick:"Golden egg · {n} available · 50% chance",pickNormal:"Ordinary egg · {n} available · 1% chance",found:"Golden production!",hatched:"A golden chick hatched!"},
  zh:{name:"黄金{name}",category:"稀有产物",base:"每件产物均有 1% 的概率成为黄金品质。",price:"售价为普通品质的 10 倍。",egg:"普通母鸡每枚蛋有 1% 概率成为金蛋，黄金母鸡为 10%。金蛋有 50% 概率孵出黄金小鸡，普通蛋为 1%。",wood:"可用作燃料，但和普通木材一样不可出售。",chick:"黄金小鸡",hen:"黄金母鸡",henInfo:"普通蛋有 1% 的概率孵出，金蛋为 50%。每枚产蛋有 10% 概率成为金蛋，普通母鸡为 1%。市价为普通母鸡的 10 倍。",pick:"金蛋 · 有 {n} 枚 · 概率 50%",pickNormal:"普通蛋 · 有 {n} 枚 · 概率 1%",found:"获得黄金产物！",hatched:"孵出了黄金小鸡！"}
};
function farmGoldText(key,values={}){
  return (FARM_GOLD_COPY[language]||FARM_GOLD_COPY["pt-BR"])[key].replace(/\{(\w+)\}/g,(_,k)=>values[k]??"");
}
function decorateFarmGold(img,golden=true){
  img?.classList.toggle("farm-golden-art",golden);
  return img;
}
