const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const world=fs.readFileSync('src/farm-world-editor.js','utf8');
const queue=[];let renders=0;
const schedule=vm.runInNewContext('let terrainRaf=0;'+world.match(/  function scheduleTerrainDraw\(\)\{[\s\S]*?\n  \}/)[0]+'\nscheduleTerrainDraw',{
 requestAnimationFrame(cb){queue.push(cb);return queue.length;},renderTiles(){renders++;}
});
for(let i=0;i<60;i++)schedule();
assert.equal(queue.length,1);queue.shift()();assert.equal(renders,1);
schedule();queue.shift()();assert.equal(renders,2);
const wildlife=fs.readFileSync('src/farm-wildlife.js','utf8');
const footprints=wildlife.match(/dirtyFlight=drawings\.map[\s\S]*?\n    \}\);/)[0];
const rects=vm.runInNewContext('let dirtyFlight;'+footprints+'dirtyFlight',{
 drawings:[{rect:[10,16,30,36]},{rect:[350,700,370,720]}]
});
const total=rects.reduce((n,[,,w,h])=>n+w*h,0);
const union=(372-8)*(722-14);
assert.equal(total,1152);assert(total<union);
console.log('PASS: 60 brush changes schedule one repaint; distant actor footprint test clears '+total+' vs '+union+' square CSS pixels.');
