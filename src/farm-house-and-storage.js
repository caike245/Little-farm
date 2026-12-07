/* Renovations and the shared storage budget (up to ten units of one item type per slot). */
const FARM_HOUSE_MAX=10;
const FARM_HOUSE_STAGE_NAMES={
  "pt-BR":["Casinha em ruínas","Telhado remendado","Paredes firmes","Porta e janelas novas","Cabana restaurada","Varanda coberta","Casa de pedra e madeira","Casa ampliada","Casa com segundo piso","Casa da fazenda renovada","Solar da fazenda"],
  en:["Ruined hut","Patched roof","Repaired walls","New door and windows","Restored cottage","Covered porch","Stone and timber house","Extended farmhouse","Two-story farmhouse","Renovated farmhouse","Farm manor"],
  zh:["破旧小屋","加固屋顶","修好墙壁","新门新窗","翻新木屋","带顶门廊","石木农舍","扩建农舍","双层农舍","焕新农舍","农场庄园"]
};
const FARM_HOUSE_COPY={
  "pt-BR":{tab:"Construções",shop:"Loja da fazenda",house:"Casa da fazenda",current:"Nível {level} de 10",next:"Próxima reforma",max:"Casa totalmente reformada",capacity:"Inventário: {used}/{capacity} espaços",upgradeCapacity:"Capacidade: {current} → {next} espaços",action:"Reformar por {price} moedas",insufficient:"Faltam {missing} moedas para a reforma.",reformed:"Casa reformada! Inventário: {capacity} espaços.",full:"Inventário cheio. Venda itens ou reforme a casa.",left:"{count} unidades ainda no canteiro.",seed:"Sementes",seedRate:"{price} moedas por semente",partial:"Recolher o restante"},
  en:{tab:"Buildings",shop:"Farm shop",house:"Farmhouse",current:"Level {level} of 10",next:"Next renovation",max:"Farmhouse fully renovated",capacity:"Inventory: {used}/{capacity} slots",upgradeCapacity:"Capacity: {current} → {next} slots",action:"Renovate for {price} coins",insufficient:"You need {missing} more coins.",reformed:"Farmhouse renovated! {capacity} inventory slots.",full:"Inventory full. Sell items or renovate the house.",left:"{count} units are still on the plot.",seed:"Seeds",seedRate:"{price} coins per seed",partial:"Collect the rest"},
  zh:{tab:"建筑",shop:"农场商店",house:"农舍",current:"等级 {level}/10",next:"下次翻新",max:"农舍已完成全部翻新",capacity:"背包：{used}/{capacity} 格",upgradeCapacity:"容量：{current} → {next} 格",action:"花费 {price} 金币翻新",insufficient:"翻新还需 {missing} 金币。",reformed:"农舍已翻新！背包容量：{capacity} 格。",full:"背包已满。请出售物品或翻新农舍。",left:"菜床上还剩 {count} 件。",seed:"种子",seedRate:"每颗种子 {price} 金币",partial:"收取剩余作物"}
};
function houseText(key,values={}){
  const text=(FARM_HOUSE_COPY[language]||FARM_HOUSE_COPY["pt-BR"])[key];
  return text.replace(/\{(\w+)\}/g,(_,name)=>farmQuantity(values[name]));
}
function farmQuantity(n){return Number(n).toLocaleString(language==="zh"?"zh-CN":language==="en"?"en":"pt-BR");}
function houseStageName(level){return (FARM_HOUSE_STAGE_NAMES[language]||FARM_HOUSE_STAGE_NAMES["pt-BR"])[level];}
function houseStageSprite(level){return "assets/house-upgrades/stage-"+String(level).padStart(2,"0")+".webp";}
function inventoryCapacity(level=farmState.houseLevel){return 10*2**level;}
const FARM_STACK_SIZE=10;
function inventoryStackCount(amount){return Math.ceil(Math.max(0,amount||0)/FARM_STACK_SIZE);}
function inventoryStock(kind,id){
  if(kind==="wood")return farmState.wood||0;
  if(["egg","milk","feed","flour"].includes(kind))return farmState.poultry?.items[kind]||0;
  const items=kind==="seed"?farmState.seeds:kind==="produce"?farmState.harvestInventory:farmState.cookedInventory;
  return items?.[id]||0;
}
function inventoryQuantity(){
  const seeds=Object.values(farmState.seeds||{});
  const produce=Object.entries(farmState.harvestInventory||{}).flatMap(([id,amount])=>
    CROP_BY_ID[id]?.category==="vegetable"||CROP_BY_ID[id]?.category==="fruit"?[amount]:[]);
  const dishes=Object.values(farmState.cookedInventory||{});
  return [...seeds,...produce,...dishes,farmState.wood,...Object.values(farmState.poultry?.items||{})].reduce((slots,count)=>slots+inventoryStackCount(count),0);
}
function inventoryFree(){return Math.max(0,inventoryCapacity()-inventoryQuantity());}
function inventorySpaceFor(kind,id){
  const current=inventoryStock(kind,id);
  return Math.min(Number.MAX_SAFE_INTEGER-current,
    inventoryStackCount(current)*FARM_STACK_SIZE-current+inventoryFree()*FARM_STACK_SIZE);
}
function inventoryCanApply(changes){
  const used=inventoryQuantity();
  const next=changes.reduce((slots,[kind,id,delta])=>{
    const amount=inventoryStock(kind,id);
    return slots+inventoryStackCount(amount+delta)-inventoryStackCount(amount);
  },used);
  // Older saves already over capacity may reorganize, but may not use additional slots.
  return next<=Math.max(inventoryCapacity(),used);
}
function inventoryBatchAllowance(preparations){
  const allowed=preparations.map(()=>0),added=new Map();
  let free=inventoryFree();
  // Round-robin allocation still spreads a limited harvest across beds; each
  // crop can fill its own partially empty stack without using a fresh slot.
  for(let changed=true;changed;){
    changed=false;
    preparations.forEach(({crop,quantity},i)=>{
      if(allowed[i]>=quantity)return;
      const current=inventoryStock("produce",crop.id)+(added.get(crop.id)||0);
      if(current>=Number.MAX_SAFE_INTEGER)return;
      if(current%FARM_STACK_SIZE===0){if(!free)return;free--;}
      allowed[i]++;added.set(crop.id,(added.get(crop.id)||0)+1);changed=true;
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
function storeHarvest(target,crop,quantity,limit=Infinity,keepRemainder=false){
  const count=Math.min(quantity,inventorySpaceFor("produce",crop.id),limit);
  if(count<=0&&quantity>0&&!keepRemainder)return {count:0,left:quantity};
  const left=quantity-count,plant=target.list[target.index];
  if(count>0){
    farmState.harvestInventory[crop.id]=(farmState.harvestInventory[crop.id]||0)+count;
    FarmMissionState.record("harvest",count,crop.id);
  }
  if(left>0)plant.pendingYield=left;
  else if(crop.perennial){
    const now=Date.now();
    delete plant.pendingYield;plant.harvestCount=Math.min(Number.MAX_SAFE_INTEGER,(plant.harvestCount||0)+1);plant.plantedAt=now-crop.growthMs;plant.weatherCycleAt=now;plant.fruitReadyAt=now+crop.growthMs;
  }else if(target.field)target.list.splice(target.index,1);
  else target.list[target.index]=null;
  return {count,left};
}
