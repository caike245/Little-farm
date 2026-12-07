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
assert.equal(wx.pestChance,.04);
assert.equal(wx.coinChance,.015);
assert.equal(wx.rareHarvest(.9449),null);
assert.equal(wx.rareHarvest(.945),"coin");
assert.equal(wx.rareHarvest(.9599),"coin");
assert.equal(wx.rareHarvest(.96),"bug");
assert.equal(sun.bug,4000);
assert.equal(sun.coin,1500);
assert.deepEqual(sun,{carrot:42429,scissors:19285,gloves:16393,package:16393,coin:1500,bug:4000});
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
console.log("Harvest weather pieces: +1 type at 14%, less crop/tool space, correct artwork, coin odds preserved and pests present in 4% of rolls");

// Exercise a real swap producing three pests, using matching/rendering logic from the game.
(async()=>{
 const source=name=>fs.readFileSync("src/"+name,"utf8");
 const slice=(s,a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)+a.length));
 const board=source("06-puzzle-board-input-and-combos.js"),config=source("00-config-and-sprite-data.js");
 const program=board.slice(0,board.indexOf("    function newPuzzleTile("))+source("farm-match-weather.js")+
   config.match(/const GAME_RASTER_SPRITES=\{.*?;(?=\n)/)[0]+
   source("03-sprite-renderers.js").match(/function farmRasterSprite[^\n]+/)[0]+
   slice(source("04-language-and-ui-helpers.js"),"function tileSpriteUri","    function tileLabel")+
   source("farm-match-runs.js")+slice(board,"    function findMatches(){","    function adjacent(")+
   slice(board,"    async function playSwap","    function showCombo");
 const grid=["bug","bug","coin","gloves","scissors","coin","bug","carrot","gloves","package","carrot","scissors","coin","gloves","scissors","package"].map(type=>({type}));
 const hits=[],result=[];
 const ctx={console,SIZE:4,grid,at:(r,c)=>r*4+c,gameMode:"harvest",activeCropId:"carrot",CROP_BY_ID:{carrot:{}},EXTRA_SPRITES:{},moves:25,quitRun:false,boardRunId:1,busy:false,finished:false,selected:-1,puzzleScreen:{classList:{contains:()=>false}},boardEl:{children:Array.from({length:16},(_,i)=>({classList:{add:cls=>hits.push([i,cls])}}))},playSwapSound(){},swapInGrid(i,j){[grid[i],grid[j]]=[grid[j],grid[i]];},animateSwapVisual:async()=>{},updateHud(){},setStatus(){},playTone(){},sleep:async()=>{},finish:(won,reason)=>result.push([won,reason])};
 const path=vm.runInNewContext(program+'\ntileSpriteUri({type:"bug"})',ctx);
 assert.equal(path,"assets/game-sprites/tools/bug.webp");
 assert.equal(fs.readFileSync(path).subarray(8,12).toString(),"WEBP");
 assert.equal(vm.runInContext("findMatches().size",ctx),0);
 await vm.runInContext("playSwap(2,6)",ctx);
 assert.deepEqual(hits,[[0,"bug-hit"],[1,"bug-hit"],[2,"bug-hit"]]);
 assert.deepEqual(result,[[false,"bug"]]);
 console.log("Fruit pests: original WebP resolves; a real three-pest swap flags the pieces and loses the round");
})().catch(error=>{console.error(error);process.exitCode=1});
