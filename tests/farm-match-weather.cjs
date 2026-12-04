const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const wx=vm.runInNewContext(fs.readFileSync("src/farm-match-weather.js","utf8")+"\nFarmMatchWeather");
function simulate(kind){
 const counts={};
 for(let i=0;i<100000;i++){
   const id=wx.rollHarvest((i+.5)/100000,"carrot",kind);
   counts[id]=(counts[id]||0)+1;
 }
 return counts;
}
const sun=simulate("sun");
assert.deepEqual(sun,{carrot:44000,scissors:20000,gloves:17000,package:17000,coin:1500,bug:500});
for(const [kind,expected] of [["snow","weather-ice"],["rain","weather-puddle"],["wind","weather-leaves"],["heat","weather-dry-soil"]]){
 const counts=simulate(kind);
 assert.equal(wx.piece(kind),expected);
 assert.equal(counts[expected],14000);
 assert.equal(Object.keys(counts).length,7);
 assert.ok(counts.carrot<sun.carrot&&counts.scissors<sun.scissors);
 assert.equal(counts.bug,sun.bug);assert.equal(counts.coin,sun.coin);
 assert.ok(fs.existsSync(wx.sprite(expected)));
 assert.ok(wx.label(expected,"pt-BR"));
 assert.ok(wx.label(expected,"en"));
 assert.ok(wx.label(expected,"zh"));
}
assert.equal(wx.piece("sun"),null);
assert.equal(wx.sprite("carrot"),null);
assert.equal(wx.label("bug","pt-BR"),null);
console.log("Harvest weather pieces: +1 type at 14%, less crop/tool space, correct artwork, sunrise unchanged, rare odds unchanged");
