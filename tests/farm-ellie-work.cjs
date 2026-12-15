const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const realStory=require("../src/farm-ellie-story.js");
const code=fs.readFileSync(require.resolve("../src/farm-ellie.js"),"utf8");
function fixture(mode,{reduced=false,commit=true,due=0,heading="front",deferVertical=false}={}){
  class Element{
    constructor(){
      this.dataset={};this.children=[];this.hidden=false;this.offsetWidth=44;this.offsetHeight=68;
      this.set=new Set();this.attrs={};this.style={setProperty(){}};
      this.classList={contains:k=>this.set.has(k),add:k=>this.set.add(k),remove:k=>this.set.delete(k),
        toggle:(k,v)=>v?this.set.add(k):this.set.delete(k)};
    }
    append(el){this.children.push(el);}
    addEventListener(){}
    setAttribute(k,v){this.attrs[k]=String(v);}
    getAttribute(k){return k==="src"?this.src:this.attrs[k];}
    removeAttribute(k){if(k==="src")delete this.src;else if(k==="data-phase")delete this.dataset.phase;else delete this.attrs[k];}
    querySelector(){return this.children[0]||null;}
  }
  const ids=new Map(),workspace=new Element(),screen=new Element();
  workspace.offsetWidth=360;workspace.offsetHeight=760;screen.dataset.weather="sun";
  const get=id=>{if(!ids.has(id))ids.set(id,new Element());return ids.get(id);};
  get("farmEllieMenuButton").append(new Element());
  let menu=false,automate=true,clock=0,interval,raf=0,stepCount=0,millCount=0,millReady=false;
  const frames=new Map(),fetching=new Map();
  const canvas=()=>{
    const el=new Element(),moves=[];
    const noop=()=>{};
    const ctx={moves,clearRect:()=>{moves.length=0;},save:noop,restore:noop,beginPath:noop,
      closePath:noop,drawImage:noop,translate:noop,rotate:noop,ellipse:noop,stroke:noop,fill:noop,
      moveTo:(x,y)=>moves.push(["start",x,y]),lineTo:(x,y)=>moves.push(["segment",x,y]),
      quadraticCurveTo:(x,y,a,b)=>moves.push(["arc",a,b]),
      createLinearGradient:()=>({addColorStop:noop})};
    el.getContext=()=>ctx;return el;
  };
  const document={body:new Element(),hidden:false,querySelector:()=>menu?{}:null,
    createElement:tag=>{
      if(tag==="canvas")return canvas();
      const el=new Element();
      if(tag==="img"){
        el.naturalWidth=148;
        el.decode=()=>({then(publish){
          if(deferVertical&&/-(front|back)-/.test(el.src))fetching.set(el.src,publish);
          else publish();
        }});
      }
      return el;
    },
    createElementNS:()=>new Element(),getElementById:get,addEventListener(){}};
  const farmState={phase:12,houseLevel:0,plots:[],clearedPlots:[],seeds:{},coins:0,poultry:{flock:[],cows:[]},
    ellieCooking:{unlocked:true},cookingJob:mode==="collect"?{id:"soup",ellie:true}:null};
  const window={matchMedia:()=>({matches:reduced}),LittleFarmCanPlay:()=>true,LittleFarmCanAutomate:()=>automate,
    syncEllieAfk:()=>automate,LittleFarmProfileUid:"test",dispatchEvent(){}};
  const job=()=>({id:"stew",ellie:true});
  const globals={window,document,farmState,language:"pt-BR",CLEANUP_PHASES:10,FARM_HOUSE_MAX:10,ellieCampfireBlocked:false,FARM_ELLIE_FISHING_APPROACH_MS:60000,Date:{now:()=>clock},
    CROP_BY_ID:{},LittleFarmWorld:{hasPoultryBuilding:()=>false},inventoryStock:()=>0,readyHarvestEntries:()=>[],
    nextHouseCost:()=>100,mountEllieCookingSkills:()=>({render(){}}),performance:{now:()=>clock},
    MutationObserver:class{observe(){}},setInterval:init=>interval=init,
    requestAnimationFrame:fn=>{frames.set(++raf,fn);return raf;},cancelAnimationFrame:id=>frames.delete(id),
    FarmEllieStory:{...realStory,findDrySpot:()=>({x:2,y:2}),campfirePath:()=>({total:.02,samples:[{x:2,y:2}]}),
      buildWalk:from=>{
        if(mode!=="walk")return null;
        const offsets={front:[0,1],back:[0,-1],left:[-1,0],right:[1,0]};
        const [x,y]=offsets[heading];
        return {linear:true,total:1,samples:[from,{x:from.x+x,y:from.y+y}]};
      },
      walkPoint:(p,t)=>p.linear?{x:p.samples[0].x+(p.samples[1].x-p.samples[0].x)*t,
        y:p.samples[0].y+(p.samples[1].y-p.samples[0].y)*t}:realStory.walkPoint(p,t)},
    planEllieCooking:()=>stepCount||mode==="fish"||mode==="walk"?null:{kind:mode,previous:farmState.cookingJob},
    stepEllieCooking:()=>{stepCount++;if(!commit)return "save";farmState.cookingJob=job();return mode==="collect"?"collected":"started";},
    planEllieFishing:(spots,now,lead=0)=>mode==="fish"&&!stepCount&&screen.dataset.weather==="sun"&&now+lead>=due?spots:null,
    planEllieMill:()=>millReady&&!millCount?{kind:"mill"}:null,
    stepEllieMill:()=>{millCount++;return {result:"ok",recipe:{ingredient:"corn",item:"feed"}};},
    cropRasterSprite:id=>id+".webp",livestockArt:id=>id+".webp",
    stepEllieFishing:spot=>{assert.ok(clock>=due);stepCount++;assert.equal(spot.id,"river");return commit?{id:"salmon",gold:true}:false;},
    farmGoldItemInfo:(kind,id)=>({art:kind+"-"+id+"-gold.webp"}),farmFishItem:id=>({art:id+".webp"}),
    farmCookingArt:id=>id+".webp",farmRecipeIngredientArt:id=>id+".webp",
    FARM_RECIPE_MAP:new Map([["stew",{ingredients:{carrot:2}}]])
  };
  vm.runInNewContext(code,globals);
  window.installFarmEllie({screen,workspace,suppressClick:()=>false,camera:()=>({width:360,height:760,zoom:1,x:0,y:0}),
    geometry:()=>({cols:6,rows:9,anchor:{x:2,y:2},seat:{x:1,y:1},stairAllowed:()=>true,allowed:()=>true,campfire:{x:2,y:1,w:1,h:1},mill:{x:1,y:1,w:1,h:1},
      fishingSpots:[{id:"river",x:3,y:2,banks:[{x:3,y:2,bx:2.5,by:2.5}]}]})});
  const actor=workspace.children[0],props=actor.children[2],art=props.children[1],tackle=props.children[0];
  const rig=actor.children[1].children.find(el=>el.className==="ellie-work-pose");
  const advance=t=>{clock=t;for(const [id,fn] of Array.from(frames)){frames.delete(id);fn(t);}};
  function tick(t){advance(t);interval();}
  tick(0);tick(500);advance(520);
  return {actor,frames:()=>actor.children[1].children.filter(el=>el.classList.contains("is-ellie-frame")),
    loadArt:()=>{for(const load of fetching.values())load();fetching.clear();},bubble:workspace.children[1].children[0],props,art,tackle,rig,advance,tick,count:()=>stepCount,millCount:()=>millCount,
    cover:()=>menu=true,uncover:()=>menu=false,mill:()=>millReady=true,rain:()=>screen.dataset.weather="rain",
    pause:()=>automate=false,hide:()=>document.hidden=true};
}
const fishing=fixture("fish");
assert.equal(fishing.actor.dataset.work,"cast");
assert.ok(fishing.tackle.children[1].attrs.d);
assert.equal(fishing.count(),0,"do not credit before the cast is shown");
fishing.advance(2051);
assert.equal(fishing.actor.dataset.work,"reel");
assert.equal(fishing.art.src,"fish-salmon-gold.webp","use actual committed species and gold art");
fishing.tick(2450);
assert.equal(fishing.count(),1,"no parallel live catches during the reel");
fishing.advance(4000);
assert.equal(fishing.props.hidden,true);

