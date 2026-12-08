/* Three recipes per fruit/vegetable, plus mixed recipes. Existing seed levels stay unchanged. */
const FARM_COOKING_START = 10;
const FARM_CAMPFIRE_PRICE = 500;
const FARM_WOOD_CROP = "wood-tree";
const FARM_COOKING_ASSETS = Object.freeze({
  fire:"assets/farm-painted/campfire-pot.webp",
  wood:"assets/farm-painted/wood-item.webp",
  tree:"assets/farm-painted/wood-tree.webp",
  dish:"assets/farm-painted/cooking-dish.webp"
});
const FARM_FISH_CATALOG=Object.freeze(Object.fromEntries([
  ["traira",20,50,"Traíra","Wolf fish","南美狼鱼"],
  ["tilapia",32,20,"Tilápia","Tilapia","罗非鱼"],
  ["tuna",52,18,"Atum","Tuna","金枪鱼"],
  ["salmon",65,12,"Salmão","Salmon","三文鱼"]
].map(([id,price,chance,pt,en,zh])=>[id,Object.freeze({id,level:5,price,salePrice:price,chance,
  name:Object.freeze({"pt-BR":pt,en,zh}),art:"assets/farm-fishing/"+id+".webp?v=painted-3"})])));
const FARM_FISH_ITEM_IDS=Object.freeze(["worm",...Object.keys(FARM_FISH_CATALOG)]);
const FARM_FISH_ITEM_COPY={
 "pt-BR":{fish:"Peixe",worm:"Minhoca",bait:"Isca",wormInfo:"Produzida no criadouro de minhocas. Use como isca no rio.",fishInfo:"Pescado no rio. Pode ser vendido ou usado em receitas. Chance de captura: {n}%."},
 en:{fish:"Fish",worm:"Worm",bait:"Bait",wormInfo:"Raised at the worm farm. Use as bait in the river.",fishInfo:"Caught in the river. Can be sold or used in recipes. Catch chance: {n}%."},
 zh:{fish:"鱼",worm:"蚯蚓",bait:"鱼饵",wormInfo:"在蚯蚓养殖场繁育。可在河中钓鱼时用作鱼饵。",fishInfo:"从河里钓起。可出售或用于烹饪。捕获概率：{n}%。"}
};
function farmFishItem(id,locale=language){
  const t=FARM_FISH_ITEM_COPY[locale]||FARM_FISH_ITEM_COPY["pt-BR"];
  if(id==="worm")return {id,name:t.worm,category:t.bait,description:t.wormInfo,price:1,art:"assets/farm-fishing/worm.webp?v=painted-3"};
  const fish=Object.hasOwn(FARM_FISH_CATALOG,id)?FARM_FISH_CATALOG[id]:null;
  return fish?{...fish,name:fish.name[locale]||fish.name["pt-BR"],category:t.fish,description:t.fishInfo.replace("{n}",fish.chance)}:null;
}
const FARM_SINGLE_DISHES = {
  carrot:[["soup","Sopa de cenoura","Carrot soup","胡萝卜汤"],["glazed","Cenouras glaceadas","Glazed carrots","蜜汁胡萝卜"],["roast","Cenoura assada","Roasted carrots","烤胡萝卜"]],
  tomato:[["broth","Caldo de tomate","Tomato broth","番茄清汤"],["sauce","Molho de tomate","Tomato sauce","番茄酱"],["roast","Tomate assado","Roasted tomatoes","烤番茄"]],
  strawberry:[["compote","Compota de morango","Strawberry compote","草莓糖煮"],["syrup","Calda de morango","Strawberry syrup","草莓糖浆"],["jam","Geleia de morango","Strawberry jam","草莓果酱"]],
  blueberry:[["compote","Compota de mirtilo","Blueberry compote","蓝莓糖煮"],["syrup","Calda de mirtilo","Blueberry syrup","蓝莓糖浆"],["jam","Geleia de mirtilo","Blueberry jam","蓝莓果酱"]],
  corn:[["popcorn","Pipoca da fazenda","Farm popcorn","农场爆米花"],["cream","Creme de milho","Creamed corn","奶油玉米"],["roast","Milho na brasa","Grilled corn","炭烤玉米"]],
  banana:[["grilled","Banana na brasa","Grilled bananas","炭烤香蕉"],["caramel","Banana caramelizada","Caramelized bananas","焦糖香蕉"],["spread","Doce de banana","Banana butter","香蕉果酱"]],
  potato:[["mash","Purê de batata","Mashed potatoes","土豆泥"],["roast","Batatas douradas","Golden roasted potatoes","金黄烤土豆"],["soup","Sopa de batata","Potato soup","土豆汤"]],
  orange:[["syrup","Calda de laranja","Orange syrup","橙子糖浆"],["confit","Laranja confitada","Candied orange","糖渍橙"],["marmalade","Marmelada de laranja","Orange marmalade","橙子果酱"]],
  grape:[["poached","Uvas cozidas","Poached grapes","糖煮葡萄"],["syrup","Calda de uva","Grape syrup","葡萄糖浆"],["jelly","Geleia de uva","Grape jelly","葡萄果冻"]],
  broccoli:[["steam","Brócolis no vapor","Steamed broccoli","清蒸西兰花"],["roast","Brócolis tostado","Charred broccoli","烤西兰花"],["cream","Creme de brócolis","Broccoli cream soup","西兰花浓汤"]],
  apple:[["roast","Maçã assada","Baked apple","烤苹果"],["puree","Purê de maçã","Apple purée","苹果泥"],["compote","Compota de maçã","Apple compote","糖煮苹果"]],
  cucumber:[["seared","Pepino salteado","Sautéed cucumber","炒黄瓜"],["pickle","Conserva de pepino","Cucumber pickles","腌黄瓜"],["soup","Caldo de pepino","Cucumber soup","黄瓜汤"]],
  pumpkin:[["roast","Abóbora assada","Roasted pumpkin","烤南瓜"],["puree","Purê de abóbora","Pumpkin mash","南瓜泥"],["cream","Creme de abóbora","Pumpkin cream soup","南瓜浓汤"]],
  pear:[["roast","Pera assada","Baked pear","烤梨"],["poached","Pera em calda","Poached pears","糖水梨"],["preserve","Conserva de pera","Pear preserve","梨子蜜饯"]],
  eggplant:[["grill","Berinjela grelhada","Grilled eggplant","烤茄子"],["puree","Pasta de berinjela","Eggplant spread","茄子酱"],["stew","Ensopado de berinjela","Eggplant stew","炖茄子"]],
  peach:[["grill","Pêssego grelhado","Grilled peaches","烤桃子"],["syrup","Pêssego em calda","Peaches in syrup","糖水桃"],["jam","Geleia de pêssego","Peach jam","桃子果酱"]],
  pepper:[["roast","Pimentão na brasa","Fire-roasted peppers","炭烤甜椒"],["puree","Pasta de pimentão","Pepper spread","甜椒酱"],["confit","Pimentão confitado","Pepper confit","油渍甜椒"]],
  pineapple:[["grill","Abacaxi na brasa","Grilled pineapple","炭烤菠萝"],["caramel","Abacaxi caramelizado","Caramelized pineapple","焦糖菠萝"],["jam","Geleia de abacaxi","Pineapple jam","菠萝果酱"]],
  lettuce:[["grill","Alface grelhada","Grilled lettuce","烤生菜"],["braised","Alface refogada","Braised lettuce","炒生菜"],["soup","Sopa de alface","Lettuce soup","生菜汤"]],
  watermelon:[["grill","Melancia grelhada","Grilled watermelon","烤西瓜"],["reduction","Calda de melancia","Watermelon reduction","西瓜糖浆"],["preserve","Doce de melancia","Watermelon preserve","西瓜蜜饯"]]
};
const FARM_MIXED_DISHES = [
  ["garden-broth",{carrot:2,tomato:1},"Caldo da horta","Garden broth","田园蔬菜汤"],
  ["berry-jam",{strawberry:2,blueberry:2},"Geleia de frutas vermelhas","Mixed berry jam","混合莓果酱"],
  ["corn-potato",{corn:2,potato:2},"Sopa de milho e batata","Corn and potato soup","玉米土豆汤"],
  ["spiced-apples",{apple:2,orange:2},"Compota de maçã e laranja","Apple and orange compote","苹果橙子糖煮"],
  ["green-garden",{broccoli:2,cucumber:2},"Refogado verde","Garden greens sauté","清炒时蔬"],
  ["harvest-stew",{pumpkin:2,eggplant:2},"Ensopado da colheita","Harvest stew","丰收炖菜"],
  ["tropical-roast",{banana:2,pineapple:2},"Frutas tropicais na brasa","Grilled tropical fruit","炭烤热带水果"],
  ["summer-preserve",{watermelon:2,peach:2},"Compota de verão","Summer fruit compote","夏日水果糖煮"]
];
// These mill and livestock products are kept in the same private save as the harvest.
const FARM_RECIPE_PANTRY=Object.freeze({
  egg:Object.freeze({level:CROP_BY_ID.corn.unlockLevel,salePrice:33}),
  milk:Object.freeze({level:20,salePrice:100}),
  flour:Object.freeze({level:25,salePrice:8}),
  sugar:Object.freeze({level:18,salePrice:5,art:"assets/farm-livestock/sugar.webp",name:Object.freeze({"pt-BR":"Açúcar",en:"Sugar",zh:"糖"})})
});
const FARM_PANTRY_DISHES=[
  ["farm-boiled-eggs",{egg:2},"Ovos cozidos","Boiled eggs","水煮蛋"],
  ["farm-garden-omelet",{egg:2,tomato:1},"Omelete da horta","Garden omelet","田园煎蛋卷"],
  ["farm-carrot-scramble",{egg:1,carrot:2},"Ovos mexidos com cenoura","Carrot scrambled eggs","胡萝卜炒蛋"],
  ["farm-milk-jam",{milk:2},"Doce de leite","Milk caramel","牛奶焦糖酱"],
  ["farm-strawberry-milk",{milk:1,strawberry:2},"Leite com morango","Strawberry milk","草莓牛奶"],
  ["farm-corn-cream",{milk:1,corn:2},"Creme de milho com leite","Milky corn chowder","牛奶玉米浓汤"],
  ["farm-golden-wheat",{wheat:3},"Trigo tostado","Toasted wheat","烤小麦"],
  ["farm-wheat-porridge",{wheat:2,milk:1},"Mingau de trigo","Wheat porridge","小麦粥"],
  ["farm-wheat-salad",{wheat:2,tomato:2},"Salada de trigo e tomate","Wheat and tomato salad","小麦番茄沙拉"],
  ["farm-country-bread",{flour:3},"Pão rústico","Country bread","乡村面包"],
  ["farm-milk-pancakes",{flour:2,egg:1,milk:1},"Panquecas da fazenda","Farm pancakes","农场煎饼"],
  ["farm-banana-cake",{flour:2,egg:1,banana:2},"Bolo de banana","Banana cake","香蕉蛋糕"]
];
const FARM_SUGAR_DISHES=[
  ["farm-caramel-apple",{apple:2,sugar:1},"Maçã caramelizada","Caramel apple","焦糖苹果"],
  ["farm-candied-strawberry",{strawberry:2,sugar:1},"Morango cristalizado","Candied strawberry","糖渍草莓"],
  ["farm-milk-custard",{milk:1,egg:1,sugar:1},"Pudim de leite","Milk custard","牛奶布丁"]
];
// New orders for these sweets use sugar. Existing IDs and base prep time remain stable.
const FARM_SUGAR_UPGRADES=new Set(["blueberry-jam","farm-milk-jam","farm-banana-cake"]);
// A curated recipe per golden raw item. Prepared dishes are deliberately excluded.
const FARM_GOLD_RECIPE_ROWS=[
  ["produce:carrot","carrot-soup","Creme de cenoura da colheita nobre","Harvest carrot cream","珍品胡萝卜浓汤"],
  ["produce:tomato","tomato-roast","Tomates assados com ervas","Herb-roasted tomatoes","香草烤番茄"],
  ["produce:strawberry","strawberry-compote","Compota fina de morango","Fine strawberry compote","珍品草莓果酱"],
  ["produce:blueberry","blueberry-compote","Mirtilos em calda fina","Fine blueberry syrup","珍品蓝莓糖浆"],
  ["produce:corn","corn-cream","Creme de milho da safra especial","Special harvest corn cream","特选玉米浓汤"],
  ["produce:banana","banana-caramel","Banana caramelizada da casa","House caramelized bananas","招牌焦糖香蕉"],
  ["produce:potato","potato-roast","Batatinhas crocantes da casa","House crispy potatoes","招牌脆烤土豆"],
  ["produce:orange","orange-confit","Laranja confitada especial","Special orange confit","特选糖渍橙子"],
  ["produce:grape","grape-poached","Uvas cozidas em calda","Syrup-poached grapes","糖浆煮葡萄"],
  ["produce:broccoli","broccoli-roast","Brócolis tostado da horta","Garden-roasted broccoli","田园烤西兰花"],
  ["produce:apple","apple-roast","Maçã assada da safra especial","Special harvest baked apple","特选烤苹果"],
  ["produce:cucumber","cucumber-pickle","Conserva crocante de pepino","Crisp cucumber pickles","爽脆腌黄瓜"],
  ["produce:pumpkin","pumpkin-cream","Creme rústico de abóbora","Rustic pumpkin cream","乡村南瓜浓汤"],
  ["produce:pear","pear-poached","Pera macia em calda fina","Fine poached pear","珍品糖煮梨"],
  ["produce:eggplant","eggplant-grill","Berinjela braseada especial","Special charred eggplant","特选炙烤茄子"],
  ["produce:peach","peach-jam","Pêssego em compota nobre","Fine peach compote","珍品桃子果酱"],
  ["produce:pepper","pepper-roast","Pimentão tostado da safra especial","Special harvest roasted pepper","特选烤甜椒"],
  ["produce:pineapple","pineapple-grill","Abacaxi na brasa da casa","House grilled pineapple","招牌烤菠萝"],
  ["produce:lettuce","green-garden","Salada da horta nobre","Fine garden salad","珍品田园沙拉"],
  ["produce:watermelon","watermelon-preserve","Compota fina de melancia","Fine watermelon preserve","珍品西瓜果酱"],
  ["produce:hay","farm-golden-wheat","Petisco de feno para o curral","Hay treat for the herd","牛群干草点心"],
  ["produce:wheat","farm-country-bread","Torradinhas rústicas de trigo","Rustic wheat toasts","乡村小麦烤片"],
  ["produce:sugarcane","farm-milk-jam","Melado artesanal de cana","Farmhouse cane syrup","农家甘蔗糖蜜"],
  ["egg:","farm-carrot-scramble","Ovos mexidos cremosos da casa","House creamy scrambled eggs","招牌奶油炒蛋"],
  ["milk:","farm-milk-custard","Creme de leite da fazenda","Farmhouse milk cream","农家奶油羹"],
  ["feed:","farm-country-bread","Biscoito especial para o galinheiro","Special coop biscuit","鸡舍特制饼干"],
  ["flour:","farm-country-bread","Pão de farinha da safra nobre","Fine harvest loaf","珍品面粉面包"],
  ["sugar:","farm-caramel-apple","Balinhas de caramelo artesanal","Farmhouse caramel candies","农家焦糖糖果"],
  ["wood:","garden-broth","Legumes defumados na lenha de ouro","Vegetables smoked over golden wood","黄金木柴烟熏蔬菜"]
];
const FARM_GOLD_RECIPE_RAW=Object.freeze({
  egg:{level:FARM_RECIPE_PANTRY.egg.level,price:FARM_RECIPE_PANTRY.egg.salePrice},
  milk:{level:FARM_RECIPE_PANTRY.milk.level,price:FARM_RECIPE_PANTRY.milk.salePrice},
  feed:{level:CROP_BY_ID.corn.unlockLevel,price:3},
  flour:{level:FARM_RECIPE_PANTRY.flour.level,price:FARM_RECIPE_PANTRY.flour.salePrice},
  sugar:{level:FARM_RECIPE_PANTRY.sugar.level,price:FARM_RECIPE_PANTRY.sugar.salePrice},
  wood:{level:CROP_BY_ID["wood-tree"]?.unlockLevel??10,price:0}
});
const FARM_GOLD_RECIPE_INGREDIENTS=new Map(FARM_GOLD_RECIPE_ROWS.flatMap(([key])=>{
  const [kind,id]=key.split(":");
  const crop=kind==="produce"?CROP_BY_ID[id]:null;
  const raw=crop?{level:crop.unlockLevel,price:crop.salePrice}:FARM_GOLD_RECIPE_RAW[kind];
  // Compatibility with unit fixtures using a partial crop catalogue.
  return raw?[["gold:"+key,{goldKey:key,goldKind:kind,goldId:id,level:raw.level,salePrice:raw.price*10}]]:[];
}));
function farmRecipeIngredient(id){
  if(Object.hasOwn(FARM_RECIPE_PANTRY,id))return FARM_RECIPE_PANTRY[id];
  if(id.startsWith("fish:")||id.startsWith("gold:fish:")){
    const golden=id.startsWith("gold:"),fishId=id.slice(golden?10:5);
    const fish=Object.hasOwn(FARM_FISH_CATALOG,fishId)?FARM_FISH_CATALOG[fishId]:null;
    if(!fish)return null;
    return golden?{goldKey:"fish:"+fishId,goldKind:"fish",goldId:fishId,level:5,salePrice:fish.salePrice*10}:{...fish,stockKey:fishId};
  }
  return id.startsWith("gold:")?FARM_GOLD_RECIPE_INGREDIENTS.get(id)||null:null;
}
const farmRecipeIngredientLevel=id=>farmRecipeIngredient(id)?.level??CROP_BY_ID[id].unlockLevel;
const farmRecipeIngredientPrice=id=>farmRecipeIngredient(id)?.salePrice??CROP_BY_ID[id].salePrice;
const farmRecipeIngredientName=id=>{
  const pantry=farmRecipeIngredient(id),name=pantry?.name;
  return pantry?.goldKey?farmGoldItemInfo(pantry.goldKind,pantry.goldId)?.name||id:name?(name[language]||name["pt-BR"]):id==="egg"?poultryText("egg"):pantry?livestockText(id):cropName(id);
};
const farmRecipeIngredientArt=id=>{
  const pantry=farmRecipeIngredient(id);
  return pantry?.goldKey?farmGoldItemInfo(pantry.goldKind,pantry.goldId)?.art:pantry?.art||(id==="egg"?poultryArt("egg"):pantry?livestockArt(id):cropRasterSprite(id,"produce"));
};
const farmRecipeIngredientBucket=(state,id)=>{
  const pantry=farmRecipeIngredient(id);
  return pantry?.goldKey?state.goldenInventory:pantry?state.poultry?.items:state.harvestInventory;
};
const farmRecipeIngredientKey=id=>farmRecipeIngredient(id)?.goldKey||farmRecipeIngredient(id)?.stockKey||id;
const farmRecipeIngredientStock=(id,state=farmState)=>farmRecipeIngredientBucket(state,id)?.[farmRecipeIngredientKey(id)]||0;
const farmRecipeHasIngredients=(recipe,portions=1)=>Object.entries(recipe.ingredients)
  .every(([id,count])=>farmRecipeIngredientStock(id)>=count*portions);
