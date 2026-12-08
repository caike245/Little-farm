const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
let writes=0,canSave=true,canPlay=true,free=2,hidden=false,roll=.11,gold=0,skip=null;
const farmState={phase:9,xp:5,coins:3500,poultry:{items:{worm:10}},goldenInventory:{}};
const window={LittleFarmCanPlay:()=>canPlay,LittleFarmProfileUid:"test"};
const ctx=vm.createContext({farmState,window,language:"pt-BR",CLEANUP_PHASES:8,Math:Object.create(Math),
  farmScreen:{dataset:{weather:"sun"}},puzzleScreen:{classList:{contains:()=>true}},
  document:{body:{classList:{contains:()=>false}},querySelector:()=>null,get hidden(){return hidden;}},
  levelFromXp:n=>n,farmCookingCanPlay:()=>canPlay,inventoryFree:()=>free,inventoryCanApply:()=>free>0,
  inventoryStock:(kind,id)=>(kind==="gold"?farmState.goldenInventory:farmState.poultry.items)[id]||0,
  farmCanStoreOutput:()=>free>0,farmSkillRoll:id=>id===skip,rollFarmGold:()=>gold,
  farmGoldKey:(kind,id)=>kind+":"+id,
  farmGoldItemInfo:(kind,id)=>({name:id+" ouro"}),farmFishItem:id=>({name:id}),
  creditFarmOutput(kind,id,count,rare,stock){if(rare)farmState.goldenInventory["fish:"+id]=(farmState.goldenInventory["fish:"+id]||0)+rare;else stock[id]=(stock[id]||0)+count;},
  persistFarmState(){writes++;return canSave;},updateFarmScreen(){},showFarmToast(){}});
ctx.Math.random=()=>roll;
const run=s=>vm.runInContext(s,ctx);
for(const name of ["farm-poultry-state","farm-fishing"])run(fs.readFileSync("src/"+name+".js","utf8"));
assert.equal(run("rollEllieFishingDelay(()=>0)"),300000);
assert.equal(run("rollEllieFishingDelay(()=>.5)"),450000);
assert.equal(run("rollEllieFishingDelay(()=>1-Number.EPSILON)"),600000);
const js=value=>JSON.stringify(value);
assert.deepEqual(JSON.parse(run("JSON.stringify(FARM_FISH_WEIGHTS)")),
  [["traira",50],["tilapia",20],["tuna",18],["salmon",12]]);
for(const [r,id] of [[0,"traira"],[.499,"traira"],[.5,"tilapia"],[.699,"tilapia"],[.7,"tuna"],[.879,"tuna"],[.88,"salmon"],[.999,"salmon"]]){
 assert.equal(run(`rollFarmFish(()=>${r})`),id);
}
assert.deepEqual(JSON.parse(run("JSON.stringify(FARM_FISHING_MATCH.kinds)")),["fish-fish","fish-worm","fish-hook","fish-algae","fish-frog","fish-old-shoe"]);
assert.equal(run("FARM_FISHING_MATCH.danger"),"fish-old-shoe");

const points=JSON.parse(run(`JSON.stringify(farmFishingSpots(${js(["water_tile","grass_b","water_tile","water_tile","grass_b","grass_b","water_tile","grass_b"])},4,2,(x,y)=>x<3.5,{x:1.5,y:.5}))`));
assert.deepEqual(points.map(p=>p.id),["0","2"]);assert.ok(points.every(p=>p.banks.length));
assert.equal(run('farmFishingSpots(["water_tile","water_tile"], 2, 1, ()=>true, {x:0,y:0}).length'),0);

