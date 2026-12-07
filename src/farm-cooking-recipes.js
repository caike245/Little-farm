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
function defineFarmRecipe(id,ingredients,kind,pt,en,zh,levelOffset=0){
  const level=Math.max(FARM_COOKING_START,...Object.keys(ingredients).map(crop=>CROP_BY_ID[crop].unlockLevel))+levelOffset;
  const prepSeconds=25+level+8*Object.values(ingredients).reduce((total,count)=>total+count,0)+(kind==="mixed"?14:0);
  // Double the raw ingredients plus a small fixed premium for firewood and prep.
  const salePrice=3+2*Object.entries(ingredients).reduce((total,[crop,amount])=>total+CROP_BY_ID[crop].salePrice*amount,0);
  return Object.freeze({id,level,prepSeconds,salePrice,kind,ingredients:Object.freeze(ingredients),name:Object.freeze({"pt-BR":pt,en,zh})});
}
const FARM_RECIPES=Object.freeze([
  ...Object.entries(FARM_SINGLE_DISHES).flatMap(([crop,dishes])=>dishes.map(([id,pt,en,zh],i)=>
    defineFarmRecipe(crop+"-"+id,{[crop]:i+2},"single",pt,en,zh,i*2))),
  ...FARM_MIXED_DISHES.map(([id,ingredients,pt,en,zh])=>defineFarmRecipe(id,ingredients,"mixed",pt,en,zh))
].sort((a,b)=>a.level-b.level));
const FARM_RECIPE_MAP=new Map(FARM_RECIPES.map(recipe=>[recipe.id,recipe]));
function farmCookingRecipes(){return FARM_RECIPES;}
function farmCookingName(id,lang=language){
  const name=FARM_RECIPE_MAP.get(id)?.name;
  return name?.[lang]||name?.["pt-BR"]||id;
}
function farmCookingArt(id){
  return FARM_RECIPE_MAP.has(id)?"assets/farm-dishes/"+id+".webp":FARM_COOKING_ASSETS.dish;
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
  return {id:recipe.id,readyAt:Math.min(readyAt,now+recipe.prepSeconds*1000)};
}
