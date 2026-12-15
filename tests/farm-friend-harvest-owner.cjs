const a=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const now=1700000000000,plant={crop:"carrot",plantedAt:now-60e3,weatherCycleAt:now-60e3};
const farmState={plots:[plant],clearedPlots:[true],fieldCrops:[],harvestInventory:{carrot:2}};
let ready=now,space=20,stored=0;
const ctx=vm.createContext({farmState,CROP_BY_ID:{carrot:{id:"carrot",category:"vegetable"},"wood-tree":{id:"wood-tree",category:"wood"}},
  FarmWeather:{growth:()=>({readyAt:ready})},farmHarvestHasRoom:()=>space>0,inventorySpaceFor:()=>space,
  putBatchHarvest(entries){a.equal(entries.length,1);a.strictEqual(entries[0].plant,farmState.plots[0]);stored+=5;farmState.harvestInventory.carrot+=5;farmState.plots[0]=null;return {stored:5,left:0,gold:1};}
});
const api=vm.runInContext(fs.readFileSync("src/farm-friend-harvest.js","utf8")+"\nFarmFriendHarvest",ctx);
const visit=api.project(plant,{plotIndex:0},45,60,now);
const [job]=api.parse(visit);
a.equal(job.crop,"carrot");a.equal(job.at,now);
a.equal(api.parse([...visit,...visit,[-2,3,"carrot",job.key,now],[0,0,"wood-tree",job.key,now]]).length,1);
a.notEqual(api.key(plant,{plotIndex:1}),job.key);
a.notEqual(api.key({...plant,harvestCount:1},{plotIndex:0}),job.key);
a.notEqual(api.key({...plant,plantedAt:plant.plantedAt+1},{plotIndex:0}),job.key);
ready=now+1;a.equal(api.applyOwner(job,now),"wait");a.equal(stored,0);
ready=now;space=0;a.equal(api.applyOwner(job,now),"wait");a.equal(stored,0);
let items;space=10;a.equal(api.applyOwner(job,now,item=>{items=item;}),"credited");a.deepEqual(Array.from(items),[4,1]);a.equal(farmState.harvestInventory.carrot,7);
a.equal(api.applyOwner(job,now),"gone");a.equal(farmState.harvestInventory.carrot,7);
space=0;a.equal(api.applyHelper(job),false);a.equal(farmState.harvestInventory.carrot,7);
space=1;a.equal(api.applyHelper(job),true);a.equal(farmState.harvestInventory.carrot,8);
const journal=api.normalize({owner:{[job.key]:1,"bad":1},ownerItems:{[job.key]:items,bad:[10,1]},helper:["bonus_ABDE123456789","bonus_ABDE123456789","invalid"]});
a.equal(Object.keys(journal.owner).length,1);a.equal(journal.helper.length,1);
a.deepEqual(JSON.parse(JSON.stringify(journal.ownerItems)),{[job.key]:[4,1]});
console.log("Friend harvest: stable crop-cycle identity; stale, immature and full cases preserve crops; full ordinary harvest and one separate bonus.");
