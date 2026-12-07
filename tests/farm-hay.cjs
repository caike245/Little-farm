const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const source=name=>fs.readFileSync("src/"+name+".js","utf8");
const config=source("00-config-and-sprite-data");
const catalog=config.slice(config.indexOf("const SEED_UNLOCK_INTERVAL"),config.indexOf("const FRUIT_STAGE_SPRITES"));
const state={houseLevel:0,seeds:{hay:5},harvestInventory:{hay:0},cookedInventory:{},wood:0,
  poultry:{items:{}},plots:[{crop:"hay",plantedAt:1000}],fieldCrops:[]};
const events=[];
const ctx=vm.createContext({
  window:{},document:{},farmState:state,language:"pt-BR",FARM_WOOD_CROP:"wood-tree",
  GAME_RASTER_SPRITES:{seeds:{},tools:{},golden:{},crops:{}},
  FarmMissionState:{record(...args){events.push(args);}}
});
const evaluate=s=>vm.runInContext(s,ctx);
evaluate(catalog+"\nconst CROP_BY_ID=Object.fromEntries(CROP_CATALOG.map(c=>[c.id,c]));\n"+
 source("farm-gold")+"\n"+source("03-sprite-renderers")+"\n"+source("farm-weather-core")+"\n"+source("farm-house-and-storage"));
evaluate("Math.random=()=>.5");
assert.equal(evaluate("CROP_BY_ID.corn.unlockLevel"),20);
assert.equal(evaluate("CROP_BY_ID.watermelon.unlockLevel"),95);
assert.equal(evaluate("CROP_BY_ID.hay.unlockLevel"),20);
assert.equal(evaluate("CROP_BY_ID.hay.price"),30);
assert.equal(evaluate("CROP_BY_ID.hay.seedPack"),5);
assert.equal(evaluate("CROP_BY_ID.hay.growthMs"),90000);
assert.equal(evaluate("CROP_BY_ID.hay.minHarvest"),3);
assert.equal(evaluate("CROP_BY_ID.hay.maxHarvest"),5);
assert.equal(evaluate('FarmWeather.growth(farmState.plots[0],CROP_BY_ID.hay,1000,()=> "sun").readyAt'),91000);
assert.equal(evaluate('cropRasterSprite("hay")'),"assets/farm-livestock/hay.webp");
assert.equal(evaluate('seedPacketSprite("hay")'),"assets/game-sprites/seeds/hay.webp");
assert.equal(fs.readFileSync(evaluate('seedPacketSprite("hay")')).subarray(8,12).toString(),"WEBP");
assert.equal(evaluate('inventoryQuantity()'),1);
assert.equal(evaluate('storeHarvest(getHarvestTarget({plotIndex:0},"hay"),CROP_BY_ID.hay,4).count'),4);
assert.equal(state.plots[0],null);
assert.equal(evaluate('inventoryStock("produce","hay")'),4);
assert.equal(evaluate('inventoryQuantity()'),2);
assert.deepEqual(events,[["harvest",4,"hay"]]);
console.log("Hay: fixed level 20, five-seed pack, 90-second natural growth, ordinary harvest and inventory storage.");

state.seeds={hay:90};state.harvestInventory={};state.goldenInventory={};state.plots=[{crop:"hay",plantedAt:1000}];
assert.equal(evaluate('storeHarvest(getHarvestTarget({plotIndex:0},"hay"),CROP_BY_ID.hay,3,null,1).left'),2);
assert.equal(evaluate('farmGoldStock("produce","hay")'),1);
assert.equal(state.plots[0].pendingGold,0);
state.seeds.hay=80;
assert.equal(evaluate('storeHarvest(getHarvestTarget({plotIndex:0},"hay"),CROP_BY_ID.hay,2).count'),2);
assert.equal(evaluate('farmGoldStock("produce","hay")'),1,"A split harvest must not roll again.");
