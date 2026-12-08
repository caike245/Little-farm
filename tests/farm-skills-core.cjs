const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const read=f=>fs.readFileSync("src/"+f+".js","utf8");
let saves=0,renders=0,signals=0,canPlay=true,canSave=true,puzzleHidden=true,visiting=false;
const farmState={coins:200000};
const window={LittleFarmProfileUid:"test-account",LittleFarmCanPlay:()=>canPlay,dispatchEvent:()=>signals++};
const ctx=vm.createContext({window,Event,farmState,
  puzzleScreen:{classList:{contains:()=>puzzleHidden}},document:{querySelector:()=>visiting},
  persistFarmState(){saves++;return canSave;},updateFarmScreen(){renders++;}});
const evalIn=s=>vm.runInContext(s,ctx),json=v=>JSON.parse(JSON.stringify(v));
evalIn(read("farm-skills-core")+"\n"+read("farm-gold")+"\n"+read("farm-house-and-storage"));
const core=evalIn("FarmSkillTree"),map=()=>json(evalIn("farmSkillMap()"));
const buy=(key,cost)=>evalIn("buyFarmSkillNode("+JSON.stringify(key)+","+cost+")");
assert.equal(core.defs.length,30);
assert.deepEqual(json(core.normalizeLevels({bag:60,sale:2,xp:2,gold:3,directPlant:99,extraEgg:-1,extraMilk:2,unknown:2})),
  {bag:20,directPlant:1,sale:2,xp:2,gold:3,extraMilk:2});
assert.deepEqual(json(core.normalizeLevels({directFeed:1,xp:3,extraDish:2})),{xp:3,extraDish:2});
assert.deepEqual(json(core.normalizeCarry({xp:67,sale:100,junk:5},{xp:5,sale:1})),{v:2,xp:1340});
assert.deepEqual(map().map(n=>n.id),["bag","directPlant"]);
assert.equal(buy("directFeed",20000),false);
assert.equal(buy("m1",350),false);
assert.equal(buy("m0",201),false);
assert.equal(saves,0);
canSave=false;
assert.equal(buy("m0",200),false);
assert.equal(farmState.coins,200000);
assert.equal(farmState.skills,undefined);
assert.equal(farmState.skillTrail,undefined);
assert.equal(renders,0);
canSave=true;
assert.ok(buy("m0",200));
assert.equal(saves,2);
assert.equal(renders,1);
assert.equal(signals,1);
assert.equal(farmState.coins,199800);
assert.deepEqual(json(farmState.skills),{bag:1});
assert.deepEqual(json(farmState.skillTrail.steps),[0]);
assert.equal(evalIn("farmSkillPrice('bag')"),400);
assert.equal(evalIn("inventoryCapacity(2)"),26);
const startingMap=map(),startingBalance=farmState.coins;
assert.equal(startingMap[0].nodeLevel,1);
assert.equal(startingMap[0].upgradePrice,220);
assert.equal(buy("m0",400),false,"the old doubling quote is refused");
canSave=false;
assert.equal(buy("m0",220),false);
assert.equal(farmState.coins,startingBalance);
assert.equal(farmState.skillNodeLevels,undefined);
canSave=true;
assert.equal(buy("m0",220),true);
assert.equal(farmState.coins,startingBalance-220);
assert.equal(evalIn("farmSkillLevel('bag')"),1.05);
assert.equal(evalIn("farmSkillRankCount('bag')"),1);
assert.equal(evalIn("inventoryCapacity(2)"),26);
assert.equal(map()[0].upgradePrice,242);
assert.ok(buy("m0",242));
assert.equal(map()[0].upgradePrice,267);
assert.equal(evalIn("farmSkillPrice('bag')"),400,"improvements do not raise the next node price");
assert.equal(core.price("bag",{bag:2}),800,"acquiring another node still doubles that perk price");
assert.equal(core.upgradePrice({id:"bag",bought:true,rank:2},1),440);
assert.equal(evalIn("farmSkillLevel('bag')"),1.10);
assert.deepEqual(map().slice(1),startingMap.slice(1),"upgrading a node does not reveal or reroll the path");
const visible=map().filter(n=>!n.bought&&n.parent==="m0");
assert.equal(visible.length,3);
assert.ok(visible.every(n=>n.id!=="bag"));
const next=visible[0],cost=core.price(next.id,farmState.skills);
canPlay=false;assert.equal(buy(next.key,cost),false);canPlay=true;
puzzleHidden=false;assert.equal(buy(next.key,cost),false);puzzleHidden=true;
visiting=true;assert.equal(buy(next.key,cost),false);visiting=false;
assert.ok(buy(next.key,cost));
const reload=json(farmState);
const beforeReload=map();
Object.assign(farmState,reload);
assert.deepEqual(map(),beforeReload);
assert.ok(buy("directPlant",10000));
assert.equal(map().find(n=>n.key==="directFeed").parent,"directPlant");
assert.equal(core.price("directFeed",farmState.skills),20000);
assert.ok(buy("directFeed",20000));
assert.equal(buy("directFeed",20000),false);
assert.equal(buy("directPlant",10000),false);
// Verify actual skill effects even if these types have not appeared in the test account's first rolls.
farmState.skills={bag:1,sale:1,xp:1,gold:1};delete farmState.skillTrail;delete farmState.skillNodeLevels;
assert.equal(evalIn("rollFarmGold(1,.01,()=>.0105)"),1);
assert.equal(evalIn("rollFarmGold(1,.50,()=>.5005,false)"),0);
assert.equal(evalIn("farmSkillRoll('extraMilk',()=>{throw Error('no roll at zero')})"),false);
assert.equal(evalIn("farmSkillRoll('gold',()=>.009)"),true);
assert.equal(evalIn("farmSkillRoll('gold',()=>.01)"),false);
assert.equal(evalIn("let total=0n;for(let i=0;i<100;i++){const quote=farmSkillReward('xp',1n);total+=quote.amount;applyFarmSkillCarry('xp',quote.carry);}total"),101n);
assert.equal(farmState.skillCarry,undefined);
assert.equal(evalIn("const sale=farmSkillReward('sale',199n);applyFarmSkillCarry('sale',sale.carry);sale.amount"),200n);
assert.equal(farmState.skillCarry.sale,1980);
assert.equal(evalIn("farmSkillReward('sale',1n).amount"),2n);
farmState.skills.bag=20;assert.equal(core.price("bag",farmState.skills),null);

