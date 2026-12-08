/* Pure catalog/math plus the game's one-action purchase boundary. */
const FarmSkillTree=(()=>{
  const defs=Object.freeze([
    {id:"bag",group:"storage",requires:null,base:200,max:20},
    {id:"directPlant",group:"shortcut",requires:null,base:10000,max:1},
    {id:"directFeed",group:"shortcut",requires:"directPlant",base:20000,max:1},
    {id:"climate",group:"farm",requires:null,base:350,max:20},
    {id:"itemTime",group:"farm",requires:null,base:500,max:20},
    {id:"extraCrop",group:"farm",requires:null,base:700,max:20},
    {id:"sale",group:"economy",requires:null,base:350,max:20},
    {id:"xp",group:"economy",requires:null,base:500,max:20},
    {id:"gold",group:"economy",requires:null,base:1200,max:20},
    {id:"cookTime",group:"cooking",requires:null,base:500,max:20},
    {id:"spareIngredient",group:"cooking",requires:null,base:700,max:20},
    {id:"extraDish",group:"cooking",requires:null,base:950,max:20},
    {id:"extraEgg",group:"animals",requires:null,base:650,max:20},
    {id:"extraMilk",group:"animals",requires:null,base:850,max:20},
    {id:"millYield",group:"milling",requires:null,base:900,max:20},
    {id:"stackSize",group:"storage",requires:null,base:600,max:20},
    {id:"fishSale",group:"economy",requires:null,base:650,max:20},
    {id:"fishBaitLoss",group:"animals",requires:null,base:700,max:20},
    {id:"fishBaitWin",group:"animals",requires:null,base:750,max:20},
    {id:"wormTime",group:"animals",requires:null,base:650,max:20},
    {id:"extraWool",group:"animals",requires:null,base:800,max:20},
    {id:"woolTime",group:"animals",requires:null,base:700,max:20},
    {id:"threadTime",group:"milling",requires:null,base:850,max:20},
    {id:"threadDouble",group:"milling",requires:null,base:950,max:20},
    {id:"wardrobeSlots",group:"storage",requires:null,base:700,max:20},
    {id:"sewingTime",group:"milling",requires:null,base:850,max:20},
    {id:"sewingThreadSave",group:"milling",requires:null,base:950,max:20},
    {id:"bedCooldown",group:"farm",requires:null,base:750,max:20},
    {id:"directWormStart",group:"shortcut",requires:"directPlant",base:5000,max:1},
    {id:"directWormCollect",group:"shortcut",requires:"directWormStart",base:8000,max:1}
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
  // Saved steps are node indices, so replay each epoch with its original
  // catalog, position rules and offer distribution before drawing new nodes.
  const repeatable=defs.filter(def=>def.max>1);
  const ids=repeatable.map(def=>def.id);
  const widths=[12,13,14,17,18,22,25,ids.length];
  const stepKeys=["legacySteps","v2Steps","v3Steps","v4Steps","v5Steps","v6Steps","v7Steps"];
  const discoveryEpoch=5; // Version 6 introduced the known/unknown 50–50 draw.
  const rankLimit=repeatable.reduce((n,def)=>n+def.max,0);
  const trailVersion=widths.length;
  function normalizeTrail(raw){
    const v=raw?.v,width=Number.isSafeInteger(v)?widths[v-1]:0;
    if(!width||!Array.isArray(raw.base)||raw.base.length!==width||
       !Array.isArray(raw.steps)||raw.steps.length>width*20)return null;
    const boundary={};
    let upper=raw.steps.length;
    for(let i=stepKeys.length-1;i>=0;i--){
      const cut=v<=i+1?raw.steps.length:raw[stepKeys[i]];
      if(cut!==undefined&&(!Number.isSafeInteger(cut)||cut<0||cut>upper||
        cut>widths[i]*20||raw.base.slice(widths[i]).some(n=>n!==0)))return null;
      if(cut!==undefined)boundary[stepKeys[i]]=cut;
      upper=cut??-1;
    }
    if(raw.base.some((n,i)=>!Number.isSafeInteger(n)||n<0||n>repeatable[i].max)||
       raw.steps.some((n,i)=>{
         const epoch=stepKeys.findIndex(key=>i<(boundary[key]??0));
         return !Number.isSafeInteger(n)||n<0||n>=(epoch<0?rankLimit:widths[epoch]*20);
       }))return null;
    return {v:trailVersion,base:[...raw.base,...Array(ids.length-width).fill(0)],steps:[...raw.steps],...boundary};
  }
  function pickOffer(candidates,seen,categoryRoll,typeRoll){
    if(!candidates.length)return null;
    const unseen=candidates.filter(({id})=>!seen.has(id));
    const known=candidates.filter(({id})=>seen.has(id));
    const pool=unseen.length&&known.length?((categoryRoll&1)===0?unseen:known):candidates;
    return pool[typeRoll%pool.length].id;
  }
  function hash(text){
    let n=2166136261;
    for(let i=0;i<text.length;i++)n=Math.imul(n^text.charCodeAt(i),16777619);
    n=Math.imul(n^(n>>>16),0x85ebca6b);
    n=Math.imul(n^(n>>>13),0xc2b2ae35);
    return (n^(n>>>16))>>>0;
  }
  function expandMap(seed,trail,target,shortcuts){
    const levels=Object.fromEntries(ids.map((id,i)=>[id,trail.base[i]]));
    const {v4Steps}=trail;
    const firstEpoch=stepKeys.findIndex(key=>trail[key]!==undefined);
    let epoch=firstEpoch<0?stepKeys.length:firstEpoch;
    const nodes=[],bought=[],open=new Set(),reserve=new Map(),occupied=new Set(["-2,0","-2,-1"]);
    // Both purchased and merely revealed types count as seen. Replaying the
    // route reconstructs discovery in reveal order without extra saved data.
    const seen=new Set(ids.filter(id=>levels[id]>0));
    const tile=(x,y)=>x+","+y;
    const roll=(label)=>hash(seed+":"+label);
    const directions=[[0,-1],[1,0],[0,1],[-1,0],[-1,-1],[1,-1],[1,1],[-1,1]];
    function add(id,parent,x,y,buy=false){
      const index=nodes.length,node={key:"m"+index,parent:parent?.key??null,id,x,y,bought:buy,...(buy?{rank:1}:{})};
      nodes.push(node);occupied.add(tile(x,y));seen.add(id);
      if(buy)bought.push(node);
      else{open.add(index);reserve.set(id,(reserve.get(id)||0)+1);}
      return node;
    }
    function position(parent,child){
      const key=parent.key+":"+child;
      const options=directions.map(([dx,dy],i)=>{
        // Favor traveling outwards, but let the account's seed bend each branch.
        const projection=((parent.x*dx+parent.y*dy)/(Math.abs(parent.x)+Math.abs(parent.y)||1));
        return {x:parent.x+dx,y:parent.y+dy,value:roll(key+":"+i)/4294967296+projection*.38};
      }).sort((a,b)=>b.value-a.value);
      for(const {x,y} of options)if(!occupied.has(tile(x,y)))return [x,y];
      for(let r=2;r<=nodes.length+2;r++){
        const possible=[];
        for(let d=-r;d<=r;d++)for(const [dx,dy] of [[d,-r],[d,r],[-r,d],[r,d]]){
          const x=parent.x+dx,y=parent.y+dy;
          if(!occupied.has(tile(x,y)))possible.push([x,y]);
        }
        if(possible.length)return possible[roll(key+":"+r)%possible.length];
      }
      throw new Error("Could not place skill node");
    }
    function reveal(parent,n,preferred){
      const candidates=repeatable.filter(({id,max},i)=>i<widths[epoch]&&id!==parent.id&&levels[id]+(reserve.get(id)||0)<max);
      if(!candidates.length)return false;
      const key=parent.key+":"+n,typeRoll=roll("offer:"+key);
      const id=epoch>=discoveryEpoch?pickOffer(candidates,seen,roll("offer-pool:"+key),typeRoll):
        candidates[typeRoll%candidates.length].id;
      const pos=preferred&&!occupied.has(tile(...preferred))?preferred:position(parent,n);
      add(id,parent,...pos);return true;
    }
    function revealFirst(root){
      // The starting branches aren't symmetric, and their perks aren't fixed.
      [[-1,-2],[2,-1],[1,2]].forEach((point,n)=>reveal(root,n,point));
      // The old layout saved levels, not node positions. Represent each of
      // its already bought skills once, without buying or charging it again.
      const legacy=ids.slice(1).filter((id,i)=>trail.base[i+1]>0).sort((a,b)=>roll("legacy:"+a)-roll("legacy:"+b));
      const anchors=[root,root,root];
      for(const id of legacy){
        const i=roll("anchor:"+id)%anchors.length,parent=anchors[i];
        anchors[i]=add(id,parent,...position(parent,"legacy-"+id),true);
      }
    }
    function finishFrontier(){
      if(open.size)return;
      // When just one perk type remains, grow it from a different neighboring
      // perk, rather than repeating the preceding type or blocking its last rank.
      for(let i=bought.length-1;i>=0;i--){
        const parent=bought[i];
        if(reveal(parent,"tail-"+nodes.length))break;
      }
    }
    let wormStart,wormCollect;
    const plantShortcut={key:"directPlant",parent:null,id:"directPlant",x:-2,y:0,bought:!!shortcuts.directPlant};
    function reserveWormSlots(){
      // Reserve cells only after replaying old position rolls, so a v4 offer
      // already standing here wins the space. Future reveals respect the cells.
      function reserve(id,parent){
        const above=[parent.x,parent.y+1];
        const [x,y]=occupied.has(tile(...above))?position(parent,id):above;
        occupied.add(tile(x,y));
        return {key:id,parent:parent.key,id,x,y,bought:!!shortcuts[id]};
      }
      wormStart=reserve("directWormStart",plantShortcut);
      wormCollect=reserve("directWormCollect",wormStart);
    }
    const root=add("bag",null,0,0,levels.bag>0);
    if(v4Steps===undefined)reserveWormSlots();
    if(root.bought){revealFirst(root);finishFrontier();}
    function expandCatalog(step){
      // Keep the existing frontier intact; extend trees that had no open nodes.
      for(const [i,key] of stepKeys.entries()){
        if(step!==trail[key])continue;
        epoch=i+1;
        if(key==="v4Steps")reserveWormSlots();
        finishFrontier();
      }
    }
    for(const [step,index] of trail.steps.entries()){
      expandCatalog(step);
      const node=nodes[index];
      if(!node||!open.has(index)||levels[node.id]>=target[node.id])return null;
      open.delete(index);reserve.set(node.id,reserve.get(node.id)-1);
      node.bought=true;node.rank=++levels[node.id];bought.push(node);
      if(index===0)revealFirst(node);
      else{
        reveal(node,0);
        if(open.size<5&&roll("fork:"+node.key)%100<30)reveal(node,1);
      }
      finishFrontier();
    }
    expandCatalog(trail.steps.length);
    if(!ids.every(id=>levels[id]===target[id]))return null;
    nodes.push(plantShortcut);
    if(plantShortcut.bought){
      nodes.push({key:"directFeed",parent:plantShortcut.key,id:"directFeed",x:-2,y:-1,bought:!!shortcuts.directFeed});
      nodes.push(wormStart);
    }
    if(wormStart.bought)nodes.push(wormCollect);
    return nodes;
  }
  function map(rawLevels,rawTrail,uid=""){
    const levels=normalizeLevels(rawLevels),target=Object.fromEntries(ids.map(id=>[id,levels[id]||0]));
    const seed=String(hash("little-farm-skill-map/v1:"+uid));
    let trail=normalizeTrail(rawTrail),nodes=trail&&expandMap(seed,trail,target,levels);
    // Legacy levels stay intact and become the baseline for a new route.
    if(!nodes){
      trail={v:trailVersion,base:ids.map(id=>target[id]),steps:[]};
      nodes=expandMap(seed,trail,target,levels);
    }
    return {nodes,trail};
  }
  function price(id,levels){
    const def=byId.get(id),n=level(id,levels);
    return def&&n<def.max?def.base*2**n:null;
  }
  const maxNodeLevel=10,bonusUnits=20,rewardDenominator=bonusUnits*100;
  const codeFor=id=>ids.indexOf(id)+1;
  const effectScale=id=>id==="millYield"?10:1;
  function contributionUnits(id,n){
    if(n<=0)return 0;
    // Ten ranks include the purchase at level 1. The final upgrade is +2,
    // so the perk starts at +5, climbs by one, and ends at the requested +15.
    if(id==="stackSize")return (n===maxNodeLevel?15:n+4)*bonusUnits;
    if(id==="fishSale"||id==="wormTime"||id==="sewingTime")return bonusUnits+(n-1)*10; // +0.5 pp
    if(id==="fishBaitLoss"||id==="wardrobeSlots")return n*bonusUnits; // +1 pp or slot
    if(id==="fishBaitWin"||id==="woolTime"||id==="threadTime"||id==="bedCooldown")return bonusUnits+(n-1)*4; // +0.2 pp
    if(id==="extraWool"||id==="threadDouble"||id==="sewingThreadSave")return bonusUnits+(n-1)*2; // +0.1 unit or pp
    return (bonusUnits+n-1)*effectScale(id);
  }
  const carryPerks=["xp","sale","millYield","fishSale"];
  // Pack each node's ability ID + level into one integer. The type tag
  // prevents attaching an upgrade to the wrong perk if a route is restored.
  function normalizeNodeLevels(raw){
    const out={};
    if(record(raw))for(const [key,value] of Object.entries(raw)){
      if(!Number.isSafeInteger(value)||!/^m(0|[1-9][0-9]{0,2})$/.test(key)||Number(key.slice(1))>=rankLimit)continue;
      const n=value%16,code=Math.floor(value/16);
      if(code>=1&&code<=ids.length&&n>=2&&n<=maxNodeLevel)out[key]=value;
    }
    return out;
  }
  function nodeLevel(node,raw){
    if(!node.bought)return 0;
    const value=raw?.[node.key];
    return codeFor(node.id)>0&&Number.isSafeInteger(value)&&Math.floor(value/16)===codeFor(node.id)&&
      value%16>=2&&value%16<=maxNodeLevel?value%16:1;
  }
  function levelCode(id,n){return codeFor(id)*16+n;}
  function upgradePrice(node,n){
    const def=byId.get(node.id);
    if(!node.bought||!(def?.max>1)||!Number.isInteger(n)||n<1||n>=maxNodeLevel)return null;
    // A second node of this perk doubles its acquisition price, but this
    // particular node's upgrades grow 10% from its own last price.
    let cost=def.base*2**(node.rank-1);
    for(let step=0;step<n;step++)cost+=Math.ceil(cost/10);
    return cost;
  }
  const carryValue=(value,limit)=>Number.isSafeInteger(value)&&value>0&&value<limit?value:0;
  // v1 saved hundredths. Convert old values exactly, not by rounding, and
  // keep twentieths of a hundredth so a 1.05% reward works on small amounts.
  const carryUnits=(raw,id)=>raw?.v===2?carryValue(raw[id],rewardDenominator):carryValue(raw?.[id],100)*bonusUnits;
  function normalizeCarry(raw,levels){
    const result={};
    if(record(raw))for(const id of carryPerks){
      const n=Object.hasOwn(raw,id)?carryUnits(raw,id):0;
      if(n&&level(id,levels))result[id]=n;
    }
    return Object.keys(result).length?{v:2,...result}:{};
  }
  function reward(base,units,carry){
    const denominator=BigInt(rewardDenominator);
    const extra=base*BigInt(units)+BigInt(carryValue(carry,rewardDenominator)),bonus=extra/denominator;
    return {amount:base+bonus,bonus,carry:Number(extra%denominator)};
  }
  return Object.freeze({defs,pickOffer,level,normalizeLevels,normalizeCarry,normalizeTrail,normalizeNodeLevels,map,price,effectScale,contributionUnits,
    reward,carryUnits,nodeLevel,levelCode,upgradePrice,maxNodeLevel,bonusUnits});
})();
function farmSkillState(){
  // The startup normalizer can run before the lexical farmState is initialized.
  try{return farmState;}catch(_){return null;}
}
function farmSkillRankCount(id){return FarmSkillTree.level(id,farmSkillState()?.skills);}
let farmSkillBoardCache;
function currentFarmSkillMap(){
  const state=farmSkillState(),uid=window.LittleFarmProfileUid||"";
  const skills=state?.skills,trail=state?.skillTrail,ranks=state?.skillNodeLevels;
  const last=farmSkillBoardCache;
  if(last?.uid===uid&&last.skills===skills&&last.trail===trail&&last.ranks===ranks)return last.view;
  const view=FarmSkillTree.map(skills,trail,uid);
  view.extra={};
  for(const node of view.nodes){
    node.nodeLevel=FarmSkillTree.nodeLevel(node,ranks);
    node.upgradePrice=FarmSkillTree.upgradePrice(node,node.nodeLevel);
    if(node.nodeLevel>1)view.extra[node.id]=(view.extra[node.id]||0)+
      FarmSkillTree.contributionUnits(node.id,node.nodeLevel)-FarmSkillTree.contributionUnits(node.id,1);
  }
  farmSkillBoardCache={uid,skills,trail,ranks,view};
  return view;
}
function farmSkillMap(){return currentFarmSkillMap().nodes;}
function farmSkillPrice(id){return FarmSkillTree.price(id,farmSkillState()?.skills);}
function farmSkillPowerUnits(id){
  const tracks=farmSkillState()?.skillNodeLevels;
  const ranks=farmSkillRankCount(id);
  return ranks?ranks*FarmSkillTree.contributionUnits(id,1)+(tracks?currentFarmSkillMap().extra[id]||0:0):0;
}
// Effects consume the power, not the count of bought nodes.
function farmSkillLevel(id){return farmSkillPowerUnits(id)/FarmSkillTree.bonusUnits;}
function farmSheepWoolBonus(){return farmSkillLevel("extraWool");}
function farmSheepWoolTimeReduction(){return Math.min(1,farmSkillLevel("woolTime")/100);}
function farmThreadTimeReduction(){return Math.min(1,farmSkillLevel("threadTime")/100);}
function farmThreadDoubleChance(){return Math.min(1,farmSkillLevel("threadDouble")/100);}
function farmWardrobeSlotBonus(){return farmSkillLevel("wardrobeSlots");}
function farmSewingTimeReduction(){return Math.min(1,farmSkillLevel("sewingTime")/100);}
function farmSewingThreadSaveChance(){return Math.min(1,farmSkillLevel("sewingThreadSave")/100);}
function farmBedCooldownReduction(){return Math.min(1,farmSkillLevel("bedCooldown")/100);}
function farmSkillRoll(id,rng=Math.random){
  const units=farmSkillPowerUnits(id);
  return units>0&&rng()<units/(100*FarmSkillTree.bonusUnits);
}
function farmSkillReward(id,base){
  const units=farmSkillPowerUnits(id);
  return FarmSkillTree.reward(base,units,units?FarmSkillTree.carryUnits(farmSkillState()?.skillCarry,id):0);
}
function applyFarmSkillCarry(id,carry){
  if(!farmSkillRankCount(id))return;
  const next=FarmSkillTree.normalizeCarry(farmState.skillCarry,farmState.skills);
  if(carry)next[id]=carry;
  else delete next[id];
  if(next.xp||next.sale||next.millYield||next.fishSale)farmState.skillCarry={...next,v:2};
  else delete farmState.skillCarry;
}
function buyFarmSkillNode(key,expectedPrice){
  if(window.LittleFarmCanPlay?.()!==true||!window.LittleFarmProfileUid||
    !puzzleScreen.classList.contains("screen-hidden")||
    document.querySelector("#farmVisitsDialog[open],.farm-interior-view"))return false;
  const plan=currentFarmSkillMap(),node=plan.nodes.find(node=>node.key===key);
  if(!node)return false;
  const {id}=node,cost=node.bought?node.upgradePrice:farmSkillPrice(id),balance=farmState.coins;
  if(cost===null||expectedPrice!==cost||!Number.isSafeInteger(balance)||balance<cost)return false;
  const before=farmState.skills,priorTrail=farmState.skillTrail,priorRanks=farmState.skillNodeLevels;
  farmState.coins=balance-cost;
  if(node.bought){
    farmState.skillNodeLevels={...priorRanks,[node.key]:FarmSkillTree.levelCode(id,node.nodeLevel+1)};
    // Freeze a legacy route at the moment its first upgrade is applied.
    farmState.skillTrail=plan.trail;
  }else{
    farmState.skills={...before,[id]:farmSkillRankCount(id)+1};
    if(/^m[0-9]+$/.test(node.key))farmState.skillTrail={...plan.trail,steps:[...plan.trail.steps,Number(node.key.slice(1))]};
  }
  if(!persistFarmState()){
    farmState.coins=balance;
    if(before===undefined)delete farmState.skills;
    else farmState.skills=before;
    if(priorTrail===undefined)delete farmState.skillTrail;
    else farmState.skillTrail=priorTrail;
    if(priorRanks===undefined)delete farmState.skillNodeLevels;
    else farmState.skillNodeLevels=priorRanks;
    return false;
  }
  updateFarmScreen();
  window.dispatchEvent(new Event("littlefarm-skills-change"));
  return true;
}
