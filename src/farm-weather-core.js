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
  function kindAt(time){
    let hash=(Math.floor(time/windowMs)^0x832e17c3)>>>0;
    hash=Math.imul(hash^(hash>>>16),0x7feb352d);
    hash=Math.imul(hash^(hash>>>15),0x846ca68b);
    return fromRoll(((hash^(hash>>>16))>>>0)/4294967296*100);
  }
  const nextBoundary=time=>(Math.floor(time/windowMs)+1)*windowMs;
  function completion(start,units,at=kindAt){
    let when=start,left=units;
    while(left>0){
      const rate=types[at(when)].growth;
      const boundary=nextBoundary(when),capacity=(boundary-when)*rate;
      if(left<=capacity+1e-7)return Math.min(boundary,when+left/rate);
      left-=capacity;when=boundary;
    }
    return when;
  }
  function earned(start,end,limit,at=kindAt){
    let when=start,total=0;
    while(when<end&&total<limit){
      const next=Math.min(nextBoundary(when),end);
      total+=(next-when)*types[at(when)].growth;when=next;
    }
    return Math.min(limit,total);
  }
  function cycleAt(plant,crop){
    const value=plant.weatherCycleAt;
    // Legacy plantings keep their old due dates and undiminished yields. New regrowth is weather-aware.
    return Number.isSafeInteger(value)&&value>=plant.plantedAt&&value-plant.plantedAt<=(crop.perennial?crop.growthMs:0)?value:null;
  }
  function growth(plant,crop,now=Date.now(),at=kindAt){
    const {plantedAt}=plant,amount=crop.growthMs;
    const nominal=Math.max(plantedAt+amount,crop.perennial?Number(plant.fruitReadyAt)||plantedAt+amount:0);
    const cycle=crop.category==="wood"?null:cycleAt(plant,crop);
    if(cycle===null)return {elapsed:Math.min(amount,Math.max(0,now-plantedAt)),sproutAt:plantedAt+amount,readyAt:nominal,production:1};
    const credit=cycle-plantedAt;
    // Crop durations are bounded. A corrupt or very old timestamp never triggers a scan through months.
    const units=Math.max(0,Math.min(amount*2,nominal-cycle));
    const sproutAt=completion(cycle,amount-credit,at);
    const readyAt=!crop.perennial?sproutAt:completion(cycle,units,at);
    return {elapsed:credit+earned(cycle,Math.min(now,sproutAt),amount-credit,at),sproutAt,readyAt,production:types[at(Math.max(cycle,Math.ceil(readyAt)-1))].production};
  }
  function adjustedYield(quantity,production,roll=Math.random()){
    const expected=quantity*production,whole=Math.floor(expected+1e-9);
    // Stochastic rounding preserves the requested reduction across harvests of only 1–5 units.
    return whole+(roll<expected-whole-1e-9?1:0);
  }
  return Object.freeze({types,windowMs,fromRoll,kindAt,nextBoundary,completion,earned,cycleAt,growth,adjustedYield});
})();
