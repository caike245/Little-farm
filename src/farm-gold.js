/* Rare output is rolled per unit. Timed jobs remember their roll before collection. */
const FARM_GOLD_ROLL=.01, GOLD_WOOD_DISH_ROLL=.10, GOLD_HEN_EGG_ROLL=.10, GOLD_EGG_HATCH_ROLL=.50, FARM_GOLD_MULTIPLIER=10;
const farmGoldKey=(kind,id)=>kind+":"+String(id??"");
function rollFarmGold(amount,chance=FARM_GOLD_ROLL,random=Math.random,includeSkill=true){
  if(includeSkill&&typeof farmSkillLevel==="function")chance=Math.min(1,chance+farmSkillLevel("gold")/1000);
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
    ...(typeof FARM_FISH_RECIPES==="undefined"||typeof FARM_FISH_CATALOG==="undefined"?[]:Object.keys(FARM_FISH_CATALOG).map(id=>["fish",id])),
    ...["egg","milk","feed","flour","sugar","wood"].map(k=>[k]),
    ...(typeof farmWoolItem==="function"?[["wool"],["thread","thread-white"]]:[])
  ];
}
function normalizeFarmGold(raw){
  return Object.fromEntries([...farmGoldEntries(),...CROP_CATALOG.map(c=>["seed",c.id])].flatMap(([kind,id])=>{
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
function farmCookingGoldFuel(state,amount,preferGold=false){
  return preferGold?Math.min(amount,farmGoldStock("wood",null,state)):Math.max(0,amount-(state.wood||0));
}
function debitFarmCookingWood(state,amount,preferGold=false){
  const before=state.wood,gold=farmCookingGoldFuel(state,amount,preferGold);
  state.wood-=amount-gold;
  changeFarmGold("wood",null,-gold,state);
  return {gold,restore:()=>{state.wood=before;changeFarmGold("wood",null,gold,state);}};
}
// One log fuels one portion, so mixed stove batches only boost the golden-fuel portions.
function rollFarmCookingGold(amount,goldenFuel,random=Math.random){
  return rollFarmGold(goldenFuel,GOLD_WOOD_DISH_ROLL,random)+rollFarmGold(amount-goldenFuel,FARM_GOLD_ROLL,random);
}
const farmCookingWood=(state=farmState)=>(state.wood||0)+farmGoldStock("wood",null,state);
const FARM_GOLD_COPY={
  "pt-BR":{name:"{name} de ouro",category:"Produção rara",base:"Cada unidade produzida tem 1% de chance de sair dourada.",price:"Vale 10× o preço da versão comum.",egg:"Galinhas comuns têm 1% de chance por ovo; galinhas de ouro têm 10%. Na chocadeira, este ovo tem 50% de chance de gerar um pintinho de ouro; um ovo comum tem 1%.",wood:"Cada unidade usada como lenha aumenta em 9 pontos percentuais a chance de um prato sair dourado: de 1% para 10%. Não pode ser vendida.",chick:"Pintinho de ouro",hen:"Galinha de ouro",henInfo:"Nasce na chocadeira: 1% com ovo comum, 50% com ovo de ouro. Tem 10% de chance de produzir um ovo dourado por unidade, em vez de 1%. Vale 10× o preço de mercado de uma galinha comum.",pick:"Ovo de ouro · {n} disponíveis · 50% de chance",pickNormal:"Ovo comum · {n} disponíveis · 1% de chance",fuelSelect:"Priorizar madeira de ouro",fuelCounts:"{normal} comum · {gold} de ouro",fuelUse:"Nesta receita: {normal} comum + {gold} de ouro. Uma lenha de ouro dá 10% de chance ao prato que ela prepara.",found:"Produção de ouro!",hatched:"Nasceu um pintinho de ouro!"},
  en:{name:"Golden {name}",category:"Rare production",base:"Each unit produced has a 1% chance to be golden.",price:"Worth 10× the normal version.",egg:"Each egg has a 1% chance from ordinary hens, or 10% from golden hens. This egg has a 50% chance to hatch a golden chick; an ordinary egg has a 1% chance.",wood:"Each golden log used as fuel adds 9 percentage points to one dish’s golden chance, from 1% to 10%. Cannot be sold.",chick:"Golden chick",hen:"Golden hen",henInfo:"Hatches from an ordinary egg 1% of the time, or a golden egg 50% of the time. Each egg this hen lays has a 10% chance to be golden, instead of 1%. Worth 10× an ordinary hen.",pick:"Golden egg · {n} available · 50% chance",pickNormal:"Ordinary egg · {n} available · 1% chance",fuelSelect:"Use golden wood first",fuelCounts:"{normal} normal · {gold} golden",fuelUse:"For this recipe: {normal} normal + {gold} golden. A golden log gives the dish it cooks a 10% chance.",found:"Golden production!",hatched:"A golden chick hatched!"},
  zh:{name:"黄金{name}",category:"稀有产物",base:"每件产物均有 1% 的概率成为黄金品质。",price:"售价为普通品质的 10 倍。",egg:"普通母鸡每枚蛋有 1% 概率成为金蛋，黄金母鸡为 10%。金蛋有 50% 概率孵出黄金小鸡，普通蛋为 1%。",wood:"每用一份黄金木材作燃料，就让一份菜肴成为黄金品质的概率增加 9 个百分点，从 1% 升至 10%。不可出售。",chick:"黄金小鸡",hen:"黄金母鸡",henInfo:"普通蛋有 1% 的概率孵出，金蛋为 50%。每枚产蛋有 10% 概率成为金蛋，普通母鸡为 1%。市价为普通母鸡的 10 倍。",pick:"金蛋 · 有 {n} 枚 · 概率 50%",pickNormal:"普通蛋 · 有 {n} 枚 · 概率 1%",fuelSelect:"优先使用黄金木材",fuelCounts:"{normal} 份普通木材 · {gold} 份黄金木材",fuelUse:"此配方使用 {normal} 份普通木材和 {gold} 份黄金木材。每份黄金木材让一份菜肴有 10% 的概率成为黄金品质。",found:"获得黄金产物！",hatched:"孵出了黄金小鸡！"},
  es:{"name":"{name} de oro","category":"Producción rara","base":"Cada unidad producida tiene un 1 % de probabilidad de salir dorada.","price":"Vale 10 veces más que la versión normal.","egg":"La probabilidad por huevo es del 1 % con una gallina normal y del 10 % con una dorada. De este huevo sale un pollito dorado con un 50 % de probabilidad; de uno normal, con un 1 %.","wood":"Usar una unidad como leña suma 9 puntos porcentuales a la probabilidad de que el plato salga dorado: del 1 % al 10 %. No se puede vender.","chick":"Pollito dorado","hen":"Gallina dorada","henInfo":"Nace de un huevo normal con un 1 % de probabilidad y de uno dorado con un 50 %. Cada huevo que pone tiene un 10 % de probabilidad de salir dorado, en vez de un 1 %. Vale 10 veces más que una gallina normal.","pick":"Huevo dorado · {n} disponibles · 50 % de probabilidad","pickNormal":"Huevo normal · {n} disponibles · 1 % de probabilidad","fuelSelect":"Usar primero la madera de oro","fuelCounts":"{normal} normal · {gold} de oro","fuelUse":"Esta receta usa {normal} de leña normal y {gold} de leña dorada. Cada leño dorado da al plato que cocina un 10 % de probabilidad.","found":"¡Producción dorada!","hatched":"¡Nació un pollito dorado!"},
  ja:{"name":"金の{name}","category":"希少な生産品","base":"生産品は1個ごとに1%の確率で金になります。","price":"通常品の10倍の値段で売れます。","egg":"通常のニワトリが金の卵を産む確率は1%、金のニワトリは10%です。この卵から金のヒヨコがかえる確率は50%、通常の卵では1%です。","wood":"薪として1個使うと、料理1皿が金になる確率が9ポイント上がり、1%から10%になります。売却はできません。","chick":"金のヒヨコ","hen":"金のニワトリ","henInfo":"通常の卵からは1%、金の卵からは50%の確率でかえります。産む卵が金になる確率は1%ではなく10%です。売値は通常のニワトリの10倍です。","pick":"金の卵 · 所持{n}個 · 確率50%","pickNormal":"通常の卵 · 所持{n}個 · 確率1%","fuelSelect":"金の木材を優先","fuelCounts":"通常{normal}個 · 金{gold}個","fuelUse":"このレシピでは通常の薪を{normal}個、金の薪を{gold}個使います。金の薪1個につき、調理した1皿が10%の確率で金になります。","found":"金の生産品ができました！","hatched":"金のヒヨコがかえりました！"}
};
function farmGoldText(key,values={},locale=language){
  return (FARM_GOLD_COPY[locale]||FARM_GOLD_COPY["pt-BR"])[key].replace(/\{(\w+)\}/g,(_,k)=>values[k]??"");
}
function farmGoldItemInfo(kind,id,locale=language){
  if(typeof farmWoolItem==="function"&&(kind==="wool"||kind==="thread"&&id==="thread-white")){
    const wool=kind==="wool",normal=wool?farmWoolItem(locale):farmThreadItem(id,locale);
    const copy=FARM_TEXTILE_INVENTORY_COPY[locale]||FARM_TEXTILE_INVENTORY_COPY["pt-BR"];
    return {...normal,name:wool?farmGoldText("name",{name:normal.name},locale):copy.goldName,
      art:FARM_TEXTILE_ITEMS_ART+(wool?"wool-gold.webp":"thread-gold.webp"),
      price:normal.price*FARM_GOLD_MULTIPLIER,description:wool?copy.woolGold:copy.threadGold};
  }
  if(kind==="fish"){
    const fish=typeof farmFishItem==="function"&&id!=="worm"?farmFishItem(id,locale):null;
    return fish?{name:farmGoldText("name",{name:fish.name},locale),art:fish.art.replace(".webp","-gold.webp"),level:fish.level,price:fish.salePrice*FARM_GOLD_MULTIPLIER}:null;
  }
  const raw=kind==="produce"?CROP_BY_ID[id]:kind==="dish"?FARM_RECIPE_MAP.get(id):FARM_GOLD_RECIPE_RAW[kind];
  if(!raw)return null;
  const animalCopy=typeof LIVESTOCK_COPY!=="undefined"?(LIVESTOCK_COPY[locale]||LIVESTOCK_COPY["pt-BR"]):null;
  const name=kind==="produce"?cropName(id,locale):kind==="dish"?farmCookingName(id,locale):
    kind==="egg"?(POULTRY_COPY[locale]||POULTRY_COPY["pt-BR"]).egg:
    kind==="wood"?({en:"Wood",zh:"木材",es:"Madera",ja:"木材"}[locale]||"Madeira"):animalCopy?.[kind]||kind;
  const art=kind==="produce"?cropRasterSprite(id,"produce"):kind==="dish"?farmCookingArt(id):
    kind==="egg"?poultryArt("egg"):kind==="wood"?FARM_COOKING_ASSETS.wood:livestockArt(kind);
  return {name:farmGoldText("name",{name},locale),art,level:raw.level??raw.unlockLevel,price:(raw.salePrice??raw.price??0)*FARM_GOLD_MULTIPLIER};
}
const FARM_GOLD_COOK_COPY={
  "pt-BR":{recipes:"Douradas",noRecipes:"Nenhuma receita dourada disponível ainda.",ingredient:"Usado na receita: {name}.",dish:"Pode ser vendido ou entregue em missões; não é ingrediente de outros pratos.",
    yieldHint:"Cada porção usa um item dourado. Os ingredientes só são gastos se você vencer o Match-3."},
  en:{recipes:"Golden",noRecipes:"No golden recipes available yet.",ingredient:"Used in: {name}.",dish:"Can be sold or delivered for missions, but not used as an ingredient in other dishes.",
    yieldHint:"Each portion uses one golden item. You only spend ingredients on a Match-3 win."},
  zh:{recipes:"黄金食谱",noRecipes:"暂无可用的黄金食谱。",ingredient:"用于食谱：{name}。",dish:"可出售或用于交付任务，但不能作为其他菜肴的食材。",
    yieldHint:"每份需要一个黄金物品。赢得三消挑战才会消耗食材。"},
  es:{"recipes":"Recetas doradas","noRecipes":"Todavía no hay recetas doradas disponibles.","ingredient":"Se usa en la receta: {name}.","dish":"Puedes venderlo o entregarlo en misiones, pero no usarlo como ingrediente de otro plato.","yieldHint":"Cada porción consume un artículo dorado. Solo se gastan ingredientes si ganas el Match-3."},
  ja:{"recipes":"金のレシピ","noRecipes":"金のレシピはまだありません。","ingredient":"「{name}」の材料です。","dish":"売却やミッションへの納品に使えますが、ほかの料理の材料にはできません。","yieldHint":"1食につき金のアイテムを1個使います。マッチ3に勝った場合だけ材料を消費します。"}
};
function farmGoldCookText(key,values={}){
  return (FARM_GOLD_COOK_COPY[language]||FARM_GOLD_COOK_COPY["pt-BR"])[key].replace(/\{(\w+)\}/g,(_,name)=>values[name]??"");
}
function farmGoldRecipeDescription(kind,id){
  if(kind==="dish")return farmGoldCookText("dish");
  const recipe=FARM_GOLD_RECIPE_BY_INPUT.get(farmGoldKey(kind,id));
  return recipe?farmGoldCookText("ingredient",{name:farmCookingName(recipe.id)}):"";
}
function decorateFarmGold(img,golden=true){
  img?.classList.toggle("farm-golden-art",golden);
  return img;
}
