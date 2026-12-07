const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const vm=require('node:vm');

const puzzle=readFileSync('src/06-puzzle-board-input-and-combos.js','utf8');
const resolver=puzzle.slice(0,puzzle.indexOf('    function newPuzzleTile('))+puzzle.slice(puzzle.indexOf('    async function resolveBoard('),puzzle.indexOf('    function shuffleBoard('));
const progress=readFileSync('src/01-farm-progression-and-map.js','utf8');
const normalization=progress.slice(progress.indexOf('    const normalizeBestCombo='),progress.indexOf('    function normalizeFarmSave('));
const match=()=>new Map([[0,{}]]);

async function run({rounds,previous=0,cancelAt=Infinity}){
  let steps=0,saved=null;
  const observed=[];
  const vmState={
    SIZE:1,grid:[{type:'carrot'}],farmState:{bestCombo:previous,level:1},
    activeKinds:[],fallingTimer:null,tileElements:new Map(),gameMode:'test',boardEl:{children:[]},collected:0,
    showCombo:n=>observed.push(n),getUnlockedKinds:()=>[],connectedGroups:()=>[],expandSpecials(){},expandFarmTools(){},rewardGoldenGroups(){},
    rowOf:()=>0,at:()=>0,tile:()=>({type:'carrot'}),grantFarmXp(){},playClearSound(){},updateHud(){},sleep:async()=>{steps++},render(){},
    findMatches:()=>--rounds>0?match():new Map(),persistFarmState:()=>{saved=vmState.farmState.bestCombo},
    first:match(),cancelled:()=>steps>=cancelAt
  };
  const resolved=await vm.runInNewContext(resolver+'resolveBoard(first, 0, cancelled)',vmState);
  return {resolved,saved,lastDisplayed:observed.at(-1),bestCombo:vmState.farmState.bestCombo};
}

(async()=>{
  assert.equal(vm.runInNewContext(normalization+'normalizeBestCombo(undefined)'),0);
  assert.equal(vm.runInNewContext(normalization+'normalizeBestCombo("24")'),0);
  assert.equal(vm.runInNewContext(normalization+'normalizeBestCombo(24)'),24);
  assert.deepEqual(await run({rounds:24}),{resolved:true,saved:24,lastDisplayed:24,bestCombo:24});
  assert.deepEqual(await run({rounds:3,previous:24}),{resolved:true,saved:24,lastDisplayed:3,bestCombo:24});
  assert.deepEqual(await run({rounds:1}),{resolved:true,saved:0,lastDisplayed:undefined,bestCombo:0});
  assert.deepEqual(await run({rounds:7,previous:2,cancelAt:5}),{resolved:false,saved:null,lastDisplayed:3,bestCombo:2});
  console.log('Match-3 best combo: completed cascade, no x20 cap, no decrease, no cancelled record, compatible with older saves');
})().catch(error=>{console.error(error);process.exitCode=1});
