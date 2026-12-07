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

function game(mode){
  const cell=()=>({
    classList:{values:new Set(),add(key){this.values.add(key);},contains(key){return this.values.has(key);},remove(key){this.values.delete(key);}},
    style:{},replaceChildren(...children){this.children=children;}
  });
  const nodes=new Map(),element=id=>{if(!nodes.has(id))nodes.set(id,cell());return nodes.get(id);};
  const ctx=vm.createContext({
    SIZE:8,boardEl:{children:Array.from({length:64},cell)},puzzleScreen:{...cell(),dataset:{}},
    farmState:{level:1,bestCombo:0},commitCount:0,commitTarget:"",commitOutcome:"ok",feedBlock:null,grid:[],activeKinds:[],pendingHarvest:null,
    pendingPlotClean:null,comboTimer:null,comboAnimation:null,gameMode:mode,window:{LittleFarmProfileUid:"test"},livestockArt:id=>id,farmScreen:cell(),updateFarmScreen(){},poultryArt:id=>id,overlay:cell(),moves:0,collected:0,
    busy:false,finished:false,quitRun:false,fallingTimer:null,tileElements:new Map(),START_MOVES:25,
    document:{body:cell(),getElementById:element,createElement:cell},language:'pt-BR',GAME_COPY:{'pt-BR':{retry:'Tentar novamente'}},
    tile:(type,special='')=>({type,special}),at:(r,c)=>r*8+c,rowOf:i=>Math.floor(i/8),colOf:i=>i%8,
    inBounds:(r,c)=>r>=0&&r<8&&c>=0&&c<8,
    setStatus(){},updateHud(){},render(){},playSwapSound(){},playTone(){},showCombo(){},clearTimeout(){},playClearSound(){},
    grantFarmXp(){throw Error('poultry puzzles must not grant swap XP');},persistFarmState(){throw Error('poultry puzzles must not persist during swap');},
    sleep:async()=>{},flySprite(){},farmSprite:id=>id,
    rewardGoldenGroups(){},returnSwapVisual:async()=>{},animateSwapVisual:async()=>{}
  });
  vm.runInContext(pick(wording,'const COOK_MATCH_COPY=','    function setStatus(')+code+`
    function livestockPuzzleBlock(){return feedBlock;}
    function livestockText(key){return key;}
    function livestockPuzzleCommit(mode){commitCount++;commitTarget=mode;return commitOutcome;}
    function missionComplete(){return collected>=GOAL;}
    function commitPoultryIncubation(){ commitCount++; commitTarget="incubate"; return commitOutcome; }
    function commitPoultryIncubationBatch(now,eggs){ commitCount++; commitTarget=eggs.join(","); return commitOutcome; }
    function commitPoultryEggCollection(){ commitCount++; commitTarget="collect-egg"; return commitOutcome; }
    let GOAL=12,activePhase,activeTarget,missionProgress,selected,resultWon,resultFirstWin;
    const goalIcon={};
    pendingPoultryPuzzle={mode:gameMode,state:farmState,uid:window.LittleFarmProfileUid};
  `,ctx);
  return {ctx,nodes,run:js=>vm.runInContext(js,ctx)};
}