const signatures=new Set();
const regular=nodes=>nodes.filter(n=>n.key.startsWith("m"));
for(let i=0;i<24;i++){
  const uid="player-"+i;
  const first=regular(core.map({bag:1},null,uid).nodes).slice(1);
  signatures.add(first.map(n=>n.id).join(","));
}
assert.ok(signatures.size>=20,"different accounts should seldom have the same opening choices");
const legacyLevels={bag:1,climate:5,itemTime:3,extraCrop:4,extraEgg:2,xp:7,directPlant:1,directFeed:1};
for(const [uid,start] of [["full-new",{}],["full-legacy",legacyLevels],["full-new-alt",{}],["bag-tail",Object.fromEntries(core.defs.filter(d=>d.max===20).map(d=>[d.id,d.id==="bag"?1:20]))]]){
  const levels={...start};
  let trail=null,step=0;
  for(;;){
    const world=core.map(levels,trail,uid),nodes=regular(world.nodes);
    const keys=new Map(nodes.map(n=>[n.key,n]));
    assert.ok(nodes.every(n=>n.parent===null||keys.get(n.parent).id!==n.id),"connected perks cannot repeat");
    assert.equal(new Set(world.nodes.map(n=>n.x+","+n.y)).size,world.nodes.length);
    const offers=nodes.filter(n=>!n.bought);
    if(!offers.length)break;
    const chosen=offers[(step*7)%offers.length];
    assert.ok(++step<=520,"growth must terminate");
    const before=offers.filter(n=>n!==chosen);
    levels[chosen.id]=(levels[chosen.id]||0)+1;
    trail=json({...world.trail,steps:[...world.trail.steps,Number(chosen.key.slice(1))]});
    const after=core.map(levels,trail,uid).nodes;
    for(const offer of before)assert.deepEqual(json(after.find(n=>n.key===offer.key)),json(offer),"buying another arm does not reroll a revealed node");
  }
  assert.ok(core.defs.filter(d=>d.max===20).every(d=>levels[d.id]===20),"every perk remains reachable");
  assert.ok(JSON.stringify(trail).length<2300,"the entire private route fits under 2.3 KB");
}
assert.equal(core.normalizeTrail({v:1,base:[0],steps:[0]}),null);
farmState.coins=10000000;farmState.skills={bag:1,xp:1,sale:1,gold:1};delete farmState.skillTrail;delete farmState.skillNodeLevels;delete farmState.skillCarry;
const legacyXp=map().find(n=>n.id==="xp"&&n.bought);
assert.ok(buy(legacyXp.key,legacyXp.upgradePrice));
assert.equal(evalIn("farmSkillLevel('xp')"),1.05);
assert.equal(evalIn("farmSkillReward('xp',2000n).amount"),2021n);
farmState.skillCarry={xp:99};
assert.equal(evalIn("farmSkillReward('xp',1n).amount"),2n,"old carry converts without dropping a fraction");
const legacyGold=map().find(n=>n.id==="gold"&&n.bought);
assert.ok(buy(legacyGold.key,legacyGold.upgradePrice));
assert.equal(evalIn("rollFarmGold(1,.01,()=>.01104)"),1);
assert.equal(evalIn("rollFarmGold(1,.01,()=>.01106)"),0);
const nodeBefore=map().find(n=>n.key===legacyXp.key);
assert.equal(nodeBefore.nodeLevel,2);
for(let i=3;i<=10;i++){
 const node=map().find(n=>n.key===legacyXp.key);
 assert.ok(buy(node.key,node.upgradePrice));
}
assert.equal(evalIn("farmSkillLevel('xp')"),1.45);
assert.equal(map().find(n=>n.key===legacyXp.key).upgradePrice,null);
assert.equal(buy(legacyXp.key,1),false);
assert.deepEqual(json(core.normalizeNodeLevels({m0:18,m1:17,m520:18,m2:"18",m3:{toString:null}})),{m0:18});