run("let round=()=>({state:farmState,uid:window.LittleFarmProfileUid}); let attempt=round();");
assert.equal(run("settleFishAttempt(attempt,false,'old-shoe').key"),"bad");
assert.equal(writes,0,"bait was already consumed on opening; a loss makes no further write");
assert.equal(run("settleFishAttempt(attempt,true).key"),"bad","settlement is idempotent");
skip="fishBaitLoss";run("attempt=round()");
assert.equal(run("settleFishAttempt(attempt,false,'old-shoe').spare"),true);
assert.equal(farmState.poultry.items.worm,11);assert.equal(writes,1);
skip="fishBaitWin";gold=1;roll=.91;run("attempt=round()");
assert.equal(run("settleFishAttempt(attempt,true).id"),"salmon");
assert.equal(farmState.goldenInventory["fish:salmon"],1);assert.equal(farmState.poultry.items.worm,12);assert.equal(writes,2);
canSave=false;gold=0;roll=.58;run("attempt=round()");
assert.equal(run("settleFishAttempt(attempt,true).key"),"fail");
assert.ok(!Object.hasOwn(farmState.poultry.items,"tilapia"));assert.equal(farmState.poultry.items.worm,12);
canSave=true;skip=null;run("attempt=round()");
assert.equal(run("settleFishAttempt(attempt,true).won"),true);
assert.equal(farmState.poultry.items.tilapia,1);assert.equal(farmState.poultry.items.worm,12);
assert.equal(run("settleFishAttempt({state:farmState,uid:'foreign'},true)"),null);
canSave=false;
assert.equal(run("setEllieFishing(true,1000)"),false);
assert.equal(farmState.coins,3500);assert.equal(farmState.poultry.fishing,undefined);
canSave=true;roll=.58;
assert.equal(run("setEllieFishing(true,1000)"),true);assert.equal(farmState.coins,500);
const firstAt=475000;
assert.equal(farmState.poultry.fishing.nextAt,firstAt);
assert.equal(farmState.poultry.fishing.cadence,2);
roll=0;
assert.equal(run("setEllieFishing(false,2000);setEllieFishing(true,3000)"),true);
assert.equal(farmState.coins,500);assert.equal(farmState.poultry.fishing.nextAt,firstAt,"toggling does not reroll");
farmState.poultry.fishing=run("normalizeEllieFishing(JSON.parse(JSON.stringify(farmState.poultry.fishing)),3000)");
assert.equal(farmState.poultry.fishing.nextAt,firstAt,"reload preserves a cooldown beyond one minute");
assert.equal(run(`planEllieFishing([{id:'1'}],${firstAt-60001},60000)`),null,"Ellie won't approach earlier");
assert.equal(run(`planEllieFishing([{id:'1'}],${firstAt-60000},60000)[0].id`),"1","approach starts one minute early");
assert.equal(run(`planEllieFishing([{id:'1'}],${firstAt-1})`),null,"normal planner never permits early catch");
assert.equal(run(`farmScreen.dataset.weather='rain';planEllieFishing([{id:'1'}],${firstAt-60000},60000)`),null);
run("farmScreen.dataset.weather='sun'");
assert.equal(run("stepEllieFishing({id:'1'},"+(firstAt-1)+")"),false,"first catch must wait the full interval");
assert.equal(run("farmScreen.dataset.weather='rain';stepEllieFishing({id:'1'},"+firstAt+")"),false);
assert.equal(run("farmScreen.dataset.weather='snow';stepEllieFishing({id:'1'},"+firstAt+")"),false);
assert.equal(run("farmScreen.dataset.weather='heat';stepEllieFishing({id:'1'},"+firstAt+")"),false);
free=0;
assert.equal(run("farmScreen.dataset.weather='sun';stepEllieFishing({id:'1'},"+firstAt+")"),false);
free=2;hidden=true;
assert.equal(run("stepEllieFishing({id:'1'},"+firstAt+")"),false);
hidden=false;canSave=false;roll=.58;
assert.equal(run("stepEllieFishing({id:'1'},"+firstAt+")"),false);
assert.equal(farmState.poultry.items.tilapia,1);assert.equal(farmState.poultry.items.worm,12);
assert.equal(farmState.poultry.fishing.nextAt,firstAt,"failed save rolls back the cooldown");
canSave=true;
assert.deepEqual(JSON.parse(run("JSON.stringify(stepEllieFishing({id:'1'},"+firstAt+"))")),{id:"tilapia",gold:false});
assert.equal(farmState.poultry.items.tilapia,2);assert.equal(farmState.poultry.items.worm,11);
const secondAt=firstAt+474000;
assert.equal(farmState.poultry.fishing.nextAt,secondAt);
assert.equal(run("stepEllieFishing({id:'1'},"+(secondAt-1)+")"),false);
assert.equal(run("setEllieFishing(false,"+secondAt+");stepEllieFishing({id:'1'},"+secondAt+")"),false);
assert.equal(farmState.poultry.fishing.nextAt,secondAt);
console.log("Fishing: exact catch weights, ownership and river topology, spend/refund without replay, gold, rollback, and Ellie guards.");
