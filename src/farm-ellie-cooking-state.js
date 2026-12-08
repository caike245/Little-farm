/* Stored in the normal private farm snapshot, with no separate requests. */
const FARM_ELLIE_COOK_PRICE=1000;
function farmEllieCommonRecipe(recipe){
  return !!recipe&&!recipe.goldInput&&!recipe.goldenFuel&&
    Object.keys(recipe.ingredients).every(id=>!id.startsWith("gold:"));
}
function normalizeFarmEllieCooking(raw){
  if(raw?.unlocked!==true)return null;
  const candidate=FARM_RECIPE_MAP.get(raw.recipeId);
  const recipeId=farmEllieCommonRecipe(candidate)?candidate.id:null;
  return {unlocked:true,recipeId,enabled:!!recipeId&&raw.enabled===true};
}
