/* The batch controller owns gameplay and saves; this module only renders its data. */
const FarmHarvestBatchUI=(()=>{
  const copy={
    "pt-BR":{harvest:"Colher tudo",ready:"{count} cultivos prontos",goals:"Metas",title:"Metas da colheita",close:"Fechar",done:"{done} de {total} metas concluídas",goal:"{name}: {current} de {total}"},
    en:{harvest:"Harvest all",ready:"{count} crops ready",goals:"Goals",title:"Harvest goals",close:"Close",done:"{done} of {total} goals complete",goal:"{name}: {current} of {total}"},
    zh:{harvest:"全部收获",ready:"{count} 株作物已成熟",goals:"目标",title:"收获目标",close:"关闭",done:"已完成 {done}/{total} 个目标",goal:"{name}：{current}/{total}"},
  es:{"harvest":"Cosechar todo","ready":"{count} cultivos listos","goals":"Objetivos","title":"Objetivos de cosecha","close":"Cerrar","done":"{done} de {total} objetivos completados","goal":"{name}: {current} de {total}"},
  ja:{"harvest":"一括収穫","ready":"収穫できる作物：{count}","goals":"目標","title":"収穫目標","close":"閉じる","done":"目標達成：{done}/{total}","goal":"{name}：{current}/{total}"}
  };
  const words=()=>copy[typeof language==="string"?language:"pt-BR"]||copy["pt-BR"];
  const localLang=()=>typeof language==="string"?language:"pt-BR";
  const format=(pattern,args)=>pattern.replace(/\{(\w+)\}/g,(_,key)=>String(args[key]??""));
  const add=(parent,tag,cls)=>{
    const el=document.createElement(tag);if(cls)el.className=cls;parent.append(el);return el;
  };
  const art=(parent,kind,cls)=>{
    const el=add(parent,"img",cls);el.alt="";el.draggable=false;
    if(typeof farmSpriteData!=="undefined"&&farmSpriteData[kind])el.src=farmSpriteData[kind];
    return el;
  };
  const visibleElsewhere=()=>document.querySelector("dialog[open],#settingsOverlay.show,#seedShop.show,#seedPicker.show,#farmInventory.show,#overlay.show,.farm-guided-tutorial");
  const puzzle=document.getElementById("puzzleScreen"),farm=document.getElementById("farmScreen");
  let farmButton,farmLabel,farmBadge,bar,strip,goalsButton,goalsCaption,dialog,dialogTitle,dialogClose,dialogSummary,dialogList,popupWatch;
  let ready=0,lastGoals=null,lastProgress=null,goalHash="";
  const hudItems=new Map(),modalItems=new Map();

  function mountFarm(){
    if(farmButton||!farm)return;
    farmButton=add(farm,"button","farm-harvest-batch-button");
    farmButton.id="farmHarvestAllButton";farmButton.type="button";farmButton.hidden=true;
    art(farmButton,"crop","farm-batch-icon");
    farmLabel=add(farmButton,"span","farm-batch-label");
    farmBadge=add(farmButton,"strong","farm-batch-ready-count");farmBadge.setAttribute("aria-hidden","true");
    farmButton.addEventListener("click",()=>{
      if(ready<2||farm.classList.contains("screen-hidden")||farm.classList.contains("is-world-editing")||visibleElsewhere())return;
      if(typeof window.LittleFarmCanPlay==="function"&&!window.LittleFarmCanPlay())return;
      if(typeof startHarvestAll==="function")startHarvestAll();
    });
  }
  function syncFarm(count){
    ready=Number.isSafeInteger(count)?Math.max(0,count):0;
    if(ready<2&&!farmButton)return;
    mountFarm();
    if(!farmButton)return;
    farmButton.hidden=ready<2;farm.classList.toggle("farm-batch-ready",ready>=2);
    const label=words();
    farmLabel.textContent=label.harvest;
    farmBadge.textContent=ready;
    farmButton.setAttribute("aria-label",label.harvest+" · "+format(label.ready,{count:ready}));
  }

  function closeGoals(){
    if(dialog?.open)dialog.close();
  }
  function mountPuzzle(){
    if(bar||!puzzle)return;
    bar=add(puzzle,"section","farm-batch-goals-bar");bar.hidden=true;
    strip=add(bar,"ul","farm-batch-goals-strip");strip.setAttribute("role","list");
    goalsButton=add(bar,"button","farm-batch-goals-open");
    goalsButton.type="button";goalsButton.setAttribute("aria-haspopup","dialog");goalsButton.setAttribute("aria-controls","farmBatchGoalDialog");
    goalsButton.setAttribute("aria-expanded","false");
    art(goalsButton,"edit","farm-batch-goals-icon");
    goalsCaption=add(goalsButton,"span");
    dialog=add(document.body,"dialog","farm-batch-goals-dialog");dialog.id="farmBatchGoalDialog";dialog.setAttribute("aria-labelledby","farmBatchGoalTitle");
    const card=add(dialog,"section","seed-shop-card farm-batch-goals-card");
    const header=add(card,"header","seed-shop-head");
    art(header,"crop","farm-ui-sprite panel-title-sprite");
    dialogTitle=add(header,"h2");dialogTitle.id="farmBatchGoalTitle";
    dialogClose=add(header,"button","seed-shop-close");dialogClose.type="button";
    art(dialogClose,"close","farm-ui-sprite");
    dialogSummary=add(card,"p","seed-inventory");
    dialogList=add(card,"ul","farm-batch-goals-list");dialogList.setAttribute("role","list");
    dialogClose.addEventListener("click",closeGoals);
    dialog.addEventListener("click",event=>{if(event.target===dialog)closeGoals();});
    dialog.addEventListener("keydown",event=>{if(event.key==="Escape")event.stopPropagation();});
    dialog.addEventListener("close",()=>goalsButton.setAttribute("aria-expanded","false"));
    goalsButton.addEventListener("click",()=>{
      if(bar.hidden||dialog.open||puzzle.classList.contains("screen-hidden")||visibleElsewhere())return;
      if(typeof window.LittleFarmCanPlay==="function"&&!window.LittleFarmCanPlay())return;
      dialog.showModal();goalsButton.setAttribute("aria-expanded","true");dialogClose.focus();
    });
    if(typeof MutationObserver==="function"){
      popupWatch=new MutationObserver(()=>{
        if(puzzle.classList.contains("screen-hidden")||document.getElementById("overlay")?.classList.contains("show"))closeGoals();
      });
      popupWatch.observe(puzzle,{attributes:true,attributeFilter:["class"]});
      const result=document.getElementById("overlay");
      if(result)popupWatch.observe(result,{attributes:true,attributeFilter:["class"]});
    }
    window.addEventListener("offline",closeGoals);
  }
  function renderGoal(list,map,id,required,current,inModal){
    let item=map.get(id);
    if(!item){
      const node=add(list,"li",inModal?"farm-batch-goal-row":"farm-batch-goal-chip");
      node.dataset.crop=id;
      const icon=add(node,"img");icon.alt="";icon.draggable=false;
      if(typeof cropRasterSprite==="function")icon.src=cropRasterSprite(id);
      const name=inModal?add(node,"strong","farm-batch-goal-name"):null;
      const counter=add(node,"b","farm-batch-goal-count");
      const meter=inModal?add(node,"progress","farm-batch-goal-meter"):null;
      item={node,name,counter,meter};map.set(id,item);
    }
    const label=typeof cropName==="function"?cropName(id):id;
    const detail=format(words().goal,{name:label,current,total:required});
    item.node.classList.toggle("is-complete",current>=required);
    item.counter.textContent=current+"/"+required;
    if(inModal){
      item.name.textContent=label;
      item.meter.max=required;item.meter.value=current;item.meter.setAttribute("aria-label",detail);
    }else{
      item.node.title=detail;item.node.setAttribute("aria-label",detail);
    }
  }
  function syncPuzzle(goals,progress={}){
    lastGoals=goals;lastProgress=progress;
    const rows=Object.entries(goals||{}).filter(([id,total])=>/^[a-z0-9-]+$/.test(id)&&Number.isSafeInteger(total)&&total>0)
      .map(([id,total])=>{
        const got=progress?.[id];
        return [id,total,Number.isSafeInteger(got)?Math.min(total,Math.max(0,got)):0];
      });
    if(!rows.length){
      if(bar){bar.hidden=true;puzzle.classList.remove("has-batch-goals");closeGoals();}
      return;
    }
    mountPuzzle();
    if(!bar)return;
    bar.hidden=false;puzzle.classList.add("has-batch-goals");
    const hash=JSON.stringify([localLang(),rows]);
    if(hash===goalHash)return;
    goalHash=hash;
    const order=rows.map(([id])=>id);
    for(const [list,map,inModal] of [[strip,hudItems,false],[dialogList,modalItems,true]]){
      if([...map.keys()].join()!==order.join()){
        list.replaceChildren();map.clear();
      }
      for(const [id,total,got] of rows)renderGoal(list,map,id,total,got,inModal);
    }
    const label=words(),finished=rows.filter(([,total,got])=>got>=total).length;
    const summary=format(label.done,{done:finished,total:rows.length});
    bar.setAttribute("aria-label",label.title);strip.setAttribute("aria-label",label.title);
    goalsCaption.textContent=label.goals;
    goalsButton.setAttribute("aria-label",label.title+" · "+summary);
    dialogTitle.textContent=label.title;
    dialogClose.setAttribute("aria-label",label.close);dialogClose.title=label.close;
    dialogSummary.textContent=summary;
  }
  document.getElementById("languageSelect")?.addEventListener("change",()=>{
    syncFarm(ready);syncPuzzle(lastGoals,lastProgress);
  });
  return Object.freeze({syncFarm,syncPuzzle});
})();
