const A=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const view=vm.createContext({});
const rd=name=>fs.readFileSync("src/"+name,"utf8");
vm.runInContext(rd("farm-match-weather.js"),view);
const batch=vm.runInContext(rd("farm-batch-harvest.js")+"\nFarmBatchHarvest",view);
const tests=[
 {crop:"carrot"},{crop:"carrot"},{crop:"tomato"},{crop:"corn",remaining:true}
];
A.equal(JSON.stringify(batch.goals(tests)),JSON.stringify({carrot:4,tomato:4}));
const b={goals:batch.goals(tests),progress:batch.blank(batch.goals(tests))};
A.equal(batch.record(b,"weather-puddle"),false);
for(let i=0;i<7;i++)batch.record(b,"carrot");
A.equal(b.progress.carrot,4);A.equal(b.progress.tomato,0);
A.equal(batch.roll(.96,"rain",b.goals,b.progress),"bug");
A.equal(batch.roll(.95,"rain",b.goals,b.progress),"coin");
A.equal(batch.roll(.08,"rain",b.goals,b.progress),"weather-puddle");
A.equal(batch.roll(.4,"rain",b.goals,b.progress,()=>.3),"tomato");
A.equal(JSON.stringify(batch.allocate([{quantity:4},{quantity:2},{quantity:0},{quantity:6}],5)),JSON.stringify([2,2,0,1]));
A.equal(JSON.stringify(batch.allocate([{quantity:0}],10)),JSON.stringify([0]));
const kinds=Array.from({length:20},(_,i)=>({crop:"crop"+i}));
const goals=batch.goals(kinds);
A.equal(Object.keys(goals).length,20);A.ok(Object.values(goals).every(n=>n===3));A.ok(batch.addMoves(goals)>0);
console.log("Batch crop goals: duplicates, leftovers, cap per type, refill weights, pests, fair inventory allocation, 20 species");
