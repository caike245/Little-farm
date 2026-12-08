/* 5 real minutes of daylight (06:00–18:00) and 5 of night.
   Original farms keep their UTC phase until they use the bed. */
const FARM_DAY_HALF_MS=300_000;
function farmGameClock(now=Date.now()){
  const saved=typeof farmBedState==="function"?farmBedState()?.morningAt:0;
  const anchor=saved>0&&saved<=now?saved:0;
  const length=2*FARM_DAY_HALF_MS;
  const phase=((now-anchor)%length+length)%length;
  const minutesOfDay=(360+Math.floor(phase*1440/length))%1440;
  const night=phase>=FARM_DAY_HALF_MS;
  return {hours:Math.floor(minutesOfDay/60),minutes:minutesOfDay%60,night,
    nextBoundary:now+(night?length:FARM_DAY_HALF_MS)-phase};
}
(()=>{
  const farm=document.getElementById('farmScreen');
  if(!farm)return;
  let timer;
  function clock(){
    clearTimeout(timer);
    const now=Date.now(),{night,nextBoundary}=farmGameClock(now);
    farm.classList.toggle('is-night',night);
    if(!document.hidden)timer=setTimeout(clock,Math.min(15_000,nextBoundary-now));
  }
  clock();
  document.addEventListener('visibilitychange',clock);
  window.addEventListener('pageshow',clock);
  window.addEventListener('littlefarm-clock-change',clock);
})();
