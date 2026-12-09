const assert=require("node:assert/strict");
const {readFileSync}=require("node:fs");
const vm=require("node:vm");
const config=readFileSync("src/00-config-and-sprite-data.js","utf8");
const source=readFileSync("src/07-phase-planting-and-harvest-flow.js","utf8");
const rules=source.slice(0,source.indexOf("    function startDirectCleanupRun("));
const debrisKinds=["stone","branch","grass","bottle","can","snack","shoe"];
const state={phase:1,debrisRemaining:null};
const context=vm.createContext({debrisKinds,farmState:state});
vm.runInContext(config.slice(config.indexOf("    const STARTER_CLEANUP_KINDS="),config.indexOf("    const FARM_FUTURE_SITES"))+rules,context);
const run=expr=>vm.runInContext(expr,context);
const sum=counts=>Object.values(counts).reduce((a,b)=>a+b,0);
assert.equal(run("CLEANUP_PHASES"),5);
for(let phase=1;phase<=11;phase++){
  state.phase=phase;
  assert.equal(sum(run("remainingDirectCleanup()")),Math.max(0,6-phase));
}
state.phase=1;
const initial=run("remainingDirectCleanup()");
assert.deepEqual(Object.keys(initial).filter(kind=>initial[kind]>0),["stone","branch","grass","bottle","can"]);
for(const [index,kind] of ["can","grass","stone","bottle","branch"].entries()){
  assert.equal(run('consumeDirectCleanup('+JSON.stringify(kind)+')'),0);
  state.phase++;
  assert.equal(run('consumeDirectCleanup('+JSON.stringify(kind)+')'),null);
  assert.equal(sum(run("remainingDirectCleanup()")),4-index);
}
// Old saves keep wins they already earned, even if one came from a now-optional prop.
state.phase=4;
state.debrisRemaining={directVersion:1,stone:0,grass:0,shoe:1,branch:1,bottle:1,can:2,snack:2};
const migrated=run("remainingDirectCleanup()");
assert.equal(sum(migrated),2);
assert.equal(migrated.stone,0);
assert.equal(migrated.grass,0);
assert.equal(migrated.shoe,0);
state.phase=6;
assert.equal(sum(run("remainingDirectCleanup()")),0);
for(const kind of debrisKinds)assert.ok([...run('directCleanupKinds('+JSON.stringify(kind)+')')].includes(kind));
console.log("Five independent cleanup wins, zero extra passes, old saves keep every completed win.");
