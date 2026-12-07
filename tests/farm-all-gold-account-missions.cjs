const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const read=name=>fs.readFileSync("src/"+name+".js","utf8");
const config=read("00-config-and-sprite-data");
const cropCatalog=config.slice(config.indexOf("const SEED_UNLOCK_INTERVAL"),config.indexOf("const FRUIT_STAGE_SPRITES"));
let saves=0,canSave=true;
const date=Date.UTC(2026,11,7,20);
const state={phase:11,level:100,xp:0,coins:30,stove:{purchased:true},wood:1,
  harvestInventory:{carrot:20},cookedInventory:{"rare-produce-carrot":7},
  goldenInventory:{"produce:carrot":1,"dish:rare-produce-carrot":1}};
const window={LittleFarmProfileUid:"all-gold-account",LittleFarmCanPlay:()=>true,dispatchEvent(){}};
const ctx=vm.createContext({window,farmState:state,CLEANUP_PHASES:10,language:"pt-BR",Event,
  Date:class extends Date{static now(){return date;}},
  farmInteger:BigInt,storedFarmInteger:Number,exactLevelFromXp:()=>1n,updateFarmScreen(){},
  persistFarmState(){saves++;return canSave;},
  cropRasterSprite:()=>"/crop",poultryArt:()=>"/poultry",livestockArt:()=>"/livestock",
  FARM_COOKING_ASSETS:{wood:"/wood"},POULTRY_COPY:{"pt-BR":{egg:"Ovo"}}
});
vm.runInContext(cropCatalog+"\nconst CROP_BY_ID=Object.fromEntries(CROP_CATALOG.map(c=>[c.id,c]));\n"+
  "const cropName=id=>CROP_BY_ID[id].name['pt-BR'];\n"+
  read("farm-cooking-recipes")+"\n"+read("farm-gold")+"\n"+read("farm-missions-core"),ctx);
const api=window.LittleFarmMissions,run=code=>vm.runInContext(code,ctx),plain=o=>JSON.parse(JSON.stringify(o));
const legacy=["gold-carrot","gold-firewood","gold-carrot-soup","gold-sugar","gold-egg","gold-candied-strawberry"];
state.missions=api.normalize({claimed:legacy},state);
const keys=Array.from(run("farmGoldEntries().map(([kind,id])=>farmGoldKey(kind,id))")).sort();
assert.equal(keys.length,141);
const account=()=>api.account().filter(row=>row.kind==="deliverGold");
const all=account();
assert.equal(all.length,141);
assert.deepEqual(Array.from(all,goal=>goal.goldItem.key).sort(),keys);
assert.equal(new Set(all.map(goal=>goal.id)).size,141);
assert.ok(all.every(goal=>goal.target===1));
assert.deepEqual(Array.from(all.filter(goal=>goal.claimed),goal=>goal.id.slice(2)).sort(),[...legacy].sort());
assert.equal(api.claim("a:gold-carrot").reason,"claimed");
assert.equal(state.goldenInventory["produce:carrot"],1);
assert.equal(api.accountReadyCount(),api.account().filter(goal=>goal.ready).length);
const hold=api.daily().goals.find(goal=>goal.kind==="deliverGold");
assert.ok(hold.ready);
assert.equal(saves,0);
const goldenDish=all.find(goal=>goal.goldItem.key==="dish:rare-produce-carrot");
assert.equal(goldenDish.goldItem.kind,"dish");
assert.equal(goldenDish.ready,true);
canSave=false;
const before=plain(state);
assert.equal(api.claim(goldenDish.id).reason,"save");
assert.deepEqual(plain(state),before);
canSave=true;
assert.equal(api.claim(goldenDish.id).ok,true);
assert.equal(state.goldenInventory["dish:rare-produce-carrot"],undefined);
assert.equal(state.cookedInventory["rare-produce-carrot"],7);
assert.equal(saves,2);
state.missions=api.normalize(plain(state.missions),state);
assert.ok(account().find(goal=>goal.id===goldenDish.id).claimed);
assert.equal(api.claim(goldenDish.id).reason,"claimed");
assert.equal(api.daily().goals.find(goal=>goal.kind==="deliverGold").goldItem.key,hold.goldItem.key);
state.level=10;
assert.ok(!account().some(goal=>goal.goldItem.key==="dish:farm-caramel-apple"));
assert.ok(account().find(goal=>goal.id===goldenDish.id).claimed);
console.log("141 unique gold item missions, one per catalogue entry, all legacy claims kept, only gold debited, level gating and daily assignment preserved.");
