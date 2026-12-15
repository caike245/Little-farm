const assert=require("node:assert/strict");
const fs=require("node:fs"),vm=require("node:vm"),path=require("node:path");
const audio=fs.readFileSync(path.join(__dirname,"../src/02-audio.js"),"utf8");
const key="littleFarm.audioPreferences.v1";
function boot(store,denied=false){
  const traffic=[];
  const ctx=vm.createContext({
    window:{addEventListener(){}},
    document:{hidden:false,getElementById(){return null;},addEventListener(){}},
    goalIcon:{},
    localStorage:{
      getItem(k){if(denied)throw Error("denied");return store.get(k)??null;},
      setItem(k,v){if(denied)throw Error("denied");store.set(k,v);}
    },
    fetch(url){traffic.push(url);return Promise.resolve({ok:true,arrayBuffer:()=>new ArrayBuffer(0)});},
  });
  vm.runInContext("let musicEnabled=true,soundEnabled=true,musicVolume=.65;"+audio,ctx);
  const state=()=>JSON.parse(vm.runInContext("JSON.stringify({musicEnabled,soundEnabled,musicVolume})",ctx));
  return {ctx,state,traffic};
}
const store=new Map();
const first=boot(store);
assert.deepEqual(first.state(),{musicEnabled:true,soundEnabled:true,musicVolume:.65});
assert.equal(first.traffic.length,1);
vm.runInContext("musicEnabled=false;soundEnabled=false;musicVolume=.35;persistAudioPreferences();",first.ctx);
assert.deepEqual(boot(store).state(),{musicEnabled:false,soundEnabled:false,musicVolume:.35});
assert.equal(boot(store).traffic.length,0);
vm.runInContext("musicEnabled=true;musicVolume=0;persistAudioPreferences();",first.ctx);
assert.deepEqual(boot(store).state(),{musicEnabled:true,soundEnabled:false,musicVolume:0});
assert.equal(boot(store).traffic.length,0);
store.set(key,"{invalid");
assert.deepEqual(boot(store).state(),{musicEnabled:true,soundEnabled:true,musicVolume:.65});
store.set(key,JSON.stringify({musicEnabled:false,soundEnabled:"false",musicVolume:9}));
assert.deepEqual(boot(store).state(),{musicEnabled:false,soundEnabled:true,musicVolume:1});
const fallback=boot(store,true);
assert.equal(fallback.state().musicVolume,.65);
assert.doesNotThrow(()=>vm.runInContext("persistAudioPreferences();",fallback.ctx));
console.log("Audio preferences: default, independent on/off, selected volume, zero, corrupt or unavailable storage.");
