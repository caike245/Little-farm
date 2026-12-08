/* UTC slots are stable on refresh and need no extra storage or Firebase operations. */
const FarmWeather=(()=>{
  const windowMs=180000;
  const types=Object.freeze({
    snow:Object.freeze({chance:20,growth:.5,production:.5}),
    wind:Object.freeze({chance:15,growth:1,production:.2}),
    heat:Object.freeze({chance:15,growth:1,production:.8}),
    rain:Object.freeze({chance:25,growth:1.2,production:1}),
    sun:Object.freeze({chance:25,growth:1,production:1})
  });
  function fromRoll(roll){
    let cumulative=0;
    for(const [kind,values] of Object.entries(types)){
      cumulative+=values.chance;
      if(roll<cumulative)return kind;
    }
    return 'sun';
  }
  function naturalKindAt(time){
    let hash=(Math.floor(time/windowMs)^0x832e17c3)>>>0;
    hash=Math.imul(hash^(hash>>>16),0x7feb352d);
    hash=Math.imul(hash^(hash>>>15),0x846ca68b);
    return fromRoll(((hash^(hash>>>16))>>>0)/4294967296*100);
  }
  // A personal clear spell can begin and end mid-slot. Include both boundaries
  // in growth integration so using the bed never changes earlier weather.
  function clearWindow(time){
    if(typeof farmBedClearStarts!=="function")return {active:false,next:Infinity};
    const starts=farmBedClearStarts(),duration=farmBedClearDuration();
    let next=Infinity;
    for(let i=starts.length-1;i>=0;i--){
      const at=starts[i];
      if(time>=at)return time<at+duration?{active:true,next:at+duration}:{active:false,next};
      next=at;
    }
    return {active:false,next};
  }
  const kindAt=time=>clearWindow(time).active?"sun":naturalKindAt(time);
  const nextBoundary=time=>Math.min((Math.floor(time/windowMs)+1)*windowMs,clearWindow(time).next);
  const penalty=(value,mitigation)=>value<1?value+(1-value)*mitigation:value;
  const discount=level=>Math.min(29,Math.max(0,Number(level)||0))/100;
  function currentSkills(){
    return typeof farmSkillLevel==='function'?{climate:farmSkillLevel('climate'),itemTime:farmSkillLevel('itemTime')}:{};
  }
  function effects(kind,climate=currentSkills().climate){
    const {growth,production}=types[kind]||types.sun,mitigation=discount(climate);
    return {growth:penalty(growth,mitigation),production:penalty(production,mitigation)};
  }
  function completion(start,units,at=kindAt,mitigation=0){
    let when=start,left=units;
    while(left>0){
      const rate=penalty(types[at(when)].growth,mitigation);
      const boundary=nextBoundary(when),capacity=(boundary-when)*rate;
      if(left<=capacity+1e-7)return Math.min(boundary,when+left/rate);
      left-=capacity;when=boundary;
    }
    return when;
  }
  function earned(start,end,limit,at=kindAt,mitigation=0){
    let when=start,total=0;
    while(when<end&&total<limit){
      const next=Math.min(nextBoundary(when),end);
      total+=(next-when)*penalty(types[at(when)].growth,mitigation);when=next;
    }
    return Math.min(limit,total);
  }
  function cycleAt(plant,crop){
    const value=plant.weatherCycleAt;
    // Legacy plantings keep their old due dates and undiminished yields. New regrowth is weather-aware.
    return Number.isSafeInteger(value)&&value>=plant.plantedAt&&value-plant.plantedAt<=(crop.perennial?crop.growthMs:0)?value:null;
  }
  function growth(plant,crop,now=Date.now(),at=kindAt,skills=currentSkills()){
    const {plantedAt}=plant,amount=crop.growthMs;
    const mitigation=discount(skills.climate),durationFactor=1-discount(skills.itemTime);
    const nominal=Math.max(plantedAt+amount,crop.perennial?Number(plant.fruitReadyAt)||plantedAt+amount:0);
    const cycle=crop.category==="wood"?null:cycleAt(plant,crop);
    if(cycle===null)return {elapsed:Math.min(amount,Math.max(0,now-plantedAt)/durationFactor),
      sproutAt:plantedAt+amount*durationFactor,readyAt:plantedAt+(nominal-plantedAt)*durationFactor,production:1};
    const credit=cycle-plantedAt;
    // Crop durations are bounded. A corrupt or very old timestamp never triggers a scan through months.
    const units=Math.max(0,Math.min(amount*2,nominal-cycle));
    const remaining=(amount-credit)*durationFactor;
    const sproutAt=completion(cycle,remaining,at,mitigation);
    const readyAt=!crop.perennial?sproutAt:completion(cycle,units*durationFactor,at,mitigation);
    return {elapsed:Math.min(amount,credit+earned(cycle,Math.min(now,sproutAt),remaining,at,mitigation)/durationFactor),
      sproutAt,readyAt,production:penalty(types[at(Math.max(cycle,Math.ceil(readyAt)-1))].production,mitigation)};
  }
  function adjustedYield(quantity,production,roll=Math.random()){
    const expected=quantity*production,whole=Math.floor(expected+1e-9);
    // Stochastic rounding preserves the requested reduction across harvests of only 1–5 units.
    return whole+(roll<expected-whole-1e-9?1:0);
  }
  return Object.freeze({types,windowMs,fromRoll,kindAt,naturalKindAt,nextBoundary,completion,earned,cycleAt,growth,adjustedYield,effects});
})();
