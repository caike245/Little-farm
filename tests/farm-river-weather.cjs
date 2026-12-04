const assert=require("node:assert/strict"),vm=require("node:vm"),fs=require("node:fs");
const {riverCells,riverGeometry,riverSvgPath}=vm.runInNewContext(fs.readFileSync("src/farm-terrain-painter.js","utf8")+"\nFarmTerrainPainter");
const map={cols:4,rows:3,tiles:[
  "grass_b","water_tile","grass_b","water_tile",
  "grass_b","water_tile","water_tile","grass_b",
  "water_tile","grass_b","grass_b","grass_b"
]};
const cells=riverCells(map),shape=riverGeometry(map,cells);
assert.deepEqual([...cells],[1,3,5,6,8]);
assert.deepEqual(JSON.parse(JSON.stringify(shape.centers)),[[1.5,.5],[3.5,.5],[1.5,1.5],[2.5,1.5],[.5,2.5]]);
assert.equal(shape.links.length,5);
const path=riverSvgPath(shape,.418);
assert.equal((path.match(/\bA\b/g)||[]).length,10);
assert.equal((path.match(/\bL\b/g)||[]).length,15);
assert.match(path,/^M 1\.918 0\.5 A 0\.418 /);
assert.equal(riverSvgPath(riverGeometry(map,[]),.418),"");
console.log("Farm river: same centers, diagonal joins and width for raster water and effects; empty geometry is safe.");
