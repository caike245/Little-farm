const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const globals={FARM_ELLIE_COOK_PRICE:1000,FARM_ELLIE_AFK_PRICE:2000,FARM_ELLIE_WORM_PRICE:8000,
 FARM_ELLIE_WORM_AFK_PRICE:10000,FARM_ELLIE_FISHING_PRICE:3000,FARM_ELLIE_FISH_AFK_PRICE:15000,FARM_FISHING_MIN_LEVEL:5,FARM_ELLIE_MILL_PRICE:5000,FARM_ELLIE_MILL_AFK_PRICE:10000,POULTRY_BUILDINGS:{mill:{level:18}}};
const initial={coins:8000,poultry:{items:{}}};
const core=vm.runInNewContext(fs.readFileSync("src/farm-ellie-skill-tree.js","utf8")+"\nFarmEllieSkillTree",globals);
const view=(state,lv)=>JSON.parse(JSON.stringify(core.view(state,lv)));
const atFour=view(initial,4);
assert.deepEqual(atFour.map(n=>n.id),["ellie","cook","worms","fish","mill"]);
assert.deepEqual(atFour.filter(n=>n.locked).map(n=>n.id),["worms","fish","mill"]);
assert.equal(view(initial,18).some(n=>n.locked),false);
const saved={coins:2000,ellieCooking:{unlocked:true,enabled:false,afk:true,afkAt:500000},
 poultry:{wormRaising:{enabled:true},fishing:{enabled:true,afk:true,nextAt:900000,cadence:2},items:{worm:29}}};
const clone=structuredClone(saved);
const existing=view(saved,6);
assert.deepEqual(existing.map(n=>n.id),["ellie","cook","worms","fish","mill","cookAfk","wormsAfk","fishAfk"]);
for(const n of existing.filter(n=>n.id!=="ellie"))assert.ok(existing.some(p=>p.id===n.parent&&p.owned));
assert.deepEqual(existing.filter(n=>n.owned&&!n.active).map(n=>n.id),["cook","cookAfk"]);
assert.deepEqual(existing.filter(n=>!n.owned).map(n=>n.id),["mill","wormsAfk"]);
assert.deepEqual(existing.filter(n=>n.id!=="ellie").map(n=>n.price),[1000,8000,3000,5000,2000,10000,15000]);
assert.deepEqual(saved,clone,"a new tree derives entirely from existing saves and never edits their shape");
assert.ok(existing.every(n=>!n.parent||Math.abs(n.x)>Math.abs(existing.find(p=>p.id===n.parent).x)),"branches keep growing outward");
assert.equal(core.total,8);
const mill=view({poultry:{milling:{enabled:false,afk:true}}},18);
assert.equal(mill.find(n=>n.id==="millAfk").price,10000);
assert.equal(mill.find(n=>n.id==="millAfk").active,false);
assert.equal(mill.find(n=>n.id==="millAfk").parent,"mill");
console.log("Ellie skill tree: separate outward branches, hidden AFK upgrades, unchanged prices and level gates, and legacy owned/paused state.");
