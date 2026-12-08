const assert=require("node:assert/strict");
const story=require("../src/farm-ellie-story.js");
assert.deepEqual([0,1,3,4,6,7,10].map(story.stage),[0,1,1,2,2,3,3]);
assert.equal(story.unlocked(false,10),1);
assert.deepEqual([0,1,4,7].map(level=>story.unlocked(true,level)),[2,3,4,5]);
assert.deepEqual(story.tips({clean:false,harvest:4,eggs:true}),["cleanup"]);
assert.equal(story.tips({clean:true,harvest:1,freeBeds:true})[0],"harvest");
assert.deepEqual(story.tips({clean:true,harvest:2,eggs:true,hungryHens:true,feed:true,milk:true,hungryCows:true,chicks:true,freeBeds:true,seeds:true,canUpgrade:true}),["batch","eggs","feed","milk","hay","hatch","plant","upgrade","dream"]);
assert.deepEqual(story.tips({clean:true,hungryHens:true,freeBeds:true,seeds:false,moreUpgrades:true}),["noFeed","seeds","save","dream"]);
for(const lang of ["pt-BR","en","zh"]){
  const text=story.languageCopy(lang);
  assert.equal(text.chapters.length,5);
  assert.ok(text.chapters.every(([title,body])=>title.length>=2&&body.length>50));
  for(const key of ["cleanup","plant","harvest","eggs","feed","upgrade","dream","open","close","wealth"])assert.ok(text[key],lang+" "+key);
}
const anchor={x:4,y:4};
const isDry=(x,y)=>x>.2&&x<8&&y>.2&&y<8&&!(x>=3&&x<=4.7&&y>=3&&y<=4.18)&&!(x>=5&&x<=5.6);
const start=story.findDrySpot(anchor,isDry);
assert.ok(start&&isDry(start.x,start.y));
assert.equal(story.findDrySpot(anchor,()=>false),null);
assert.equal(story.route({x:4.9,y:5},{x:5.8,y:5},isDry),false);
assert.equal(story.route({x:1,y:5},{x:2,y:5},isDry),true);
let p=start,moved=0,seed=20261207;
const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/2**32);
for(let i=0;i<60;i++){
  const next=story.nextStep(p,anchor,isDry,rng);
  if(!next)continue;
  assert.ok(story.route(p,next,isDry));
  assert.ok(Math.hypot(next.x-anchor.x,next.y-anchor.y)<=4.1);
  p=next;moved++;
}
assert.ok(moved>40);
console.log("Ellie: unlocks, prioritized tips, translations, dry start and safe randomized walking.");

assert.equal(story.walkProgress(0),0);
assert.equal(story.walkProgress(1),1);
assert.ok(story.walkProgress(.05)<.025,"gentle acceleration");
assert.ok(story.walkProgress(.95)>.975,"gentle braking");
assert.ok(Math.abs(story.walkProgress(.5)-.5)<1e-8);
assert.equal(story.buildWalk(start,anchor,()=>false,rng),null);
let curved=0;
for(let i=0;i<75;i++){
  const walk=story.buildWalk(start,anchor,isDry,rng);
  if(!walk)continue;
  if(walk.samples.length>4)curved++;
  assert.deepEqual(story.walkPoint(walk,0),start);
  assert.ok(Math.hypot(story.walkPoint(walk,1).x-walk.samples.at(-1).x,story.walkPoint(walk,1).y-walk.samples.at(-1).y)<1e-8);
  for(let j=1;j<walk.samples.length;j++)assert.ok(story.route(walk.samples[j-1],walk.samples[j],isDry));
  for(let n=0;n<=100;n++){
    const p=story.walkPoint(walk,story.walkProgress(n/100));
    assert.ok(isDry(p.x,p.y),"the eased and rounded track stays on dry ground");
  }
}
assert.ok(curved>10,"Ellie usually follows several steps with rounded corners");
assert.equal(story.languageCopy("pt-BR").dismiss,"Dispensar dica");
console.log("Ellie: eased starts and stops, rounded paths with tested collision bounds, and localized dismissal.");

for(const weather of ["rain","snow"])assert.equal(story.shelterWeather(weather),true);
for(const weather of ["sun","wind","heat",undefined])assert.equal(story.shelterWeather(weather),false);
for(let level=0;level<=10;level++){
  const seat=story.porchTread(level);
  assert.ok(seat.x>.57&&seat.x<.72&&seat.y>.83&&seat.y<.88);
}
assert.notDeepEqual(story.porchTread(8),story.porchTread(9),"renovated porch has its own anchor");
assert.deepEqual(story.porchTread(undefined),story.porchTread(0));
console.log("Ellie: weather shelter for rain and snow, with a tread calibrated to every house stage.");

