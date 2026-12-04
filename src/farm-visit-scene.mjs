/* The public projection uses only fixed art IDs and scenery geometry. Never serialize farmState. */
const ground=[
  "terrain-grass-varied.webp","terrain-grass-short.webp","terrain-grass-clover.webp",
  "terrain-grass-flowers.webp","terrain-dirt-path.webp","terrain-garden-soil.webp","terrain-water.webp"
];
const tileCodes={grass_b:0,grass_a:1,grass_clover:2,grass_flower:3,path_vertical:4,path_horizontal:4,path_cross:4,soil:5,water_tile:6};
const art={
  pine_tree:"tree-pine.png",maple_tree:"tree-broadleaf.png",flower_bush:"bush-flowering.png",stump:"stump.png",
  farmhouse:"farmhouse.png",wood_cabin:"cabin.png",red_barn:"barn.png",chicken_coop:"chicken-coop.png",
  well:"well.png",bridge:"bridge.png",pond:"pond.png",windmill:"windmill.png",
  fence_horizontal:"fence-horizontal.png",fence_vertical:"fence-vertical.png",gate:"gate.png",
  grass_a:"detail-grass-a.svg",grass_b:"detail-grass-b.svg",grass_clover:"detail-clover.svg",grass_flower:"detail-flower.svg"
};
const palette=["#839b53","#98a85c","#749453","#819e57","#ce9956","#7e5538","#408483"];
const root="assets/farm-painted/";
const finite=(n,min,max)=>typeof n==="number"&&Number.isFinite(n)&&n>=min&&n<=max;
const pos=(v)=>Array.isArray(v)&&finite(v[0],0,100)&&finite(v[1],0,100);
const q=n=>Math.round(n*100)/100;
export function exportVisit(){
  const s=window.LittleFarmWorld.getState();
  const land=FarmLandZones.layout(farmState.landSides,farmState.landPlots);
  const scene={
    v:1,c:s.cols,r:s.rows,
    t:s.tiles.map(id=>tileCodes[id]??0).join(""),
    lots:land.owned.map(poly=>poly.map(([x,y])=>[q(x+s.originX),q(y+s.originY)])),
    house:[q(s.houseAnchor.x),q(s.houseAnchor.y),Math.max(0,Math.min(10,Math.trunc(farmState.houseLevel)||0))],
    objects:s.objects.filter(o=>Object.hasOwn(art,o.asset)&&!o.debris).slice(0,400)
      .map(o=>[o.asset,q(o.x),q(o.y),q(o.w),q(o.h),q(o.z||0)]),
    beds:s.plantingPlots.slice(0,500).flatMap((p,i)=>{
      if(!p||!farmState.clearedPlots[i])return [];
      const plant=farmState.plots[i],id=plant&&Object.hasOwn(CROP_BY_ID,plant.crop)?plant.crop:null;
      // Publish planted species, not private timings, yield, seeds or numeric progress.
      return [[q(p.x),q(p.y),id]];
    })
  };
  const raw=JSON.stringify(scene);
  if(new TextEncoder().encode(raw).length>180000)throw new Error("Large visit");
  return raw;
}
const images=new Map();
function image(src){
  if(!images.has(src))images.set(src,new Promise(resolve=>{
    const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>resolve(null);img.src=src;
  }));
  return images.get(src);
}
export async function drawVisit(canvas,raw){
  if(typeof raw!=="string"||raw.length>180000)throw new Error("Invalid visit");
  const scene=JSON.parse(raw),{v,c,r,t,lots,house,objects,beds}=scene||{};
  if(v!==1||!Number.isInteger(c)||!Number.isInteger(r)||c<1||r<1||c>282||r>423||
    typeof t!=="string"||t.length!==c*r||/[^0-6]/.test(t)||
    !Array.isArray(lots)||lots.length>2240||!pos(house)||!Number.isInteger(house[2])||!finite(house[2],0,10)||
    !Array.isArray(objects)||objects.length>400||!Array.isArray(beds)||beds.length>500)throw new Error("Invalid visit");
  const bounds=new Path2D();
  for(const poly of lots){
    if(!Array.isArray(poly)||poly.length<3||poly.length>16||
      !poly.every(p=>Array.isArray(p)&&finite(p[0],-.1,c+.1)&&finite(p[1],-.1,r+.1)))continue;
    poly.forEach(([x,y],i)=>i?bounds.lineTo(x,y):bounds.moveTo(x,y));bounds.closePath();
  }
  const validObjs=objects.filter(o=>Array.isArray(o)&&Object.hasOwn(art,o[0])&&pos(o.slice(1,3))&&
    finite(o[3],0,100)&&finite(o[4],0,100)&&finite(o[5],-1000,10000));
  const validBeds=beds.filter(pos);
  const farmArt=houseStageSprite(house[2]);
  const bedArt="assets/crops/bed-empty.webp";
  const plantArt=id=>typeof id==="string"&&Object.hasOwn(CROP_BY_ID,id)
    ?id==="carrot"?"assets/crops/carrot-ready.webp":"assets/field-crops/"+id+"-ready.webp":null;
  const needed=new Set([...ground.map(a=>root+a),farmArt,bedArt,root+"exploration-mist.webp",
    ...validObjs.map(o=>root+art[o[0]]),...validBeds.map(b=>plantArt(b[2])).filter(Boolean)]);
  const resolved=new Map(await Promise.all([...needed].map(async src=>[src,await image(src)])));
  const w=c,h=r*1.16,scale=Math.min(840/w,1024/h,96);
  canvas.width=Math.max(2,Math.round(w*scale));canvas.height=Math.max(2,Math.round(h*scale));
  const ctx=canvas.getContext("2d");if(!ctx)throw new Error("Canvas not available");
  ctx.scale(canvas.width/c,canvas.height/r);ctx.imageSmoothingEnabled=true;
  const mist=resolved.get(root+"exploration-mist.webp");
  ctx.fillStyle="#29414c";ctx.fillRect(0,0,c,r);
  if(mist){for(let y=0;y<r;y+=6)for(let x=0;x<c;x+=8)ctx.drawImage(mist,x,y,8,6);}
  ctx.save();ctx.clip(bounds);
  ctx.fillStyle=palette[0];ctx.fillRect(0,0,c,r);
  for(let i=0;i<t.length;i++){
    const k=Number(t[i]),x=i%c,y=Math.floor(i/c),img=resolved.get(root+ground[k]);
    if(img)ctx.drawImage(img,x,y,1,1);
    else{ctx.fillStyle=palette[k];ctx.fillRect(x,y,1,1);}
  }
  const units=(a,b)=>[a*c/100,b*r/100];
  const sprite=(src,x,y,w,h)=>{
    const img=resolved.get(src);if(img)ctx.drawImage(img,x,y,w,h);
  };
  validObjs.sort((a,b)=>a[5]-b[5]);
  for(const [id,x,y,w,h] of validObjs)sprite(root+art[id],...units(x,y),...units(w,h));
  const houseWidth=(48+house[2])*.06,houseHeight=houseWidth*.86;
  const [hx,hy]=units(...house);
  sprite(farmArt,hx-houseWidth/2,hy-houseHeight*.91,houseWidth,houseHeight);
  for(const [px,py,id] of validBeds){
    const [x,y]=units(px,py);
    sprite(id==="carrot"?plantArt(id):bedArt,x,y,1.68,1.29);
    if(id&&id!=="carrot"&&plantArt(id))sprite(plantArt(id),x+.29,y-.18,1.1,.98);
  }
  ctx.restore();
}
