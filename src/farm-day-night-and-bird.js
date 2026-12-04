/* Eight-minute ambient clock; wildlife responds to the same class as the lighting. */
(()=>{
  const farm=document.getElementById('farmScreen');
  if(!farm)return;
  const cycle=480000,started=Date.now();
  function clock(){
    const phase=((Date.now()-started)%cycle)/cycle;
    farm.classList.toggle('is-night',phase>=.62&&phase<.92);
  }
  clock();
  setInterval(clock,12000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)clock();});
})();
