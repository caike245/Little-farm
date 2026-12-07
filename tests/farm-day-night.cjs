const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const source=fs.readFileSync("src/farm-day-night-and-bird.js","utf8");
const W=5*60_000;
const day=Date.UTC(2026,11,7,18,0);
function browser(now){
  let night,sequence=0;
  const timers=new Map(),events=new Map();
  const document={
    hidden:false,getElementById:id=>id==="farmScreen"?{classList:{toggle(k,value){assert.equal(k,"is-night");night=value;}}}:null,
    addEventListener:(type,fn)=>events.set(type,fn)
  };
  vm.runInNewContext(source,{
    document,window:{addEventListener:(type,fn)=>events.set(type,fn)},Date:{now:()=>now},
    setTimeout(fn,delay){const id=++sequence;timers.set(id,{fn,delay});return id;},
    clearTimeout:id=>timers.delete(id)
  });
  return {
    get night(){return night;},get delay(){assert.equal(timers.size,1);return timers.values().next().value.delay;},
    wakeAt(time){now=time;const {fn}=timers.values().next().value;fn();},
    setHidden(hidden,time){now=time;document.hidden=hidden;events.get("visibilitychange")();},
    pageshow(time){now=time;events.get("pageshow")();},get pending(){return timers.size;}
  };
}
assert.equal(browser(day).night,false);
assert.equal(browser(day+W-1).night,false);
assert.equal(browser(day+W).night,true);
assert.equal(browser(day+2*W-1).night,true);
assert.equal(browser(day+2*W).night,false);
assert.equal(browser(day+5*W).night,true);
const tab=browser(day+W-29);
assert.equal(tab.delay,29);
tab.wakeAt(day+W);assert.equal(tab.night,true);
assert.equal(tab.delay,15_000);
assert.equal(browser(day+W+199_234).night,tab.night,"reloading does not change the current period");
tab.setHidden(true,day+W+200);assert.equal(tab.pending,0);
tab.setHidden(false,day+2*W+12);assert.equal(tab.night,false);assert.equal(tab.pending,1);
tab.pageshow(day+3*W+1);assert.equal(tab.night,true);assert.equal(tab.pending,1);
console.log("Day/night: exact UTC five-minute slots, reload independence, background catch-up and a single timer.");
