/* Only the opaque, local-only copy of the real farm may accelerate production. */
(()=>{
  if(window.LittleFarmPracticeClock!==true||window.parent===window||window.origin!=="null")return;
  window.LittleFarmPracticeTimers=Object.freeze({duration(ms){
    return Math.min(ms,Math.max(1800,Math.round(ms/120)));
  }});
})();
