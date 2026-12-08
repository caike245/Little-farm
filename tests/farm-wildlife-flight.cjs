const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync('src/farm-wildlife.js','utf8');
function sampleFlight(dark){
  let time=0,timer=null,nextFrame=null,updateMotion=null,draws=[],clears=[],clips=0,transforms=0;
  const context={setTransform(){transforms++;},clearRect(...args){clears.push(args);},save(){},restore(){},clip(){clips++;},
    beginPath(){},ellipse(){},fill(){},translate(){},scale(){},drawImage(...args){draws.push(args);}};
  function el(){
    return {children:[],className:'',style:{setProperty(k,v){this[k]=v;}},
      append(child){child.parent=this;this.children.push(child);},setAttribute(){},getContext(){return context;},
      remove(){const a=this.parent.children;a.splice(a.indexOf(this),1);}};
  }
  const workspace=el(),viewport=el(),scene={cols:6,rows:9,tiles:Array(54).fill('grass_b')};
  const width=650,height=830,box=()=>({width,height,left:0,top:0,right:width,bottom:height});
  workspace.getBoundingClientRect=box;viewport.getBoundingClientRect=box;
  const motion={matches:false,addEventListener(_,fn){updateMotion=fn;}};
  const ctx=vm.createContext({
    window:{devicePixelRatio:3},document:{hidden:false,createElement:el,getElementById(){},addEventListener(){}},
    workspace,viewport,scene,frame:{width,height,x:0,y:0,unitX:width/6,unitY:height/9,originX:0,originY:0,polygons:[[[0,0],[6,0],[6,9],[0,9]]]},
    screen:{dataset:{weather:'heat'},classList:{contains:k=>dark&&k==='is-night'}},
    matchMedia:()=>motion,performance:{now:()=>time},MutationObserver:class{observe(){}},
    Path2D:class{moveTo(){}lineTo(){}closePath(){}},
    Image:class{constructor(){this.complete=true;this.naturalWidth=512;this.naturalHeight=128;}},
    setTimeout(fn){timer=fn;return 1;},clearTimeout(){timer=null;},
    requestAnimationFrame(fn){nextFrame=fn;return 1;},cancelAnimationFrame(){nextFrame=null;}
  });
  vm.runInContext('Math.random=()=>.5;\n'+source+'\nvar camera=window.installFarmWildlife({screen,workspace,viewport,scene:()=>scene,owned:()=>true,obstacles:()=>[]});camera(frame);',ctx);
  assert.equal(viewport.children.length,1,'one permanent surface outside the world');
  const [canvas]=viewport.children;assert.equal(canvas.className,'farm-flight-canvas');
  assert.equal(canvas.width,975);assert.equal(canvas.height,1245);
  const due=dark?800:4600;
  time=due;timer(); // arrival is entirely transparent at age zero
  assert.equal(draws.length,0);
  time+=dark?148:100;nextFrame(time);
  assert.equal(draws.length,1);
  assert.equal(draws[0][0].src,'assets/farm-painted/wildlife-'+(dark?'owl':'bird')+'.webp');
  assert.equal(draws[0][1],128,'flap samples the second frame of the existing sprite sheet');
  assert.equal(clips,1,'draw is clipped to the projected property');
  assert.equal(viewport.children[0],canvas);assert.equal(workspace.children.length,1,'do not insert the bird into the world');
  assert.ok(workspace.children[0].children.every(child=>!child.className.includes('bird')&&!child.className.includes('owl')));
  const boot=transforms; time+=153;nextFrame(time);
  assert.equal(transforms,boot,'flying never reallocates or resizes the canvas');
  assert.ok(clears.at(-1)[2]<width&&clears.at(-1)[3]<height,'only clear the area the bird previously occupied');
  const before=draws.length;vm.runInContext('camera({...frame,x:-25});',ctx);
  assert.equal(draws.length,before+1,'reproject an active flight when the camera pans');
  motion.matches=true;updateMotion();assert.equal(nextFrame,null);
  assert.equal(viewport.children[0],canvas,'leave the plane mounted when the flight stops');
}
sampleFlight(true);sampleFlight(false);
console.log('Wildlife: both flights stay outside the map DOM, reuse the same canvas and repaint only their own pixels.');
