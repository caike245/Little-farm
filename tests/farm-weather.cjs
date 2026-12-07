const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const context=vm.createContext({});
const api=vm.runInContext(fs.readFileSync("src/farm-weather-core.js","utf8")+"\nFarmWeather",context);
const W=api.windowMs,T=Date.UTC(2026,11,4),C={growthMs:60000,perennial:false};
assert.equal(T%W,0);
assert.deepEqual(Array.from({length:100},(_,i)=>api.fromRoll(i)).reduce((counts,id)=>(counts[id]=(counts[id]||0)+1,counts),{}),{snow:20,wind:15,heat:15,rain:25,sun:25});
const sample={};
for(let i=0;i<120000;i++){
 const type=api.kindAt(T+i*W);
 assert.equal(type,api.kindAt(T+i*W+W-1));
 sample[type]=(sample[type]||0)+1;
}
for(const [type,rate] of Object.entries(api.types))assert.ok(Math.abs(sample[type]/1200-rate.chance)<.45);
const plant={plantedAt:T,weatherCycleAt:T};
for(const [kind,duration,production] of [['sun',60000,1],['heat',60000,.8],['wind',60000,.2],['rain',50000,1],['snow',120000,.5]]){
 const result=api.growth(plant,C,T+15000,()=>kind);
 assert.equal(result.readyAt,T+duration);assert.equal(result.production,production);
 assert.equal(result.elapsed,15000*api.types[kind].growth);
}
const switched=t=>t<T+W?'snow':'rain';
const edge={plantedAt:T+W-20000,weatherCycleAt:T+W-20000};
const mixed=api.growth(edge,C,T+W+10000,switched);
assert.equal(mixed.elapsed,22000);
assert.ok(Math.abs(mixed.readyAt-(T+W+50000/1.2))<.001);
assert.equal(mixed.production,1);
assert.equal(api.growth({plantedAt:T},C,T+W,()=> 'wind').production,1);
assert.equal(api.growth({plantedAt:T},C,T+W,()=> 'snow').readyAt,T+60000);
assert.equal(api.cycleAt({plantedAt:T,weatherCycleAt:T+1},C),null);
const P={...C,perennial:true};
assert.equal(api.growth({...plant,fruitReadyAt:T+120000},P,T,()=> 'snow').readyAt,T+240000);
const regrow={plantedAt:T-60000,weatherCycleAt:T,fruitReadyAt:T+60000};
const tree=api.growth(regrow,P,T,()=> 'snow');assert.equal(tree.sproutAt,T);assert.equal(tree.readyAt,T+120000);
for(const [qty,production] of [[1,.2],[4,.8],[5,.5],[5,1],[2,.5],[5,.2]]){
 const total=Array.from({length:100},(_,i)=>api.adjustedYield(qty,production,(i+.5)/100)).reduce((a,b)=>a+b);
 assert.equal(total/100,qty*production);
}
const store=vm.createContext({farmState:{seeds:{},harvestInventory:{},houseLevel:0,plots:[{crop:"carrot"}]},FarmMissionState:{record(){}}});
vm.runInContext(fs.readFileSync("src/farm-gold.js","utf8")+"\n"+fs.readFileSync("src/farm-house-and-storage.js","utf8"),store);
const got=vm.runInContext('storeHarvest({list:farmState.plots,index:0,field:false},{id:"carrot"},0);farmState.plots[0]',store);
assert.equal(got,null);
console.log("Weather: weights, slots, mixed rates, crop maturity, legacy saves, regrowth, zero yields, stochastic rounding");
