const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const outside=fs.readFileSync('src/farm-world-editor.js','utf8');
const get=mobileTerrain=>vm.runInNewContext(outside.slice(outside.indexOf('  function farmMinimumZoom'),outside.indexOf('  const minZoom='))+'\nfarmMinimumZoom',{mobileTerrain});
const dimensions=[393,852,440,852,{x:39.3,y:102.24}];
const desktop=f=>get(false)(...f),mobile=f=>get(true)(...f);
assert.equal(mobile(dimensions),Math.max(.80,Math.min(1.04,desktop(dimensions)*1.12+.06)));
assert.equal(mobile([393,852,1200,2000,{x:0,y:0}]),.80);
assert.equal(mobile([393,852,320,400,{x:0,y:0}]),1.04);
assert.match(outside,/MAX_MAP_ZOOM=mobileTerrain\?1\.50:1\.65/);
assert.equal(get(false)(393,852,1200,2000,{x:0,y:0}),.60);
const home=fs.readFileSync('src/farm-interior-camera.js','utf8');
for(const mobile of [false,true]){
 const mount=vm.runInNewContext(home+'\nmountHouseCamera',{window:{devicePixelRatio:2},matchMedia:()=>({matches:mobile})});
 const world={offsetWidth:1400,offsetHeight:1250,style:{}},handlers={};
 const viewport={getBoundingClientRect:()=>({left:0,top:0,width:320,height:640}),addEventListener:(type,handler)=>handlers[type]=handler};
 const camera={};
 const {step}=mount(viewport,world,camera,{});
 const floor=mobile?.36*1.12:.36;
 assert.equal(camera.scale,floor);
 step(.01);assert.equal(camera.scale,floor);
 step(4);assert.equal(camera.scale,floor*4);
 assert(world.style.transform.startsWith('matrix('));
}
console.log('PASS: touch-only exterior and cottage zoom floors, unchanged desktop floor, cottage can zoom back in.');