console.log("Skill map: per-account variation, no adjacent repeats, full 520-rank reachability, stable reload, legacy migration, one-save purchases and rollback.");

const oldTrail={v:1,base:Array(12).fill(0),steps:[0,1,3,5,7,9,2]};
const oldRanks={bag:2,xp:1,gold:1,climate:2,extraDish:1};
const oldRoute=core.map(oldRanks,oldTrail,"mill-legacy");
const compact=n=>[n.key,n.id,n.x,n.y,n.bought,n.parent];
assert.deepEqual(json(regular(oldRoute.nodes).map(compact)),[
 ["m0","bag",0,0,true,null],["m1","xp",-1,-2,true,"m0"],["m2","climate",2,-1,true,"m0"],
 ["m3","gold",1,2,true,"m0"],["m4","cookTime",-2,-2,false,"m1"],["m5","bag",-1,-3,true,"m1"],
 ["m6","extraDish",2,2,false,"m3"],["m7","climate",0,-4,true,"m5"],["m8","spareIngredient",-1,-4,false,"m5"],
 ["m9","extraDish",1,-5,true,"m7"],["m10","bag",1,-6,false,"m9"],["m11","extraDish",3,-1,false,"m2"]
],"the previous release's whole map and offers stay in place");
assert.equal(core.nodeLevel(oldRoute.nodes[1],{m1:core.levelCode("xp",7)}),7,"saved upgrades stay attached");
assert.equal(oldRoute.trail.legacySteps,7);
assert.deepEqual(json(core.map(oldRanks,json(oldRoute.trail),"mill-legacy")),json(oldRoute));
const allOld=core.defs.filter(d=>d.max===20).slice(0,12);
const completed=core.map(Object.fromEntries(allOld.map(d=>[d.id,20])),{v:1,base:Array(12).fill(20),steps:[]},"complete-old");
assert.deepEqual(json(completed.nodes.filter(n=>!n.bought).map(n=>n.id)),["millYield","directPlant"]);
farmState.skills={bag:1,millYield:1};delete farmState.skillTrail;delete farmState.skillNodeLevels;delete farmState.skillCarry;
const mill=map().find(n=>n.id==="millYield"&&n.bought);
assert.equal(evalIn("farmSkillLevel('millYield')"),10);
assert.equal(mill.upgradePrice,990);
assert.equal(core.price("millYield",farmState.skills),1800);
assert.ok(buy(mill.key,mill.upgradePrice));
assert.equal(evalIn("farmSkillLevel('millYield')"),10.5);
while(map().find(n=>n.key===mill.key).nodeLevel<10){
 const node=map().find(n=>n.key===mill.key);
 assert.ok(buy(node.key,node.upgradePrice));
}
assert.equal(evalIn("farmSkillLevel('millYield')"),14.5);
assert.equal(core.price("millYield",farmState.skills),1800);
assert.equal(evalIn("farmSkillReward('millYield',200n).amount"),229n);
console.log("Mill skill: original route and upgrades survive migration; 10%, 10.5%, 14.5%; previous full tree grows.");

const oldV2={v:2,base:Array(13).fill(0),steps:[0,3,4,5,6]},oldV2Levels={bag:1,itemTime:1,gold:1,extraCrop:1,xp:1};
const migrated=core.map(oldV2Levels,oldV2,"stack-legacy");
assert.deepEqual(json(regular(migrated.nodes).map(compact)),[
 ["m0","bag",0,0,true,null],["m1","climate",-1,-2,false,"m0"],["m2","spareIngredient",2,-1,false,"m0"],
 ["m3","itemTime",1,2,true,"m0"],["m4","gold",2,3,true,"m3"],["m5","extraCrop",3,4,true,"m4"],
 ["m6","xp",4,4,true,"m5"],["m7","extraMilk",5,4,false,"m6"]
]);
assert.equal(migrated.trail.v2Steps,5);
assert.deepEqual(json(core.map(oldV2Levels,json(migrated.trail),"stack-legacy")),json(migrated));
assert.equal(core.nodeLevel(migrated.nodes[6],{m6:core.levelCode("xp",5)}),5);
const allV2=Object.fromEntries(core.defs.filter(d=>d.max===20).slice(0,13).map(d=>[d.id,20]));
assert.deepEqual(json(core.map(allV2,{v:2,base:Array(13).fill(20),steps:[]},"v2-full").nodes.filter(n=>!n.bought).map(n=>n.id)),["stackSize","directPlant"]);

