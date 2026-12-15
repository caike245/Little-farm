const assert=require("node:assert/strict"),vm=require("node:vm"),fs=require("node:fs");
const ctx=vm.createContext({rollFarmGold:()=>0});
vm.runInContext(fs.readFileSync("src/farm-medals.js","utf8"),ctx);
const run=(s)=>JSON.parse(vm.runInContext("JSON.stringify("+s+")",ctx));
assert.equal(run("farmGoldenSeedPrice(1)"),5);
assert.equal(run("farmGoldenSeedPrice(farmGoldenSeedLevel({id:\"watermelon\",unlockLevel:95}))"),50);
assert.equal(run("farmGoldenSeedLevel({id:\"watermelon\",unlockLevel:95})"),100);
const prices=run("Array.from({length:100},(_,i)=>farmGoldenSeedPrice(i+1))");
assert.ok(prices.every((p,i)=>i===0||p>=prices[i-1]));
assert.deepEqual(run("FARM_MEDAL_ANIMALS"),{hen:50,cow:100,sheep:200});
assert.deepEqual(run("farmSeedFirstYield({guaranteedGold:true},0)"),{quantity:1,gold:1});
assert.deepEqual(run("farmSeedFirstYield({guaranteedGold:true},5)"),{quantity:5,gold:1});
assert.deepEqual(run("farmSeedFirstYield({pendingYield:2,pendingGold:1},5)"),{quantity:2,gold:1});
assert.deepEqual(run("farmSeedFirstYield({},5)"),{quantity:5,gold:0});
const rows=run("FARM_MEDAL_COPY"); for(const row of Object.values(rows))assert.deepEqual(Object.keys(row),Object.keys(rows["pt-BR"]));
console.log("PASS: medal pricing, translated catalogue, guaranteed first yield and carry-over.");

vm.runInContext(fs.readFileSync("src/farm-house-and-storage.js","utf8"),ctx);
vm.runInContext(`
 const crop={id:"apple",perennial:true,growthMs:1000};
 const farmState={harvestInventory:{apple:0},goldenInventory:{}};
 let credits=[];
 function creditFarmOutput(kind,id,count,rare){credits.push({count,rare});}
 const FarmMissionState={record(){}};
`,ctx);
const partial=run(`(()=>{
 const plant={guaranteedGold:true},list=[plant],target={list,index:0,field:false};
 const first=storeHarvest(target,crop,4,{normal:0,gold:1},1);
 const keptSingleHarvest=list[0].guaranteedGold;
 const second=storeHarvest(target,crop,99,{normal:3,gold:0});
 return {first,keptSingleHarvest,second,cleared:list[0]===null};
})()`);
assert.deepEqual(partial,{first:{count:1,left:3,gold:1},keptSingleHarvest:true,second:{count:3,left:0,gold:0},cleared:true});
assert.equal(run(`(()=>{
 const list=[{id:"tree",guaranteedGold:true}];
 storeHarvest({list,index:0,field:true},crop,4,{normal:3,gold:1},1);
 return list.length;
})()`),0,"golden perennial removed from a free-field plot");
assert.equal(run(`(()=>{
 const list=[{}];storeHarvest({list,index:0,field:false},crop,3,{normal:3,gold:0},0);
 return list[0].harvestCount;
})()`),1,"a normal perennial regrows");
console.log("Golden seeds: one harvest in beds and free fields, including partial collection; normal perennials regrow.");
