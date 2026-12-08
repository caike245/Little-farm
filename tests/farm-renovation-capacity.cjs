const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
let skill=0;
const farmState={houseLevel:2,seeds:{carrot:300},poultry:{items:{},stored:{}}};
const c=vm.createContext({farmState,language:"pt-BR",farmSkillLevel:id=>id==="bag"?skill:0});
const run=s=>vm.runInContext(s,c);
run(fs.readFileSync("src/farm-house-and-storage.js","utf8"));
assert.deepEqual(Array.from(run("Array.from({length:11},(_,i)=>inventoryCapacity(i))")),
  [10,15,25,40,60,85,115,150,190,235,285]);
assert.equal(run("nextHouseCost()"),2000,"renovation price progression stays separate");
assert.equal(run("inventoryQuantity()"),30);
assert.equal(run("inventoryFree()"),0);
assert.equal(run("inventoryCanApply([['seed','carrot',1]])"),false);
assert.equal(run("inventoryCanApply([['seed','carrot',-10]])"),true);
assert.equal(farmState.seeds.carrot,300,"applying the limit never truncates existing inventory");
farmState.houseLevel=3;
assert.equal(run("inventoryFree()"),10);
skill=3.45;
assert.equal(run("inventoryCapacity()"),43,"existing additive bag skills still work");
console.log("House upgrades: cumulative +5 × level, unchanged prices, preserved stock and skill slots.");