const seen=new Map();
const local={getItem:key=>seen.get(key),setItem:(key,value)=>seen.set(key,value)};
const fresh={phase:1,phaseProgress:0,houseLevel:0};
assert.equal(story.claimIntroduction(local,"a",{...fresh,phase:11}),false);
assert.equal(story.claimIntroduction(local,"a",{...fresh,phase:3}),false);
assert.equal(story.claimIntroduction(local,"a",{...fresh,phaseProgress:1}),false);
assert.equal(story.claimIntroduction(local,"a",{...fresh,houseLevel:1}),false);
assert.equal(seen.size,0);
assert.equal(story.claimIntroduction(local,"a",fresh),true);
assert.equal(story.claimIntroduction(local,"a",fresh),false,"a returning account never repeats its introduction");
assert.equal(story.claimIntroduction(local,"b",fresh),true,"another new account may meet Ellie");
assert.equal(story.claimIntroduction(null,"c",fresh),false,"cannot repeat the intro if storage is disabled");
assert.equal(story.claimIntroduction(local,"",fresh),false);
for(const lang of ["pt-BR","en","zh"])assert.notEqual(story.languageCopy(lang).cleanup,story.languageCopy(lang).intro);
console.log("Ellie: first meeting only for a new farm, persisted locally per profile.");

// The obstacle forces a detour; waypoints still end at the cooking position near the fire.
const fire={x:8,y:3,w:1,h:1},from={x:2,y:3.5};
const clear=(x,y)=>x>.2&&x<11&&y>.2&&y<8&&!(x>=4&&x<=6&&y>=1&&y<=5)
  &&!(x>=fire.x-.11&&x<=fire.x+fire.w+.11&&y>=fire.y-.09&&y<=fire.y+fire.h+.09);
assert.equal(story.route(from,{x:7.8,y:3.5},clear),false);
const errand=story.campfirePath(from,fire,clear);
assert.ok(errand&&errand.total>6);
assert.deepEqual(story.walkPoint(errand,0),from);
const arrived=errand.samples.at(-1);
assert.ok(Math.hypot(arrived.x-8.5,arrived.y-3.5)<1.3);
for(let i=1;i<errand.samples.length;i++)assert.ok(story.route(errand.samples[i-1],errand.samples[i],clear));
assert.equal(story.campfirePath(from,fire,(x,y)=>clear(x,y)&&x<7),null);
assert.ok(story.campfirePath({x:7.8,y:3.5},fire,clear).total<1e-8,"already in reach");
console.log("Ellie: campfire path detours without crossing footprints, and waits when all approaches are blocked.");

const rainSeat={x:8.1,y:3.58};
const rainDry=(x,y)=>x>.2&&x<11&&y>.2&&y<8&&!(x>=4&&x<=6&&y<=5)
  &&!(x>=7.5&&x<=8.9&&y>=2.4&&y<=3.82);
const back=story.porchPath(from,rainSeat,rainDry);
assert.ok(back&&back.total>6,"Ellie takes a detour to the stairs");
assert.deepEqual(story.walkPoint(back,0),from);
assert.deepEqual(story.walkPoint(back,1),rainSeat);
for(let i=1;i<back.samples.length-1;i++)assert.ok(story.route(back.samples[i-1],back.samples[i],rainDry),"only the last stair segment may enter the house mask");
assert.notDeepEqual(story.walkPoint(back,.5),rainSeat,"a visible return has intermediate positions");
const out=story.porchPath(rainSeat,rainSeat,rainDry,true);
assert.deepEqual(story.walkPoint(out,0),rainSeat);
assert.ok(rainDry(out.samples.at(-1).x,out.samples.at(-1).y));
assert.equal(story.porchPath(from,rainSeat,(x,y)=>rainDry(x,y)&&x<7),null,"an inaccessible porch cannot teleport Ellie");
const stairs={x:8.1,y:3.69};
assert.deepEqual(story.walkPoint(story.porchPath(stairs,rainSeat,rainDry),0),stairs,"an interrupted stair walk resumes at the current position");
console.log("Ellie porch: safe walk around obstacles, approach and climb, exit stairs, interrupted walk, and blocked porch.");
const cutsStairs=(x,y)=>Math.abs(y-rainSeat.y-.06)>.025;
assert.equal(story.porchPath(from,rainSeat,rainDry,false,cutsStairs),null,"approach cannot bypass the fence on the stairs");
assert.equal(story.porchPath(rainSeat,rainSeat,rainDry,true,cutsStairs),null,"leaving the porch also respects the fence");
assert.equal(story.porchPath(stairs,rainSeat,rainDry,false,()=>false),null,"resuming an interrupted stair walk does not ignore the fence");
