const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const flow=fs.readFileSync("src/07-phase-planting-and-harvest-flow.js","utf8");
const engine=fs.readFileSync("src/06-puzzle-board-input-and-combos.js","utf8");
const excerpt=(source,start,end)=>source.slice(source.indexOf(start),source.indexOf(end));
const cls=(hidden=false)=>({classList:{contains:()=>hidden,add(){hidden=true;},remove(){hidden=false;}}});
const context=vm.createContext({
  window:{LittleFarmCanPlay:()=>true,LittleFarmProfileUid:"helper"},farmState:{coins:20,xp:100,bestCombo:1},
  pendingHarvest:null,gameMode:"cleanup",pendingCleanupDebris:null,pendingPlotClean:null,pendingPlant:null,farmReward:null,boardRunId:40,
  quitRun:false,busy:false,finished:false,activeCropId:null,missionProgress:null,harvestBugHit:false,
  CROP_BY_ID:{carrot:{}},FarmWeather:{kindAt:()=>"rain"},document:{body:cls()},farmScreen:cls(),puzzleScreen:cls(true),overlay:cls(),
  createBoard(){context.finished=context.quitRun=false;},startMusic(){},missionComplete:()=>true,console,
  results:[],saved:0,addedCoins:0,addedXp:0,
});
const run=js=>vm.runInContext(js,context);
run(excerpt(flow,"    function farmFriendHarvestMatch(","    function beginFarmPuzzle(")+
    excerpt(engine,"    function finish(won,","      const fishing=")+"}\n"+
    'function start(){return window.startFarmFriendHarvestMatch("carrot",(...args)=>results.push(args.join(",")));}');
assert.equal(run("start()"),true);
assert.equal(run("start()"),false);
assert.equal(context.pendingHarvest.weather,"rain");
run('finish(false,"bug")');
assert.deepEqual(context.results,["false,bug,true"]);
assert.equal(context.pendingHarvest,null);
assert.ok(context.puzzleScreen.classList.contains("screen-hidden"));
run('start();finishFarmFriendHarvestMatch()');
assert.deepEqual(context.results,["false,bug,true","false,cancel,true"]);
run('start();window.LittleFarmProfileUid="other"; finish(true);');
assert.equal(context.results.at(-1),"false,cancel,false");
run('start();finish(true);finishFarmFriendHarvestMatch(true);');
assert.equal(context.results.at(-1),"true,moves,true");
assert.equal(context.results.length,4,"one settlement per win");
assert.deepEqual(context.farmState,{coins:20,xp:100,bestCombo:1});
console.log("Friend harvest Match-3: real harvest setup, one active match, loss/cancel/account guards and idempotent win.");
