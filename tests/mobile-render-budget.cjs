const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const names=['farm-world-editor','farm-terrain-painter','farm-wildlife','farm-weather-surface','farm-weather-view','07-phase-planting-and-harvest-flow','01-farm-progression-and-map'];
for(const n of names)new vm.Script(fs.readFileSync('src/'+n+'.js','utf8'),{filename:n});
const painter=fs.readFileSync('src/farm-terrain-painter.js','utf8');
const raster=mobile=>vm.runInNewContext(painter+"\nFarmTerrainPainter.stableRasterSize",{matchMedia:()=>({matches:mobile})});
for(const [w,h] of [[393,852],[430,932],[1200,2200],[2900,3200]]) {
 const a=raster(false)(w,h,3,1.65),b=raster(true)(w,h,3,1.65);
 assert(b.width<=2048&&b.height<=2048&&b.width*b.height<=2400000);
 console.log('raster '+w+'x'+h+': '+a.width*a.height+' -> '+b.width*b.height+' pixels');
}
const world=fs.readFileSync('src/farm-world-editor.js','utf8');
const scheduler=world.match(/  let cameraFrame=0[^\r\n]+\r?\n  const scheduleCamera=[^\r\n]+/)[0];
let paints=0,scheduled=0;const queue=[];
const step=vm.runInNewContext(scheduler+"\nscheduleCamera",{requestAnimationFrame:f=>(queue.push(f),++scheduled),applyCamera:()=>paints++});
for(let i=0;i<120;i++)step();assert.equal(queue.length,1);queue.shift()();assert.equal(paints,1);step();queue.shift()();assert.equal(paints,2);
console.log('PASS: 120 queued camera inputs coalesce into one frame.');
const app=fs.readFileSync('src/07-phase-planting-and-harvest-flow.js','utf8');
const cropSource=app.slice(app.indexOf('    const fieldCropNodes='),app.indexOf('    window.updateFreeFieldCrops='));
class El{
 constructor(){this.children=[];this.dataset={};this.attrs={};this.style={setProperty:()=>{this.writes++;},removeProperty:()=>{this.writes++;}};this.classList={contains:()=>false,toggle(){}};this.writes=0;}
 set textContent(v){this._text=v;this.writes++;} get textContent(){return this._text;}
 setAttribute(k,v){this.attrs[k]=v;this.writes++;} getAttribute(k){return this.attrs[k];}
 append(...arr){for(const c of arr){this.children.push(c);c.parent=this;}}
 addEventListener(){this.writes++;}
 remove(){this.parent.children=this.parent.children.filter(x=>x!==this);}
}
const layer=new El(),state={phase:1,fieldCrops:Array.from({length:24},(_,i)=>({id:'crop'+i,crop:'carrot',x:i,y:i}))};
const ctx={farmState:state,CLEANUP_PHASES:1,farmScreen:new El(),freeCropLayer:layer,CROP_BY_ID:{carrot:{id:'carrot'}},URL,document:{baseURI:'https://example.invalid/Little-farm/',createElement:()=>new El()},CROP_STAGE_SPRITES:{},FIELD_SPROUT_ART:'sprout',fieldRipeArt:()=> 'ready',FarmWeather:{growth:()=>({elapsed:1,sproutAt:0,readyAt:0,production:3})},farmHarvestLabel:()=> '3 cenouras',cropRasterSprite:id=>'assets/game-sprites/crops/'+id+'.webp',cropName:()=> 'Cenoura',handleFieldCropTap(){},language:'pt-BR'};
const refresh=vm.runInNewContext(cropSource+"\nupdateFreeFieldCrops",ctx);
refresh();assert.equal(layer.children.length,0);
state.phase=2;refresh();assert.equal(layer.children.length,24);
const nodes=layer.children.slice(),writes=nodes.map(n=>n.writes+n.children[1].writes);
for(let i=0;i<30;i++)refresh();assert.deepEqual(layer.children,nodes);assert.deepEqual(nodes.map(n=>n.writes+n.children[1].writes),writes);
state.fieldCrops.splice(2,1);refresh();assert.equal(layer.children.length,23);
state.phase=1;refresh();assert.equal(layer.children.length,0);
console.log('PASS: early tutorial has no legacy crop targets; 24 crops retained/no DOM writes during 30 identical refreshes; removals reconcile.');
