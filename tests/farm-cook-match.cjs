const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const puzzle=fs.readFileSync('src/06-puzzle-board-input-and-combos.js','utf8');
const flow=fs.readFileSync('src/07-phase-planting-and-harvest-flow.js','utf8');
const pick=(src,from,to)=>src.slice(src.indexOf(from),src.indexOf(to));
const code=[
  fs.readFileSync("src/farm-match-runs.js","utf8"),
  puzzle.slice(0,puzzle.indexOf('    function render(fallDistances')),
  pick(puzzle,'    async function playSwap(','    function showCombo('),
  pick(puzzle,'    function connectedGroups(','    function showGoldenCoinPopup('),
  pick(puzzle,'    async function resolveBoard(','    function flySprite('),
  pick(puzzle,'    function finish(','    const farmScreen='),
  pick(flow,'    function cancelFarmCookingPuzzle(','    function beginFarmPuzzle(')
].join('\n');
const wording=fs.readFileSync('src/04-language-and-ui-helpers.js','utf8');
const expectedKinds=['cook-dish','cook-wood','cook-fire','cook-pan','cook-slop'].sort();
const dish='cook-dish',slop='cook-slop';

function game(){
  const cell=()=>({
    classList:{values:new Set(),add(key){this.values.add(key);},contains(key){return this.values.has(key);},remove(key){this.values.delete(key);}},
    style:{},replaceChildren(...children){this.children=children;}
  });
  const nodes=new Map(),element=id=>{if(!nodes.has(id))nodes.set(id,cell());return nodes.get(id);};
  const ctx=vm.createContext({
    window:{LittleFarmProfileUid:"test"},SIZE:8,boardEl:{children:Array.from({length:64},cell)},puzzleScreen:{...cell(),dataset:{}},
    farmState:{level:1,bestCombo:0,wood:3,harvestInventory:{carrot:4}},commitCount:0,grid:[],activeKinds:[],pendingHarvest:null,
    pendingPlotClean:null,comboTimer:null,comboAnimation:null,gameMode:'cook',overlay:cell(),moves:0,collected:0,
    busy:false,finished:false,quitRun:false,fallingTimer:null,tileElements:new Map(),START_MOVES:25,
    farmScreen:cell(),updateFarmScreen(){},document:{body:cell(),getElementById:element,createElement:cell},language:'pt-BR',GAME_COPY:{'pt-BR':{retry:'Tentar novamente'}},
    tile:(type,special='')=>({type,special}),at:(r,c)=>r*8+c,rowOf:i=>Math.floor(i/8),colOf:i=>i%8,
    inBounds:(r,c)=>r>=0&&r<8&&c>=0&&c<8,
    setStatus(){},updateHud(){},render(){},playSwapSound(){},playTone(){},showCombo(){},clearTimeout(){},playClearSound(){},
    grantFarmXp(){throw Error('cook mode grants swap XP');},persistFarmState(){throw Error('cook mode persists during swap');},
    sleep:async()=>{},flySprite(){},tileSpriteUri:item=>item.type,farmSprite:id=>id,
    rewardGoldenGroups(){},returnSwapVisual:async()=>{},animateSwapVisual:async()=>{}
  });
  vm.runInContext(pick(wording,'const COOK_MATCH_COPY=','    function tileSpriteUri(')+code+`
    function missionComplete(){return collected>=GOAL;}
    function commitFarmStovePuzzleWin(id){
      if(id!=="carrot-dish")throw Error("wrong recipe: "+id);
      commitCount++;farmState.wood-=4;farmState.harvestInventory.carrot-=8;return "ok";
    }
    function commitFarmCookPuzzleWin(id){
      if(id!=="carrot-dish")throw Error("wrong recipe: "+id);
      commitCount++;
      farmState.wood--;farmState.harvestInventory.carrot-=2;return "ok";
    }
    let GOAL=12,activePhase,activeTarget,missionProgress,selected,resultWon,resultFirstWin,GOALIcon;
    const goalIcon={};
    pendingCook={recipeId:"carrot-dish",state:farmState};
  `,ctx);
  return {ctx,nodes,run:js=>vm.runInContext(js,ctx)};
}
function boardFor(target){
  return `for(let r=0;r<8;r++)for(let c=0;c<8;c++)
    grid[at(r,c)]=tile(COOK_MATCH_KINDS[(r+c*2)%5]);
    grid[0]=tile("${target}");grid[1]=tile("${target}");grid[2]=tile("cook-fire");
    grid[10]=tile("${target}");`;
}