window.LittleFarmProfileUid=Array.from({length:100},(_,i)=>"stack-test-"+i)
  .find(uid=>core.map({bag:1},null,uid).nodes.some(n=>n.id==="stackSize"));
farmState.coins=150000;farmState.skills={bag:1};delete farmState.skillTrail;delete farmState.skillNodeLevels;
ctx.CROP_BY_ID={carrot:{category:"vegetable"}};
Object.assign(farmState,{houseLevel:0,seeds:{carrot:25},harvestInventory:{carrot:26},
  cookedInventory:{soup:5},wood:15,goldenInventory:{"wood:":14},
  poultry:{stored:{a:{kind:"hen"},b:{kind:"hen"},c:{kind:"cow"}},items:{egg:14}}});
assert.equal(evalIn("inventoryQuantity()"),16);
assert.equal(evalIn("inventoryStackSize('seed')"),10);
const stacks=map().find(n=>n.id==="stackSize");
const savesBeforeStack=saves;
assert.ok(buy(stacks.key,600));
assert.equal(saves,savesBeforeStack+1);
assert.equal(evalIn("inventoryStackSize('seed')"),15);
assert.equal(evalIn("inventoryQuantity()"),11);
assert.equal(evalIn("inventorySpaceFor('animal','')"),0);
assert.equal(evalIn("inventorySpaceFor('produce','carrot')"),4);
assert.deepEqual(json(evalIn("inventoryBatchAllowance([{crop:{id:'carrot'},quantity:7}])")),[{normal:4,gold:0}]);
for(let n=2;n<=10;n++){
 const node=map().find(n=>n.key===stacks.key);
 assert.ok(buy(node.key,node.upgradePrice));
 assert.equal(evalIn("inventoryStackSize('seed')"),n===10?25:n+14);
 assert.equal(evalIn("inventoryStackSize('animal')"),1);
}
assert.equal(evalIn("inventoryQuantity()"),10);
assert.equal(evalIn("inventorySpaceFor('animal','')"),1);
assert.equal(evalIn("inventorySpaceFor('seed','carrot')"),25);
assert.equal(evalIn("inventorySpaceFor('gold','wood:')"),36);
assert.equal(evalIn("inventoryCapacity()"),11,"this skill changes piles, not slot capacity");
assert.equal(evalIn("farmSkillPrice('stackSize')"),1200,"later nodes double, upgrades do not affect their price");
assert.equal(map().find(n=>n.key===stacks.key).upgradePrice,null);
Object.assign(farmState,json(farmState));
assert.equal(evalIn("inventoryStackSize('seed')"),25);
console.log("Larger stacks: stable v2 routes, 15–25 stack size, no animal stacking, correct harvest and slot limits.");

