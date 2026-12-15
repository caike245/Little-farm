/* Durable, owner-side harvest processing. A visitor never edits another save. */
const FarmFriendHarvest=(()=>{
  const tokenPattern=/^[A-Za-z0-9_-]{12,180}$/;
  const valid=s=>typeof s==="string"&&tokenPattern.test(s);
  function hash(value,seed){
    let n=seed;
    for(let i=0;i<value.length;i++)n=Math.imul(n^value.charCodeAt(i),0x01000193);
    return (n>>>0).toString(16).padStart(8,"0");
  }
  function key(plant,ref){
    const location=Number.isSafeInteger(ref.plotIndex)?"bed:"+ref.plotIndex:"field:"+ref.fieldId;
    const s=[location,plant.crop,plant.plantedAt,plant.weatherCycleAt||0,plant.harvestCount||0].join("|");
    return "crop_"+hash(s,0x811c9dc5)+hash(s,0x79e4a1d3);
  }
  function normalize(value){
    const owner=Object.fromEntries(Object.entries(value?.owner||{}).filter(([id,n])=>valid(id)&&(n===1||n===0)).slice(-256));
    const helper=[...new Set((Array.isArray(value?.helper)?value.helper:[]).filter(valid))].slice(-256);
    const ownerItems=Object.fromEntries(Object.entries(value?.ownerItems||{}).filter(([id,item])=>
      owner[id]===1&&Array.isArray(item)&&item.length===2&&item.every(n=>Number.isSafeInteger(n)&&n>=0)&&Number.isSafeInteger(item[0]+item[1])&&item[0]+item[1]>0));
    return {owner,helper,...(Object.keys(ownerItems).length?{ownerItems}:{})};
  }
  const cropFor=id=>Object.hasOwn(CROP_BY_ID,id)&&CROP_BY_ID[id].category!=="wood"?CROP_BY_ID[id]:null;
  function project(plant,ref,x,y,now){
    const crop=plant&&cropFor(plant.crop);
    if(!crop)return [];
    const ready=plant.pendingYield?0:Math.ceil(FarmWeather.growth(plant,crop,now).readyAt);
    if(!Number.isSafeInteger(ready)||ready<0)return [];
    return [[x,y,crop.id,key(plant,ref),ready]];
  }
  function parse(raw){
    if(!Array.isArray(raw))return [];
    const seen=new Set();
    return raw.slice(0,700).flatMap(row=>{
      if(!Array.isArray(row)||row.length!==5)return [];
      const [x,y,crop,id,at]=row;
      if(![x,y].every(n=>typeof n==="number"&&Number.isFinite(n)&&n>=0&&n<=100)||!cropFor(crop)||!valid(id)||
         seen.has(id)||!Number.isSafeInteger(at)||at<0)return [];
      seen.add(id);return [{x,y,crop,key:id,at}];
    });
  }
  function find(job){
    for(let plotIndex=0;plotIndex<farmState.plots.length;plotIndex++){
      const plant=farmState.plots[plotIndex],ref={plotIndex};
      if(farmState.clearedPlots[plotIndex]&&plant?.crop===job.crop&&key(plant,ref)===job.key)return {...ref,plant,crop:job.crop};
    }
    for(const plant of farmState.fieldCrops||[]){
      const ref={fieldId:plant.id};
      if(plant.crop===job.crop&&key(plant,ref)===job.key)return {...ref,plant,crop:job.crop};
    }
    return null;
  }
  function applyOwner(job,now=Date.now(),onCredit){
    const crop=cropFor(job.crop),entry=crop&&find(job);
    if(!entry)return "gone";
    if(!entry.plant.pendingYield&&now<FarmWeather.growth(entry.plant,crop,now).readyAt)return "wait";
    if(!farmHarvestHasRoom(crop,entry.plant))return "wait";
    const result=putBatchHarvest([entry]);
    if(result?.stored>0){
      const gold=Math.max(0,Math.min(result.stored,result.gold||0));
      onCredit?.([result.stored-gold,gold]);
      return "credited";
    }
    return result?"zero":"wait";
  }
  function applyHelper(reward){
    if(!cropFor(reward.crop)||inventorySpaceFor("produce",reward.crop)<1)return false;
    // This is a bonus unit, not a transfer from the owner's yield.
    farmState.harvestInventory[reward.crop]=(farmState.harvestInventory[reward.crop]||0)+1;
    return true;
  }
  return Object.freeze({key,valid,normalize,project,parse,applyOwner,applyHelper});
})();
if(typeof module!=="undefined")module.exports=FarmFriendHarvest;
