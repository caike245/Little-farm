const assert=require("node:assert/strict"),vm=require("node:vm"),fs=require("node:fs");
const ctx=vm.createContext({
  language:"pt-BR",window:{addEventListener(){},dispatchEvent(){}},Event,houseRoom:{hidden:false,querySelector:()=>null},housePlacing:false,
  farmState:{coins:456,wood:12,poultry:{items:{wool:9}}},wardrobeOperationAllowed:()=>true,houseFurnitureFits:()=>true,
  inventoryStock(kind){return kind==="wood"?ctx.farmState.wood:ctx.farmState.poultry.items.wool||0;},
  updateFarmScreen(){},allow:true,saveAllowed:true,saveCalls:0,skill:0,
  persistFarmState(){ctx.saveCalls++;return ctx.saveAllowed;},farmBedCooldownReduction(){return ctx.skill;}
});
const run=s=>vm.runInContext(s,ctx);
for(const name of ["farm-weather-core","farm-interior-layout","farm-bed"])run(fs.readFileSync("src/"+name+".js","utf8"));
assert.equal(run("craftFarmBed()"),"missing");
ctx.farmState.poultry.items.wool=10;
ctx.saveAllowed=false;
assert.equal(run("craftFarmBed()"),"save");
assert.equal(ctx.farmState.wood,12);
assert.equal(ctx.farmState.poultry.items.wool,10);
ctx.saveAllowed=true;
assert.equal(run("craftFarmBed()"),"ok");
assert.equal(ctx.farmState.wood,0);
assert.equal(ctx.farmState.poultry.items.wool,undefined);
assert.equal(ctx.farmState.coins,456);
assert.equal(run("craftFarmBed()"),"unavailable");
assert.equal(run("startFarmBedRest(300005)"),"unavailable");
ctx.farmState.poultry.bed.position=22;
assert.equal(run("farmEllieInBed(100000)"),false);
assert.equal(run("farmEllieInBed(300005)"),true);
assert.equal(ctx.farmState.poultry.bed.readyAt,undefined);
ctx.skill=.012;
const t=run("Array.from({length:20},(_,i)=>i*180000+42000).find(t=>FarmWeather.naturalKindAt(t)==='snow')");
assert.ok(t);
assert.equal(run("startFarmBedRest("+t+")"),"ok");
const end=t+180000,ready=t+3556800;
assert.equal(ctx.farmState.poultry.bed.readyAt,ready);
assert.equal(run("startFarmBedRest("+(t+1)+")"),"cooldown");
assert.equal(run("FarmWeather.kindAt("+(t-1)+")"),"snow");
assert.equal(run("FarmWeather.kindAt("+t+")"),"sun");
assert.equal(run("FarmWeather.nextBoundary("+(t-1)+")"),t);
assert.equal(run("FarmWeather.kindAt("+(end-1)+")"),"sun");
assert.equal(run("FarmWeather.kindAt("+end+")"),run("FarmWeather.naturalKindAt("+end+")"));
assert.equal(run("FarmWeather.completion("+(t-1000)+",1000)"),t+500);
ctx.saveAllowed=false;
assert.equal(run("startFarmBedRest("+ready+")"),"save");
assert.deepEqual([...ctx.farmState.poultry.bed.clear],[t]);
ctx.farmState.poultry.bed=run("normalizeFarmBed(farmState.poultry.bed,"+(t+1000)+")");
assert.equal(ctx.farmState.poultry.bed.readyAt,ready);
assert.equal(run("FarmWeather.kindAt("+(t+1000)+")"),"sun");
ctx.saveAllowed=true;
assert.equal(run("startFarmBedRest("+ready+")"),"ok");
assert.equal(ctx.saveCalls,5);
console.log("Bed: free construction consumes materials once, night sleep is free, cooldown and weather persist, boundaries and rollback are safe.");
