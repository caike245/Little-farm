/* Stored in the normal private farm snapshot, with no separate requests. */
const FARM_ELLIE_COOK_PRICE=1000;
function farmEllieCommonRecipe(recipe){
  return !!recipe&&!recipe.goldInput&&!recipe.goldenFuel&&
    Object.keys(recipe.ingredients).every(id=>!id.startsWith("gold:"));
}
// Most valuable per plate; break ties by cooking time, then stable recipe ID.
const FARM_ELLIE_COOK_RECIPES=Object.freeze(FARM_RECIPES.filter(farmEllieCommonRecipe)
  .sort((a,b)=>b.salePrice-a.salePrice||a.prepSeconds-b.prepSeconds||a.id.localeCompare(b.id,"en")));
function normalizeFarmEllieCooking(raw){
  if(raw?.unlocked!==true)return null;
  return {unlocked:true,enabled:raw.enabled===true};
}