const waiting=fixture("fish",{due:60000});
waiting.advance(2100);
assert.equal(waiting.actor.dataset.work,"fish-wait");
assert.equal(waiting.count(),0);
const rod=waiting.tackle.children[0].attrs.d, feet=waiting.actor.style.transform;
waiting.tick(16500); waiting.tick(17000);
assert.equal(waiting.bubble.hidden,false,"Ellie still gives tips while waiting");
assert.equal(waiting.tackle.children[0].attrs.d,rod,"fishing rod remains stationary");
assert.equal(waiting.actor.style.transform,feet,"Ellie stands still on the bank");
waiting.tick(59999);
assert.equal(waiting.count(),0);
waiting.tick(60000);
assert.equal(waiting.count(),1);
assert.equal(waiting.actor.dataset.work,"reel");

for(const interrupt of ["cover","hide","pause","rain"]){
  const stopped=fixture("fish",{due:60000});
  stopped.advance(2100);
  stopped[interrupt]();
  stopped.tick(60001);
  assert.equal(stopped.count(),0,"invalid shore wait is canceled: "+interrupt);
  assert.equal(stopped.props.hidden,true);
}
const resumes=fixture("fish",{due:60000});
resumes.advance(2100);resumes.cover();resumes.tick(2300);resumes.uncover();
resumes.tick(2500);resumes.tick(3000);resumes.advance(3100);
assert.equal(resumes.actor.dataset.work,"cast","after UI closes, Ellie validates and recasts");

