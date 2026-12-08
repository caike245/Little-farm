const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const read=name=>fs.readFileSync("src/"+name+".js","utf8");
const config=read("00-config-and-sprite-data");
const catalog=config.slice(config.indexOf("const SEED_UNLOCK_INTERVAL"),config.indexOf("const FRUIT_STAGE_SPRITES"));
const inventory=read("08-plots-shop-and-inventory");
const sale=inventory.slice(inventory.indexOf("    function inventoryStorageView("),inventory.indexOf("    function inventorySaleAllowed("));
const commitSale=inventory.slice(inventory.indexOf("    function commitInventorySale("),inventory.indexOf("    function sellInventorySelection("));
const state={houseLevel:0,coins:100,skills:{fishSale:1,sale:1,stackSize:1},harvestInventory:{carrot:4},seeds:{},poultry:{items:{worm:16,tilapia:16,salmon:2}},goldenInventory:{"fish:tilapia":2},wood:0,cookedInventory:{},missions:{}};
const ctx=vm.createContext({
  farmState:state,window:{LittleFarmProfileUid:"fishing-test"},
  language:"pt-BR",INVENTORY_LOCKED_PREVIEW:20,
  selectedInventoryUnits:new Map(),poultryText:key=>key,
  farmCookingInventoryItems:()=>[],farmCookingText:key=>key,
  canSave:true,persistFarmState(){return ctx.canSave;},updateFarmScreen(){},
  addFarmMissionCoins(earned){state.coins+=earned;},
  inventoryText:key=>key,inventoryNode:()=>({}),finishInventorySelection(){},structuredClone
});
const run=s=>vm.runInContext(s,ctx),plain=x=>JSON.parse(JSON.stringify(x));
run(catalog+"\nconst CROP_BY_ID=Object.fromEntries(CROP_CATALOG.map(c=>[c.id,c]));\n"+
  ["farm-skills-core","farm-fishing-recipes","farm-cooking-recipes","farm-gold","farm-poultry-state","farm-house-and-storage"].map(read).join("\n")+sale+commitSale);
assert.equal(run("FARM_RECIPES.length"),128);
assert.deepEqual(plain(run("Object.values(FARM_FISH_CATALOG).map(f=>f.chance)")),[50,20,18,12]);
assert.ok(run("Object.keys(FARM_FISH_CATALOG).every(id=>FARM_STANDARD_RECIPES.filter(r=>r.ingredients['fish:'+id]&&r.level===5).length===3)"));
assert.ok(run("Object.keys(FARM_FISH_CATALOG).every(id=>FARM_GOLD_RECIPE_BY_INPUT.get('fish:'+id)?.level===5)"));
assert.equal(run("farmRecipeIngredientStock('fish:tilapia')"),16);
assert.equal(run("farmRecipeIngredientStock('gold:fish:tilapia')"),2);
assert.equal(run("farmRecipeIngredientStock('fish:worm')"),0);
assert.deepEqual(plain(run("farmGoldItemInfo('fish','tilapia')")),{name:"Tilápia de ouro",art:"assets/farm-fishing/tilapia-gold.webp?v=painted-3",level:5,price:320});
assert.deepEqual(plain(run("normalizeFarmGold({'fish:tuna':2,'fish:alien':3,'fish:worm':100})")),{"fish:tuna":2});
assert.deepEqual(plain(run("normalizePoultry({items:{worm:13,tilapia:12,tuna:-9,alien:9},fishing:{enabled:false,nextAt:200}},100).items")),
 {worm:13,tilapia:12,egg:0,milk:0,feed:0,flour:0,sugar:0});