(async()=>{
  const stove=game();
  stove.run('pendingCook.source="stove";pendingCook.uid="test";farmState.wood=4;farmState.harvestInventory.carrot=8;createBoard();'+boardFor(slop));
  await stove.run('playSwap(2,10)');
  assert.equal(stove.run('commitCount'),0);assert.equal(stove.run('farmState.wood'),4);
  stove.run('createBoard();collected=12;finish(true);finish(true);');
  assert.equal(stove.run('commitCount'),1);assert.equal(stove.run('farmState.wood'),0);
  assert.equal(stove.run('resultWon'),true);assert.match(stove.nodes.get('playAgain').textContent,/fogão/);
  const reset=game();
  for(let i=0;i<25;i++){
    reset.run('createBoard()');
    assert.deepEqual([...new Set(reset.ctx.grid.map(tile=>tile.type))].sort(),expectedKinds);
    assert.equal(reset.run('findMatches().size'),0);
    assert.equal(reset.run('hasAvailableMove("cook-dish")'),true);
    assert.ok(reset.ctx.grid.filter(tile=>tile.type===slop).length>=3);
  }

  const direct=game();
  direct.run(boardFor(slop));
  assert.equal(direct.run('findMatches().size'),0);
  await direct.run('playSwap(2,10)');
  assert.equal(direct.run('resultWon'),false);
  assert.equal(direct.ctx.commitCount,0);
  assert.equal(direct.ctx.farmState.wood,3);
  assert.equal(direct.ctx.farmState.harvestInventory.carrot,4);
  assert.equal(direct.nodes.get('resultTitle').textContent,'Deu gororoba!');
  assert.ok(direct.ctx.boardEl.children.slice(0,3).every(cell=>cell.classList.contains('bug-hit')));
  direct.run('createBoard()');
  assert.equal(direct.ctx.finished,false);
  assert.equal(direct.run('pendingCook.recipeId'),'carrot-dish');
  assert.equal(direct.ctx.commitCount,0);

  const cascade=game();
  cascade.run(boardFor(dish)+'collected=9;newPuzzleTile=()=>tile("cook-slop");');
  assert.equal(cascade.run('findMatches().size'),0);
  await cascade.run('playSwap(2,10)');
  assert.equal(cascade.run('collected'),12);
  assert.equal(cascade.run('resultWon'),false);
  assert.equal(cascade.ctx.commitCount,0,'goal reached during a slop chain cannot start cooking');

  const safe=game();
  safe.run(boardFor(dish)+'collected=9;let next=0;newPuzzleTile=()=>tile(["cook-pan","cook-fire","cook-wood"][next++%3]);');
  await safe.run('playSwap(2,10)');
  assert.equal(safe.run('resultWon'),true);
  safe.run('finish(true)');
  assert.equal(safe.ctx.commitCount,1,'winning result cannot charge twice');
  assert.equal(safe.ctx.farmState.wood,2);
  assert.equal(safe.ctx.farmState.harvestInventory.carrot,2);

  const stale=game();
  stale.run('collected=12;farmState={...farmState};finish(true);cancelFarmCookingPuzzle();');
  assert.equal(stale.ctx.commitCount,0,'previous account cannot commit an in-flight win');
  assert.equal(stale.run('pendingCook'),null);

  const quit=game();
  quit.run(boardFor(dish)+'collected=9;animateSwapVisual=async()=>cancelFarmCookingPuzzle();');
  await quit.run('playSwap(2,10)');
  assert.equal(quit.ctx.commitCount,0,'quit during transition preserves all ingredients');
  assert.equal(quit.run('pendingCook'),null);
  console.log('Cooking Match-3: playable recipes, retry, slop on swap and cascade, one charge on win, no charge on quit or account change');
})().catch(err=>{console.error(err);process.exitCode=1;});