const fishingIds=["fishSale","fishBaitLoss","fishBaitWin"];
const v3Skills={bag:1,stackSize:1,itemTime:1,millYield:1};
const v3Trail={v:3,base:Array(14).fill(0),steps:[0,2,1,3]};
const fishingMigration=core.map(v3Skills,v3Trail,"fishing-v3-0");
assert.equal(fishingMigration.trail.v,8);
assert.equal(fishingMigration.trail.v3Steps,4);
assert.deepEqual(json(regular(fishingMigration.nodes).map(compact)),[
 ["m0","bag",0,0,true,null],["m1","itemTime",-1,-2,true,"m0"],["m2","stackSize",2,-1,true,"m0"],
 ["m3","millYield",1,2,true,"m0"],["m4","gold",3,-2,false,"m2"],["m5","extraEgg",0,-3,false,"m1"],
 ["m6","bag",-2,-3,false,"m1"],["m7","cookTime",2,1,false,"m3"]
],"the existing v3 tree, including offered nodes, remains unchanged");
const existingRanks={m2:core.levelCode("stackSize",10),m3:core.levelCode("millYield",7)};
assert.equal(core.nodeLevel(fishingMigration.nodes[2],existingRanks),10);
assert.equal(core.nodeLevel(fishingMigration.nodes[3],existingRanks),7);
assert.deepEqual(json(core.map(v3Skills,json(fishingMigration.trail),"fishing-v3-0")),json(fishingMigration));
const completeV3=Object.fromEntries(core.defs.filter(d=>d.max===20).slice(0,14).map(d=>[d.id,20]));
const newOffer=core.map(completeV3,{v:3,base:Array(14).fill(20),steps:[]},"complete-v3").nodes.find(n=>!n.bought);
assert.ok(fishingIds.includes(newOffer.id),"previously completed trees now offer a fishing node");
for(const [id,price,levelTwo,maxLevel] of [["fishSale",650,1.5,5.5],["fishBaitLoss",700,2,10],["fishBaitWin",750,1.2,2.8]]){
  const uid=Array.from({length:300},(_,i)=>"fishing-"+i).find(uid=>core.map({bag:1},null,uid).nodes.some(n=>n.id===id));
  assert.ok(uid);
  window.LittleFarmProfileUid=uid;
  farmState.skills={bag:1};farmState.coins=1000000;
  delete farmState.skillTrail;delete farmState.skillNodeLevels;delete farmState.skillCarry;
  const fishingNode=map().find(n=>n.id===id),power=()=>evalIn("farmSkillLevel("+JSON.stringify(id)+")");
  assert.ok(buy(fishingNode.key,price));
  assert.equal(power(),1);
  assert.equal(evalIn("farmSkillPrice("+JSON.stringify(id)+")"),price*2);
  if(id==="fishSale"){
    const result=evalIn("farmSkillReward('fishSale',99n)");
    assert.equal(result.amount,99n);assert.equal(result.carry,1980);
    evalIn("applyFarmSkillCarry('fishSale',1980)");
    assert.deepEqual(json(farmState.skillCarry),{v:2,fishSale:1980});
    assert.equal(evalIn("farmSkillReward('fishSale',1n).amount"),2n);
    evalIn("applyFarmSkillCarry('fishSale',0)");
    assert.equal(farmState.skillCarry,undefined);
  }
  for(let level=2;level<=10;level++){
    const current=map().find(n=>n.key===fishingNode.key);
    assert.ok(buy(current.key,current.upgradePrice));
    if(level===2)assert.equal(power(),levelTwo);
  }
  assert.equal(power(),maxLevel);
  if(id!=="fishSale"){
    assert.equal(evalIn("farmSkillRoll("+JSON.stringify(id)+",()=>"+(maxLevel/100-.0001)+")"),true);
    assert.equal(evalIn("farmSkillRoll("+JSON.stringify(id)+",()=>"+(maxLevel/100+.0001)+")"),false);
  }
}
console.log("Fishing: three independent chances/bonuses through level 10, fish sale carry, preserved v3 nodes and upgrades.");

const v4Uid="worm-v4-0";
const v4Skills={directPlant:1,directFeed:1,bag:2,fishSale:1,cookTime:1,millYield:1,stackSize:1};
const v4Trail={v:4,base:Array(17).fill(0),steps:[0,1,4,6,8,2]};
const v4Migrated=core.map(v4Skills,v4Trail,v4Uid);
assert.equal(v4Migrated.trail.v,8);
assert.equal(v4Migrated.trail.v4Steps,6);
assert.deepEqual(json(v4Migrated.nodes.slice(0,-1).map(compact)),[
 ["m0","bag",0,0,true,null],["m1","fishSale",-1,-2,true,"m0"],["m2","stackSize",2,-1,true,"m0"],
 ["m3","sale",1,2,false,"m0"],["m4","cookTime",-2,-3,true,"m1"],["m5","extraDish",-1,-1,false,"m1"],
 ["m6","millYield",-2,-4,true,"m4"],["m7","cookTime",-3,-5,false,"m6"],["m8","bag",-2,-5,true,"m6"],
 ["m9","itemTime",-2,-6,false,"m8"],["m10","bag",3,-2,false,"m2"],
 ["directPlant","directPlant",-2,0,true,null],["directFeed","directFeed",-2,-1,true,"directPlant"]
],"v4 revealed positions and branches must stay unchanged");
assert.deepEqual(json(core.map(v4Skills,json(v4Migrated.trail),v4Uid)),json(v4Migrated));
assert.deepEqual(json(core.normalizeLevels({directWormStart:1,directWormCollect:1})),{});
assert.deepEqual(json(core.normalizeLevels({directPlant:1,directWormCollect:1})),{directPlant:1});
assert.deepEqual(json(core.normalizeLevels({directPlant:1,directWormStart:1,directWormCollect:1})),
  {directPlant:1,directWormStart:1,directWormCollect:1});
const completeV4=Object.fromEntries(core.defs.filter(d=>d.max===20).slice(0,17).map(d=>[d.id,20]));
assert.ok(core.map(completeV4,{v:4,base:Array(17).fill(20),steps:[]},"complete-v4")
  .nodes.some(n=>!n.bought&&n.id==="wormTime"),"previously complete trees reveal the new digestion skill");

