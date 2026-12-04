const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const vm=require('node:vm');

const progress=readFileSync('src/01-farm-progression-and-map.js','utf8');
const source=progress.slice(progress.indexOf('    const FARM_RENAME_COST='),progress.indexOf('    function normalizeFarmSave('));
const farmState={playerName:"",playerNameChanged:false,coins:20500};
const startingCoins=farmState.coins;
let saved=null,writeOK=true;
const ctx=vm.createContext({farmState,window:{LittleFarmProfileUid:'uid00000001'},persistFarmState(){
  if(!writeOK)return false;
  saved=structuredClone(farmState);return true;
}});
vm.runInContext(source,ctx);
const run=code=>vm.runInContext(code,ctx);
assert.equal(run('farmPublicName(window.LittleFarmProfileUid)'), 'Farm 00000001');
assert.equal(run('farmRenameCost()'),0);
assert.equal(run('renameFarmPlayer("Farm 00000001")'),'same');
for(const name of ['x','a'.repeat(25),'nome@exemplo.com','Jo\u202eo','<b>Nome</b>']){
  assert.equal(run('renameFarmPlayer('+JSON.stringify(name)+')'),'invalid');
}
assert.equal(saved,null);
assert.equal(run('renameFarmPlayer("  Joa\\u0303o   da Silva  ")'),null);
assert.equal(saved.playerName,'João da Silva');
assert.equal(saved.coins,startingCoins);
assert.equal(saved.playerNameChanged,true);
assert.equal(run('farmRenameCost()'),10000);
assert.equal(run('renameFarmPlayer("João da Silva")'),'same');
assert.equal(run('renameFarmPlayer("小农场-1")'),null);
assert.equal(saved.coins,10500);
assert.equal(run('renameFarmPlayer("Fazenda Feliz")'),null);
assert.equal(saved.coins,500);
assert.equal(run('renameFarmPlayer("Canteiro 1")'),'poor');
assert.deepEqual(farmState,saved);
farmState.coins=10000;
writeOK=false;
assert.equal(run('renameFarmPlayer("Canteiro 2")'),'failed');
assert.deepEqual(farmState,{...saved,coins:10000});
console.log('Player name: public alias, free first change, paid changes, validation, balance and rollback OK');
