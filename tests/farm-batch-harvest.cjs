const A=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const view=vm.createContext({});
const rd=name=>fs.readFileSync("src/"+name,"utf8");
vm.runInContext(rd("farm-match-weather.js"),view);
const batch=vm.runInContext(rd("farm-batch-harvest.js")+"\nFarmBatchHarvest",view);
const tests=[
 {crop:"carrot"},{crop:"carrot"},{crop:"tomato"},{crop:"corn",remaining:true}
];
A.equal(JSON.stringify(batch.goals(tests)),JSON.stringify({carrot:5,tomato:5}));
const b={goals:batch.goals(tests),progress:batch.blank(batch.goals(tests))};
A.equal(batch.record(b,"weather-puddle"),false);
for(let i=0;i<7;i++)batch.record(b,"carrot");
A.equal(b.progress.carrot,5);A.equal(b.progress.tomato,0);
A.equal(batch.roll(.96,"rain",b.goals,b.progress),"bug");
A.equal(batch.roll(.95,"rain",b.goals,b.progress),"coin");
A.equal(batch.roll(.08,"rain",b.goals,b.progress),"weather-puddle");
A.equal(batch.roll(.4,"rain",b.goals,b.progress,()=>.3),"tomato");
A.equal(JSON.stringify(batch.allocate([{quantity:4},{quantity:2},{quantity:0},{quantity:6}],5)),JSON.stringify([2,2,0,1]));
A.equal(JSON.stringify(batch.allocate([{quantity:0}],10)),JSON.stringify([0]));
const kinds=Array.from({length:20},(_,i)=>({crop:"crop"+i}));
const goals=batch.goals(kinds);
A.equal(Object.keys(goals).length,20);A.ok(Object.values(goals).every(n=>n===5));A.equal(batch.addMoves(goals),20);
A.equal(batch.addMoves(batch.goals(kinds.slice(0,10))),3);
// The total challenge scales by five for each additional crop, not by the
// number of beds. Beating one goal cannot compensate for another.
for(let n=1;n<=kinds.length;n++){
 const g=batch.goals(kinds.slice(0,n)),run={goals:g,progress:batch.blank(g)};
 A.equal(Object.values(g).reduce((sum,value)=>sum+value,0),5*n);
 for(let i=0;i<20;i++)batch.record(run,"crop0");
 A.equal(Object.values(run.progress).reduce((sum,value)=>sum+value,0),5);
 if(n>1)A.equal(batch.remaining(g,run.progress,"crop1"),5);
}
A.deepEqual(Object.keys(batch.goals([{crop:"carrot",remaining:true}])),[]);
console.log("Batch crop goals: duplicates, leftovers, cap per type, refill weights, pests, fair inventory allocation, 20 species");