window.LittleFarmProfileUid=v4Uid;
farmState.skills={...v4Skills};farmState.skillTrail=v4Trail;farmState.coins=1000000;
delete farmState.skillNodeLevels;delete farmState.skillCarry;
const start=map().find(n=>n.key==="directWormStart");
assert.equal(start.parent,"directPlant");
assert.equal(buy("directWormCollect",8000),false);
assert.ok(buy("directWormStart",5000));
const collect=map().find(n=>n.key==="directWormCollect");
assert.equal(collect.parent,start.key);
assert.equal(new Set(map().map(n=>n.x+","+n.y)).size,map().length);
assert.deepEqual(map().find(n=>n.key==="directWormStart"),{...start,bought:true,nodeLevel:1});
const beforeWormCollect=farmState.coins;
canSave=false;
assert.equal(buy("directWormCollect",8000),false);
assert.equal(farmState.coins,beforeWormCollect);
assert.equal(farmState.skills.directWormCollect,undefined);
canSave=true;
assert.ok(buy("directWormCollect",8000));
farmState.skills=json(farmState.skills);farmState.skillTrail=json(farmState.skillTrail);
assert.deepEqual(map().find(n=>n.key==="directWormCollect"),{...collect,bought:true,nodeLevel:1});

window.LittleFarmProfileUid=Array.from({length:300},(_,i)=>"worm-skill-"+i)
  .find(uid=>core.map({bag:1},null,uid).nodes.some(n=>n.id==="wormTime"));
assert.ok(window.LittleFarmProfileUid);
farmState.skills={bag:1};delete farmState.skillTrail;
const wormTime=map().find(n=>n.id==="wormTime");
assert.ok(buy(wormTime.key,650));
assert.equal(evalIn("farmSkillLevel('wormTime')"),1);
for(let rank=2;rank<=10;rank++){
  const current=map().find(n=>n.key===wormTime.key);
  assert.ok(buy(current.key,current.upgradePrice));
  assert.equal(evalIn("farmSkillLevel('wormTime')"),1+(rank-1)*.5);
}
assert.equal(map().find(n=>n.key===wormTime.key).upgradePrice,null);
console.log("Worm skills: gated shortcuts, distinct stable cells, rollback, preserved v4 path, and 1–5.5% digestion reduction.");

const woolIds=["extraWool","woolTime","threadTime","threadDouble"];
const v5Uid="wool-v5-0";
const v5Skills={directPlant:1,directFeed:1,directWormStart:1,bag:1,stackSize:1,climate:1,millYield:1,fishBaitWin:1};
const v5Trail={v:5,base:Array(18).fill(0),steps:[0,2,4,1,5]};
const v5Migrated=core.map(v5Skills,v5Trail,v5Uid);
assert.equal(v5Migrated.trail.v,8);
assert.equal(v5Migrated.trail.v5Steps,5);
assert.deepEqual(json(v5Migrated.nodes.map(compact)),[
 ["m0","bag",0,0,true,null],["m1","millYield",-1,-2,true,"m0"],["m2","stackSize",2,-1,true,"m0"],
 ["m3","gold",1,2,false,"m0"],["m4","climate",3,0,true,"m2"],["m5","fishBaitWin",4,1,true,"m4"],
 ["m6","spareIngredient",-2,-3,false,"m1"],["m7","fishBaitLoss",5,1,false,"m5"],
 ["directPlant","directPlant",-2,0,true,null],["directFeed","directFeed",-2,-1,true,"directPlant"],
 ["directWormStart","directWormStart",-2,1,true,"directPlant"],["directWormCollect","directWormCollect",-2,2,false,"directWormStart"]
],"v5 preserves both purchased and revealed positions, including worm shortcuts");
assert.deepEqual(json(core.map(v5Skills,json(v5Migrated.trail),v5Uid)),json(v5Migrated));
const completeV5=Object.fromEntries(core.defs.filter(d=>d.max===20).slice(0,18).map(d=>[d.id,20]));
const extension=core.map(completeV5,{v:5,base:Array(18).fill(20),steps:[]},"complete-v5").nodes.find(n=>!n.bought);
assert.ok(woolIds.includes(extension.id),"a completed prior tree still exposes the new skills");

const choices=[{id:"old"},{id:"new-a"},{id:"new-b"},{id:"new-c"}];
const seen=new Set(["old"]);
assert.deepEqual(Array.from({length:6},(_,n)=>core.pickOffer(choices,seen,n,n>>1)),[
 "new-a","old","new-b","old","new-c","old"
],"50/50 categories are independent of each category's size");
assert.deepEqual(Array.from({length:4},(_,n)=>core.pickOffer(choices,new Set(choices.map(x=>x.id)),0,n)),choices.map(x=>x.id),
 "all discovered returns to the normal draw over all eligible types");
