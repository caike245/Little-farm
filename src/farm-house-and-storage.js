/* Renovations and the shared storage budget (stackable items share slots; animals never do). */
const FARM_HOUSE_MAX=10;
const FARM_HOUSE_STAGE_NAMES={
  "pt-BR":["Casinha em ruínas","Telhado remendado","Paredes firmes","Porta e janelas novas","Cabana restaurada","Varanda coberta","Casa de pedra e madeira","Casa ampliada","Casa com segundo piso","Casa da fazenda renovada","Solar da fazenda"],
  en:["Ruined hut","Patched roof","Repaired walls","New door and windows","Restored cottage","Covered porch","Stone and timber house","Extended farmhouse","Two-story farmhouse","Renovated farmhouse","Farm manor"],
  zh:["破旧小屋","加固屋顶","修好墙壁","新门新窗","翻新木屋","带顶门廊","石木农舍","扩建农舍","双层农舍","焕新农舍","农场庄园"]
};
    FARM_HOUSE_STAGE_NAMES.es=["Cabaña en ruinas","Techo reparado","Paredes reparadas","Puerta y ventanas nuevas","Cabaña restaurada","Porche cubierto","Casa de piedra y madera","Casa ampliada","Casa de dos pisos","Casa renovada","Mansión de la granja"];
    FARM_HOUSE_STAGE_NAMES.ja=["荒れた小屋","屋根を補修した小屋","壁を修理した小屋","新しい扉と窓の小屋","修復された小屋","屋根付きポーチの家","石と木の家","増築した農家","二階建ての農家","改装済みの農家","農園の屋敷"];
const FARM_HOUSE_COPY={
  "pt-BR":{tab:"Construções",shop:"Loja da fazenda",house:"Casa da fazenda",current:"Nível {level} de 10",next:"Próxima reforma",max:"Casa totalmente reformada",capacity:"Inventário: {used}/{capacity} espaços",upgradeCapacity:"Capacidade: {current} → {next} espaços",action:"Reformar por {price} moedas",insufficient:"Faltam {missing} moedas para a reforma.",reformed:"Casa reformada! Inventário: {capacity} espaços.",full:"Inventário cheio. Venda itens ou reforme a casa.",left:"{count} unidades ainda no canteiro.",seed:"Sementes",seedRate:"{price} moedas por semente",partial:"Recolher o restante"},
  en:{tab:"Buildings",shop:"Farm shop",house:"Farmhouse",current:"Level {level} of 10",next:"Next renovation",max:"Farmhouse fully renovated",capacity:"Inventory: {used}/{capacity} slots",upgradeCapacity:"Capacity: {current} → {next} slots",action:"Renovate for {price} coins",insufficient:"You need {missing} more coins.",reformed:"Farmhouse renovated! {capacity} inventory slots.",full:"Inventory full. Sell items or renovate the house.",left:"{count} units are still on the plot.",seed:"Seeds",seedRate:"{price} coins per seed",partial:"Collect the rest"},
  zh:{tab:"建筑",shop:"农场商店",house:"农舍",current:"等级 {level}/10",next:"下次翻新",max:"农舍已完成全部翻新",capacity:"背包：{used}/{capacity} 格",upgradeCapacity:"容量：{current} → {next} 格",action:"花费 {price} 金币翻新",insufficient:"翻新还需 {missing} 金币。",reformed:"农舍已翻新！背包容量：{capacity} 格。",full:"背包已满。请出售物品或翻新农舍。",left:"菜床上还剩 {count} 件。",seed:"种子",seedRate:"每颗种子 {price} 金币",partial:"收取剩余作物"}
};
    FARM_HOUSE_COPY.es={"tab":"Construcciones","shop":"Tienda de la granja","house":"Casa de la granja","current":"Nivel {level} de 10","next":"Próxima renovación","max":"Casa completamente renovada","capacity":"Inventario: {used}/{capacity} espacios","upgradeCapacity":"Capacidad: {current} → {next} espacios","action":"Renovar por {price} monedas","insufficient":"Te faltan {missing} monedas.","reformed":"¡Casa renovada! {capacity} espacios en el inventario.","full":"Inventario lleno. Vende artículos o renueva la casa.","left":"Quedan {count} unidades en la parcela.","seed":"Semillas","seedRate":"{price} monedas por semilla","partial":"Recoger el resto"};
    FARM_HOUSE_COPY.ja={"tab":"建物","shop":"農場ショップ","house":"農家の家","current":"レベル {level}/10","next":"次の改装","max":"家はすべて改装済み","capacity":"持ち物：{used}/{capacity}枠","upgradeCapacity":"容量：{current} → {next}枠","action":"{price}コインで改装","insufficient":"あと{missing}コイン必要です。","reformed":"家を改装しました！持ち物の枠：{capacity}。","full":"持ち物がいっぱいです。アイテムを売るか、家を改装してください。","left":"畑にあと{count}個残っています。","seed":"種","seedRate":"種1個{price}コイン","partial":"残りを回収"};
