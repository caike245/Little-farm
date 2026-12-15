const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
let writes=0,flash=0,canSave=true,freeSlots=10,weather=()=>"sun",room=true,hidden=false,afkWorms=true;
const t=1000000000,state={phase:20,xp:5,coins:50000,harvestInventory:{carrot:4,tomato:9,tree:99},goldenInventory:{},
  poultry:{items:{},fishing:{enabled:true,afk:true,cadence:2,nextAt:t+300_000},wormRaising:{enabled:true,afk:true},ellieGatherAt:t}};
const world={fishingSpots:()=>[{id:"1"}]};
const ctx=vm.createContext({farmState:state,window:{addEventListener(){},LittleFarmCanPlay:()=>true,LittleFarmProfileUid:"tester",LittleFarmWorld:world},
  document:{addEventListener(){},querySelector:()=>null,body:{classList:{contains:()=>false}},get hidden(){return hidden;}},
  farmScreen:{dataset:{weather:"sun"}},puzzleScreen:{classList:{contains:()=>true}},language:"pt-BR",CLEANUP_PHASES:8,
  CROP_BY_ID:{carrot:{category:"vegetable"},tomato:{category:"fruit"},tree:{category:"wood"}},
  FarmWeather:{kindAt:ms=>weather(ms)},FARM_ELLIE_AFK_LIMIT:8*60*60*1000,levelFromXp:n=>n,
  poultryCanPlay:()=>true,poultryOwned:()=>true,poultryUnlocked:()=>true,farmCookingCanPlay:()=>true,
  inventoryCanApply:()=>room,inventoryFree:()=>freeSlots,farmCanStoreOutput:()=>room,Math:Object.create(Math),
  rollFarmGold:()=>0,farmGoldKey:(kind,id)=>kind+":"+id,
  farmFishItem:id=>({name:id}),cropName:id=>id,
  creditFarmOutput:(kind,id,n,g,stock)=>{stock[id]=(stock[id]||0)+n;},
  persistFarmState(){writes++;return canSave;},updateFarmScreen(){},showFarmToast(){flash++;}});
ctx.Math.random=()=>.1;
const expr=s=>vm.runInContext(s,ctx),json=value=>JSON.parse(JSON.stringify(value));
for(const name of ["farm-poultry-state","farm-fishing","farm-worm-farm","farm-ellie-gathering","farm-ellie-afk"])
 expr(fs.readFileSync("src/"+name+".js","utf8"));
assert.equal(expr("bestEllieWormFood()"),"tomato","compost chooses the most abundant common produce, not timber");
assert.equal(expr("farmFishingWeatherBlocked('rain',false)"),false);
assert.equal(expr("farmFishingWeatherBlocked('rain',true)"),true);
for(const kind of ["snow","heat"]){
 assert.equal(expr(`farmFishingWeatherBlocked('${kind}',false)`),true);
 assert.equal(expr(`farmFishingWeatherBlocked('${kind}',true)`),true);
}
state.poultry.fishing={enabled:true,cadence:2,nextAt:t+300_000};delete state.poultry.wormRaising;
assert.equal(expr("purchaseEllieGatherAfk('wormRaising',"+t+")"),false,"base skill required");
assert.ok(expr("setEllieWormRaising(true)"));
assert.equal(state.coins,42000);
assert.ok(expr("purchaseEllieGatherAfk('wormRaising',"+t+")"));
assert.equal(state.coins,32000);
assert.ok(expr("purchaseEllieGatherAfk('fishing',"+t+")"));
assert.equal(state.coins,17000);
assert.equal(expr("purchaseEllieGatherAfk('fishing',"+t+")"),false);
state.poultry.ellieGatherAt=t;writes=0;
weather=ms=>({5:"rain",6:"sun",11.5:"wind"})[(ms-t)/60000]||"sun";
const before=json(state);canSave=false;
assert.deepEqual(json(expr(`settleEllieAfk(${t},${t+690000})`)),{count:0,retry:true});
assert.deepEqual(json(state),before);
canSave=true;writes=0;
assert.deepEqual(json(expr(`settleEllieAfk(${t},${t+690000},items=>globalThis.afkReport=items)`)),{count:0,worms:10,fish:2});
assert.deepEqual(json(expr("afkReport.map(row=>[row.kind,row.id,row.amount])")),[["fish","traira",1],["fish","traira",1],["worm","worm",8]],"the receipt does not double-count worms used as bait");
assert.equal(writes,1);assert.equal(state.poultry.items.worm,8);assert.equal(state.poultry.items.traira,2);
assert.equal(state.harvestInventory.tomato+state.harvestInventory.carrot,12);
assert.equal(state.poultry.fishing.nextAt,t+1_020_000,"first wet deadline is deferred; later catches follow the stored 330s interval");
assert.deepEqual(json(expr(`settleEllieAfk(${t},${t+690000})`)),{count:0},"same absence cannot be repeated");
assert.equal(writes,1);

let p=state.poultry;
p.items.worm=1;p.fishing.enabled=false;p.ellieGatherAt=t;
const fruitWithStock=json(state.harvestInventory);
assert.equal(expr(`ellieWormAction(${t})`),null,"one worm is enough to prevent another live batch");
assert.equal(expr(`prepareEllieGatherAfk(${t},${t+120000})`),null,"AFK also waits when there is one worm");
assert.deepEqual(json(state.harvestInventory),fruitWithStock);
p.items.worm=0;
assert.equal(expr(`ellieWormAction(${t}).kind`),"worm-start","zero worms enables live production");
p.items.worm=1;p.fishing.enabled=true;p.fishing.nextAt=t;
assert.deepEqual(json(expr(`settleEllieAfk(${t},${t+120000})`)),{count:0,worms:10,fish:1});
assert.equal(p.items.worm,10,"using the last worm during AFK permits one replacement batch");
assert.equal(state.harvestInventory.tomato,fruitWithStock.tomato-1);
p.wormJob={readyAt:t,ellie:false};p.fishing.enabled=false;p.ellieGatherAt=t;
state.harvestInventory={};
const oldWorms=p.items.worm;
assert.equal(expr(`settleEllieAfk(${t},${t+600000}).worms`),10,"AFK keeper collects a batch previously started by the player");
assert.equal(p.items.worm,oldWorms+10);assert.equal(p.wormJob,undefined);
p.wormJob={readyAt:t};p.ellieGatherAt=t;
assert.equal(expr(`farmScreen.dataset.weather="snow";planEllieWorms({x:1},${t+30}).kind`),"worm-collect");
assert.equal(expr(`stepEllieWorms({x:1},${t+30})`),"ok","live keeper collects the ready manual batch even in snow");
assert.equal(p.items.worm,oldWorms+20);
p.wormJob={readyAt:t};room=false;
assert.equal(expr(`prepareEllieGatherAfk(${t},${t+600000})`),null,"ready batch waits when stock does not fit");
room=true;p.fishing.enabled=true;
freeSlots=0;p.wormRaising.enabled=false;
assert.equal(expr(`prepareEllieGatherAfk(${t},${t+600000})`),null,"fishing needs a free slot");
freeSlots=10;p.items.worm=900;p.ellieGatherAt=t;p.fishing.nextAt=t;weather=()=>"sun";
const previousFish=p.items.traira;
assert.equal(expr(`settleEllieAfk(${t},${t+16*60*60*1000}).fish`),88,"8-hour cap includes only casts separated by the stored 330s interval");
assert.equal(p.items.traira-previousFish,88);
assert.equal(p.items.worm,812);
console.log("Ellie gathering: prices and prerequisites, timing, offline weather gates, shared worms, one write, rollback, cap and replay guards.");
