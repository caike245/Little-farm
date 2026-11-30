let audioSuspendedForBackground=document.hidden===true;
const activeAudioSources=new Set();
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
      if(musicEnabled)startMusic();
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
    function syncAudioBuses(){if(musicBus)musicBus.gain.setTargetAtTime(musicEnabled?musicVolume:0,audioContext.currentTime,.035);if(effectsBus)effectsBus.gain.setTargetAtTime(soundEnabled?1:0,audioContext.currentTime,.025);}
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
    const ambientTracks=[
      {tempo:510,notes:[392,523.25,440,587.33,523.25,659.25,587.33,440,392,523.25,659.25,587.33,523.25,440,349.23,392],bass:[196,164.81,174.61,146.83],wave:"sine"},
      {tempo:620,notes:[329.63,392,493.88,440,392,329.63,293.66,349.23,392,440,523.25,493.88,440,392,329.63,293.66],bass:[146.83,174.61,130.81,164.81],wave:"triangle"},
      {tempo:455,notes:[440,523.25,659.25,587.33,523.25,440,392,523.25,587.33,698.46,659.25,587.33,523.25,392,349.23,440],bass:[220,196,164.81,174.61],wave:"sine"}
    ];
    function pickTrack(){let next=Math.floor(Math.random()*ambientTracks.length);if(ambientTracks.length>1&&next===currentTrack)next=(next+1+Math.floor(Math.random()*(ambientTracks.length-1)))%ambientTracks.length;currentTrack=next;currentTrackStep=0;}
    function musicBeat(){
      if(audioSuspendedForBackground||document.hidden){musicTimer=null;return;}
      if(!musicEnabled){musicTimer=null;return;}
      if(currentTrack<0)pickTrack();
      const track=ambientTracks[currentTrack],n=currentTrackStep;
      playTone(track.notes[n],.38,.065,track.wave,0,"music");
      if(n%4===0)playTone(track.bass[(n/4)%track.bass.length],.62,.045,"triangle",.02,"music");
      currentTrackStep++;
      if(currentTrackStep>=track.notes.length){pickTrack();musicTimer=setTimeout(musicBeat,track.tempo*1.5);}
      else musicTimer=setTimeout(musicBeat,track.tempo);
    }
    function startMusic(){if(audioSuspendedForBackground||document.hidden||!musicEnabled||musicTimer)return;if(!getAudioContext())return;if(currentTrack<0)pickTrack();musicBeat();}
    function stopMusic(){if(musicTimer){clearTimeout(musicTimer);musicTimer=null;}}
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
        // Menos frutas no tabuleiro e mais itens utilitários para desacelerar combos fáceis.
        // Fruta 44%, tesoura 20%, luvas 17%, embalagem 17%, moeda 1,5%, praga 0,5%.
        if(chance<.44)return activeCropId;if(chance<.64)return "scissors";if(chance<.81)return "gloves";if(chance<.98)return "package";if(chance<.995)return "coin";return "bug";
      }
      const pool=activeKinds.length?activeKinds:debrisKinds;return pool[Math.floor(Math.random()*pool.length)];
    };
    const rowOf = i => Math.floor(i / SIZE);
    const colOf = i => i % SIZE;
    const at = (r,c) => r * SIZE + c;
    const inBounds = (r,c) => r >= 0 && r < SIZE && c >= 0 && c < SIZE;
    const tile = (type = randomKind(), special = "") => {
      const golden=gameMode==="harvest"&&type===activeCropId&&Math.random()<.05;
      return {type:golden?"goldenCrop":type,cropId:golden?activeCropId:null,special,golden};
    };
    
    
