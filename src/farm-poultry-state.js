/* Fixed limits shared by the shop, save normalization and both Match 3 modes. */
const POULTRY_BUILDINGS=Object.freeze({coop:{level:15,price:1000},incubator:{level:20,price:500}});
const POULTRY_COOP_LIMIT=5,POULTRY_INCUBATOR_LIMIT=3,POULTRY_HEN_PRICE=100,POULTRY_EGG_PRICE=12;
const POULTRY_INCUBATE_MS=21*60_000,POULTRY_LAY_MS=24*60_000;
function normalizePoultry(saved,now=Date.now()){
  const list=(input,limit,max)=>Array.isArray(input)?input.filter(n=>Number.isSafeInteger(n)&&n>0).slice(0,limit).map(n=>Math.min(n,now+max)):[];
  const flock=list(saved?.flock,POULTRY_COOP_LIMIT,POULTRY_LAY_MS);
  return {
    flock,
    incubation:list(saved?.incubation,Math.min(POULTRY_INCUBATOR_LIMIT,POULTRY_COOP_LIMIT-flock.length),POULTRY_INCUBATE_MS),
    items:{egg:farmCookingCount(saved?.items?.egg)}
  };
}
