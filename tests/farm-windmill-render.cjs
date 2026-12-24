const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const world=fs.readFileSync('src/farm-world-editor.js','utf8');
const css=fs.readFileSync('styles/21-farm-poultry.css','utf8');
const zoom=world.slice(world.indexOf('    if(mobileTerrain){\n      // Use a single baked sprite'),world.indexOf('    const blockIn='));
const scene=world.slice(world.indexOf('  function appendFarmWindmill('),world.indexOf('  function renderObjects()'));
const canvas={classList:{contains:()=>distant,toggle:(k,v)=>{assert.equal(k,'is-distant-windmill');distant=v;++writes;}}};
let distant=false,writes=0,overview=false,overviewWrites=0;
const screen={classList:{contains:()=>overview,toggle:(k,v)=>{
  assert.equal(k,'is-mobile-farm-overview');overview=v;++overviewWrites;
}}};
const useZoom=(amount,layoutMinimum=.672,mobileTerrain=true)=>vm.runInNewContext(zoom,{camera:{zoom:amount},layoutMinimum,mobileTerrain,cameraWorld:canvas,screen});
useZoom(1.23);assert.equal(distant,false);
useZoom(.672);assert.equal(distant,true);assert.equal(overview,true);
useZoom(.675);useZoom(.73);assert.equal(overview,true);
assert.equal(overviewWrites,1,'No effect churn while panning or jittering at the floor');
useZoom(.94);assert.equal(overview,false);assert.equal(writes,1,'No mill toggling just above threshold');
useZoom(1.23);assert.equal(distant,false);
useZoom(.672,.672,false);assert.equal(distant,false);
useZoom(1.12,1.12);assert.equal(distant,true,'Small farms still use the stable image at their fit zoom');
useZoom(1.55,1.12);assert.equal(distant,false);
class Element{constructor(tag){this.tag=tag;this.children=[];}append(x){this.children.push(x);}setAttribute(){}}
const mount=vm.runInNewContext(scene+'\nappendFarmWindmill',{mobileTerrain:false,document:{createElement:tag=>new Element(tag)}});
const sprite=new Element('button');mount(sprite);
const images=sprite.children[0].children;
assert.equal(images.length,3);
const rasters=images.map(({src})=>fs.readFileSync(src));
for(const art of rasters){
  assert.equal(art.subarray(8,12).toString(),'WEBP');
  assert.equal(art.subarray(12,16).toString(),'VP8L');
}
assert.ok(!rasters[0].equals(rasters[1])&&!rasters[1].equals(rasters[2]));
assert.match(css,/\.is-distant-windmill \.farm-windmill-still\{display:block\}/);
assert.match(css,/\.is-distant-windmill .*\{\s*display:none;animation:none/);
assert.match(css,/prefers-reduced-motion:reduce/);
assert.match(fs.readFileSync('src/farm-visit-scene.mjs','utf8'),/livestock-mill","assets\/farm-painted\/windmill-still.webp/);
console.log('Windmill: close/far zoom, no churn at small zoom, reduced-motion fallback, lossless sprite layers, static visits.');
let loaded=0;
const mobileMount=vm.runInNewContext(scene+'\nappendFarmWindmill',{
  mobileTerrain:true,document:{createElement:tag=>new Element(tag)},
  Image:class{constructor(){this.complete=true;this.naturalWidth=1080;}},
  cameraWorld:{classList:{add(name){assert.equal(name,'has-overview-mill-art');loaded++;}}}
});
const phoneMill=new Element('button');mobileMount(phoneMill);mobileMount(new Element('button'));
assert.equal(loaded,1,'atlas loaded once and still fallback retained');
assert.equal(phoneMill.children[0].children[3].className,'farm-windmill-overview');
const overviewCss=fs.readFileSync('styles/farm-windmill-overview.css','utf8');
assert.equal((overviewCss.match(/%\{background-position/g)||[]).length,73,'all 72 baked frames and the loop boundary are present');
assert.doesNotMatch(overviewCss,/transform:rotate/);
assert.match(overviewCss,/is-map-panning,.is-overview-settling.*animation-play-state:paused/);
assert.match(overviewCss,/prefers-reduced-motion:no-preference/);
