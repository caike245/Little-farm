const a=require("node:assert/strict"),{fit}=require("../src/farm-sprite-footprints.js");
const pine="assets/farm-painted/tree-pine.png",frame={x:12,y:17,w:30,h:24},px=600,py=900;
const f=fit(frame,pine,px,py),ratio=f.w*px/(f.h*py);
a.ok(Math.abs(ratio-(219-37)/(247-8))<1e-9);
a.ok(f.w*f.h<frame.w*frame.h*.58,"contain bands and clear pixels do not occupy space");
a.ok(f.x>frame.x&&f.y>frame.y&&f.x+f.w<frame.x+frame.w);
const stump=fit(frame,"assets/farm-painted/stump.png",px,py);
a.ok(stump.y>f.y&&stump.h<f.h*.5,"stump does not claim blank top area");
const barn="assets/farm-livestock/barn.webp",ground={x:20,y:70,w:58};
let b=fit(ground,barn,px,py,{native:true});
a.ok(b.y+b.h<ground.y&&b.w>ground.w*.9,"large barn silhouette is anchored above the ground mark");
// The roof of each enlarged building reaches well past its placement box.
const {elevation}=require("../src/farm-building-art.js");
for(const [id,src] of [
  ["livestock-sheepfold","assets/farm-painted/sheepfold.webp"],
  ["livestock-barn","assets/farm-livestock/barn.webp"],
  ["livestock-mill","assets/farm-painted/windmill-turning.svg"]
]){
  const base={asset:id,x:40,y:40,w:12,h:11};
  const art=fit(elevation(base,9),src,px,py,{bottom:true,native:true});
  a.ok(art.y<base.y-6&&art.w>base.w*2,id+" has a substantial roof overhang");
}
a.equal(fit(frame,"unknown",px,py),null);
a.deepEqual(fit(frame,pine+"?v=3",px,py),f);
console.log("Measured sprite footprints trim transparent padding and letterboxing while preserving shape and anchors.");
