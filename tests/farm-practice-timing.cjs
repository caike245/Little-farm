const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const src=name=>fs.readFileSync('src/'+name+'.js','utf8');
const section=(name,from,to)=>{const s=src(name);return s.slice(s.indexOf(from),s.indexOf(to));};
const main={};main.parent=main;
const ctx=(window)=>vm.createContext({window,farmSkillLevel:()=>10,FARM_TEXTILE:{loom:{ms:540000},basin:{ms:300000}},FARM_WORM_BASE_MS:60000});
function timing(window){
  const c=ctx(window);vm.runInContext(src('farm-practice-timing'),c);
  if(window.LittleFarmPracticeTimers)c.LittleFarmPracticeTimers=window.LittleFarmPracticeTimers;
  vm.runInContext(src('farm-poultry-state')+section('farm-cooking-recipes','function farmRecipeDurationMs','function farmExtraDishes')+
    section('farm-textile','function textileTimeMs','function textileOutputCount'),c);
  return exp=>vm.runInContext(exp,c);
}
const usual=timing(main),sameOrigin=timing({parent:{},origin:'https://example.com',LittleFarmPracticeClock:true}),
  practice=timing({parent:{},origin:'null',LittleFarmPracticeClock:true});
for(const real of [usual,sameOrigin]){
  assert.equal(real('farmAnimalProductionMs(POULTRY_INCUBATE_MS)'),1134000);
  assert.equal(real('farmRecipeDurationMs({prepSeconds:600})'),540000);
  assert.equal(real('textileTimeMs("loom")'),540000);
}
assert.equal(practice('farmAnimalProductionMs(POULTRY_INCUBATE_MS)'),9450);
assert.equal(practice('farmAnimalProductionMs(LIVESTOCK_WOOL_MS,false)'),1620000);
assert.equal(practice('farmRecipeDurationMs({prepSeconds:600})'),4500);
assert.equal(practice('textileTimeMs("loom")'),4500);
assert.equal(practice('rollEllieFishingDelay(()=>0)'),2500);
assert.equal(practice('normalizeEllieFishing({enabled:true},100000).nextAt'),105000);
assert.equal(practice('FARM_ELLIE_MILL_MS'),2500);
assert.equal(practice('LittleFarmPracticeTimers.duration(60000)'),1800);
console.log('Practice timers: opaque opt-in only; ordinary durations and skill reductions preserved.');