const legacy={enabled:false,afk:true,nextAt:1_700_000_060_000};
const legacyAt=1_700_000_000_000;
const normalizeFish=(raw,at)=>plain(run("normalizePoultry({fishing:"+JSON.stringify(raw)+"},"+at+").fishing"));
const migrated=normalizeFish(legacy,legacyAt);
assert.equal(migrated.cadence,2);assert.equal(migrated.enabled,false);assert.equal(migrated.afk,true);
assert.ok(migrated.nextAt>=legacy.nextAt+300_000&&migrated.nextAt<=legacy.nextAt+540_000);
assert.deepEqual(normalizeFish(legacy,legacyAt+25_000),migrated,"migration of a valid legacy timer cannot reroll");
assert.deepEqual(normalizeFish(migrated,legacyAt+10_000),migrated,"a migrated cadence is not extended again");
const modern={enabled:true,cadence:2,nextAt:legacyAt+530_000};
assert.deepEqual(normalizeFish(modern,legacyAt),modern,"the new valid interval is not clamped to the old minute");
assert.equal(normalizeFish({...modern,nextAt:legacyAt+999_999},legacyAt).nextAt,legacyAt+600_000);
assert.equal(normalizeFish({...modern,nextAt:0},legacyAt).nextAt,legacyAt+600_000);
assert.equal(normalizeFish({...modern,nextAt:legacyAt-200_000},legacyAt).nextAt,legacyAt-200_000);
assert.equal(run("normalizePoultry({fishing:{enabled:'true',nextAt:200}},100).fishing"),undefined);
assert.equal(run("inventoryStackSize('fish')"),15);
assert.equal(run("inventoryQuantity()"),7,"fish, bait and golden fish occupy separate normal slots");
assert.equal(run("inventoryStorageView().used"),7);
assert.equal(run("inventorySalePrice({kind:'worm',item:farmFishItem('worm')})"),1);
assert.equal(run("allInventorySalePlan().count"),4,"bulk crop sale does not sell fish");
assert.equal(run("farmRecipeIngredientLevel('fish:tilapia')"),5);
assert.equal(run("farmRecipeIngredientPrice('gold:fish:tilapia')"),320);
assert.equal(run("farmRecipeIngredientName('fish:tilapia')"),"Tilápia");
assert.equal(run("farmRecipeIngredientArt('gold:fish:tilapia')"),"assets/farm-fishing/tilapia-gold.webp?v=painted-3");
run("globalThis.restoreNormal=farmRecipeDebit(farmState,FARM_RECIPE_MAP.get('tilapia-broth'));");
assert.equal(state.poultry.items.tilapia,13);
run("restoreNormal(); globalThis.restoreGold=farmRecipeDebit(farmState,FARM_GOLD_RECIPE_BY_INPUT.get('fish:tilapia'),2);");
assert.equal(state.poultry.items.tilapia,16);
assert.equal(state.goldenInventory["fish:tilapia"],undefined);
run("restoreGold()");
assert.equal(state.goldenInventory["fish:tilapia"],2);
for(const id of ["tilapia","salmon"]){
  const item=run("farmFishItem("+JSON.stringify(id)+")");
  ctx.selectedInventoryUnits.set("fish:"+id+":0",{kind:"fish",item,offset:0,count:2,price:item.price});
}
ctx.selectedInventoryUnits.set("gold:fish:tilapia:0",run("{const item=goldenInventoryItem('fish','tilapia');({kind:'gold',item,offset:0,count:1,price:item.price})}"));
ctx.selectedInventoryUnits.set("produce:carrot:0",run("({kind:'produce',crop:CROP_BY_ID.carrot,offset:0,count:2,price:CROP_BY_ID.carrot.salePrice})"));
const plan=run("inventorySalePlan()");
const fishBase=2*32+2*65+320,base=fishBase+2*ctx.selectedInventoryUnits.get("produce:carrot:0").price;
assert.equal(plan.coins,base+Math.floor(base*.01)+Math.floor(fishBase*.01));
assert.equal(plan.fishCarry,Math.round((fishBase*.01%1)*2000));
ctx.canSave=false;run("commitInventorySale(inventorySalePlan())");
assert.equal(state.coins,100);assert.equal(state.poultry.items.tilapia,16);assert.equal(state.goldenInventory["fish:tilapia"],2);
assert.equal(state.skillCarry,undefined);
ctx.canSave=true;run("commitInventorySale(inventorySalePlan())");
assert.equal(state.coins,100+plan.coins);assert.equal(state.poultry.items.tilapia,14);assert.equal(state.goldenInventory["fish:tilapia"],1);
assert.equal(state.skillCarry.fishSale,plan.fishCarry);
assert.equal(state.poultry.items.worm,16);
console.log("Fishing inventory: normal and golden storage/recipes, level 5 gates, one-coin bait, separate fish sale carry and rollback.");