const mill=fixture("fish",{due:60000});
mill.advance(2100);
mill.mill();mill.tick(2500);mill.tick(3000);
assert.equal(mill.millCount(),1,"ready mill work preempts early shore wait");
assert.equal(mill.count(),0,"mill doesn't craft a catch");
const failed=fixture("fish",{commit:false});
failed.advance(2100);
assert.equal(failed.count(),1);
assert.equal(failed.props.hidden,true);
assert.equal(failed.art.src,undefined,"rolled back catch never displays a fish");
for(const interrupt of ["cover","hide","pause"]){
  const stopped=fixture("fish");
  stopped[interrupt]();stopped.advance(2100);
  assert.equal(stopped.count(),0,"no cast mutation if "+interrupt);
  assert.equal(stopped.props.hidden,true);
}
const cook=fixture("collect");
assert.equal(cook.actor.dataset.work,"collect");
assert.equal(cook.art.src,"soup.webp");
assert.equal(cook.actor.classList.contains("has-work-pose"),true);
const forearm=rig=>rig.getContext().moves.find(step=>step[0]==="segment").slice(1);
const [restX,restY]=forearm(cook.rig);
cook.advance(1070); // full reach, just before pickup
const [reachX,reachY]=forearm(cook.rig);
assert.ok(reachX<restX-18&&reachY>restY+6,"hand moves forward and down relative to the torso");
cook.advance(1570);
const [heldX,heldY]=forearm(cook.rig);
assert.ok(heldX>reachX+17&&heldY<reachY-5,"the grasping hand lifts the dish back");
cook.advance(1790);
assert.equal(cook.actor.dataset.work,"start");
assert.equal(cook.art.src,"carrot.webp");
cook.tick(2000);
assert.equal(cook.count(),1,"collect and refill effects share only one save");
const start=fixture("start",{reduced:true});
assert.equal(start.actor.dataset.work,"start");
assert.equal(start.art.src,"carrot.webp");
start.advance(1290);
assert.equal(start.props.hidden,true,"reduced motion uses a short, static pose");
assert.equal(start.actor.classList.contains("has-work-pose"),false,"the resting sprite returns after work");
console.log("Ellie work: cast and saved fish art, cancellation, compound cooking animation, reduced motion.");

for(const heading of ["front","back","right","left"]){
  const walker=fixture("walk",{heading,deferVertical:true}),vertical=heading==="front"||heading==="back";
  walker.tick(1000);walker.advance(1190);
  assert.equal(walker.frames().length,1,"a decoded fallback must survive an unfinished sprite");
  if(vertical)assert.equal(walker.actor.dataset.facing,"left");
  walker.loadArt();
  const sequence=new Set();
  for(let clock=1200;clock<2690;clock+=16){
    walker.advance(clock);
    assert.equal(walker.frames().length,1,"no frame gaps or overlaps while walking "+heading);
    assert.equal(walker.actor.dataset.facing,heading);
    const shown=walker.frames()[0].src;
    if(vertical)assert.ok(shown.includes("-"+heading+"-"),shown);
    assert.equal(walker.actor.classList.contains("facing-right"),heading==="right");
    sequence.add(shown);
  }
  assert.ok(sequence.size>=3,"walk cycles three decoded gait images");
  walker.advance(2700);
  assert.equal(walker.frames().length,1);
  assert.match(walker.frames()[0].src,/-idle\.webp$/,"standing after arrival is continuous");
}
console.log("Ellie walking: true front/back frames, mirrored sides, delayed assets retain the fallback, and exactly one frame per paint.");

const sewingPaths=vm.runInNewContext(code.slice(code.indexOf("  const sewingFrameSource="),code.indexOf("  const currentOutfit="))+
  "Array.from({length:4},(_,stage)=>[0,1].map(pose=>sewingFrameSource(stage,pose))).flat()");
const paintingDigests=new Set();
for(const file of sewingPaths){
  assert.match(file,/-sewing-rear-[01]\.webp$/,"no side-facing pose used at the machine");
  const blob=fs.readFileSync(require("node:path").join(__dirname,"..",file));
  assert.equal(blob.toString("ascii",8,12),"WEBP");
  paintingDigests.add(require("node:crypto").createHash("sha256").update(blob).digest("hex"));
}
assert.equal(paintingDigests.size,8,"two animated rear poses for all four shared outfits");
console.log("Ellie sewing: two back-facing artwork frames per base outfit.");