function farmRecipeDurationMs(recipe){
  const level=typeof farmSkillLevel==="function"?farmSkillLevel("cookTime"):0;
  const duration=Math.round(recipe.prepSeconds*1000*(100-level)/100);
  return globalThis.LittleFarmPracticeTimers?.duration(duration)??duration;
}
function farmExtraDishes(portions){
  let bonus=0;
  if(typeof farmSkillRoll==="function")
    for(let i=0;i<portions;i++)if(farmSkillRoll("extraDish"))bonus++;
  return bonus;
}
// Roll only after a successful puzzle, once per base portion; bonus dishes do not
// trigger extra rolls. Choose a consumed non-fuel ingredient, never the wood.
function farmRecipeSavings(recipe,portions){
  const saved=Object.create(null);
  if(typeof farmSkillRoll!=="function")return saved;
  const eligible=Object.keys(recipe.ingredients).filter(id=>id!=="wood"&&id!=="gold:wood:");
  if(!eligible.length)return saved;
  for(let i=0;i<portions;i++){
    if(!farmSkillRoll("spareIngredient"))continue;
    const id=eligible.length===1?eligible[0]:eligible[Math.floor(Math.random()*eligible.length)];
    saved[id]=(saved[id]||0)+1;
  }
  return saved;
}
// A failed save rolls back stock without creating another save event.
function farmRecipeDebit(state,recipe,portions=1){
  const savings=farmRecipeSavings(recipe,portions);
  const entries=Object.entries(recipe.ingredients).map(([id,count])=>{
    const stock=farmRecipeIngredientBucket(state,id),key=farmRecipeIngredientKey(id);
    return [stock,key,stock[key],count*portions-(savings[id]||0),!!farmRecipeIngredient(id)?.goldKey];
  });
  for(const [stock,key,held,used,rare] of entries){
    if(rare&&held===used)delete stock[key];else stock[key]=held-used;
  }
  return ()=>{for(const [stock,key,held] of entries)stock[key]=held;};
}
function defineFarmRecipe(id,ingredients,kind,pt,en,zh,levelOffset=0,art=null){
  const baseLevel=Math.max(FARM_COOKING_START,...Object.keys(ingredients).map(farmRecipeIngredientLevel))+levelOffset;
  const units=Object.values(ingredients).reduce((total,count)=>total+count,0);
  const animal=!!(ingredients.egg||ingredients.milk);
  const prepSeconds=animal?300+15*Math.max(0,units-2):25+baseLevel+8*units+(kind==="mixed"?14:0);
  const sugared=FARM_SUGAR_UPGRADES.has(id);
  const level=sugared?Math.max(baseLevel,farmRecipeIngredientLevel("sugar")):baseLevel;
  if(sugared)ingredients={...ingredients,sugar:1};
  // Double the raw ingredients plus a small fixed premium for firewood and prep.
  const salePrice=Math.max(animal?110:0,(animal?23:3)+2*Object.entries(ingredients).reduce((total,[id,amount])=>total+farmRecipeIngredientPrice(id)*amount,0));
  return Object.freeze({id,level,prepSeconds,salePrice,kind,art,ingredients:Object.freeze(ingredients),name:Object.freeze({"pt-BR":pt,en,zh})});
}
const FARM_STANDARD_RECIPES=Object.freeze([
  ...(typeof FARM_FISH_RECIPES!=="undefined"?FARM_FISH_RECIPES.filter(recipe=>!recipe.goldInput):[]),
  ...FARM_SUGAR_DISHES.map(([id,ingredients,pt,en,zh])=>defineFarmRecipe(id,ingredients,"pantry",pt,en,zh,0,"assets/farm-dishes/"+id+".webp")),
  ...Object.entries(FARM_SINGLE_DISHES).flatMap(([crop,dishes])=>dishes.map(([id,pt,en,zh],i)=>
    defineFarmRecipe(crop+"-"+id,{[crop]:i+2},"single",pt,en,zh,i*2))),
  ...FARM_MIXED_DISHES.map(([id,ingredients,pt,en,zh])=>defineFarmRecipe(id,ingredients,"mixed",pt,en,zh)),
  ...FARM_PANTRY_DISHES.map(([id,ingredients,pt,en,zh])=>defineFarmRecipe(id,ingredients,"pantry",pt,en,zh,0,"assets/farm-dishes/"+id+".webp"))
].sort((a,b)=>a.level-b.level));
const FARM_GOLD_RECIPES=Object.freeze([...(typeof FARM_FISH_RECIPES!=="undefined"?FARM_FISH_RECIPES.filter(recipe=>!!recipe.goldInput):[]),...FARM_GOLD_RECIPE_ROWS.flatMap(([goldInput,base,pt,en,zh])=>{
  const ingredient="gold:"+goldInput,source=FARM_GOLD_RECIPE_INGREDIENTS.get(ingredient);
  if(!source)return [];
  const wood=goldInput==="wood:",animal=["egg:","milk:"].includes(goldInput);
  const ingredients=wood?{[ingredient]:1,carrot:1,tomato:1}:{[ingredient]:1};
  const id="rare-"+goldInput.replace(/:$/,"").replace(":","-");
  return [Object.freeze({
    id,goldInput,goldenFuel:wood,kind:"gold-special",level:Math.max(FARM_COOKING_START,source.level),
    prepSeconds:animal?300:65+source.level*2,
    salePrice:wood?38:Math.ceil(source.salePrice*1.4)+3,
    ingredients:Object.freeze(ingredients),
    art:"assets/farm-dishes/"+base+".webp",name:Object.freeze({"pt-BR":pt,en,zh})
  })];
})]);
const FARM_RECIPES=Object.freeze([...FARM_STANDARD_RECIPES,...FARM_GOLD_RECIPES].sort((a,b)=>a.level-b.level));
const FARM_GOLD_RECIPE_BY_INPUT=new Map(FARM_GOLD_RECIPES.map(recipe=>[recipe.goldInput,recipe]));
const FARM_RECIPE_MAP=new Map(FARM_RECIPES.map(recipe=>[recipe.id,recipe]));
function farmCookingRecipes(){return FARM_RECIPES;}
function farmCookingName(id,lang=language){
  const name=FARM_RECIPE_MAP.get(id)?.name;
  return name?.[lang]||name?.["pt-BR"]||id;
}
function farmCookingArt(id){
  const recipe=FARM_RECIPE_MAP.get(id);
  return recipe?recipe.art||"assets/farm-dishes/"+id+".webp":FARM_COOKING_ASSETS.dish;
}
function farmCookingCount(value){
  const n=Number(value);
  return Number.isFinite(n)?Math.min(Number.MAX_SAFE_INTEGER,Math.max(0,Math.floor(n))):0;
}
function normalizeFarmCookedInventory(saved){
  return Object.fromEntries(FARM_RECIPES.flatMap(({id})=>{
    const n=farmCookingCount(saved?.[id]);return n?[[id,n]]:[];
  }));
}

function normalizeFarmCookingJob(raw,now=Date.now()){
  const recipe=FARM_RECIPE_MAP.get(raw?.id),readyAt=raw?.readyAt;
  if(!recipe||!Number.isSafeInteger(readyAt)||readyAt<1)return null;
  const bonus=raw.bonus===1?1:0,gold=normalizeFarmGoldCount(raw.gold,1+bonus);
  const ellie=raw.ellie===true&&!gold&&!recipe.goldInput&&!recipe.goldenFuel&&
    Object.keys(recipe.ingredients).every(id=>!id.startsWith("gold:"));
  return {id:recipe.id,readyAt:Math.min(readyAt,now+recipe.prepSeconds*1000),...(bonus?{bonus}:{}),...(gold?{gold}:{}),...(ellie?{ellie:true}:{})};
}
