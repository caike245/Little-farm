const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const read=name=>fs.readFileSync("src/"+name,"utf8");
const puzzle=read("06-puzzle-board-input-and-combos.js");
const picker=(from,to)=>puzzle.slice(puzzle.indexOf(from),puzzle.indexOf(to));
function testBoard(type){
  const grid=Array.from({length:64},(_,i)=>({type:"unique-"+i}));
  if(type)for(const i of [0,1,10])grid[i]={type};
  return grid;
}
function fixture(afterType){
  const ctx=vm.createContext({
    SIZE:8,grid:testBoard("scissors"),settled:testBoard(afterType),rescued:testBoard("gloves"),
    gameMode:"harvest",pendingHarvest:{batch:{goals:{carrot:5},progress:{carrot:3}}},
    moves:15,selected:-1,busy:false,finished:false,quitRun:false,activeCropId:"carrot",
    status:"",rescues:0,boardRenders:0,paintedKinds:null,finishedWith:null,
    puzzleScreen:{classList:{contains:()=>false}},
    rowOf:i=>Math.floor(i/8),colOf:i=>i%8,at:(r,c)=>r*8+c,
    playSwapSound(){},animateSwapVisual:async()=>{},updateHud(){},console,
    render(){ctx.boardRenders++;ctx.paintedKinds=ctx.grid.map(piece=>piece.type);},setStatus(value){ctx.status=value;},
    finish(won,reason){ctx.finishedWith={won,reason};},missionComplete:()=>false,
    resolveBoard:async(matches)=>{
      for(const i of matches.keys())assert.equal(ctx.paintedKinds?.[i],ctx.grid[i].type,
        "the clearing animation must see the post-swap sprite");
      ctx.grid=ctx.settled;return true;
    },
    Math:Object.create(Math)
  });
  ctx.Math.random=()=>.999; // Keep every position during retries to force the fallback on a dead board.
  vm.runInContext(read("farm-match-runs.js")+read("farm-match-weather.js")+read("farm-batch-harvest.js")+
    picker("const COOK_MATCH_KINDS=","    function newPuzzleTile(")+
    picker("    function findMatches(","    function renderMatchWeather(")+
    picker("    async function playSwap(","    function showCombo(")+
    picker("    function shuffleBoard(","    let farmReward=")+
    `function newPuzzleGrid(options){
      if(options?.seedBatchMove!==false)throw Error("Recovery must not lay out a crop match");
      rescues++;return rescued;
    }`,ctx);
  return {ctx,run:source=>vm.runInContext(source,ctx)};
}

(async()=>{
  const hold=fixture("gloves");
  assert.equal(hold.run("grid=settled;hasAvailableMove(null,true)"),false,"only a non-goal move is available");
  assert.equal(hold.run("hasAvailableMove()"),true);
  hold.ctx.grid=testBoard("scissors");
  await hold.run("playSwap(2,10)");
  assert.equal(hold.ctx.status,"continue");
  assert.equal(hold.ctx.grid,hold.ctx.settled,"do not rearrange usable pieces");
  assert.equal(hold.ctx.rescues,0);
  assert.equal(hold.ctx.boardRenders,1,"paint the swap without reshuffling the board");
  assert.equal(hold.ctx.moves,14);

  for(const type of [undefined,"bug"]){
    const dead=fixture(type);
    assert.equal(dead.run("grid=settled;hasAvailableMove()"),false);
    dead.ctx.grid=testBoard("scissors");
    await dead.run("playSwap(2,10)");
    assert.equal(dead.ctx.status,"noMoves");
    assert.equal(dead.ctx.grid,dead.ctx.rescued);
    assert.equal(dead.ctx.rescues,1);
    assert.equal(dead.ctx.moves,14,"a recovery does not take a move");
    assert.equal(dead.ctx.pendingHarvest.batch.progress.carrot,3);
    assert.equal(dead.run("hasAvailableMove()"),true);
    assert.equal(dead.run("hasAvailableMove(null,true)"),false,"recovery needs a safe move, not a crop move");
  }
  console.log("Batch harvest keeps safe non-goal moves; no-move and danger-only boards recover without an extra move or a guaranteed crop.");
})().catch(error=>{console.error(error);process.exitCode=1;});
