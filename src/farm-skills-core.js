/* Pure catalog/math plus the game's one-action purchase boundary. */
const FarmSkillTree=(()=>{
  const defs=Object.freeze([
    {id:"bag",group:"storage",requires:null,base:200,max:20},
    {id:"directPlant",group:"shortcut",requires:null,base:10000,max:1},
    {id:"directFeed",group:"shortcut",requires:"directPlant",base:20000,max:1},
    {id:"climate",group:"farm",requires:"bag",base:350,max:20},
    {id:"itemTime",group:"farm",requires:"climate",base:500,max:20},
    {id:"extraCrop",group:"farm",requires:"itemTime",base:700,max:20},
    {id:"sale",group:"economy",requires:"bag",base:350,max:20},
    {id:"xp",group:"economy",requires:"sale",base:500,max:20},
    {id:"gold",group:"economy",requires:"xp",base:1200,max:20},
    {id:"cookTime",group:"cooking",requires:"bag",base:500,max:20},
    {id:"spareIngredient",group:"cooking",requires:"cookTime",base:700,max:20},
    {id:"extraDish",group:"cooking",requires:"spareIngredient",base:950,max:20},
    {id:"extraEgg",group:"animals",requires:"bag",base:650,max:20},
    {id:"extraMilk",group:"animals",requires:"extraEgg",base:850,max:20}
  ].map(Object.freeze));
  const byId=new Map(defs.map(def=>[def.id,def]));
  const record=value=>value&&typeof value==="object"&&!Array.isArray(value);
  function level(id,raw){
    if(!record(raw)||!Object.hasOwn(raw,id))return 0;
    const max=byId.get(id)?.max??0,n=raw[id];
    return Number.isSafeInteger(n)?Math.min(max,Math.max(0,n)):0;
  }
  function normalizeLevels(raw){
    const levels={};
    for(const {id,requires} of defs){
      const n=level(id,raw);
      if(n&&(!requires||levels[requires]))levels[id]=n;
    }
    return levels;
  }
  function available(id,levels){
    const def=byId.get(id);
    return !!def&&(!def.requires||level(def.requires,levels)>0&&available(def.requires,levels));
  }
  function price(id,levels){
    const def=byId.get(id),n=level(id,levels);
    return def&&n<def.max?def.base*2**n:null;
  }
  function carryValue(value){return Number.isSafeInteger(value)&&value>0&&value<100?value:0;}
  function normalizeCarry(raw,levels){
    const result={};
    if(record(raw))for(const id of ["xp","sale"]){
      const n=Object.hasOwn(raw,id)?carryValue(raw[id]):0;
      if(n&&level(id,levels))result[id]=n;
    }
    return result;
  }
  // Fractions never create new database requests: the carry changes with the existing sale/XP save.
  function reward(base,percent,carry){
    const extra=base*BigInt(percent)+BigInt(carryValue(carry)),bonus=extra/100n;
    return {amount:base+bonus,bonus,carry:Number(extra%100n)};
  }
  return Object.freeze({defs,level,normalizeLevels,normalizeCarry,available,price,reward});
})();
function farmSkillState(){
  // The startup normalizer can run before the lexical farmState is initialized.
  try{return farmState;}catch(_){return null;}
}
function farmSkillLevel(id){return FarmSkillTree.level(id,farmSkillState()?.skills);}
function farmSkillAvailable(id){return FarmSkillTree.available(id,farmSkillState()?.skills);}
function farmSkillPrice(id){return FarmSkillTree.price(id,farmSkillState()?.skills);}
function farmSkillRoll(id,rng=Math.random){
  const n=farmSkillLevel(id);
  return n>0&&rng()<n/100;
}
function farmSkillReward(id,base){
  const n=farmSkillLevel(id);
  return FarmSkillTree.reward(base,n,n?farmSkillState()?.skillCarry?.[id]:0);
}
function applyFarmSkillCarry(id,carry){
  if(!farmSkillLevel(id))return;
  const next={...farmState.skillCarry};
  if(carry)next[id]=carry;
  else delete next[id];
  if(Object.keys(next).length)farmState.skillCarry=next;
  else delete farmState.skillCarry;
}
function buyFarmSkill(id,expectedPrice){
  if(window.LittleFarmCanPlay?.()!==true||!window.LittleFarmProfileUid||
    !farmSkillAvailable(id)||!puzzleScreen.classList.contains("screen-hidden")||
    document.querySelector("#farmVisitsDialog[open],.farm-interior-view"))return false;
  const cost=farmSkillPrice(id),before=farmState.skills,balance=farmState.coins;
  if(cost===null||expectedPrice!==cost||!Number.isSafeInteger(balance)||balance<cost)return false;
  farmState.coins=balance-cost;
  farmState.skills={...before,[id]:farmSkillLevel(id)+1};
  if(!persistFarmState()){
    farmState.coins=balance;
    if(before===undefined)delete farmState.skills;
    else farmState.skills=before;
    return false;
  }
  updateFarmScreen();
  window.dispatchEvent(new Event("littlefarm-skills-change"));
  return true;
}