function boardFor(target){
  return `const all=poultryMatchRule().kinds;
    for(let r=0;r<8;r++)for(let c=0;c<8;c++)grid[at(r,c)]=tile(all[(r+c*2)%all.length]);
    grid[0]=tile("${target}");grid[1]=tile("${target}");grid[2]=tile(all[1]);grid[10]=tile("${target}");`;
}
(async()=>{
 for(const mode of ["incubate","collect-egg"]){
  const reset=game(mode);
  const goal=reset.run('poultryMatchRule().kinds[0]'),danger=reset.run('poultryMatchRule().danger');
  const kinds=Array.from(reset.run('poultryMatchRule().kinds')).sort();
  const expected=mode==="incubate"?["chick","cold","cracked","egg","heat","incubator"]:["corn","egg","hen","nest","worm"];
  assert.deepEqual(kinds.map(kind=>kind.slice(9)).sort(),expected);
  for(let i=0;i<50;i++){
    reset.run('createBoard()');
    assert.deepEqual([...new Set(reset.ctx.grid.map(piece=>piece.type))].sort(),kinds);
    assert.equal(reset.run('findMatches().size'),0);
    assert.equal(reset.run('hasAvailableMove(preparationGoalType())'),true);
    assert.ok(reset.ctx.grid.filter(piece=>piece.type===danger).length>=3);
    for(const lang of ["pt-BR","en","zh"]){
      reset.ctx.language=lang;
      assert.ok(kinds.every(kind=>reset.run('tileLabel('+JSON.stringify(kind)+')')));
      assert.ok(kinds.every(kind=>reset.run('tileSpriteUri({type:'+JSON.stringify(kind)+'})')===kind.slice(9)));
    }
  }

  const bad=game(mode);
  bad.run('createBoard();'+boardFor(danger));
  assert.equal(bad.run('findMatches().size'),0);
  assert.equal(bad.run('swapInGrid(2,10);playableMatch(findMatches())'),false,'dangerous matches cannot be hints');
  bad.run('swapInGrid(2,10)');
  await bad.run('playSwap(2,10)');
  assert.equal(bad.run('resultWon'),false);
  assert.equal(bad.ctx.commitCount,0);
  assert.equal(bad.run('pendingPoultryPuzzle.result'),'bad');
  bad.run('createBoard()');
  assert.equal(bad.ctx.finished,false);
  assert.equal(bad.run('pendingPoultryPuzzle.mode'),mode);

  const cascade=game(mode);
  cascade.run('createBoard();'+boardFor(goal)+'collected=GOAL-3;newPuzzleTile=()=>tile(poultryMatchRule().danger);');
  assert.equal(cascade.run('findMatches().size'),0);
  await cascade.run('playSwap(2,10)');
  assert.equal(cascade.run('collected'),cascade.run('GOAL'));
  assert.equal(cascade.run('resultWon'),false);
  assert.equal(cascade.ctx.commitCount,0,'dangerous cascade overrides reaching egg quota');

  const win=game(mode);
  win.run('createBoard();'+boardFor(goal)+'collected=GOAL-3;let next=0;newPuzzleTile=()=>tile(all[1+next++%3]);');
  await win.run('playSwap(2,10)');
  assert.equal(win.run('resultWon'),true);
  win.run('finish(true)');
  assert.equal(win.ctx.commitCount,1);
  assert.equal(win.ctx.commitTarget,mode);

  const noSpace=game(mode);
  noSpace.ctx.commitOutcome="full";
  noSpace.run('createBoard();collected=GOAL;finish(true);');
  assert.equal(noSpace.run('resultWon'),false);
  assert.equal(noSpace.run('pendingPoultryPuzzle.result'),'fail');
  for(const change of ['farmState={...farmState}','window.LittleFarmProfileUid="changed"']){
    const stale=game(mode);
    stale.run('createBoard();collected=GOAL;'+change+';finish(true);');
    assert.equal(stale.ctx.commitCount,0,'cannot commit to new account');
  }
  const quit=game(mode);
  quit.run('createBoard();'+boardFor(goal)+'collected=GOAL-3;animateSwapVisual=async()=>cancelPoultryPuzzle(gameMode);');
  await quit.run('playSwap(2,10)');
  assert.equal(quit.ctx.commitCount,0);
  console.log(mode+': board quotas & safe move, localized piece labels/art, direct and cascading loss, retry, one win, account transition, cancellation');
 }
 for(const reason of ["poultry-danger","moves","win"]){
   const batch=game("incubate");
   batch.run('pendingPoultryPuzzle.eggs=["egg","egg","gold"];createBoard();');
   assert.match(batch.run('incubationMatchText("start")'),/3 ovos/);
   if(reason==="win"){
     batch.run('collected=GOAL;finish(true);finish(true);');
     assert.equal(batch.ctx.commitCount,1);
     assert.equal(batch.ctx.commitTarget,"egg,egg,gold");
     assert.match(batch.run('incubationMatchText("successInfo")'),/3 ovos/);
   }else{
     batch.run('finish(false,'+JSON.stringify(reason)+');createBoard();');
     assert.equal(batch.ctx.commitCount,0);
     assert.equal(batch.run('pendingPoultryPuzzle.eggs.join(",")'),"egg,egg,gold","retry preserves the planned batch");
   }
 }
 const expectedLivestock={"feed-hens":["feed","hen","egg","insect","soil"],"feed-cows":["hay","cow","milk","insect","soil"],"collect-milk":["milk","cow","hay","insect","soil"],"mill-feed":["feed","corn","mill","gear","straw"],"mill-sugar":["sugar","sugarcane","mill","gear","straw"]};
 for(const [mode,expected] of Object.entries(expectedLivestock)){
  const test=game(mode);
  assert.deepEqual(Array.from(test.run('livestockMatchRule().kinds'),k=>k.slice(10)),expected);
  test.run('createBoard()');
  assert.equal(test.run('findMatches().size'),0);
  assert.ok(test.run('hasAvailableMove(preparationGoalType())'));
  assert.equal(test.run('matchDangerType()'),null);
  assert.equal(test.run('tileSpriteUri({type:preparationGoalType()})'),expected[0]);
  test.run('finish(false)');assert.equal(test.ctx.commitCount,0);
  test.run('createBoard();collected=GOAL;finish(true);finish(true);');
  assert.equal(test.ctx.commitCount,1);assert.equal(test.ctx.commitTarget,mode);
  assert.equal(test.run('resultWon'),true);
  const stale=game(mode);stale.run('createBoard();collected=GOAL;window.LittleFarmProfileUid="stale";finish(true);');assert.equal(stale.ctx.commitCount,0);
  console.log(mode+': correct pieces, playable, no danger tile, win-once, stale account guard');
 }
 for(const [mode,feed] of [["collect-egg","feed-hens"],["collect-milk","feed-cows"]]){
   const ready=game(mode);
   ready.run('createBoard();collected=GOAL;finish(true)');
   assert.equal(ready.run('postCollectionFeedingMode()'),feed);
   assert.equal(ready.nodes.get("playAgain").textContent,"Alimentar novamente");
   assert.equal(ready.nodes.get("goFarmLabel").textContent,"Voltar para a fazenda");
   assert.equal(ready.nodes.get("playAgain").disabled,false);
   assert.equal(ready.nodes.get("animalFeedResultNote").hidden,true);
   ready.run('feedBlock="noFeed";syncPostCollectionActions()');
   assert.equal(ready.nodes.get("playAgain").disabled,true);
   assert.equal(ready.nodes.get("animalFeedResultNote").textContent,"noFeed");
   ready.run('window.LittleFarmProfileUid="other"');
   assert.equal(ready.run('postCollectionFeedingMode()'),null);
   const lost=game(mode);
   lost.run('createBoard();finish(false)');
   assert.equal(lost.run('postCollectionFeedingMode()'),null);
   assert.equal(lost.nodes.get("playAgain").textContent,"Tentar novamente");
 }
 console.log("Animal collection offers the matching feed action, disables it when blocked, and preserves retry on loss.");
})().catch(error=>{console.error(error);process.exitCode=1});
