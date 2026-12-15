/* The public projection uses fixed art IDs and visual state only. Never serialize farmState. */
const tileIds=["grass_b","grass_a","grass_clover","grass_flower","path_cross","soil","water_tile"];
const tileCodes={grass_b:0,grass_a:1,grass_clover:2,grass_flower:3,path_vertical:4,path_horizontal:4,path_cross:4,soil:5,water_tile:6};
const root="assets/farm-painted/";
const objectArt={
  pine_tree:"tree-pine.png",maple_tree:"tree-broadleaf.png",flower_bush:"bush-flowering.png",stump:"stump.png",
  farmhouse:"farmhouse.png",wood_cabin:"cabin.png",red_barn:"barn.png",chicken_coop:"chicken-coop.png",
  well:"well.png",bridge:"bridge.png",pond:"pond.png",windmill:"windmill.png",
  "campfire-pot":"campfire-pot.webp",
  fence_horizontal:"fence-horizontal.png",fence_vertical:"fence-vertical.png",gate:"gate.png",
  grass_a:"detail-grass-a.svg",grass_b:"detail-grass-b.svg",grass_clover:"detail-clover.svg",grass_flower:"detail-flower.svg"
};
const poultryArtPaths=new Map([
  ["poultry-coop","assets/farm-poultry/coop.webp"],
  ["poultry-incubator","assets/farm-poultry/incubator.webp"],
  ["livestock-barn","assets/farm-livestock/barn.webp"],
  ["livestock-sheepfold","assets/farm-painted/sheepfold.webp"],
  ["livestock-mill","assets/farm-painted/windmill-turning.svg"],
  ["worm-farm","assets/farm-fishing/worm-farm.webp?v=painted-2"]
]);
// Keep only the species and golden appearance; timestamps, yields and IDs stay private.
const visitAnimalKinds=[
  ["poultry-coop","assets/farm-poultry/hen.webp",.34],
  ["livestock-barn","assets/farm-livestock/cow.webp",.95],
  ["livestock-sheepfold","assets/farm-painted/sheep.webp",.66]
];
const visitAnimalLimit=5;
function visitAnimalAppearance(state){
  const flags=(list,isGold)=>Array.isArray(list)?list.slice(0,visitAnimalLimit).map((animal,i)=>isGold(animal,i)?"1":"0").join(""):"";
  return [
    flags(state?.flock,(_,i)=>state.henGolden?.[i]===true),
    flags(state?.cows,animal=>animal?.golden===true),
    flags(state?.sheep,animal=>animal?.golden===true)
  ];
}
const allowedObject=id=>Object.hasOwn(objectArt,id)||poultryArtPaths.has(id);
const visitBuilding= new Set(["farmhouse","wood_cabin","red_barn","chicken_coop","well","windmill","campfire-pot"]);
const debrisIds=new Set(["stone","branch","grass","bottle","can","snack","shoe"]);
const stages=new Set(["sprout","growing","ready"]);
const finite=(n,min,max)=>typeof n==="number"&&Number.isFinite(n)&&n>=min&&n<=max;
const pos=v=>Array.isArray(v)&&finite(v[0],0,100)&&finite(v[1],0,100);
const q=n=>Math.round(n*100)/100;
const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,n));
const sizeLimit=180000;
function cropStage(plant,now){
  const crop=plant&&Object.hasOwn(CROP_BY_ID,plant.crop)?CROP_BY_ID[plant.crop]:null;
  if(!crop)return [null,null];
  const {sproutAt,readyAt,elapsed}=FarmWeather.growth(plant,crop,now);
  return [crop.id,now>=readyAt||plant.pendingYield?"ready":crop.perennial&&now>=sproutAt||crop.id==="carrot"&&elapsed>=crop.growthMs*.45?"growing":"sprout"];
}
function visitCrop(plant,now){
  const view=cropStage(plant,now);
  if(view[0]&&Number.isSafeInteger(plant?.harvestCount)&&plant.harvestCount>0)view.push(plant.harvestCount);
  return view;
}
export function exportVisit(){
  const s=window.LittleFarmWorld.getState();
  const land=FarmLandZones.layout(farmState.landSides,farmState.landPlots);
  const now=Date.now(),remaining=remainingDirectCleanup();
  const scene={
    v:1,c:s.cols,r:s.rows,
    t:s.tiles.map(id=>tileCodes[id]??0).join(""),
    lots:land.owned.map(poly=>poly.map(([x,y])=>[q(x+s.originX),q(y+s.originY)])),
    house:[q(s.houseAnchor.x),q(s.houseAnchor.y),clamp(Math.trunc(farmState.houseLevel)||0,0,10)],
    objects:s.objects.filter(o=>allowedObject(o.asset)&&!o.debris&&(o.stage!=="cleared"||farmState.phase>CLEANUP_PHASES)).slice(0,400)
      .map(o=>[o.asset,q(o.x),q(o.y),q(o.w),q(o.h),q(o.z||0)]),
    beds:s.plantingPlots.slice(0,500).flatMap((p,i)=>p&&farmState.clearedPlots[i]?[[q(p.x),q(p.y),...visitCrop(farmState.plots[i],now)]]:[]),
    origin:[s.originX,s.originY],
    // Optional fields preserve compatibility with old scene records and older visitors.
    trails:s.tiles.flatMap((id,i)=>id==="path_vertical"?[[i,0]]:id==="path_horizontal"?[[i,1]]:[]).slice(0,1800),
    fields:(farmState.fieldCrops||[]).slice(0,200).map(p=>[q(p.x),q(p.y),...visitCrop(p,now)]),
    debris:s.objects.filter(o=>debrisIds.has(o.debris)&&remaining[o.debris]>0&&o.stage!=="cleared").slice(0,24)
      .map(o=>[o.debris,q(o.x),q(o.y),q(o.w),q(o.h),q(o.z||0)])
  };
  if(typeof FarmFriendHarvest!=="undefined"){
    const beds=s.plantingPlots.slice(0,500).flatMap((p,plotIndex)=>p&&farmState.clearedPlots[plotIndex]?
      FarmFriendHarvest.project(farmState.plots[plotIndex],{plotIndex},q(p.x),q(p.y),now):[]);
    const fields=(farmState.fieldCrops||[]).slice(0,200).flatMap(p=>FarmFriendHarvest.project(p,{fieldId:p.id},q(p.x),q(p.y),now));
    if(beds.length||fields.length)scene.help=[...beds,...fields];
  }
  const animals=visitAnimalAppearance(farmState.poultry);
  if(animals.some(Boolean))scene.animals=animals;
  let raw=JSON.stringify(scene);
  // Large existing layouts used the same payload ceiling; prefer geometry over optional enhancements.
  if(new TextEncoder().encode(raw).length>sizeLimit){
    delete scene.trails;delete scene.fields;delete scene.debris;delete scene.help;
    scene.beds=scene.beds.map(b=>b.slice(0,3));
    raw=JSON.stringify(scene);
  }
  if(new TextEncoder().encode(raw).length>sizeLimit)throw new Error("Large visit");
  return raw;
}
export function parseVisit(raw){
  if(typeof raw!=="string"||raw.length>sizeLimit)throw new Error("Invalid visit");
  const scene=JSON.parse(raw),{v,c,r,t,lots,house,objects,beds}=scene||{};
  if(v!==1||!Number.isInteger(c)||!Number.isInteger(r)||c<1||r<1||c>282||r>423||
    typeof t!=="string"||t.length!==c*r||/[^0-6]/.test(t)||
    !Array.isArray(lots)||lots.length>2240||!pos(house)||!Number.isInteger(house[2])||!finite(house[2],0,10)||
    !Array.isArray(objects)||objects.length>400||!Array.isArray(beds)||beds.length>500)throw new Error("Invalid visit");
  const validLots=lots.filter(poly=>Array.isArray(poly)&&poly.length>=3&&poly.length<=16&&
    poly.every(p=>Array.isArray(p)&&finite(p[0],-.1,c+.1)&&finite(p[1],-.1,r+.1)));
  if(!validLots.length)throw new Error("Invalid visit lots");
  const validObject=(o,allowed)=>Array.isArray(o)&&allowed(o[0])&&pos(o.slice(1,3))&&
    finite(o[3],0,100)&&finite(o[4],0,100)&&finite(o[5],-1000,10000);
  const validCrop=b=>[b[0],b[1],typeof b[2]==="string"&&Object.hasOwn(CROP_BY_ID,b[2])?b[2]:null,stages.has(b[3])?b[3]:"ready"];
  const tiles=Array.from(t,n=>tileIds[Number(n)]);
  if(Array.isArray(scene.trails))for(const entry of scene.trails.slice(0,1800)){
    if(Array.isArray(entry)&&Number.isInteger(entry[0])&&tiles[entry[0]]==="path_cross"&&(entry[1]===0||entry[1]===1))
      tiles[entry[0]]=entry[1]===0?"path_vertical":"path_horizontal";
  }
  const coord=(n,max)=>Number.isInteger(n)&&finite(n,0,max)?n:0;
  return {
    cols:c,rows:r,tiles,lots:validLots,house,originX:coord(scene.origin?.[0],c),originY:coord(scene.origin?.[1],r),
    objects:objects.filter(o=>validObject(o,allowedObject)),
    beds:beds.filter(pos).map(validCrop),
    help:typeof FarmFriendHarvest!=="undefined"?FarmFriendHarvest.parse(scene.help):[],
    animals:visitAnimalKinds.map((_,i)=>{
      const flags=Array.isArray(scene.animals)?scene.animals[i]:null;
      return typeof flags==="string"&&flags.length<=visitAnimalLimit&&/^[01]*$/.test(flags)?flags:"";
    }),
    fields:Array.isArray(scene.fields)?scene.fields.slice(0,200).filter(pos).map(validCrop).filter(b=>b[2]):[],
    debris:Array.isArray(scene.debris)?scene.debris.slice(0,24).filter(o=>validObject(o,id=>debrisIds.has(id))):[]
  };
}
const images=new Map();
function loadImage(src){
  if(!images.has(src))images.set(src,new Promise(resolve=>{
    const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>resolve(null);img.src=src;
  }));
  return images.get(src);
}
const bedArt="assets/crops/bed-raised.webp";
function plantArt(id,stage){
  if(stage==="sprout")return "assets/field-crops/sprout.webp";
  if(id==="wood-tree")return "assets/farm-painted/wood-tree.webp";
  if(stage==="growing"&&id==="carrot")return CROP_STAGE_SPRITES.carrotGrowing;
  return "assets/field-crops/"+id+"-"+stage+".webp";
}
function pointInVisitLot(x,y,lots){
  return lots.some(poly=>{
    let inside=false;
    for(let i=0,j=poly.length-1;i<poly.length;j=i++){
      const [a,b]=poly[i], [c,d]=poly[j];
      if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)inside=!inside;
    }
    return inside;
  });
}
function makeVisitAnimals(map){
  const {cols:c,rows:r,objects,animals=[],lots,tiles}=map;
  const out=[];
  for(const [kind,[building,art,width]] of visitAnimalKinds.entries()){
    if(!animals[kind])continue;
    const shelter=objects.find(([id])=>id===building);
    if(!shelter)continue;
    const [,x,y,w,h]=shelter;
    const elevation=typeof FarmBuildingArt!=="undefined"&&FarmBuildingArt.elevation({asset:building,x,y,w,h},c);
    const cx=(x+w*.5)*c/100, base=(elevation?.y??y+h*.97)*r/100;
    const scaleX=Math.max(width*1.1,(elevation?.w??w)*c/220);
    const offsets=[[0,.4],[-1,.25],[1,.28],[-.53,.79],[.58,.86],
      [-1.6,-.4],[1.6,-.34],[-1.65,-.94],[1.65,-.87],[-1,.93],[1,.98],
      [0,1.38],[-.62,1.42],[.69,1.48],[-1.86,.3],[1.86,.3],
      [-1.56,-1.55],[1.56,-1.55],[-.74,-1.92],[.76,-1.85],[0,-2.05]];
    const points=offsets.map(([dx,dy])=>[cx+dx*scaleX,base+dy]);
    for(const gold of animals[kind]){
      const i=points.findIndex(([px,py])=>{
        if(px<0||px>=c||py<0||py>=r||tiles[Math.floor(py)*c+Math.floor(px)]==="water_tile")return false;
        if(!pointInVisitLot(px,py,lots))return false;
        return out.every(s=>Math.hypot(s.x+s.w/2-px,(s.y-py)*1.25)>=(s.w+width)*.51);
      });
      if(i<0)break;
      const [[px,py]]=points.splice(i,1);
      out.push({art,x:px-width/2,y:py,w:width,gold:gold==="1",nativeAspect:true,atBottom:true});
    }
  }
  return out.sort((a,b)=>a.y-b.y);
}
// Paths are presentation only. They use the public terrain and never alter the snapshot.
export function visitAnimalWalk(sprite,index,map,sprites){
  const {cols,rows,tiles,lots}=map, x=sprite.x+sprite.w/2,y=sprite.y;
  const margin=sprite.w*.28;
  const safe=(px,py)=>{
    for(const [a,b] of [[px,py],[px-margin,py],[px+margin,py],[px,py-.14],[px,py+.14]]){
      if(a<0||a>=cols||b<0||b>=rows||tiles[Math.floor(b)*cols+Math.floor(a)]==="water_tile"||
        !pointInVisitLot(a,b,lots))return false;
    }
    // Avoid building footprints and other animals' starting positions.
    return sprites.every(s=>{
      if(s===sprite)return true;
      if(s.ground)return Math.abs(px-s.ground[0])>s.w*.42+margin||py>s.ground[1]+.12||py<s.ground[1]-.68;
      return typeof s.gold!=="boolean"||Math.hypot(px-s.x-s.w/2,(py-s.y)*1.3)>(sprite.w+s.w)*.45;
    });
  };
  const directions=[[1,.2],[-1,.2],[.85,.56],[-.85,.56],[.62,-.58],[-.62,-.58],[.32,.85],[-.32,.85]];
  for(const length of [sprite.w<.4?.56:.79,.37,.19])
    for(let j=0;j<directions.length;j++){
      const [a,b]=directions[(index*3+j)%directions.length];
      const dx=a*length,dy=b*length;
      if([.25,.5,.75,1].every(t=>safe(x+t*dx,y+t*dy)))return [dx,dy];
    }
  return [0,0];
}
export function makeVisitSprites(map){
  const {cols:c,rows:r,house,beds,fields,debris,objects}=map;
  const [hx,hy]=[house[0]*c/100,house[1]*r/100];
  const pre=objects.map(([id,x,y,w,h,z])=>{
    const art=poultryArtPaths.get(id)??root+objectArt[id];
    const elevation=typeof FarmBuildingArt!=="undefined"&&FarmBuildingArt.elevation({asset:id,x,y,w,h},c);
    const ground=poultryArtPaths.has(id)||visitBuilding.has(id)?[(x+w*.5)*c/100,(elevation?.y??y+h*.97)*r/100]:null;
    return elevation?{art,x:elevation.x*c/100,y:elevation.y*r/100,w:elevation.w*c/100,z,nativeAspect:true,atBottom:true,ground}:
      {art,x:x*c/100,y:y*r/100,w:w*c/100,h:h*r/100,z,bottomFit:poultryArtPaths.has(id),ground};
  });
  for(const [kind,x,y,w,h,z] of debris)pre.push({art:DEBRIS_SPRITES[kind],x:x*c/100,y:y*r/100,w:w*c/100,h:h*r/100,z});
  pre.sort((a,b)=>a.z-b.z);
  const houseWidth=(48+house[2])*.06;
  // Bed soil is always a square. Paint taller crops above the ground, back to front.
  const sprites=[...pre,{art:houseStageSprite(house[2]),x:hx-houseWidth/2,y:hy,w:houseWidth,aspect:304/280,atBottom:true,ground:[hx,hy]}];
  const bedWidth=1.5;
  for(const [x,y] of beds)
    sprites.push({art:bedArt,x:x*c/100,y:y*r/100,w:bedWidth,aspect:1,stretch:true});
  for(const [x,y,id,stage] of [...beds].sort((a,b)=>a[1]-b[1])){
    if(!id)continue;
    const size=farmCropVisualSize(id,stage),art=plantArt(id,stage);
    const visitCropAnchor=[x,y,id,x*c/100+bedWidth/2];
    for(const [cx,base,w] of farmFruitPatch(id,stage,farmPatchSeed(x,y))??[[.5,.62+size*.06,size]])
      sprites.push({art,x:x*c/100+bedWidth*(cx-w/2),y:y*r/100,
        bedOffset:bedWidth*base,w:bedWidth*w,aspect:1,atBottom:true,visitCropAnchor});
  }
  for(const [x,y,id,stage] of fields){
    const size=farmCropVisualSize(id,stage),art=plantArt(id,stage),fieldWidth=1.04;
    const visitCropAnchor=[x,y,id,x*c/100];
    for(const [cx,base,w] of farmFruitPatch(id,stage,farmPatchSeed(x,y))??[[.5,.67,size]])
      sprites.push({art,x:x*c/100+fieldWidth*(cx-.5-w/2),y:y*r/100,
        bedOffset:fieldWidth*(base-.67),w:fieldWidth*w,aspect:1,atBottom:true,visitCropAnchor});
  }
  sprites.push(...makeVisitAnimals(map));
  return sprites;
}
export function visitBounds(map){
  let left=map.cols,right=0,top=map.rows,bottom=0;
  for(const poly of map.lots)for(const [x,y] of poly){
    left=Math.min(x,left);right=Math.max(x,right);top=Math.min(y,top);bottom=Math.max(y,bottom);
  }
  if(right-left<.1||bottom-top<.1)return {left:0,top:0,right:map.cols,bottom:map.rows};
  return {left:clamp(left,0,map.cols),right:clamp(right,0,map.cols),top:clamp(top,0,map.rows),bottom:clamp(bottom,0,map.rows)};
}
export function constrainVisitAxis(position,viewport,start,end){
  return end-start<=viewport?(viewport-start-end)/2:clamp(position,viewport-end,-start);
}
// These parcels meet without overlapping their interiors. An odd number of
// covering edges on a line belongs to the exterior. Sweeping endpoint parity
// also cancels shared sub-edges where neighboring polygons use extra vertices.
export function visitFenceBoundary(lots){
  const lines=new Map(),precision=10000;
  const int=p=>p.map(n=>Math.round(n*precision));
  function gcd(a,b){while(b)[a,b]=[b,a%b];return a;}
  for(const lot of lots)for(let i=0;i<lot.length;i++){
    const start=int(lot[i]),end=int(lot[(i+1)%lot.length]);
    let dx=end[0]-start[0],dy=end[1]-start[1];
    const mag=gcd(Math.abs(dx),Math.abs(dy));if(!mag)continue;
    const sign=dx<0||dx===0&&dy<0?-1:1;
    dx=dx/mag*sign;dy=dy/mag*sign;
    const key=dx+','+dy+','+(start[0]*dy-start[1]*dx);
    let endpoints=lines.get(key);if(!endpoints)lines.set(key,endpoints=new Map());
    for(const p of [start,end]){
      const t=p[0]*dx+p[1]*dy;
      if(endpoints.has(t))endpoints.delete(t);else endpoints.set(t,p);
    }
  }
  const result=[];
  for(const points of lines.values()){
    const ends=[...points].sort(([a],[b])=>a-b);
    for(let i=1;i<ends.length;i+=2)result.push([ends[i-1][1],ends[i][1]].map(p=>p.map(n=>n/precision)));
  }
  return result;
}
export function mountVisitScene(viewport,canvas,raw,controls,onPosition){
  const harvestAnchors=onPosition?new Map():null;
  const map=parseVisit(raw),sprites=makeVisitSprites(map),cache=new Map();
  if(harvestAnchors)for(const s of sprites){
    if(!s.visitCropAnchor)continue;
    const [x,y,crop,cx]=s.visitCropAnchor,key=[x,y,crop].join("|");
    // The crop is square in the painter, with an offset from its ground position.
    // Of several stems in one patch, use the highest one for the badge.
    const lift=s.bedOffset-s.w,prev=harvestAnchors.get(key);
    if(!prev||lift<prev.lift)harvestAnchors.set(key,{x:cx,y:s.y,lift});
  }
  const ctx=canvas.getContext("2d");
  if(!ctx)throw new Error("Canvas not available");
  const bounds=visitBounds(map),shape=new Path2D(),fenceEdges=visitFenceBoundary(map.lots);
  for(const poly of map.lots){
    poly.forEach(([x,y],i)=>i?shape.lineTo(x,y):shape.moveTo(x,y));shape.closePath();
  }
  // A licensed building can rise past the fence, but only if its feet are inside the property.
  // Use bounded extra raster padding for the silhouette, not for the camera or placement bounds.
  let padLeft=.4,padRight=.4,padTop=.4,padBottom=.4;
  ctx.save();ctx.setTransform(1,0,0,1,0,0);
  for(const sprite of sprites){
    if(!sprite.ground||!ctx.isPointInPath(shape,...sprite.ground))continue;
    sprite.overhang=true;
    padLeft=Math.max(padLeft,Math.min(3,-sprite.x));
    padRight=Math.max(padRight,Math.min(3,sprite.x+sprite.w-map.cols));
    if(sprite.atBottom)padTop=Math.max(padTop,Math.min(4,sprite.w*(sprite.aspect?1/sprite.aspect:1.35)-sprite.y));
    else padBottom=Math.max(padBottom,Math.min(3,sprite.y+sprite.h-map.rows));
  }
  ctx.restore();
  const canvasCols=map.cols+padLeft+padRight,canvasRows=map.rows+padTop+padBottom;
  let alive=true,drawFrame=0,unitX=1,unitY=1,zoom=1,min=1,max=1.65,left=0,top=0,w=0,h=0;
  const abort=new AbortController(),listen=(el,type,cb,opts={})=>el.addEventListener(type,cb,{...opts,signal:abort.signal});
  function schedule(){
    if(!alive||drawFrame)return;
    drawFrame=requestAnimationFrame(()=>{drawFrame=0;if(alive)draw();});
  }
  const terrain=FarmTerrainPainter.create(ctx,schedule);
  const preferMotion=typeof matchMedia==="function"?matchMedia("(prefers-reduced-motion: reduce)"):null;
  const animals=sprites.filter(s=>typeof s.gold==="boolean"),actors=[];
  const animateAnimals=animals.length>0&&typeof canvas.after==="function"&&typeof document!=="undefined"&&typeof Element!=="undefined"&&typeof Element.prototype.animate==="function";
  const animalLayer=animateAnimals?document.createElement("div"):null;
  if(animalLayer){
    animalLayer.className="farm-visit-animals";
    animalLayer.setAttribute("aria-hidden","true");
    animalLayer.style.cssText="position:absolute;left:0;top:0;pointer-events:none;transform-origin:0 0";
    canvas.after(animalLayer);
    animals.forEach((s,i)=>{
      const img=document.createElement("img"), [dx,dy]=visitAnimalWalk(s,i,map,sprites);
      img.alt="";img.draggable=false;img.src=s.art;
      img.style.cssText="position:absolute;height:auto;pointer-events:none;transform-origin:50% 100%;max-width:none";
      if(s.gold)img.style.filter="sepia(1) saturate(2.8) brightness(1.12)";
      animalLayer.append(img);
      const go='translate(var(--walk-x),var(--walk-y))',face=dx<0?-1:1;
      const frames=dx||dy?[
        {offset:0,translate:"0 -100%",transform:"scaleX("+face+")"},
        {offset:.13,translate:"0 -100%",transform:"scaleX("+face+")"},
        {offset:.45,translate:"0 -100%",transform:go+" scaleX("+face+")"},
        {offset:.64,translate:"0 -100%",transform:go+" scaleX("+face+")"},
        {offset:.65,translate:"0 -100%",transform:go+" scaleX("+(-face)+")"},
        {offset:.95,translate:"0 -100%",transform:"scaleX("+(-face)+")"},
        {offset:1,translate:"0 -100%",transform:"scaleX("+face+")"}
      ]:[
        {translate:"0 -100%",transform:"scaleY(1)"},
        {translate:"0 -100%",transform:"scaleY(1.035)"},
        {translate:"0 -100%",transform:"scaleY(1)"}
      ];
      const duration=s.w<.4?4600:s.w<.8?6400:7800;
      const move=img.animate(frames,{duration:duration+i%4*460,iterations:Infinity,delay:-((i*1409+680)%duration),easing:"ease-in-out"});
      // Separate, subtle footfall in walking segments, not while pausing at either end.
      const gait=img.animate([{offset:0,scale:"1 1"},{offset:.14,scale:"1 1"},
        {offset:.21,scale:"1 1.055"},{offset:.28,scale:"1 1"},{offset:.35,scale:"1 1.055"},
        {offset:.46,scale:"1 1"},{offset:.66,scale:"1 1"},{offset:.72,scale:"1 1.055"},
        {offset:.78,scale:"1 1"},{offset:.85,scale:"1 1.055"},{offset:.94,scale:"1 1"},{offset:1,scale:"1 1"}],
        {duration:duration+i%4*460,iterations:Infinity,delay:-((i*1409+680)%duration)});
      if(!dx&&!dy)gait.cancel();
      actors.push({s,img,dx,dy,move,gait,moving:!!(dx||dy)});
    });
  }
  function syncAnimalMotion(){
    if(!animalLayer)return;
    const still=!!preferMotion?.matches,paused=still||document.hidden||!viewport.clientWidth||!viewport.clientHeight;
    animalLayer.hidden=still;
    for(const {move,gait,moving} of actors){
      if(paused){move.pause();if(moving)gait.pause();}
      else{move.play();if(moving)gait.play();}
    }
    schedule();
  }
  if(animalLayer){
    listen(document,"visibilitychange",syncAnimalMotion);
    if(preferMotion?.addEventListener)listen(preferMotion,"change",syncAnimalMotion);
  }
  for(const src of new Set(sprites.map(s=>s.art).filter(Boolean)))
    void loadImage(src).then(img=>{if(alive){cache.set(src,img);schedule();}});
  function draw(){
    if(!w||!h)return;
    const mapW=canvasCols*unitX,mapH=canvasRows*unitY;
    const ratio=Math.min(2,devicePixelRatio||1,4096/mapW,3072/mapH,Math.sqrt(6000000/(mapW*mapH)));
    canvas.width=Math.max(2,Math.round(mapW*ratio));canvas.height=Math.max(2,Math.round(mapH*ratio));
    const sx=canvas.width/canvasCols,sy=canvas.height/canvasRows;
    ctx.setTransform(sx,0,0,sy,padLeft*sx,padTop*sy);
    // The lots constrain the camera and sprites, not the painted meadow.
    // Drawing the ground once keeps shared edges between lots seamless.
    terrain(map);
    FarmLandPasture.paintBoundary(ctx,fenceEdges);
    let clipped=true;ctx.save();ctx.clip(shape);
    for(const s of sprites){
      if(animalLayer&&!preferMotion?.matches&&typeof s.gold==="boolean")continue;
      const img=cache.get(s.art);if(!img)continue;
      if(s.overhang&&clipped){ctx.restore();clipped=false;}
      else if(!s.overhang&&!clipped){ctx.save();ctx.clip(shape);clipped=true;}
      const spriteRatio=img.naturalWidth/img.naturalHeight,aspect=s.nativeAspect?spriteRatio:s.aspect;
      const height=aspect?s.w*unitX/(unitY*aspect):s.h;
      const available=s.w*unitX/(height*unitY);
      const dx=!s.stretch&&spriteRatio<available?s.w*(1-spriteRatio/available)*.5:0;
      const dy=!s.stretch&&spriteRatio>available?height*(1-available/spriteRatio)*.5:0;
      const y=s.atBottom?s.y+(s.bedOffset||0)*unitX/unitY-height+2*dy:s.y+(s.bottomFit?2*dy:dy);
      const scale=s.scale??1,sw=s.w-2*dx,sh=height-2*dy;
      if(s.gold){ctx.save();ctx.filter="sepia(1) saturate(2.8) brightness(1.12)";}
      ctx.drawImage(img,s.x+dx-sw*(scale-1)*.5,y-sh*(scale-1)*.91,sw*scale,sh*scale);
      if(s.gold)ctx.restore();
    }
    if(clipped)ctx.restore();
  }
  function position(){
    const x=unitX*zoom,y=unitY*zoom;
    left=constrainVisitAxis(left,w,bounds.left*x,bounds.right*x);
    top=constrainVisitAxis(top,h,bounds.top*y,bounds.bottom*y);
    canvas.style.transform="translate("+(left-padLeft*x)+"px,"+(top-padTop*y)+"px) scale("+zoom+")";
    if(animalLayer)animalLayer.style.transform="translate("+left+"px,"+top+"px) scale("+zoom+")";
    onPosition?.({left,top,unitX,unitY,zoom,anchors:harvestAnchors});
    controls.out.disabled=zoom<=min+.001;controls.in.disabled=zoom>=max-.001;
  }
  function focusHouse(){
    zoom=clamp(Math.max(min,1.05),min,max);
    left=w*.5-(map.house[0]*map.cols/100)*unitX*zoom;
    top=h*.47-(map.house[1]*map.rows/100)*unitY*zoom;
    position();
  }
  function resize(){
    const newW=viewport.clientWidth,newH=viewport.clientHeight;
    if(!newW||!newH||w===newW&&h===newH){syncAnimalMotion();return;}
    const centered=w?[(w/2-left)/(unitX*zoom),(h/2-top)/(unitY*zoom)]:null;
    w=newW;h=newH;unitX=Math.min(w,620)*1.12/6;unitY=unitX*clamp(h/(unitX*9),1.02,1.55);
    min=clamp(Math.min(w/((bounds.right-bounds.left)*unitX),h/((bounds.bottom-bounds.top)*unitY)),.60,1);
    zoom=clamp(zoom,min,max);
    canvas.style.width=canvasCols*unitX+"px";canvas.style.height=canvasRows*unitY+"px";
    if(centered){left=w/2-centered[0]*unitX*zoom;top=h/2-centered[1]*unitY*zoom;position();}
    else focusHouse();
    for(const {s,img,dx,dy} of actors){
      img.style.left=s.x*unitX+"px";img.style.top=s.y*unitY+"px";img.style.width=s.w*unitX+"px";
      img.style.setProperty("--walk-x",dx*unitX+"px");img.style.setProperty("--walk-y",dy*unitY+"px");
    }
    syncAnimalMotion();schedule();
  }
  function magnify(z,x=w/2,y=h/2,fromX=x,fromY=y){
    const next=clamp(z,min,max);
    left=x-(fromX-left)*next/zoom;top=y-(fromY-top)*next/zoom;
    zoom=next;position();
  }
  const pointers=new Map();
  function point(e){
    const rect=viewport.getBoundingClientRect();
    return {x:e.clientX-rect.left,y:e.clientY-rect.top};
  }
  const pair=(a,b)=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y)});
  listen(viewport,"pointerdown",e=>{
    if(e.button>0||pointers.size>=2||e.target?.closest?.(".farm-visit-harvest-bubble"))return;
    pointers.set(e.pointerId,point(e));viewport.setPointerCapture?.(e.pointerId);
  });
  listen(viewport,"pointermove",e=>{
    const prev=pointers.get(e.pointerId);if(!prev)return;
    const before=[...pointers.values()],now=point(e);pointers.set(e.pointerId,now);
    if(before.length===2){
      const a=pair(...before),b=pair(...pointers.values());
      magnify(zoom*b.d/Math.max(1,a.d),b.x,b.y,a.x,a.y);
    }else{left+=now.x-prev.x;top+=now.y-prev.y;position();}
  });
  for(const type of ["pointerup","pointercancel","lostpointercapture"])listen(viewport,type,e=>pointers.delete(e.pointerId));
  listen(viewport,"wheel",e=>{e.preventDefault();const p=point(e);magnify(zoom*Math.exp(-Math.sign(e.deltaY)*.17),p.x,p.y);},{passive:false});
  listen(viewport,"keydown",e=>{
    if(e.key==="+")magnify(zoom*1.25);
    else if(e.key==="-")magnify(zoom/1.25);
    else if(e.key==="Home")focusHouse();
    else if(e.key==="ArrowLeft"){left+=40;position();}
    else if(e.key==="ArrowRight"){left-=40;position();}
    else if(e.key==="ArrowUp"){top+=40;position();}
    else if(e.key==="ArrowDown"){top-=40;position();}
    else return;
    e.preventDefault();
  });
  listen(controls.in,"click",()=>magnify(zoom*1.25));
  listen(controls.out,"click",()=>magnify(zoom/1.25));
  listen(controls.center,"click",focusHouse);
  const observer=new ResizeObserver(resize);observer.observe(viewport);resize();
  return ()=>{
    alive=false;abort.abort();observer.disconnect();cancelAnimationFrame(drawFrame);pointers.clear();
    for(const {move,gait} of actors){move.cancel();gait.cancel();}
    animalLayer?.remove();canvas.width=canvas.height=1;
  };
}