assert.deepEqual(Array.from({length:3},(_,n)=>core.pickOffer(choices.slice(1),seen,1,n)),choices.slice(1).map(x=>x.id),
 "capped known types cannot be drawn even when the known category rolls");
let baselineKnown=0,offeredRepeat=0;
for(let i=0;i<256;i++){
 const uid="wool-draw-"+i;
 const returning=core.map({bag:1,climate:1},null,uid).nodes;
 if(returning[1].id==="climate")baselineKnown++;
 const fresh=core.map({bag:1},null,uid).nodes;
 if(fresh[1].id===fresh[2].id)offeredRepeat++;
 const capped=core.map({bag:1,climate:20},null,uid).nodes;
 assert.ok(capped.every(n=>n.bought||n.id!=="climate"),"already held max rank excludes the type");
}
assert.ok(baselineKnown>90&&baselineKnown<170,"a bought type counts as seen even with only legacy levels");
assert.ok(offeredRepeat>90&&offeredRepeat<170,"an unpurchased sibling already counts as seen");

for(const [id,helper,price,rankOne,rankTwo,rankTen] of [
 ["extraWool","farmSheepWoolBonus",800,1,1.1,1.9],
 ["woolTime","farmSheepWoolTimeReduction",700,.01,.012,.028],
 ["threadTime","farmThreadTimeReduction",850,.01,.012,.028],
 ["threadDouble","farmThreadDoubleChance",950,.01,.011,.019]
]){
  const uid=Array.from({length:300},(_,i)=>"wool-skill-"+i).find(uid=>core.map({bag:1},null,uid).nodes.some(n=>n.id===id));
  assert.ok(uid);
  window.LittleFarmProfileUid=uid;
  farmState.skills={bag:1};farmState.coins=1000000;
  delete farmState.skillTrail;delete farmState.skillNodeLevels;
  const woolNode=map().find(n=>n.id===id);
  const expectBonus=expected=>assert.ok(Math.abs(evalIn(helper+"()")-expected)<1e-12);
  expectBonus(0);
  assert.ok(buy(woolNode.key,price));expectBonus(rankOne);
  const levelOne=map().find(n=>n.key===woolNode.key);
  assert.ok(buy(levelOne.key,levelOne.upgradePrice));expectBonus(rankTwo);
  for(let rank=3;rank<=10;rank++){
    const current=map().find(n=>n.key===woolNode.key);
    assert.ok(buy(current.key,current.upgradePrice));
  }
  expectBonus(rankTen);
  assert.equal(map().find(n=>n.key===woolNode.key).upgradePrice,null);
}
console.log("Wool skills: old offers preserved; seeded 50/50 bought/revealed discovery, capped eligibility and four effects.");

