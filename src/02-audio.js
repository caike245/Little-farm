let audioSuspendedForBackground=document.hidden===true;
const activeAudioSources=new Set();
const farmThemeUrl="assets/audio/entre-canteiros.mp3?v=1";
let themeUnlocked=false,themeBuffer=null,themeLoading=null,themeSource=null,themeStartedAt=0,themeOffset=0,themeRetryAt=0;
function pauseAudioForBackground(){
      audioSuspendedForBackground=true;
      stopMusic();
      if(audioContext){
        for(const source of activeAudioSources){try{source.stop();}catch(_){}}
        activeAudioSources.clear();
        if(audioContext.state==='running')audioContext.suspend().catch(()=>{});
      }
    }
    function resumeAudioAfterForeground(){
      if(document.hidden)return;
      audioSuspendedForBackground=false;
      if(themeUnlocked&&musicEnabled)startMusic();
    }
    document.addEventListener('visibilitychange',()=>{
      if(document.hidden)pauseAudioForBackground();else resumeAudioAfterForeground();
    });
    window.addEventListener('pagehide',pauseAudioForBackground);
    window.addEventListener('pageshow',resumeAudioAfterForeground);
    window.addEventListener('blur',pauseAudioForBackground);
    window.addEventListener('focus',resumeAudioAfterForeground);

    function getAudioContext(){
      const AudioContextClass=window.AudioContext||window.webkitAudioContext;
      if(!AudioContextClass)return null;
      if(!audioContext){audioContext=new AudioContextClass();musicBus=audioContext.createGain();effectsBus=audioContext.createGain();musicBus.connect(audioContext.destination);effectsBus.connect(audioContext.destination);syncAudioBuses();}
      if(!audioSuspendedForBackground&&!document.hidden&&audioContext.state==="suspended")audioContext.resume().catch(()=>{});
      return audioContext;
    }
    function syncAudioBuses(){if(musicBus)musicBus.gain.setTargetAtTime(musicEnabled?musicVolume*.54:0,audioContext.currentTime,.035);if(effectsBus)effectsBus.gain.setTargetAtTime(soundEnabled?1:0,audioContext.currentTime,.025);}
    function playTone(frequency,duration,volume,wave="sine",delay=0,bus="effects"){
      if(audioSuspendedForBackground||document.hidden)return;
      const ctx=getAudioContext();if(!ctx)return;
      const start=ctx.currentTime+delay;
      const oscillator=ctx.createOscillator(),gain=ctx.createGain();
      oscillator.type=wave;oscillator.frequency.setValueAtTime(frequency,start);
      gain.gain.setValueAtTime(.0001,start);
      gain.gain.exponentialRampToValueAtTime(Math.max(.0002,volume),start+.018);
      gain.gain.exponentialRampToValueAtTime(.0001,start+duration);
      oscillator.connect(gain);gain.connect(bus==="music"?musicBus:effectsBus);
      activeAudioSources.add(oscillator);oscillator.addEventListener('ended',()=>activeAudioSources.delete(oscillator),{once:true});
      oscillator.start(start);oscillator.stop(start+duration+.025);
    }
    function startMusic(){
      if(audioSuspendedForBackground||document.hidden||!musicEnabled||!themeUnlocked||themeSource)return;
      const ctx=getAudioContext();
      if(!ctx)return;
      if(!themeBuffer){
        if(themeLoading||Date.now()<themeRetryAt)return;
        themeLoading=fetch(farmThemeUrl,{cache:"force-cache"})
          .then(response=>{if(!response.ok)throw Error("Music unavailable");return response.arrayBuffer();})
          .then(bytes=>ctx.decodeAudioData(bytes))
          .then(buffer=>{themeBuffer=buffer;}).catch(()=>{themeRetryAt=Date.now()+30_000;})
          .finally(()=>{themeLoading=null;if(themeBuffer)startMusic();});
        return;
      }
      const source=ctx.createBufferSource();
      source.buffer=themeBuffer;source.loop=true;source.connect(musicBus);
      themeStartedAt=ctx.currentTime;themeSource=source;
      source.start(0,themeOffset%themeBuffer.duration);
    }
    function stopMusic(){
      if(!themeSource)return;
      themeOffset=(themeOffset+Math.max(0,audioContext.currentTime-themeStartedAt))%themeBuffer.duration;
      const source=themeSource;themeSource=null;
      try{source.stop();}catch(_){}
      source.disconnect();
    }
    // Only browser-approved input unlocks audio. Keep listening so an account
    // login, a failed fetch, or an initially disabled theme can recover later.
    function tryFarmTheme(event){
      if(!event.isTrusted||document.hidden||audioSuspendedForBackground||
         window.LittleFarmCanPlay?.()===false||!musicEnabled||themeSource)return;
      themeUnlocked=true;startMusic();
    }
    document.addEventListener("click",tryFarmTheme);
    document.addEventListener("keydown",tryFarmTheme);
    function playSwapSound(){playTone(440,.07,.045,"triangle");playTone(587.33,.09,.05,"sine",.035);playTone(698.46,.08,.025,"sine",.07);}
    function playClearSound(amount,chain){
      const lift=Math.min(chain,6)*62;
      playTone(523.25+lift,.12,.09,"triangle");
      playTone(659.25+lift,.17,.075,"sine",.045);
      if(amount>=4)playTone(880+lift,.2,.06,"sine",.09);
      if(chain>=2)playComboSound(chain);
    }
    function playComboSound(chain){const level=Math.min(chain,7),base=523.25+level*78;[0,2,4,7].forEach((step,i)=>playTone(base*Math.pow(2,step/12),.16,.085,i%2?"sine":"triangle",i*.075));if(level>=4)playTone(base*2,.22,.07,"sine",.3);}

    goalIcon.innerHTML = '<span class="produce-icon debris-icon"></span>';
    const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
    const randomKind = () => {
      const chance=Math.random();
      if(gameMode==="plant"){
        if(chance<.22)return "soil";if(chance<.40)return "seed";if(chance<.55)return "water";if(chance<.68)return "manure";if(chance<.80)return "hoe";if(chance<.92)return "worm";return "pebble";
      }
      if(gameMode==="harvest"){
        const batch=pendingHarvest?.batch;
        return batch?FarmBatchHarvest.roll(chance,matchWeatherKind,batch.goals,batch.progress):
          FarmMatchWeather.rollHarvest(chance,activeCropId,matchWeatherKind);
      }
      const pool=activeKinds.length?activeKinds:debrisKinds;return pool[Math.floor(Math.random()*pool.length)];
    };
    const rowOf = i => Math.floor(i / SIZE);
    const colOf = i => i % SIZE;
    const at = (r,c) => r * SIZE + c;
    const inBounds = (r,c) => r >= 0 && r < SIZE && c >= 0 && c < SIZE;
    const tile = (type = randomKind(), special = "", allowGold = true) => {
      const batch=pendingHarvest?.batch;
      const golden=allowGold&&gameMode==="harvest"&&(batch?Object.hasOwn(batch.goals,type):type===activeCropId)&&Math.random()<.05;
      return {type:golden?"goldenCrop":type,cropId:golden?type:null,special,golden};
    };
    
    
