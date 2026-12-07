const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const rd=name=>fs.readFileSync("src/"+name,"utf8");
const crop={id:"carrot",growthMs:60000,minHarvest:4,maxHarvest:4},pet={id:"apple",growthMs:60000,perennial:true};
const T=Date.UTC(2026,11,4),plant={plantedAt:T,weatherCycleAt:T};
const context=vm.createContext({CROP_CATALOG:[crop,pet],CROP_BY_ID:{carrot:crop,apple:pet,"wood-tree":{id:"wood-tree",category:"wood",growthMs:600000}},
  Date:{now:()=>T},Math:Object.assign(Object.create(Math),{random:()=>.25}),document:{createElement:()=>({setAttribute(){}})},
  farmScreen:{appendChild(){},classList:{contains:()=>false}},language:"pt-BR",CLEANUP_PHASES:10,
  GAME_COPY:{"pt-BR":{plantWinText:"Plantou {crop}"}},cropName:s=>s,
  farmState:{phase:11,plots:[null,null,null],clearedPlots:[true,true,true],seeds:{carrot:2,apple:2,"wood-tree":1},missions:{totals:{plant:0}}}, selectedSeedCrop:"carrot",
  window:{LittleFarmCanPlay:()=>true},skills:{directPlant:1,climate:20,itemTime:20},
  logs:[],farmSkillLevel:id=>context.skills[id]||0, farmSkillRoll:id=>(context.logs.push(id),true),
  FarmMissionState:{record:(kind)=>{context.logs.push(kind);if(kind==="plant")context.farmState.missions.totals.plant++;}},
  grantFarmXp:(amount,options)=>{assert.equal(options.requireSave,true);context.logs.push("save XP:"+amount);return context.failSave?null:amount},updateFarmScreen:()=>context.logs.push("render"),showFarmToast:s=>context.logs.push(s),
  gameText:s=>s,openSeedShop:()=>context.logs.push("shop")
});
vm.runInContext(rd("farm-weather-core.js")+"\n"+rd("07-phase-planting-and-harvest-flow.js")+"\nbeginFarmPuzzle=(...args)=>logs.push(args.join(':'));",context);
const run=s=>vm.runInContext(s,context);
const {growth,effects}=run("FarmWeather"),eps=.01;
const approx=(a,b)=>assert.ok(Math.abs(a-b)<eps,a+" != "+b);
approx(growth(plant,crop,T,()=> "snow").readyAt,T+48000/.6);
approx(growth(plant,crop,T,()=> "snow").production,.6);
approx(effects("snow").growth,.6);
approx(effects("wind").production,.36);
approx(effects("rain").growth,1.2);
approx(growth(plant,crop,T,()=> "wind").production,.36);
approx(growth(plant,crop,T,()=> "heat").production,.84);
approx(growth(plant,crop,T,()=> "rain").readyAt,T+48000/1.2);
assert.equal(growth(plant,crop,T,()=> "rain").production,1);
assert.equal(growth(plant,crop,T,()=> "rain",{}).readyAt,T+50000);
const regrow={plantedAt:T-60000,weatherCycleAt:T,fruitReadyAt:T+60000};
assert.equal(growth(regrow,pet,T,()=> "rain").sproutAt,T);
approx(growth(regrow,pet,T,()=> "rain").readyAt,T+40000);
assert.equal(growth(plant,context.CROP_BY_ID["wood-tree"],T,()=> "snow").readyAt,T+480000);
assert.equal(run('startPlantingRun(0,"carrot")'),true);
assert.equal(context.farmState.seeds.carrot,1);
assert.equal(context.farmState.plots[0].weatherCycleAt,T);
assert.deepEqual(context.logs,["plant","save XP:20","render","Plantou carrot"]);
assert.equal(run('startPlantingRun(0,"carrot")'),false);
assert.equal(run('startPlantingRun(1,"apple")'),true);
assert.equal(context.farmState.plots[1],null);
assert.equal(context.farmState.seeds.apple,2);
assert.equal(context.logs.at(-1),"plant:apple:1");
assert.equal(run('startPlantingRun(2,"wood-tree")'),true);
assert.equal(context.farmState.plots[2].crop,"wood-tree");
context.failSave=true;
assert.equal(run('startPlantingRun(1,"carrot")'),false);
assert.equal(context.farmState.seeds.carrot,1);
assert.equal(context.farmState.plots[1],null);
assert.equal(context.farmState.selectedCrop,"wood-tree");
assert.equal(context.farmState.missions.totals.plant,2);
context.failSave=false;
context.skills.directPlant=0;
assert.equal(run('startPlantingRun(1,"carrot")'),true);
assert.equal(context.logs.at(-1),"plant:carrot:1");
assert.equal(run('farmCropSkillHarvestQuantity(4,.5)'),3);
assert.equal(context.logs.at(-1),"extraCrop");

context.logs.length=0;
const first={crop:"carrot",plantedAt:T-200000,pendingYield:2,pendingGold:1};
const second={crop:"carrot",plantedAt:T-200000};
context.farmState.plots=[first,second];
Object.assign(context,{
 farmHarvestHasRoom:()=>true,
 getHarvestTarget:(entry)=>({list:context.farmState.plots,index:entry.plotIndex}),
 rollFarmGold:quantity=>(context.logs.push("gold:"+quantity),0),
 inventoryBatchAllowance:rows=>rows.map(row=>row.quantity),
 storeHarvest:(target,crop,quantity,allowance,gold)=>(context.logs.push("store:"+quantity+":"+gold),{count:quantity,left:0,gold})
});
assert.equal(run('putBatchHarvest(farmState.plots.map((plant,plotIndex)=>({crop:"carrot",plant,plotIndex}))).stored'),7);
assert.deepEqual(context.logs,["extraCrop","gold:5","store:2:1","store:5:0"]);
console.log("Crop skills: direct planting spends exactly one seed and saves once; perennial still plays; climate mitigation, time, and pending harvest");
