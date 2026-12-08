const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync('src/farm-wildlife.js','utf8');
function sampleFlight(dark){
  let time=0,timer=null,nextFrame=null,measure=null,updateMotion=null,reads=0;
  function el(){
    const n={children:[],className:'',style:{setProperty(k,v){this[k]=v;}},
      append(child){child.parent=this;this.children.push(child);},setAttribute(){},
      remove(){const a=this.parent.children;a.splice(a.indexOf(this),1);}};
    return n;
  }
  const workspace=el(),scene={cols:6,rows:9,tiles:Array(54).fill('grass_b')};
  let width=650;const height=830;
  Object.defineProperties(workspace,{offsetWidth:{get(){reads++;return width;}},offsetHeight:{get(){reads++;return height;}}});
  const box=()=>({width,height,left:0,top:0,right:width,bottom:height});
  workspace.getBoundingClientRect=box;
  const motion={matches:false,addEventListener(_,fn){updateMotion=fn;}};
  const ctx=vm.createContext({
    window:{},document:{hidden:false,createElement:el,getElementById(){},addEventListener(){}},
    workspace,viewport:{getBoundingClientRect:box},scene,
    screen:{dataset:{weather:'sun'},classList:{contains:k=>dark&&k==='is-night'}},
    matchMedia:()=>motion,performance:{now:()=>time},MutationObserver:class{observe(){}},
    ResizeObserver:class{constructor(fn){measure=fn;}observe(){}},
    Image:class{},setTimeout(fn){timer=fn;return 1;},clearTimeout(){timer=null;},
    requestAnimationFrame(fn){nextFrame=fn;return 1;},cancelAnimationFrame(){nextFrame=null;}
  });
  vm.runInContext('Math.random=()=>.5;\n'+source+'\nwindow.installFarmWildlife({screen,workspace,viewport,scene:()=>scene,owned:()=>true,obstacles:()=>[]});',ctx);
  const due=dark?800:4600;
  time=due;timer();
  const layer=workspace.children[0],actor=layer.children.find(c=>c.className.includes('farm-wildlife-bird'));
  assert.ok(actor);
  const art=actor.children.find(c=>c.className==='farm-wildlife-bird-art'),[sheet]=art.children;
  assert.equal(sheet.src,'assets/farm-painted/wildlife-'+(dark?'owl':'bird')+'.webp');
  assert.match(actor.style.transform,/^translate3d\(/);
  assert.equal(actor.style.left,undefined);assert.equal(actor.style.top,undefined);
  assert.equal(art.style.backgroundPosition,undefined);
  assert.equal(sheet.style.transform,'translate3d(0%,0,0)');
  const before=actor.style.transform,count=reads;
  time+=dark?146:100;nextFrame(time);
  assert.notEqual(actor.style.transform,before);
  assert.equal(sheet.style.transform,'translate3d(-25%,0,0)');
  assert.equal(reads,count,'no layout reads during the flight');
  width=740;measure();
  time+=12;nextFrame(time);
  assert.equal(reads,count+2,'layout dimensions are only reread after resizing');
  motion.matches=true;updateMotion();
  assert.equal(layer.children.length,0,'reduced motion stops flight');
}
sampleFlight(true);sampleFlight(false);
console.log('Wildlife: owl and bird use clipped, transform-only flight frames with no layout reads or writes per flap.');
