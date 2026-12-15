/* Outdoor livestock limits and normalization of private account state. */
const FARM_ELLIE_MILL_MS=globalThis.LittleFarmPracticeTimers?.duration(5*60_000)??5*60_000;
const POULTRY_BUILDINGS=Object.freeze({coop:{level:20,price:1000},incubator:{level:20,price:500},sheepfold:{level:25,price:10000},barn:{level:20,price:1500},mill:{level:18,price:150},wormFarm:{level:5,price:100}});
const POULTRY_COOP_LIMIT=5,POULTRY_INCUBATOR_LIMIT=3,POULTRY_HEN_PRICE=100,POULTRY_EGG_PRICE=33;
const POULTRY_INCUBATE_MS=21*60_000,POULTRY_LAY_MS=24*60_000;
const LIVESTOCK_COW_LIMIT=5,LIVESTOCK_COW_PRICE=500,LIVESTOCK_MILK_PRICE=100,LIVESTOCK_FEED_SALE_PRICE=3;
const MILL_FLOUR_LEVEL=25,MILL_FLOUR_WHEAT=4,MILL_FLOUR_MIN=4,MILL_FLOUR_MAX=6,MILL_FLOUR_SALE_PRICE=8;
const MILL_SUGAR_SALE_PRICE=5;
const LIVESTOCK_SHEEP_LIMIT=5,LIVESTOCK_SHEEP_PRICE=1000,LIVESTOCK_WOOL_MS=30*60_000,LIVESTOCK_WOOL_MAX=105;
const LIVESTOCK_MILK_MS=25*60_000, LIVESTOCK_STORAGE_FEE=50;
const FARM_ELLIE_FISHING_MIN_MS=300_000,FARM_ELLIE_FISHING_MAX_MS=600_000,FARM_ELLIE_FISHING_CADENCE=2;
function rollEllieFishingDelay(rng=Math.random){
  const duration=FARM_ELLIE_FISHING_MIN_MS+Math.floor(rng()*(FARM_ELLIE_FISHING_MAX_MS-FARM_ELLIE_FISHING_MIN_MS+1));
  return globalThis.LittleFarmPracticeTimers?.duration(duration)??duration;
}
function normalizeEllieFishing(raw,now=Date.now()){
  if(typeof raw?.enabled!=="boolean")return null;
  const stored=Number.isSafeInteger(raw.nextAt)&&raw.nextAt>0?raw.nextAt:0;
  const newest=now+(globalThis.LittleFarmPracticeTimers?.duration(FARM_ELLIE_FISHING_MAX_MS)??FARM_ELLIE_FISHING_MAX_MS);
  let nextAt=newest;
  if(stored){
    if(raw.cadence===FARM_ELLIE_FISHING_CADENCE)nextAt=Math.min(stored,newest);
    else{
      // A legacy deadline was either the initial activation time or one
      // minute after a catch. Add 5–9 minutes to that deadline to give
      // either case a 5–10 minute wait without rerolling on reload.
      const span=FARM_ELLIE_FISHING_MAX_MS-FARM_ELLIE_FISHING_MIN_MS-60_000;
      const stable=(Math.imul(stored^(stored/4_294_967_296|0),0x9e3779b1)>>>0)%(span+1);
      nextAt=Math.min(stored+FARM_ELLIE_FISHING_MIN_MS+stable,newest);
    }
  }
  return {enabled:raw.enabled,nextAt,cadence:FARM_ELLIE_FISHING_CADENCE,...(raw.afk===true?{afk:true}:{})};
}
function normalizeStoredLivestock(raw,now){
  const out={};
  if(!raw||typeof raw!=="object"||Array.isArray(raw))return out;
  for(const [id,animal] of Object.entries(raw)){
    if(!/^a[0-9a-z]{1,13}-[0-9a-z]{1,5}$/.test(id)||!["hen","cow","sheep"].includes(animal?.kind))continue;
    const hen=animal.kind==="hen",time=Number.isSafeInteger(animal.readyAt)&&animal.readyAt>0?
      Math.min(animal.readyAt,now+(hen?POULTRY_LAY_MS:animal.kind==="sheep"?LIVESTOCK_WOOL_MS:LIVESTOCK_MILK_MS)):0;
    const amount=time?Math.max(1,Math.min(hen?3:animal.kind==="sheep"?LIVESTOCK_WOOL_MAX:4,farmCookingCount(animal.amount))):0;
    const gold=normalizeFarmGoldCount(animal.gold,amount);
    out[id]={kind:animal.kind,...(animal.golden===true?{golden:true}:{}),...(time?{readyAt:time,amount}:{}),...(gold?{gold}:{})};
  }
  return out;
}
function farmAnimalProductionMs(base,previewSpeed=true){
  const level=typeof farmSkillLevel==="function"?farmSkillLevel("itemTime"):0;
  const duration=Math.round(base*(100-level)/100);
  return (previewSpeed?globalThis.LittleFarmPracticeTimers?.duration(duration):null)??duration;
}
function normalizePoultry(saved,now=Date.now()){
  const flock=[],henYield=[],henGolden=[],henGoldenYield=[];
  if(Array.isArray(saved?.flock)){
    saved.flock.slice(0,POULTRY_COOP_LIMIT).forEach((time,index)=>{
      if(!Number.isSafeInteger(time)||time<0)return;
      flock.push(Math.min(time,now+POULTRY_LAY_MS));
      // Preserve the egg already promised by a pre-feeding save.
      henYield.push(time?Math.max(1,Math.min(3,farmCookingCount(saved?.henYield?.[index]))):0);
      henGolden.push(saved?.henGolden?.[index]===true);
      henGoldenYield.push(normalizeFarmGoldCount(saved?.henGoldenYield?.[index],henYield.at(-1)));
    });
  }
  const incubation=[],incubationGolden=[],incubationGoldEgg=[];
  if(Array.isArray(saved?.incubation)){
    saved.incubation.forEach((n,i)=>{
      if(!Number.isSafeInteger(n)||n<=0||incubation.length>=POULTRY_INCUBATOR_LIMIT)return;
      incubation.push(Math.min(n,now+POULTRY_INCUBATE_MS));
      incubationGolden.push(saved?.incubationGolden?.[i]===true);
      incubationGoldEgg.push(saved?.incubationGoldEgg?.[i]===true);
    });
  }
  const cows=Array.isArray(saved?.cows)?saved.cows.slice(0,LIVESTOCK_COW_LIMIT).flatMap(cow=>{
    if(!cow||!Number.isSafeInteger(cow.readyAt)||cow.readyAt<0)return [];
    const amount=cow.readyAt?Math.max(1,Math.min(4,farmCookingCount(cow.amount))):0;
    const gold=normalizeFarmGoldCount(cow.gold,amount);
    return [{readyAt:Math.min(cow.readyAt,now+LIVESTOCK_MILK_MS),amount,...(cow.golden===true?{golden:true}:{}),...(gold?{gold}:{})}];
  }):[];
  const sheep=Array.isArray(saved?.sheep)?saved.sheep.slice(0,LIVESTOCK_SHEEP_LIMIT).flatMap(animal=>{
    if(!animal||!Number.isSafeInteger(animal.readyAt)||animal.readyAt<0)return [];
    const amount=animal.readyAt?Math.max(1,Math.min(LIVESTOCK_WOOL_MAX,farmCookingCount(animal.amount))):0;
    const gold=normalizeFarmGoldCount(animal.gold,amount);
    return [{readyAt:Math.min(animal.readyAt,now+LIVESTOCK_WOOL_MS),amount,...(animal.golden===true?{golden:true}:{}),...(gold?{gold}:{})}];
  }):[];
  const sheepCarry=Number.isSafeInteger(saved?.sheepCarry)&&saved.sheepCarry>0&&saved.sheepCarry<10_000?saved.sheepCarry:0;
  const stored=normalizeStoredLivestock(saved?.stored,now);
  const extraIds=["worm","traira","tilapia","tuna","salmon","wool",...(typeof FARM_THREAD_IDS==="undefined"?[]:FARM_THREAD_IDS)];
  const extraItems=Object.fromEntries(extraIds.flatMap(id=>{
    const n=farmCookingCount(saved?.items?.[id]);return n?[[id,n]]:[];
  }));
  const fishing=normalizeEllieFishing(saved?.fishing,now);
  const rawRaising=saved?.wormRaising,rawJob=saved?.wormJob;
  const wormRaising=typeof rawRaising?.enabled==="boolean"?{enabled:rawRaising.enabled,...(rawRaising.afk===true?{afk:true}:{})}:null;
  const wormJob=Number.isSafeInteger(rawJob?.readyAt)&&rawJob.readyAt>0?
    {readyAt:Math.min(rawJob.readyAt,now+60_000),...(rawJob.ellie===true?{ellie:true}:{})}:null;
  const rawMilling=saved?.milling;
  const milling=typeof rawMilling?.enabled==="boolean"?{
    enabled:rawMilling.enabled,
    nextAt:Number.isSafeInteger(rawMilling.nextAt)&&rawMilling.nextAt>0?Math.min(rawMilling.nextAt,now+FARM_ELLIE_MILL_MS):now+FARM_ELLIE_MILL_MS,
    ...(["feed","sugar","flour"].includes(rawMilling.lastItem)?{lastItem:rawMilling.lastItem}:{}),
    ...(rawMilling.afk===true?{afk:true,afkAt:Number.isSafeInteger(rawMilling.afkAt)&&rawMilling.afkAt>0?Math.min(rawMilling.afkAt,now):now}:{})
  }:null;
  const ellieGatherAt=Number.isSafeInteger(saved?.ellieGatherAt)&&saved.ellieGatherAt>0&&
    (fishing?.afk||wormRaising?.afk)?Math.min(saved.ellieGatherAt,now):null;
  const bed=typeof normalizeFarmBed==="function"?normalizeFarmBed(saved?.bed,now):null;
  return {flock,henYield,henGolden,henGoldenYield,incubation,incubationGolden,incubationGoldEgg,cows,
    ...(bed?{bed}:{}),
    ...(sheep.length?{sheep}:{}),...(sheepCarry?{sheepCarry}:{}),
    ...(saved?.textile&&typeof normalizeFarmTextile==="function"?{textile:normalizeFarmTextile(saved.textile,now)}:{}),
    ...(saved?.wardrobe&&typeof normalizeFarmWardrobe==="function"?{wardrobe:normalizeFarmWardrobe(saved.wardrobe,now)}:{}),
    ...(Object.keys(stored).length?{stored}:{}),...(fishing?{fishing}:{}),...(wormRaising?{wormRaising}:{}),...(wormJob?{wormJob}:{}),
    ...(milling?{milling}:{}),...(ellieGatherAt?{ellieGatherAt}:{}),items:{
    ...extraItems,
    egg:farmCookingCount(saved?.items?.egg),milk:farmCookingCount(saved?.items?.milk),feed:farmCookingCount(saved?.items?.feed),flour:farmCookingCount(saved?.items?.flour),sugar:farmCookingCount(saved?.items?.sugar)
  }};
}
