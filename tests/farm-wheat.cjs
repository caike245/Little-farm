const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const source=name=>fs.readFileSync("src/"+name+".js","utf8");
const state={houseLevel:0,seeds:{wheat:5},harvestInventory:{},cookedInventory:{},wood:0,
  poultry:{items:{}},plots:[{crop:"wheat",plantedAt:1000}],fieldCrops:[]};
const events=[];
const ctx=vm.createContext({
  window:{},document:{documentElement:{style:{setProperty(){}}},getElementById(){return {};}},
  localStorage:{getItem(){return null;}},farmState:state,FARM_WOOD_CROP:"wood-tree",
  FarmMissionState:{record(...args){events.push(args);}}
});
const evaluate=s=>vm.runInContext(s,ctx);
evaluate(["00-config-and-sprite-data","03-sprite-renderers","farm-weather-core","farm-gold","farm-house-and-storage"].map(source).join("\n"));
evaluate("Math.random=()=>.5");
assert.equal(evaluate("CROP_BY_ID.wheat.unlockLevel"),25);
assert.equal(evaluate("CROP_BY_ID.corn.unlockLevel"),20);
assert.equal(evaluate("CROP_BY_ID.banana.unlockLevel"),25);
assert.equal(evaluate("CROP_BY_ID.watermelon.unlockLevel"),95);
assert.equal(evaluate("CROP_BY_ID.wheat.perennial"),false);
assert.equal(evaluate('FarmWeather.growth(farmState.plots[0],CROP_BY_ID.wheat,1000,()=> "sun").readyAt'),96000);
const art=[
  evaluate('seedPacketSprite("wheat")'),evaluate('cropRasterSprite("wheat")'),
  evaluate('cropRasterSprite("wheat","produce",true)'),"assets/field-crops/wheat-ready.webp"
];
assert.equal(new Set(art).size,4);
for(const file of art)assert.equal(fs.readFileSync(file).subarray(8,12).toString(),"WEBP");
assert.equal(evaluate('storeHarvest(getHarvestTarget({plotIndex:0},"wheat"),CROP_BY_ID.wheat,4).count'),4);
assert.equal(state.plots[0],null);
assert.equal(evaluate('inventoryStock("produce","wheat")'),4);
assert.deepEqual(events,[["harvest",4,"wheat"]]);
console.log("Wheat: level 25, preserves other unlocks, four raster sprites, grows and stores as a normal single-harvest crop.");