function houseText(key,values={}){
  const text=(FARM_HOUSE_COPY[language]||FARM_HOUSE_COPY["pt-BR"])[key];
  return text.replace(/\{(\w+)\}/g,(_,name)=>farmQuantity(values[name]));
}
function farmQuantity(n){return Number(n).toLocaleString(language==="zh"?"zh-CN":language==="es"?"es-419":language==="ja"?"ja-JP":language==="en"?"en":"pt-BR");}
function houseStageName(level){return (FARM_HOUSE_STAGE_NAMES[language]||FARM_HOUSE_STAGE_NAMES["pt-BR"])[level];}
function houseStageSprite(level){return "assets/house-upgrades/stage-"+String(level).padStart(2,"0")+".webp";}
function inventoryCapacity(level=farmState.houseLevel){
  // Each renovation adds five more slots than the previous one: +5, +10, +15, …
  const renovationSlots=5*level*(level+1)/2;
  return 10+renovationSlots+(typeof farmSkillLevel==="function"?Math.floor(farmSkillLevel("bag")):0);
}
const FARM_BASE_STACK_SIZE=10;
function inventoryStackSize(kind){
  if(kind==="animal")return 1;
  return FARM_BASE_STACK_SIZE+(typeof farmSkillLevel==="function"?farmSkillLevel("stackSize"):0);
}
function inventoryStackCount(amount,kind){return Math.ceil(Math.max(0,amount||0)/inventoryStackSize(kind));}
function inventoryStock(kind,id){
  if(kind==="animal")return Object.hasOwn(farmState.poultry?.stored||{},id)?1:0;
  if(kind==="gold")return farmState.goldenInventory?.[id]||0;
  if(kind==="wood")return farmState.wood||0;
  if(kind==="thread")return farmState.poultry?.items?.[id]||0;
  if(kind==="fish"||kind==="worm")return farmState.poultry?.items?.[kind==="worm"?"worm":id]||0;
  if(["egg","milk","feed","flour","sugar","wool"].includes(kind))return farmState.poultry?.items?.[kind]||0;
  const items=kind==="seed"?farmState.seeds:kind==="produce"?farmState.harvestInventory:farmState.cookedInventory;
  return items?.[id]||0;
}
function inventoryQuantity(){
  const seeds=Object.values(farmState.seeds||{});
  const produce=Object.entries(farmState.harvestInventory||{}).flatMap(([id,amount])=>
    CROP_BY_ID[id]?.category==="vegetable"||CROP_BY_ID[id]?.category==="fruit"?[amount]:[]);
  const dishes=Object.values(farmState.cookedInventory||{});
  return Object.keys(farmState.poultry?.stored||{}).length+[...seeds,...produce,...dishes,...Object.values(farmState.goldenInventory||{}),farmState.wood,...Object.values(farmState.poultry?.items||{})].reduce((slots,count)=>slots+inventoryStackCount(count),0);
}
function inventoryFree(){return Math.max(0,inventoryCapacity()-inventoryQuantity());}
function inventorySpaceFor(kind,id){
  if(kind==="animal")return inventoryFree();
  const current=inventoryStock(kind,id);
  const size=inventoryStackSize(kind);
  return Math.min(Number.MAX_SAFE_INTEGER-current,
    inventoryStackCount(current,kind)*size-current+inventoryFree()*size);
}
function inventoryCanApply(changes){
  const used=inventoryQuantity();
  const next=changes.reduce((slots,[kind,id,delta])=>{
    const amount=inventoryStock(kind,id);
    return slots+(kind==="animal"?delta:inventoryStackCount(amount+delta,kind)-inventoryStackCount(amount,kind));
  },used);
  // Older saves already over capacity may reorganize, but may not use additional slots.
  return next<=Math.max(inventoryCapacity(),used);
}
function inventoryBatchAllowance(preparations){
  const allowed=preparations.map(()=>({normal:0,gold:0})),added=new Map();
  const size=inventoryStackSize("produce");
  let free=inventoryFree();
  // Spread limited inventory space across beds. Golden and ordinary units never stack together.
  for(let changed=true;changed;){
    changed=false;
    preparations.forEach(({crop,quantity,gold=0},i)=>{
      for(const [variant,maximum,kind,id] of [
        ["gold",gold,"gold",farmGoldKey("produce",crop.id)],["normal",quantity-gold,"produce",crop.id]
      ]){
        if(allowed[i][variant]>=maximum)continue;
        const key=kind+":"+id,current=inventoryStock(kind,id)+(added.get(key)||0);
        if(current>=Number.MAX_SAFE_INTEGER)continue;
        if(current%size===0){if(!free)continue;free--;}
        allowed[i][variant]++;added.set(key,(added.get(key)||0)+1);changed=true;break;
      }
    });
  }
  return allowed;
}
function inventoryCapacityText(){return houseText("capacity",{used:inventoryQuantity(),capacity:inventoryCapacity()});}
function nextHouseCost(){return 500*2**farmState.houseLevel;}
function getHarvestTarget(ref,cropId){
  if(!ref)return null;
  if(ref.fieldId){
    const index=farmState.fieldCrops.findIndex(p=>p.id===ref.fieldId&&p.crop===cropId);
    return index>=0?{list:farmState.fieldCrops,index,field:true}:null;
  }
  if(!Number.isInteger(ref.plotIndex)||farmState.plots[ref.plotIndex]?.crop!==cropId)return null;
  return {list:farmState.plots,index:ref.plotIndex,field:false};
}
function farmHarvestHasRoom(crop,plant){
  const normal=inventorySpaceFor("produce",crop.id),gold=inventorySpaceFor("gold",farmGoldKey("produce",crop.id));
  return plant?.pendingYield?((plant.pendingGold||0)<plant.pendingYield&&normal>0)||((plant.pendingGold||0)>0&&gold>0):normal>0||(plant?.guaranteedGold===true&&gold>0);
}
function storeHarvest(target,crop,quantity,allowance=null,preparedGold=null){
  const plant=target.list[target.index];
  if(preparedGold===null){const result=typeof farmSeedFirstYield==="function"?farmSeedFirstYield(plant,quantity):{quantity,gold:plant.pendingYield?plant.pendingGold||0:rollFarmGold(quantity)};quantity=result.quantity;preparedGold=result.gold;}
  const gold=preparedGold,oneHarvest=plant.guaranteedGold===true;
  const allot=allowance??inventoryBatchAllowance([{crop,quantity,gold}])[0];
  const {normal:ordinary,gold:rare}=allot;
  const count=ordinary+rare,left=quantity-count;
  if(count>0){
    creditFarmOutput("produce",crop.id,count,rare,farmState.harvestInventory,crop.id);
    FarmMissionState.record("harvest",count,crop.id);
  }
  if(left>0){plant.pendingYield=left;plant.pendingGold=gold-rare;}
  else if(crop.perennial&&!oneHarvest){
    const now=Date.now();
    delete plant.pendingYield;delete plant.pendingGold;plant.harvestCount=Math.min(Number.MAX_SAFE_INTEGER,(plant.harvestCount||0)+1);plant.plantedAt=now-crop.growthMs;plant.weatherCycleAt=now;plant.fruitReadyAt=now+crop.growthMs;
  }else if(target.field)target.list.splice(target.index,1);
  else target.list[target.index]=null;
  return {count,left,gold:rare};
}
