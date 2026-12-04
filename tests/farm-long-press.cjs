const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
let serial=0,now=5,activated=0;
const pending=new Map(),window=new EventTarget(),root=new EventTarget();
const ctx=vm.createContext({window,performance:{now:()=>now},setTimeout:fn=>{pending.set(++serial,fn);return serial;},clearTimeout:i=>pending.delete(i)});
const api=vm.runInContext(fs.readFileSync("src/farm-long-press.js","utf8")+"\nFarmLongPress",ctx);
const ready=new AbortController();
const holdStates=[];
api.bind(root,{pick:e=>e.valid,hold:()=>{activated++;return true;},press:a=>holdStates.push(a),signal:ready.signal});
function fire(target,type,fields={}){
 const event=Object.assign(new Event(type,{cancelable:true}),{button:0,isPrimary:true,pointerId:1,pointerType:"touch",detail:1,clientX:10,clientY:10,valid:true,...fields});
 target.dispatchEvent(event);return event.defaultPrevented;
}
function tick(){for(const [i,callback] of [...pending]){pending.delete(i);callback();}}
assert.equal(fire(root,"pointerdown"),false);fire(window,"pointerup");tick();assert.equal(activated,0);
fire(root,"pointerdown");fire(window,"pointermove",{clientX:19});tick();assert.equal(activated,0);
fire(root,"pointerdown");fire(window,"pointerdown",{pointerId:2,isPrimary:false});tick();assert.equal(activated,0);
fire(root,"pointerdown",{button:2});tick();assert.equal(activated,0);
fire(root,"pointerdown",{valid:false});tick();assert.equal(activated,0);
fire(root,"pointerdown");tick();assert.equal(activated,1);
fire(window,"lostpointercapture");now+=1200;
fire(window,"pointerup");assert.equal(fire(root,"click"),true);
assert.equal(fire(root,"click",{pointerType:"",detail:0}),false);
fire(root,"pointerdown");fire(window,"pointerup");assert.equal(fire(root,"click"),false);
fire(root,"pointerdown");ready.abort();tick();assert.equal(activated,1);
assert.equal(holdStates.at(-1),false);
console.log("Long press: short tap, motion, second finger, right button, pointer capture, release, keyboard and abort");
