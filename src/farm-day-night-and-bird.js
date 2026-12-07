/* Fixed UTC slots, like weather: five minutes of day, then five minutes of night.
   Browser reloads and time zones do not reset the cycle. */
(()=>{
  const farm=document.getElementById('farmScreen');
  if(!farm)return;
  const windowMs=5*60_000,clockCheckMs=15_000;
  let timer;
  function clock(){
    clearTimeout(timer);
    const now=Date.now(),slot=Math.floor(now/windowMs);
    farm.classList.toggle('is-night',slot%2!==0);
    if(!document.hidden){
      // Wake at the boundary (or briefly recheck if the device clock changes).
      const next=(slot+1)*windowMs;
      timer=setTimeout(clock,Math.min(clockCheckMs,next-now));
    }
  }
  clock();
  document.addEventListener('visibilitychange',clock);
  window.addEventListener('pageshow',clock);
})();
