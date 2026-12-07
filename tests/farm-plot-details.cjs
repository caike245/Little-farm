const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const src=name=>fs.readFileSync(new URL("../src/"+name,`file://${__filename}`),"utf8");
const rows=[];
class Element{
  constructor(tag){this.tag=tag;this.children=[];this.listeners={};this.attrs={};this.textContent="";this.open=false;}
  append(...nodes){this.children.push(...nodes);}
  setAttribute(key,value){this.attrs[key]=value;}
  getAttribute(key){return this.attrs[key];}
  addEventListener(key,fn){this.listeners[key]=fn;}
  click(){this.listeners.click?.({target:this});}
  showModal(){this.open=true;}
  close(){this.open=false;this.listeners.close?.();}
  focus(){rows.push(this);}
}
const document={body:new Element("body"),createElement:tag=>new Element(tag),querySelector(query){
  if(query===".farm-visits-dialog[open]")return context.visiting?{}:null;
  return document.body.children.find(el=>el.open)||null;
}};
const crop={id:"apple",perennial:true,growthMs:100000,minHarvest:3,maxHarvest:6};
const state={plots:[{crop:"apple",plantedAt:10000,fruitReadyAt:210000,weatherCycleAt:10000,harvestCount:3}],clearedPlots:[true],coins:27};
const context=vm.createContext({
  Date:{now:()=>context.now},now:20000,language:"pt-BR",CROP_BY_ID:{apple:crop},document,
  farmScreen:{classList:{contains:()=>false}},window:{LittleFarmCanPlay:()=>context.allowed},
  allowed:true,visiting:false,canSave:true,farmState:state,farmRasterSprite:()=>"",farmSprite:()=>"",cropRasterSprite:()=>"",
  cropName:()=> "Maçã",farmQuantity:String,formatGrowthTime:ms=>String(Math.ceil(ms/1000)),
  setInterval(fn){context.refresh=fn;return 1;},clearInterval(){context.refresh=null;},
  persistFarmState(){return context.canSave;},updateFarmScreen(){context.updated=true;},showFarmToast(message){context.notice=message;},
  handlePlotTap(index){context.harvested=index;}
});
vm.runInContext(src("farm-weather-core.js")+src("farm-plot-details.js"),context);
const tap=()=>vm.runInContext("openGrowingPlotDetails(0)",context);
const globals=(s)=>vm.runInContext(s,context);
function find(el,test){return test(el)?el:el.children.map(child=>find(child,test)).find(Boolean);}
function text(value){return find(document.body,n=>n.textContent===value);}
const fact=globals("FarmPlotDetails.facts(farmState.plots[0],CROP_BY_ID.apple,Date.now())");
assert.equal(fact.completed,3); assert.equal(fact.ready,false);assert.equal(fact.remaining,globals("FarmWeather.growth(farmState.plots[0],CROP_BY_ID.apple,Date.now()).readyAt-Date.now()"));
assert.equal(globals("FarmPlotDetails.facts({plantedAt:0},CROP_BY_ID.apple,0).completed"),0);
context.visiting=true;assert.equal(tap(),true);assert.equal(document.body.children.length,0);
context.visiting=false;context.allowed=false;assert.equal(tap(),true);assert.equal(document.body.children.length,0);
context.allowed=true;assert.equal(tap(),true);assert.ok(document.body.children[0].open);assert.ok(text("Maçã"));assert.ok(text("3"));assert.ok(text("Recorrente"));
const confirm=()=>text("Sim, remover").click();
text("Remover plantação").click();
assert.ok(state.plots[0]);text("Manter plantação").click();assert.ok(state.plots[0]);
text("Remover plantação").click();context.canSave=false;confirm();
assert.ok(state.plots[0]);assert.ok(text("Não foi possível salvar. A plantação foi mantida."));assert.equal(context.updated,undefined);
context.canSave=true;confirm();
assert.equal(state.plots[0],null);assert.equal(state.clearedPlots[0],true);assert.equal(state.coins,27);
assert.equal(context.updated,true);assert.equal(document.body.children[0].open,false);
assert.equal(context.refresh,null);
assert.equal(tap(),false);
state.plots[0]={crop:"apple",plantedAt:10000,fruitReadyAt:210000};context.now=20000;
assert.equal(tap(),true);assert.ok(text("0"));context.now=220000;context.refresh();
assert.equal(text("Colher").hidden,false);text("Colher").click();assert.equal(context.harvested,0);assert.equal(tap(),false);
context.now=20000;assert.equal(tap(),true);text("Remover plantação").click();
const replacement={crop:"apple",plantedAt:15000,fruitReadyAt:220000};state.plots[0]=replacement;confirm();
assert.equal(state.plots[0],replacement);assert.equal(document.body.children[0].open,false);
console.log("Growing plot details: weather countdown, recorded cycles, safety guards, cancel, rollback, replacement safety, harvest handoff OK.");