const wardrobeIds=["wardrobeSlots","sewingTime","sewingThreadSave"];
const wardrobeUid="wardrobe-v6-0";
const v6Skills={directPlant:1,directFeed:1,directWormStart:1,bag:2,spareIngredient:3};
const v6Trail={v:6,base:Array(22).fill(0),steps:[0,2,4,1,3]};
const v6Migrated=core.map(v6Skills,v6Trail,wardrobeUid);
assert.equal(v6Migrated.trail.v,8);
assert.equal(v6Migrated.trail.v6Steps,5);
assert.deepEqual(json(v6Migrated.nodes.map(compact)),[
 ["m0","bag",0,0,true,null],["m1","spareIngredient",-1,-2,true,"m0"],["m2","spareIngredient",2,-1,true,"m0"],
 ["m3","spareIngredient",1,2,true,"m0"],["m4","bag",3,-2,true,"m2"],["m5","climate",4,-3,false,"m4"],
 ["m6","climate",0,-3,false,"m1"],["m7","wormTime",-2,-3,false,"m1"],["m8","fishBaitWin",2,3,false,"m3"],
 ["m9","itemTime",1,3,false,"m3"],["directPlant","directPlant",-2,0,true,null],
 ["directFeed","directFeed",-2,-1,true,"directPlant"],["directWormStart","directWormStart",-2,1,true,"directPlant"],
 ["directWormCollect","directWormCollect",-2,2,false,"directWormStart"]
],"replay retains the 50/50 v6 draw, revealed offers and worm positions");
assert.deepEqual(json(core.map(v6Skills,json(v6Migrated.trail),wardrobeUid)),json(v6Migrated));
const completeV6=Object.fromEntries(core.defs.filter(d=>d.max===20).slice(0,22).map(d=>[d.id,20]));
const wardrobeOffer=core.map(completeV6,{v:6,base:Array(22).fill(20),steps:[]},"complete-v6").nodes.find(n=>!n.bought);
assert.ok(wardrobeIds.includes(wardrobeOffer.id),"prior complete trees can still discover wardrobe/sewing effects");
for(const [id,helper,price,rankOne,increase] of [
 ["wardrobeSlots","farmWardrobeSlotBonus",700,1,1],
 ["sewingTime","farmSewingTimeReduction",850,.01,.005],
 ["sewingThreadSave","farmSewingThreadSaveChance",950,.01,.001]
]){
 const uid=Array.from({length:300},(_,i)=>"wardrobe-skill-"+i)
   .find(uid=>core.map({bag:1},null,uid).nodes.some(n=>n.id===id));
 assert.ok(uid);
 window.LittleFarmProfileUid=uid;
 farmState.skills={bag:1};farmState.coins=1000000;
 delete farmState.skillTrail;delete farmState.skillNodeLevels;
 assert.equal(evalIn(helper+"()"),0);
 const offer=map().find(n=>n.id===id);
 assert.ok(buy(offer.key,price));
 for(let rank=1;rank<=10;rank++){
   const node=map().find(n=>n.key===offer.key);
   assert.ok(Math.abs(evalIn(helper+"()")-(rankOne+(rank-1)*increase))<1e-12);
   if(rank<10)assert.ok(buy(node.key,node.upgradePrice));
   else assert.equal(node.upgradePrice,null);
 }
 assert.equal(evalIn("inventoryCapacity(0)"),11,"wardrobe capacity does not leak into regular inventory");
 farmState.skills=json(farmState.skills);farmState.skillTrail=json(farmState.skillTrail);farmState.skillNodeLevels=json(farmState.skillNodeLevels);
 assert.ok(Math.abs(evalIn(helper+"()")-(rankOne+9*increase))<1e-12,"reloading preserves upgraded effect");
}
console.log("Wardrobe/sewing: +1 slot per rank, exact speed and thread-saving percentages, stable v6 migration and 520-node tree.");

const bedV7Uid="bed-v7-0";
const bedV7Skills={directPlant:1,bag:2,fishBaitLoss:1,wardrobeSlots:1};
const bedV7Trail={v:7,base:Array(25).fill(0),steps:[0,3,4,5]};
const bedV7Migrated=core.map(bedV7Skills,bedV7Trail,bedV7Uid);
assert.equal(bedV7Migrated.trail.v,8);
assert.equal(bedV7Migrated.trail.v7Steps,4);
assert.deepEqual(json(bedV7Migrated.nodes.map(compact)),[
 ["m0","bag",0,0,true,null],["m1","woolTime",-1,-2,false,"m0"],["m2","sewingTime",2,-1,false,"m0"],
 ["m3","fishBaitLoss",1,2,true,"m0"],["m4","wardrobeSlots",1,3,true,"m3"],["m5","bag",2,4,true,"m4"],
 ["m6","wardrobeSlots",2,5,false,"m5"],["directPlant","directPlant",-2,0,true,null],
 ["directFeed","directFeed",-2,-1,false,"directPlant"],["directWormStart","directWormStart",-2,1,false,"directPlant"]
],"existing v7 discoveries remain unchanged");
assert.deepEqual(json(core.map(bedV7Skills,json(bedV7Migrated.trail),bedV7Uid)),json(bedV7Migrated));
const completeV7=Object.fromEntries(core.defs.filter(d=>d.max===20).slice(0,25).map(d=>[d.id,20]));
assert.ok(core.map(completeV7,{v:7,base:Array(25).fill(20),steps:[]},"complete-v7").nodes.some(n=>!n.bought&&n.id==="bedCooldown"));
window.LittleFarmProfileUid=Array.from({length:300},(_,i)=>"bed-skill-"+i)
  .find(uid=>core.map({bag:1},null,uid).nodes.some(n=>n.id==="bedCooldown"));
assert.ok(window.LittleFarmProfileUid);
farmState.skills={bag:1};farmState.coins=1_000_000;delete farmState.skillTrail;delete farmState.skillNodeLevels;
assert.equal(evalIn("farmBedCooldownReduction()"),0);
const bedNode=map().find(n=>n.id==="bedCooldown");
assert.ok(buy(bedNode.key,750));
for(let rank=1;rank<=10;rank++){
  const node=map().find(n=>n.key===bedNode.key);
  assert.ok(Math.abs(evalIn("farmBedCooldownReduction()")-(.01+(rank-1)*.002))<1e-12);
  if(rank<10)assert.ok(buy(node.key,node.upgradePrice));
  else assert.equal(node.upgradePrice,null);
}
console.log("Bed cooldown: 1% to 2.8% per node, prior discoveries unchanged, completed trees still expand.");
