const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const read=name=>fs.readFileSync("src/"+name+".js","utf8");
const config=read("00-config-and-sprite-data");
const catalog=config.slice(config.indexOf("const SEED_UNLOCK_INTERVAL"),config.indexOf("const FRUIT_STAGE_SPRITES"));
const sprites=vm.runInNewContext(catalog+"\nconst CROP_BY_ID=Object.fromEntries(CROP_CATALOG.map(c=>[c.id,c]));\n"+
  read("farm-cooking-recipes")+"\nFARM_RECIPES.filter(recipe=>recipe.kind==='pantry').map(recipe=>[recipe.id,farmCookingArt(recipe.id)])");
assert.equal(sprites.length,15);
const checksums=new Set();
for(const [id,path] of sprites){
  assert.equal(path,`assets/farm-dishes/${id}.webp`);
  const image=fs.readFileSync(path);
  assert.equal(image.toString("ascii",8,12),"WEBP");
  assert.ok(image.length<20_000,"mobile sprite should stay lightweight: "+id);
  checksums.add(require("node:crypto").createHash("sha256").update(image).digest("hex"));
}
assert.equal(checksums.size,15,"each dish needs distinct art");
console.log("Pantry art: 15 distinct lightweight WebP sprites and working recipe references.");
