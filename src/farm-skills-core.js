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
    {id:"extraMilk",group:"animals",requires:null,base:850,max:20}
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
  // Version 1 replays a compact list of node indices. Keep this catalog order
  // and generator stable so a saved map never changes due to a reload.
  const repeatable=defs.filter(def=>def.max>1);
  const ids=repeatable.map(def=>def.id);
  const rankLimit=repeatable.reduce((n,def)=>n+def.max,0);
  function normalizeTrail(raw){
    if(raw?.v!==1||!Array.isArray(raw.base)||raw.base.length!==ids.length||!Array.isArray(raw.steps)||raw.steps.length>rankLimit)return null;
    if(raw.base.some((n,i)=>!Number.isSafeInteger(n)||n<0||n>repeatable[i].max)||
       raw.steps.some(n=>!Number.isSafeInteger(n)||n<0||n>=rankLimit))return null;
    return {v:1,base:[...raw.base],steps:[...raw.steps]};
  }
  function hash(text){
    let n=2166136261;
    for(let i=0;i<text.length;i++)n=Math.imul(n^text.charCodeAt(i),16777619);
    n=Math.imul(n^(n>>>16),0x85ebca6b);
    n=Math.imul(n^(n>>>13),0xc2b2ae35);
    return (n^(n>>>16))>>>0;
  }
  function expandMap(seed,trail,target){
    const levels=Object.fromEntries(ids.map((id,i)=>[id,trail.base[i]]));
    const nodes=[],bought=[],open=new Set(),reserve=new Map(),occupied=new Set(["-2,0","-2,-1"]);
    const tile=(x,y)=>x+","+y;
    const roll=(label)=>hash(seed+":"+label);
    const directions=[[0,-1],[1,0],[0,1],[-1,0],[-1,-1],[1,-1],[1,1],[-1,1]];
    function add(id,parent,x,y,buy=false){
      const index=nodes.length,node={key:"m"+index,parent:parent?.key??null,id,x,y,bought:buy};
      nodes.push(node);occupied.add(tile(x,y));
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
      const candidates=repeatable.filter(({id,max})=>id!==parent.id&&levels[id]+(reserve.get(id)||0)<max);
      if(!candidates.length)return false;
      const id=candidates[roll("offer:"+parent.key+":"+n)%candidates.length].id;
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
    const root=add("bag",null,0,0,levels.bag>0);
    if(root.bought){revealFirst(root);finishFrontier();}
    for(const index of trail.steps){
      const node=nodes[index];
      if(!node||!open.has(index)||levels[node.id]>=target[node.id])return null;
      open.delete(index);reserve.set(node.id,reserve.get(node.id)-1);
      node.bought=true;levels[node.id]++;bought.push(node);
      if(index===0)revealFirst(node);
      else{
        reveal(node,0);
        if(open.size<5&&roll("fork:"+node.key)%100<30)reveal(node,1);
      }
      finishFrontier();
    }
    return ids.every(id=>levels[id]===target[id])?nodes:null;
  }
  function map(rawLevels,rawTrail,uid=""){
    const levels=normalizeLevels(rawLevels),target=Object.fromEntries(ids.map(id=>[id,levels[id]||0]));
    const seed=String(hash("little-farm-skill-map/v1:"+uid));
    let trail=normalizeTrail(rawTrail),nodes=trail&&expandMap(seed,trail,target);
    // Legacy levels stay intact and become the baseline for a new route.
    if(!nodes){
      trail={v:1,base:ids.map(id=>target[id]),steps:[]};
      nodes=expandMap(seed,trail,target);
    }
    nodes.push({key:"directPlant",parent:null,id:"directPlant",x:-2,y:0,bought:!!levels.directPlant});
    if(levels.directPlant)nodes.push({key:"directFeed",parent:"directPlant",id:"directFeed",x:-2,y:-1,bought:!!levels.directFeed});
    return {nodes,trail};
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
  return Object.freeze({defs,level,normalizeLevels,normalizeCarry,normalizeTrail,map,price,reward});
})();
function farmSkillState(){
  // The startup normalizer can run before the lexical farmState is initialized.
  try{return farmState;}catch(_){return null;}
}
function farmSkillLevel(id){return FarmSkillTree.level(id,farmSkillState()?.skills);}
function currentFarmSkillMap(){
  const state=farmSkillState();
  return FarmSkillTree.map(state?.skills,state?.skillTrail,window.LittleFarmProfileUid||"");
}
function farmSkillMap(){return currentFarmSkillMap().nodes;}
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
function buyFarmSkillNode(key,expectedPrice){
  if(window.LittleFarmCanPlay?.()!==true||!window.LittleFarmProfileUid||
    !puzzleScreen.classList.contains("screen-hidden")||
    document.querySelector("#farmVisitsDialog[open],.farm-interior-view"))return false;
  const plan=currentFarmSkillMap(),node=plan.nodes.find(node=>node.key===key);
  if(!node||node.bought)return false;
  const {id}=node,cost=farmSkillPrice(id),before=farmState.skills,priorTrail=farmState.skillTrail,balance=farmState.coins;
  if(cost===null||expectedPrice!==cost||!Number.isSafeInteger(balance)||balance<cost)return false;
  farmState.coins=balance-cost;
  farmState.skills={...before,[id]:farmSkillLevel(id)+1};
  if(/^m[0-9]+$/.test(node.key))farmState.skillTrail={...plan.trail,steps:[...plan.trail.steps,Number(node.key.slice(1))]};
  if(!persistFarmState()){
    farmState.coins=balance;
    if(before===undefined)delete farmState.skills;
    else farmState.skills=before;
    if(priorTrail===undefined)delete farmState.skillTrail;
    else farmState.skillTrail=priorTrail;
    return false;
  }
  updateFarmScreen();
  window.dispatchEvent(new Event("littlefarm-skills-change"));
  return true;
}
