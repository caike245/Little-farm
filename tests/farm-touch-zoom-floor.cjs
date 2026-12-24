const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const outside=fs.readFileSync('src/farm-world-editor.js','utf8');
const get=mobileTerrain=>vm.runInNewContext(outside.slice(outside.indexOf('  function farmLayoutMinimumZoom'),outside.indexOf('  const minZoom='))+'\n(...args)=>farmMinimumZoom(farmLayoutMinimumZoom(...args))',{mobileTerrain});
const dimensions=[393,852,440,852,{x:39.3,y:102.24}];
const desktop=f=>get(false)(...f),mobile=f=>get(true)(...f);
assert.equal(mobile(dimensions),Math.max(.93,Math.min(1.04,desktop(dimensions)*1.12+.06)));
assert.equal(mobile([393,852,1200,2000,{x:0,y:0}]),.93);
assert.equal(mobile([393,852,320,400,{x:0,y:0}]),1.04);
assert.match(outside,/MAX_MAP_ZOOM=mobileTerrain\?1\.50:1\.65/);
assert.equal(get(false)(393,852,1200,2000,{x:0,y:0}),.60);
const setter=outside.slice(outside.indexOf('  function setFarmCameraZoom'),outside.indexOf('  function say('));
for(const mobileTerrain of [false,true]){
 const floor=mobileTerrain?.93:.60,max=mobileTerrain?1.50:1.65,camera={zoom:1,x:0,y:0};
 const ctx={camera,limitZoom:z=>Math.max(floor,Math.min(max,z)),viewportSize:()=>({width:400,height:800}),applyCamera(){}};
 const api=vm.runInNewContext(setter+'\n({setFarmCameraZoom,zoomCamera})',ctx);
 assert.equal(api.setFarmCameraZoom(.2),floor);
 assert.equal(api.setFarmCameraZoom(Infinity),floor);
 for(let i=0;i<5;i++)api.zoomCamera('out');
 assert.equal(camera.zoom,floor);
 api.zoomCamera('in');assert.ok(camera.zoom>floor);
 assert.equal(api.setFarmCameraZoom(10),max);
}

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
