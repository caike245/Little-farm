const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const source=fs.readFileSync("training/guide-farm.js","utf8");

function harness(locale){
  const ids=new Map(),staged=[],callbacks=[],timers=new Map(),state={};
  let sequence=0,dock={};
  function node(parent,tag,cls="",label=""){
    const tags=new Set((cls||"").split(/\s+/).filter(Boolean));
    const n={
      parent,tag,children:[],events:{},style:{},attrs:{},textContent:label,isConnected:true,
      classList:{add:(...values)=>values.forEach(k=>tags.add(k)),remove:(...values)=>values.forEach(k=>tags.delete(k)),contains:k=>tags.has(k)},
      focus(){},setPointerCapture(){},
      getBoundingClientRect(){return n.bounds||{left:0,right:100,top:0,bottom:100};},
      addEventListener(k,fn){n.events[k]=fn;},setAttribute(k,v){n.attrs[k]=v;},
      prepend(child){n.children=n.children.filter(c=>c!==child);n.children.unshift(child);},
      click(e={detail:1,pointerType:"mouse"}){if(!n.disabled)n.onclick?.(e);}
    };
    Object.defineProperty(n,"id",{set(value){ids.set(value,n);}});
    parent?.children.push(n);
    return n;
  }
  const root=node(null,"main");root.dataset={};
  function button(parent,cls,label,fn,id){
    const b=node(parent,"button",cls,label);b.disabled=!fn;b.onclick=fn;
    if(id)ids.set(id,b);return b;
  }
  const api={
    locale,root,step(n,total,title,detail){assert.equal(total,9);staged.push({n,title,detail});ids.clear();root.children=[];},
    scene(){return node(root,"section","farm");},
    add:node,img(parent,path,cls){assert.ok(fs.existsSync("assets/"+path),path);return node(parent,"img",cls);},
    action(parent,label,fn,id){return button(parent,"action highlight",label,fn,id);},button,
    object(parent,{id,asset,label,action,x,y,w}){
      const b=button(parent,"object",label,action,id);
      Object.assign(b.style,{left:x+"%",top:y+"%",width:w+"%"});
      api.img(b,asset);return b;
    },
    dock(options){dock=options;},sheet:(scene,title)=>node(scene,"section","sheet",title),
    wallet(info){Object.assign(state,info);},
    finish(...labels){callbacks.push(labels);}
  };
  const sandbox={FarmTrainingChapters:{},console,setTimeout:(f)=>{timers.set(++sequence,f);return sequence;},clearTimeout:id=>timers.delete(id)};
  vm.runInNewContext(source,sandbox);sandbox.FarmTrainingChapters.farm(api);
  const id=k=>{assert.ok(ids.has(k),k);return ids.get(k);};
  return {id,click:k=>id(k).click(),stage:()=>staged.at(-1).n,wallet:()=>({...state}),dock:k=>dock[k](),done:()=>callbacks.length,tick(){for(const fn of [...timers.values()])fn();}};
}

for(const locale of ["pt-BR","en","zh"]){
  const h=harness(locale);
  assert.equal(h.stage(),1);
  h.dock("missions");assert.equal(h.stage(),2);
  h.click("trainingFarmDelivery");
  h.click("trainingFarmSelectCarrots");
  assert.deepEqual(h.wallet(),{coins:50,seeds:0,crops:3},"selection is not delivery");
  h.click("trainingFarmConfirmDelivery");
  assert.deepEqual(h.wallet(),{coins:50,seeds:0,crops:1},"confirmed delivery costs training produce");
  h.click("trainingFarmClaimDaily");assert.equal(h.wallet().coins,90);
  h.click("trainingFarmAccountTab");
  h.click("trainingFarmClaimAccount");assert.equal(h.wallet().coins,115);
  h.dock("more");h.click("trainingFarmRanking");
  assert.match(h.id("trainingFarmRankingEye").innerHTML,/<svg/);
  h.click("trainingFarmRankingEye");assert.equal(h.stage(),6);
  assert.equal(h.id("trainingNeighborBed").disabled,true);
  h.click("trainingFarmVisitBack");assert.equal(h.stage(),7);
  h.click("trainingEditorTree");assert.equal(h.stage(),7,"tap does not open editor");
  const tree=h.id("trainingEditorTree");
  tree.events.pointerdown({button:0,isPrimary:true,pointerId:1,clientX:20,clientY:20});
  tree.events.pointermove({pointerId:1,clientX:50,clientY:50});h.tick();
  assert.equal(h.stage(),7,"motion cancels hold");
  tree.events.pointerdown({button:0,isPrimary:true,pointerId:1,clientX:20,clientY:20});h.tick();
  assert.equal(h.stage(),8);
  assert.equal(h.id("trainingFarmSave").disabled,true);
  h.click("trainingFarmCollision");assert.equal(h.id("trainingFarmSave").disabled,true);
  if(locale==="pt-BR"){
    const moving=h.id("trainingEditorTree");
    h.id("trainingFarmMoveSpot").bounds={left:100,right:130,top:100,bottom:130};
    moving.events.pointerdown({button:0,isPrimary:true,pointerId:2,clientX:20,clientY:20});
    moving.events.pointermove({pointerId:2,clientX:111,clientY:110});
    moving.events.pointerup({pointerId:2,clientX:111,clientY:110});
  }else h.click("trainingFarmMoveSpot");
  assert.equal(h.id("trainingFarmSave").disabled,false);
  assert.equal(h.id("trainingEditorTree").style.left,"65%");
  h.click("trainingFarmSave");assert.equal(h.stage(),9);
  if(locale==="zh")h.click("trainingFarmKeepName");
  else{
    h.dock("settings");h.click("trainingFarmEditName");
    h.click("trainingFarmSaveName");assert.equal(h.done(),0);
    h.id("trainingFarmName").value="Luana";
    h.click("trainingFarmSaveName");
    assert.equal(h.wallet().coins,115,"first rename is free");
    h.click("trainingFarmFinish");
  }
  assert.equal(h.done(),1);
}
console.log("Practice farm in three languages: confirmed item delivery and separate claims; eye visit read-only; canceled and completed hold, blocked and legal placement; save; optional free name change.");
