const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const painter=vm.runInNewContext(fs.readFileSync('src/farm-terrain-painter.js','utf8')+'\nFarmTerrainPainter',{});
const raster=(w,h,dpr=2)=>painter.stableRasterSize(w,h,dpr,1.65);
assert.equal(raster(0,800),null);
assert.equal(raster(400,0),null);
assert.equal(raster(400,800).width,1320);
assert.equal(raster(400,800).height,2640);
for(const [w,h,dpr] of [[320,620,3],[1200,2600,3],[7000,430,2],[620,5800,2],[2600,2500,1]]){
  const out=raster(w,h,dpr);
  assert.ok(out.width<=4096&&out.height<=3072&&out.width*out.height<=6_000_000);
  assert.ok(Math.abs(out.width/out.height-w/h)/(w/h)<.01,'scales both axes together');
}
console.log('Farm raster: stable at gesture zooms, bounded for wide, tall and expanded maps.');
