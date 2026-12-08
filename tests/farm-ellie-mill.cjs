const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const t=1_000_000_000, five=300_000,hour=3_600_000;
let clock=t,writes=0,save=true,hasMill=true,room=true,online=true,editing=false,rare=0;
const state={phase:10,xp:18,coins:20000,harvestInventory:{corn:2,sugarcane:2,wheat:8},poultry:{items:{}}};
const window={LittleFarmCanPlay:()=>true,LittleFarmCanAutomate:()=>online,LittleFarmWorld:{hasPoultryBuilding:kind=>kind==="mill"&&hasMill},addEventListener(){}};
const ctx=vm.createContext({
  farmState:state,window,language:"pt-BR",CLEANUP_PHASES:8,FARM_ELLIE_AFK_LIMIT:8*hour,
  puzzleScreen:{classList:{contains:()=>true}},document:{hidden:false,querySelector:()=>null,addEventListener(){},getElementById:()=>({classList:{contains:()=>editing}})},
  matchMedia:()=>({matches:false}),FarmGold:{},levelFromXp:n=>n,shopBrowseOnly:()=>false,Math:Object.create(Math),
  Date:Object.assign(class extends Date{},{now:()=>clock}),structuredClone,
  farmCookingCount:n=>Number.isSafeInteger(n)&&n>=0?n:0,normalizeFarmGoldCount:()=>0,
  inventoryCanApply:changes=>room&&!(rare>0&&changes.some(([kind])=>kind==="gold")&&state.blockGold),
  inventoryStock:(kind,id)=>state.harvestInventory[id]||0,rollFarmGold:()=>rare,
  farmOutputChanges:(kind,id,amount,gold)=>[[kind,id,amount-gold],...(gold?[["gold",kind,gold]]:[])],
  creditFarmOutput:(kind,id,amount,gold,stock,key)=>{
    stock[key]=(stock[key]||0)+amount-gold;
    if(gold){state.goldenInventory??={};state.goldenInventory[key]=(state.goldenInventory[key]||0)+gold;}
  },
  cropName:id=>id,farmQuantity:n=>String(n),farmSkillRankCount:()=>0,applyFarmSkillCarry:(id,carry)=>{
    if(carry)state.skillCarry={[id]:carry};
  },
  updateFarmScreen(){},showFarmToast(){},
  persistFarmState(){writes++;return save;}
});
ctx.Math.random=()=>0;
const call=code=>vm.runInContext(code,ctx),json=value=>JSON.parse(JSON.stringify(value));
for(const file of ["poultry-state","poultry","livestock","ellie-mill","ellie-afk"])call(fs.readFileSync("src/farm-"+file+".js","utf8"));
assert.equal(call("purchaseEllieMillAfk()"),false);
state.xp=17;assert.equal(call("setEllieMilling(true)"),false);state.xp=18;
save=false;assert.equal(call("setEllieMilling(true)"),false);assert.equal(state.coins,20000);
assert.equal(state.poultry.milling,undefined);
save=true;assert.ok(call("setEllieMilling(true)"));assert.equal(state.coins,15000);
assert.equal(call("purchaseEllieMillAfk()"),true);assert.equal(state.coins,5000);
assert.equal(call("purchaseEllieMillAfk()"),false);assert.equal(state.coins,5000);
assert.equal(call("stepEllieMill({})").result,"waiting");
assert.match(call("ellieMillStatus()"),/5 min/);
clock=t+five;hasMill=false;assert.equal(call("stepEllieMill({})").result,"waiting");assert.match(call("ellieMillStatus()"),/Construa/);hasMill=true;
online=false;assert.equal(call("stepEllieMill({})").result,"waiting");online=true;
editing=true;assert.equal(call("stepEllieMill({})").result,"waiting");editing=false;
room=false;assert.equal(call("stepEllieMill({})").result,"waiting");
assert.match(call("ellieMillStatus()"),/espaço/);room=true;
const stocked=state.harvestInventory;state.harvestInventory={};
assert.match(call("ellieMillStatus()"),/ingredientes comuns.*1 × corn, 1 × sugarcane/);
state.harvestInventory=stocked;
assert.match(call("ellieMillStatus()"),/pronta/);
save=false;
const before=json(state);
assert.equal(call("stepEllieMill({})").result,"save");assert.deepEqual(json(state),before);
save=true;writes=0;
assert.equal(call("stepEllieMill({})").recipe.item,"feed");
assert.equal(state.harvestInventory.corn,1);assert.equal(state.poultry.items.feed,3);assert.equal(writes,1);
assert.equal(call("stepEllieMill({})").result,"waiting");
clock+=five;assert.equal(call("stepEllieMill({})").recipe.item,"sugar");assert.equal(state.poultry.items.sugar,1);
rare=1;clock+=five;state.xp=25;
assert.equal(call("stepEllieMill({})").recipe.item,"flour");assert.equal(state.harvestInventory.wheat,4);
assert.equal(state.poultry.items.flour,3);assert.equal(state.goldenInventory.flour,1);
assert.ok(call("setEllieMilling(false)"));
assert.equal(call(`prepareEllieMillAfk(${clock},${clock+hour})`),null);
assert.ok(call("setEllieMilling(true)"));
assert.equal(state.coins,5000);
rare=0;
const start=clock;
state.harvestInventory={corn:200};state.poultry.items={};writes=0;
assert.equal(call(`prepareEllieMillAfk(${start},${start+five-1})`),null);
hasMill=false;assert.equal(call(`prepareEllieMillAfk(${start},${start+hour})`),null);hasMill=true;
room=false;assert.equal(call(`prepareEllieMillAfk(${start},${start+hour})`),null);room=true;
state.harvestInventory={wheat:3};assert.equal(call(`prepareEllieMillAfk(${start},${start+hour})`),null);
state.harvestInventory={corn:200};
save=false;const prior=json(state);
assert.equal(call(`settleEllieAfk(${start},${start+hour}).retry`),true);
assert.deepEqual(json(state),prior);
save=true;writes=0;
const back=start+24*hour;clock=back;
const settled=call(`settleEllieAfk(${start},${back})`);
assert.equal(settled.milled,288,"96 batches in eight hours, even after 24h away");
assert.equal(state.harvestInventory.corn,104);assert.equal(state.poultry.items.feed,288);
assert.equal(state.poultry.milling.nextAt,back+five);
assert.equal(writes,1,"All AFK work in a single save");
assert.equal(call(`settleEllieAfk(${start},${back}).milled`),undefined);assert.equal(writes,1);
const normalized=call("normalizePoultry(JSON.parse(JSON.stringify(farmState.poultry)),Date.now())");
assert.deepEqual(json(normalized.milling),json(state.poultry.milling));
console.log("Ellie mill: purchases, rotation, cadence, common inputs, golden output, pause, rollback, 8h cap and one save.");
