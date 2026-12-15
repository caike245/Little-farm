// Audio is a device preference, independent from the signed-in farm.
const farmAudioPreferenceKey="littleFarm.audioPreferences.v1";
function restoreAudioPreferences(){
  try{
    const saved=JSON.parse(localStorage.getItem(farmAudioPreferenceKey));
    if(typeof saved?.musicEnabled==="boolean")musicEnabled=saved.musicEnabled;
    if(typeof saved?.soundEnabled==="boolean")soundEnabled=saved.soundEnabled;
    if(typeof saved?.musicVolume==="number"&&Number.isFinite(saved.musicVolume))
      musicVolume=Math.max(0,Math.min(1,saved.musicVolume));
  }catch(_){/* Unavailable storage must not stop the game. */}
}
function persistAudioPreferences(){
  try{localStorage.setItem(farmAudioPreferenceKey,JSON.stringify({musicEnabled,soundEnabled,musicVolume}));}catch(_){}
}
restoreAudioPreferences();
let audioSuspendedForBackground=document.hidden===true;
const activeAudioSources=new Set();
const weatherMusicKinds=new Set(["sun","rain","snow","wind","heat"]);
const weatherMusicScreen=document.getElementById("farmScreen");
const themeBuffers=new Map(),themePending=new Map(),themeRetryAt=new Map(),themePositions=new Map();
const fadingThemes=new Set();
const farmAudioGate=document.getElementById("farmLoginGate");
const nativeAudio=typeof window.LittleFarmAndroidAuth?.postMessage==="function";
let themeUnlocked=nativeAudio,themeSource=null,warmThemeRequest=null;
function farmThemeKind(){
  const kind=weatherMusicScreen?.dataset.weather||(typeof FarmWeather!=="undefined"?FarmWeather.kindAt(Date.now()):"sun");
  return weatherMusicKinds.has(kind)?kind:"sun";
}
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
      syncFarmTheme();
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
      if(audioSuspendedForBackground||document.hidden||(bus==="music"?(!musicEnabled||musicVolume===0):!soundEnabled))return;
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
    function mayPlayTheme(){
      return themeUnlocked&&musicEnabled&&musicVolume>0&&!audioSuspendedForBackground&&!document.hidden&&!farmAudioGate?.open&&window.LittleFarmCanPlay?.()!==false;
    }
    function requestThemeBytes(kind){
      if(warmThemeRequest?.kind===kind)return warmThemeRequest.promise;
      const promise=fetch("assets/audio/weather/"+kind+".mp3?v="+(kind==="sun"?"2":"1"),{cache:"force-cache"})
        .then(response=>{if(!response.ok)throw Error("Music unavailable");return response.arrayBuffer();});
      warmThemeRequest={kind,promise};
      promise.catch(()=>{if(warmThemeRequest?.promise===promise)warmThemeRequest=null;});
      return promise;
    }
    function warmFarmTheme(){
      if(!musicEnabled||musicVolume===0||document.hidden)return;
      const kind=farmThemeKind();
      if(themeBuffers.has(kind)||themePending.has(kind))return;
      if(themeUnlocked){
        const ctx=getAudioContext();
        if(ctx){loadTheme(ctx,kind);return;}
      }
      requestThemeBytes(kind);
    }
    function loadTheme(ctx,kind){
      if(themePending.has(kind)||Date.now()<(themeRetryAt.get(kind)||0))return;
      const encoded=requestThemeBytes(kind);
      const pending=encoded.then(bytes=>{
        if(warmThemeRequest?.promise===encoded)warmThemeRequest=null;
        return ctx.decodeAudioData(bytes);
      })
        .then(buffer=>{
          themeBuffers.delete(kind);themeBuffers.set(kind,buffer);
          // Keep a short decoded cache; encoded music still uses the browser cache.
          for(const key of themeBuffers.keys()){
            if(themeBuffers.size<=2)break;
            if(key!==kind&&key!==themeSource?.kind&&key!==farmThemeKind())themeBuffers.delete(key);
          }
        }).catch(()=>{themeRetryAt.set(kind,Date.now()+30_000);});
      themePending.set(kind,pending);
      pending.then(()=>{
        themePending.delete(kind);
        if(mayPlayTheme()&&farmThemeKind()===kind&&themeBuffers.has(kind))startMusic();
      });
    }
    function releaseTheme(theme){
      try{theme.source.stop();}catch(_){}
      theme.source.disconnect();theme.gain.disconnect();fadingThemes.delete(theme);
    }
    function startMusic(){
      if(!mayPlayTheme())return;
      const kind=farmThemeKind();
      if(themeSource?.kind===kind)return;
      const ctx=getAudioContext();
      if(!ctx)return;
      const buffer=themeBuffers.get(kind);
      if(!buffer){loadTheme(ctx,kind);return;}
      const prev=themeSource,time=ctx.currentTime,fade=prev?1.8:.12;
      const source=ctx.createBufferSource(),gain=ctx.createGain();
      const offset=(themePositions.get(kind)||0)%buffer.duration;
      source.buffer=buffer;source.loop=true;source.connect(gain);gain.connect(musicBus);
      gain.gain.setValueAtTime(0,time);gain.gain.linearRampToValueAtTime(1,time+fade);
      themeSource={kind,source,gain,offset,startedAt:time,gainIn:fade};
      source.start(time,offset);
      if(prev){
        // In a very fast second change, fade from the previous ramp's current value.
        const level=Math.min(1,Math.max(0,(time-prev.startedAt)/prev.gainIn));
        prev.gain.gain.cancelScheduledValues(time);
        prev.gain.gain.setValueAtTime(level,time);
        prev.gain.gain.linearRampToValueAtTime(0,time+fade);
        prev.source.onended=()=>{prev.source.disconnect();prev.gain.disconnect();fadingThemes.delete(prev);};
        prev.source.stop(time+fade);
        fadingThemes.add(prev);
      }
    }
    function stopMusic(){
      if(themeSource){
        const saved=themeSource;themeSource=null;
        themePositions.set(saved.kind,(saved.offset+Math.max(0,audioContext.currentTime-saved.startedAt))%saved.source.buffer.duration);
        releaseTheme(saved);
      }
      for(const theme of fadingThemes)releaseTheme(theme);
    }
    function syncFarmTheme(){
      if(!musicEnabled||musicVolume===0||document.hidden||audioSuspendedForBackground){stopMusic();return;}
      if(farmAudioGate?.open||window.LittleFarmCanPlay?.()===false){stopMusic();warmFarmTheme();return;}
      if(themeUnlocked)startMusic();else warmFarmTheme();
    }
    if(weatherMusicScreen)new MutationObserver(syncFarmTheme).observe(weatherMusicScreen,{attributes:true,attributeFilter:["data-weather"]});
    if(farmAudioGate)new MutationObserver(syncFarmTheme).observe(farmAudioGate,{attributes:true,attributeFilter:["open"]});
    // A tap on the login button also unlocks audio while sign-in is still pending.
    // Browsers still control whether automatic sound is allowed.
    function tryFarmTheme(event){
      if(!event.isTrusted||document.hidden)return;
      audioSuspendedForBackground=false;
      themeUnlocked=true;
      if(!musicEnabled||musicVolume===0)return;
      if(!audioContext||audioContext.state!=="running")getAudioContext();
      syncFarmTheme();
    }
    document.addEventListener("click",tryFarmTheme,true);
    document.addEventListener("keydown",tryFarmTheme,true);
    syncFarmTheme();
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
    
    
