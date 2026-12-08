import assert from 'node:assert/strict';
globalThis.document={getElementById:()=>null};
const {missionProgress}=await import('../src/farm-missions-panel.mjs');
assert.deepEqual(missionProgress([]),{done:0,total:0,share:0});
assert.deepEqual(missionProgress([{claimed:true},{ready:true},{claimed:false}]),{done:1,total:3,share:.333});
assert.deepEqual(missionProgress([{claimed:true},{claimed:true}]),{done:2,total:2,share:1});
const large=[...Array.from({length:3999},()=>({claimed:true})),{ready:true}];
assert.deepEqual(missionProgress(large),{done:3999,total:4000,share:.999});
console.log('Mission completion: only claimed goals count; precise progress cannot reach 100% prematurely.');
