(()=>{
  "use strict";
  const lang=new URLSearchParams(location.search).get("lang");
  const locale=Object.hasOwn(FarmTrainingCopy,lang)?lang:"pt-BR",copy=FarmTrainingCopy[locale];
  document.documentElement.lang=locale;
  const $=id=>document.getElementById(id),root=$("stage");
  const puzzleAPI=FarmTrainingPuzzle,delay=ms=>new Promise(r=>setTimeout(r,ms));
  const reduce=matchMedia("(prefers-reduced-motion: reduce)");
  const assets="../assets/";
  const art={
    house:"house-upgrades/stage-01.webp",tree:"farm-painted/tree-broadleaf.png",well:"farm-painted/well.png",pond:"farm-painted/pond.png",
    bed:"crops/bed-raised.webp",sprout:"field-crops/sprout.webp",ripe:"field-crops/carrot-ready.webp",
    seeds:"game-sprites/seeds/carrot.webp",rubbish:"puzzle-items/trash-pile.webp",stove:"farm-interior/stove.webp",door:"farm-interior/door.webp",
    window:"farm-interior/window-broken.webp",farmIcon:"ui-painted/farm.webp",bagIcon:"ui-painted/inventory.webp",shopIcon:"ui-painted/shop.webp"
  };
  for(const id of ["stone","branch","grass","can","shoe"])art[id]="game-sprites/cleanup/"+id+".webp";
  for(const id of ["seed","soil","water","manure","hoe","bug","scissors"])art[id]="game-sprites/tools/"+id+".webp";
  for(const id of ["gloves","package","coin"])art[id]="puzzle-items/"+id+".webp";
  Object.assign(art,{
    carrot:"game-sprites/crops/carrot.webp",strawberry:"game-sprites/crops/strawberry.webp",
    dish:"farm-painted/cooking-dish.webp",wood:"farm-painted/wood-item.webp",fire:"farm-painted/campfire-flames.webp",
    pan:"farm-painted/cook-pan.webp",slop:"farm-painted/cook-slop.webp",
    feed:"farm-livestock/feed.webp",hay:"farm-livestock/hay.webp",cow:"farm-livestock/cow.webp",milk:"farm-livestock/milk.webp",mill:"farm-livestock/mill.webp",
    gear:"ui-painted/settings.webp",straw:"farm-livestock/hay.webp",insect:"game-sprites/tools/bug.webp"
  });
  for(const id of ["corn","hen","egg","worm","nest","incubator","cold","heat","chick","cracked"])art[id]="farm-poultry/"+id+".webp";
  const guideWords=FarmTrainingGuideWords[locale];
  const moreTiles=["strawberry","dish","wood","fire","pan","slop","feed","corn","mill","gear","straw","hen","egg","insect","hay","cow","milk","worm","nest","incubator","cold","heat","chick","cracked"];
  const translated={
    "pt-BR":["Morango","Prato","Lenha","Fogo","Panela","Gororoba","Ração","Milho","Moinho","Engrenagem","Palha","Galinha","Ovo","Inseto","Feno","Vaca","Leite","Minhoca","Ninho","Incubadora","Frio","Calor","Pintinho","Ovo rachado"],
    en:["Strawberry","Dish","Firewood","Fire","Pan","Slop","Feed","Corn","Windmill","Gear","Straw","Hen","Egg","Insect","Hay","Cow","Milk","Worm","Nest","Incubator","Cold","Heat","Chick","Cracked egg"],
    zh:["草莓","菜肴","木柴","火","锅","失败料理","饲料","玉米","磨坊","齿轮","稻草","母鸡","鸡蛋","昆虫","干草","奶牛","牛奶","蚯蚓","鸡窝","孵化器","低温","高温","小鸡","裂蛋"]
  }[locale];
  const tileName=key=>copy.tile[key]||translated[moreTiles.indexOf(key)]||key;
  const artUrl=key=>{
    const relative=(art[key]||key).replace(/^assets\//,"");
    return assets+relative;
  };
  const tileArt=key=>artUrl(run.custom?.art?.[key]||key);
  const groups={cleanup:1,cleanMatch:1,shop:2,buy:2,bought:2,bed:3,seed:3,planting:4,growing:5,harvest:5,bug:6,lost:6,
    harvesting:7,bag:8,item:8,house:9,room:10,place:10,leave:11,done:11};
  const plant=["seed","soil","water","manure"],random=puzzleAPI.rng(421);
  const text=(key,vars={})=>copy[key].replace(/\{(\w+)\}/g,(_,name)=>vars[name]??"");
  let wallet=25,seedCount=0,cropCount=0,bed="empty",cleared=false,group=1,stage="cleanup",overlay="",position=false,placed=false;
  let run=null,revision=0,leaving=false,boardCells=[],drag=null,noClick=false,chapterWallet=null,practiceCourse;
  function add(parent,tag,cls,label){
    const el=document.createElement(tag);
    if(cls)el.className=cls;
    if(label)el.textContent=label;
    parent.append(el);return el;
  }
  function img(parent,key,cls){
    const el=add(parent,"img",cls);el.src=artUrl(key);el.alt="";el.draggable=false;
    return el;
  }
  function button(parent,cls,label,fn,id){
    const b=add(parent,"button",cls);b.type="button";
    if(id)b.id=id;if(label)b.textContent=label;if(fn)b.onclick=fn;else b.disabled=true;
    return b;
  }
  function highlight(el){el.classList.add("highlight");return el;}
  function action(parent,label,fn,id){return highlight(button(parent,"action",label,fn,id));}
  function iconButton(parent,cls,id,key,label,fn,caption=true){
    const b=button(parent,cls,null,fn,id);b.setAttribute("aria-label",label);
    img(b,key);
    if(caption)add(b,"span",null,label);
    return b;
  }
  function setWallet(){
    const panel=$("wallet");panel.replaceChildren();panel.setAttribute("aria-label",copy.label);
    const held=chapterWallet??{coins:wallet,seeds:seedCount,crops:cropCount};
    if(root.dataset.chapter==="menu")return;
    const cropLabel=chapterWallet?({"pt-BR":"Colheitas",en:"Crops",zh:"收成"})[locale]:copy.crops;
    for(const [key,label,n] of [["coin",copy.coins,held.coins],["seeds",copy.seeds,held.seeds],["carrot",cropLabel,held.crops]]){
      const chip=add(panel,"span","chip");img(chip,key);
      add(chip,"span",null,label+": ");add(chip,"b",null,String(n));
    }
  }
  function show(name,panel="",focus=true){
    if(leaving)return;
    stage=name;overlay=panel;revision++;
    group=groups[name]||group;
    root.dataset.stage=name;root.dataset.panel=panel;
    $("step").textContent=text("step",{n:group,total:11});
    const [title,details]=copy.stages[name];
    $("headline").textContent=title;$("instruction").textContent=details;setWallet();root.replaceChildren();
    const puzzleStage=["cleanMatch","planting","bug","harvesting"].includes(name);
    if(puzzleStage)renderPuzzle();
    else if(["room","place","leave"].includes(name))renderRoom();
    else if(["lost","moves"].includes(name))renderResult();
    else renderFarm();
    if(focus){
      if(puzzleStage)root.querySelector(".tile[tabindex='0']")?.focus({preventScroll:true});
      else root.querySelector(".highlight:not(:disabled)")?.focus({preventScroll:true});
    }
  }
  function renderFarm(){
    const scene=add(root,"div","farm");
    const trees=add(scene,"div","trees");img(trees,"tree","tree one");img(trees,"tree","tree two");
    img(scene,"well","well");img(scene,"pond","pond");
    const farmAction=fn=>overlay?null:fn;
    const house=iconButton(scene,"object house","trainingHouse","house",copy.house,farmAction(stage==="house"?()=>show("house","houseCard"):null));
    if(!house.disabled)highlight(house);
    const dest=bed==="ripe"?copy.ready:bed==="growing"?copy.sprout:copy.emptyBed;
    const plot=iconButton(scene,"object bed","trainingBed","bed",copy.bed+": "+dest,farmAction(
      stage==="bed"?()=>show("seed","seeds"):
      stage==="growing"?()=>show("growing",overlay?"":"growth"):
      stage==="harvest"?()=>startPuzzle("bug"):null),false);
    if(bed!=="empty")img(plot,bed==="growing"?"sprout":"ripe","plant");
    add(plot,"span","bed-label",dest);
    if(!plot.disabled)highlight(plot);
    iconButton(scene,"object bed spare","trainingOtherBed","bed",copy.otherBed,null,false);
    if(!cleared){
      const litter=iconButton(scene,"object litter","trainingClear","rubbish",copy.trash,farmAction(()=>startPuzzle("cleanMatch")));
      if(!litter.disabled)highlight(litter);
    }
    const dock=add(root,"nav","dock");dock.setAttribute("aria-label",copy.farm);
    iconButton(dock,"dock-button","trainingFarmTab","farmIcon",copy.farm,null);
    const bag=iconButton(dock,"dock-button","trainingBagTab","bagIcon",copy.bag,farmAction(stage==="bag"?()=>show("bag","bag"):null));
    const shop=iconButton(dock,"dock-button","trainingShopTab","shopIcon",copy.shop,farmAction(stage==="shop"?()=>show("buy","shop"):null));
    for(const b of [bag,shop])if(!b.disabled)highlight(b);
    if(!overlay&&stage!=="done")return;
    const covering=add(scene,"div","sheet-cover");
    const panel=add(covering,"section","sheet");panel.setAttribute("aria-label",$("headline").textContent);
    if(stage==="done"){
      img(panel,"house","sheet-art");
      action(panel,guideWords.basicEnd,()=>practiceCourse.basicDone(),"trainingResultAction");
      return;
    }
    switch(overlay){
      case "shop":
      case "buyConfirm":
      case "bought":
        img(panel,"seeds","sheet-art");add(panel,"h2",null,copy.seedRoom);
        if(overlay==="shop")action(panel,copy.buy,()=>show("buy","buyConfirm"),"trainingBuy");
        if(overlay==="buyConfirm"){
          add(panel,"p",null,copy.buy);
          action(panel,copy.confirm,()=>{wallet-=5;seedCount=3;show("bought","bought");},"trainingConfirmPurchase");
        }
        if(overlay==="bought")action(panel,copy.back,()=>show("bed"),"trainingShopBack");
        break;
      case "seeds":
        img(panel,"seeds","sheet-art");add(panel,"h2",null,copy.seedRoom+" ×"+seedCount);
        action(panel,copy.plant,()=>startPuzzle("planting"),"trainingPlant");break;
      case "growth": img(panel,"sprout","sheet-art");add(panel,"h2",null,copy.sprout);break;
      case "bag":
      case "item":{
        add(panel,"h2",null,copy.bag);
        const slots=add(panel,"div","inventory");
        const item=iconButton(slots,"bag-slot","trainingCropItem","carrot",copy.tile.carrot,
          overlay==="bag"?()=>show("item","item"):null,false);
        add(item,"b",null,"×"+cropCount);
        if(!item.disabled)highlight(item);
        for(let i=0;i<7;i++)add(slots,"span","bag-slot");
        if(overlay==="item"){add(panel,"p",null,copy.carrotDetail);action(panel,copy.back,()=>show("house"),"trainingInventoryBack");}
        break;
      }
      case "houseCard":
        img(panel,"house","sheet-art");add(panel,"h2",null,copy.house);
        action(panel,copy.enter,()=>show("room"),"trainingEnter");break;
    }
  }
  function renderRoom(){
    const room=add(root,"div","room");
    img(room,"window","room-window");
    const repair=add(room,"div","floor");
    for(let i=0;i<9;i++){
      const works=i===4,enabled=stage==="place"&&works&&!position;
      const slot=button(repair,"floor-tile "+(works?"sound":"")+(i===1||i===6?" cracked":""),null,
        enabled?()=>{position=true;show("place");}:null,works?"trainingFloorSpot":null);
      slot.setAttribute("aria-label",works?copy.spot:copy.blockedSpot);
      if(works&&(position||placed))img(slot,"stove","placed-stove");
      if(enabled)highlight(slot);
    }
    const door=iconButton(room,"object door","trainingDoor","door",copy.back,stage==="leave"?()=>show("done"):null);
    if(!door.disabled)highlight(door);
    const bar=add(root,"div","room-actions");
    if(stage==="room")action(bar,copy.edit,()=>show("place"),"trainingEdit");
    if(stage==="place"){
      const confirm=button(bar,"action",copy.savePlace,position?()=>{placed=true;show("leave");}:null,"trainingPlaceConfirm");
      if(position)highlight(confirm);
    }
  }
  function renderResult(){
    const panel=add(root,"div","result");
    img(panel,stage==="lost"?"bug":stage==="moves"?"carrot":"house","result-art");
    let handled=false;
    const retry=()=>{
      if(handled)return;
      handled=true;startPuzzle(run.name==="bug"?"harvesting":run.name);
    };
    const b=action(panel,run.mode==="harvest"?copy.retry:copy.again,retry,"trainingResultAction");
    bindRetryTouch(b,retry);
  }
  function bindRetryTouch(b,retry){
    let tapped=null;
    // Some mobile browsers suppress the first synthetic click after a board drag.
    // Accept a fresh, stationary touch on the retry button without swallowing keyboard clicks.
    b.addEventListener("pointerdown",e=>{if(e.isPrimary&&e.pointerType==="touch")tapped=[e.pointerId,e.clientX,e.clientY];});
    b.addEventListener("pointercancel",()=>{tapped=null;});
    b.addEventListener("pointerup",e=>{
      if(!tapped||tapped[0]!==e.pointerId)return;
      const [,x,y]=tapped;tapped=null;
      if(Math.hypot(e.clientX-x,e.clientY-y)<12&&b.contains(document.elementFromPoint(e.clientX,e.clientY)))retry();
    });
  }
  function startPuzzle(name){
    const mode=name==="cleanMatch"?"cleanup":name==="planting"?"plant":"harvest";
    const items=name==="cleanMatch"?["stone"]:name==="planting"?plant:name==="bug"?["bug"]:["carrot","carrot"];
    run={name,mode,items,danger:mode==="harvest"?"bug":null,index:0,total:0,moves:name==="planting"?16:10,selection:null,hot:null,active:true,
      guided:true,focus:0,attempt:0,salt:Math.floor(random()*10000000),board:[],matched:[]};
    nextBoard();show(name);
  }
  function target(){return run.items[run.index];}
  function hazard(){return target()===run.danger?null:run.danger;}
  function guidePuzzle(options){
    const items=options.targets??[options.target],mode=options.mode,kinds=puzzleAPI.modes[mode];
    if(!kinds||!items.length||items.some(item=>!kinds.includes(item))||
      (options.danger&&!kinds.includes(options.danger))||typeof options.onWin!=="function")throw Error("Invalid training puzzle");
    const total=options.total??3;
    if(!Number.isInteger(total)||total<3||total>30)throw Error("Invalid training goal");
    run={name:"guidePuzzle",custom:options,mode,items,danger:options.danger??null,index:0,total:0,each:total,progress:0,
      moves:Math.max(10,items.length*6),selection:null,hot:null,active:true,guided:true,focus:0,
      salt:Math.floor(random()*10000000),board:[],matched:[]};
    nextBoard();
    guideStep(0,0,options.title,options.detail);
    stage="guidePuzzle";root.dataset.stage=stage;
    renderPuzzle();root.querySelector(".tile[tabindex='0']")?.focus({preventScroll:true});
  }
  function puzzleLoss(reason){
    if(!run.custom){show(reason==="danger"?"lost":"moves");return;}
    const options=run.custom,danger=run.danger;
    const description=reason==="danger"?guideWords.lossDanger.replace("{name}",tileName(danger)):copy.stages.moves[1];
    guideStep(0,0,reason==="danger"?guideWords.lossTitle:copy.stages.moves[0],description);
    stage="guideLoss";root.dataset.stage=stage;
    const card=guidePanel();
    if(reason==="danger")img(card,danger,"result-art");
    let handled=false;
    const retry=()=>{if(handled)return;handled=true;if(options.onLose)options.onLose();else guidePuzzle(options);};
    const b=action(card,copy.again,retry,"trainingGuideRetry");bindRetryTouch(b,retry);
  }
  function nextBoard(){
    const kind=target(),danger=hazard();
    run.board=puzzleAPI.board(run.mode,kind,++run.salt,danger);
    run.selection=null;run.hot=puzzleAPI.hint(run.board,kind,danger);
    run.matched=[];run.focus=run.hot[0];run.guided=true;
  }
  function refreshPuzzle(){
    if(!$("trainingBoard"))return;
    $("trainingGoalText").textContent=text("goal",{name:tileName(target()),n:run.custom?run.progress:stage==="harvesting"?run.total:0,total:run.custom?run.each:stage==="harvesting"?6:3});
    $("trainingMoves").textContent=text("moves",{n:run.moves});
    $("trainingGoalArt").src=tileArt(target());
    const meter=$("trainingPlantGoals");
    if(meter)Array.from(meter.children).forEach((node,index)=>node.classList.toggle("met",index<run.index));
    boardCells.forEach((cell,i)=>{
      const kind=run.board[i],locked=stage==="bug"&&!run.hot?.includes(i);
      cell.setAttribute("aria-label",tileName(kind));
      cell.setAttribute("aria-pressed",String(i===run.selection));
      cell.setAttribute("aria-disabled",String(locked));
      cell.classList.toggle("selected",i===run.selection);cell.classList.toggle("bug",kind===run.danger);
      cell.classList.toggle("hint",run.guided&&!!run.hot?.includes(i));
      cell.classList.toggle("matched",run.matched.includes(i));
      cell.tabIndex=i===run.focus?0:-1;
      if(cell.firstChild.dataset.kind!==kind){
        cell.firstChild.src=tileArt(kind);cell.firstChild.dataset.kind=kind;
      }
    });
  }
  function status(textValue){const p=$("trainingStatus");if(p)p.textContent=textValue;}
  function renderPuzzle(){
    const card=add(root,"div","puzzle "+(stage==="bug"?"danger-demo":""));
    const info=add(card,"div","puzzle-info");
    const goal=add(info,"div","puzzle-goal");
    img(goal,target()).id="trainingGoalArt";add(goal,"strong").id="trainingGoalText";
    add(info,"span","moves").id="trainingMoves";
    if(stage==="planting"||(run.custom&&run.items.length>1)){
      const goals=add(card,"div","plant-goals");goals.id="trainingPlantGoals";
      for(const key of run.items){const g=add(goals,"span","ingredient");img(g,key);add(g,"span",null,tileName(key));}
    }
    if(run.danger){
      const warn=add(card,"div","warning");img(warn,run.danger);
      add(warn,"span",null,run.danger==="bug"?copy.warning:guideWords.warning.replace("{name}",tileName(run.danger)));
    }
    const board=add(card,"div","board");board.id="trainingBoard";
    board.setAttribute("role","group");board.setAttribute("aria-label",copy.swap);
    boardCells=run.board.map((key,i)=>{
      const cell=button(board,"tile",null,()=>{
        if(noClick)return;
        choose(i);
      });cell.dataset.tile=String(i);img(cell,key);
      return cell;
    });
    board.addEventListener("keydown",boardKey);
    board.addEventListener("pointerdown",e=>{
      const cell=e.target.closest(".tile");
      if(cell&&e.isPrimary&&run.active&&e.button===0)drag={id:e.pointerId,index:Number(cell.dataset.tile),x:e.clientX,y:e.clientY};
    });
    board.addEventListener("pointerup",e=>{
      if(drag?.id!==e.pointerId)return;
      const from=drag;drag=null;
      if(Math.hypot(e.clientX-from.x,e.clientY-from.y)<15)return;
      const cell=document.elementFromPoint(e.clientX,e.clientY)?.closest(".tile");
      if(!cell||!board.contains(cell))return;
      const to=Number(cell.dataset.tile);if(from.index===to)return;
      noClick=true;setTimeout(()=>{noClick=false;},0);
      run.focus=to;play(from.index,to);
    });
    board.addEventListener("pointercancel",()=>{drag=null;});
    const bottom=add(card,"div","puzzle-bottom");
    const feedback=add(bottom,"p",null,copy.swap);feedback.id="trainingStatus";feedback.setAttribute("role","status");
    button(bottom,"hint-button",copy.hint,()=>{
      if(!run.active)return;
      run.hot=puzzleAPI.hint(run.board,target(),hazard());
      run.guided=true;refreshPuzzle();
    },"trainingHint");
    refreshPuzzle();
  }
  function boardKey(event){
    const from=Number(event.target.dataset.tile),size=puzzleAPI.size;
    const to={ArrowLeft:from%size?from-1:from,ArrowRight:from%size<size-1?from+1:from,
      ArrowUp:from-size,ArrowDown:from+size}[event.key];
    if(!Number.isInteger(from)||to===undefined)return;
    event.preventDefault();if(!boardCells[to])return;
    run.focus=to;refreshPuzzle();boardCells[to].focus();
  }
  function choose(index){
    if(!run.active)return;
    if(stage==="bug"&&!run.hot.includes(index)){status(copy.hintOnly);return;}
    const previous=run.selection;run.focus=index;
    if(previous===null||previous===index){
      run.selection=previous===index?null:index;refreshPuzzle();return;
    }
    if(!puzzleAPI.adjacent(previous,index)){
      run.selection=index;refreshPuzzle();status(copy.near);return;
    }
    play(previous,index);
  }
  async function play(a,b){
    if(!run.active)return;
    if(stage==="bug"&&![a,b].every(i=>run.hot.includes(i))){status(copy.hintOnly);return;}
    if(!puzzleAPI.adjacent(a,b)){status(copy.near);return;}
    let result=puzzleAPI.swap(run.board,a,b);
    run.selection=null;
    if(!result){refreshPuzzle();status(copy.invalid);return;}
    run.active=false;run.moves--;run.guided=false;
    const active=run,version=revision;
    const continuing=()=>!leaving&&run===active&&revision===version;
    let earned=0,rounds=0;
    while(result?.matched.length){
      run.board=result.next;run.matched=result.matched;refreshPuzzle();
      const types=result.matched.map(i=>run.board[i]);
      if(run.danger&&types.includes(run.danger)){
        await delay(reduce.matches?60:320);if(continuing())puzzleLoss("danger");return;
      }
      earned+=types.filter(key=>key===target()).length;
      await delay(reduce.matches?40:160);if(!continuing())return;
      const next=puzzleAPI.fall(run.board,result.matched,run.mode,random,run.danger);
      const matched=[...puzzleAPI.scan(next).keys()];
      result=matched.length&&++rounds<10?{next,matched}:null;run.board=next;run.matched=[];
    }
    if(run.custom){
      run.progress=Math.min(run.each,run.progress+earned);
      if(run.progress>=run.each){
        if(run.index===run.items.length-1){run.custom.onWin();return;}
        run.index++;run.progress=0;nextBoard();status(copy.good);
      }else{
        const hint=puzzleAPI.hint(run.board,target(),hazard());
        if(hint){run.hot=hint;status(earned?copy.good:copy.otherMatch);}
        else{nextBoard();status(copy.reshuffle);}
      }
      if(run.moves<=0){puzzleLoss("moves");return;}
      run.active=true;refreshPuzzle();
      if(document.activeElement?.classList.contains("tile"))boardCells[run.focus]?.focus({preventScroll:true});
      return;
    }
    if(earned){
      run.total+=earned;
      const goal=run.name==="harvesting"?6:3;
      if(run.name==="harvesting"?run.total>=goal:run.index===run.items.length-1){
        if(run.name==="cleanMatch"){cleared=true;show("shop");return;}
        if(run.name==="planting"){
          seedCount--;bed="growing";show("growing");
          setTimeout(()=>{if(!leaving&&stage==="growing"){bed="ripe";show("harvest");}},2450);
          return;
        }
        bed="empty";cropCount=6;show("bag");return;
      }
      run.index++;nextBoard();status(copy.good);
    }else{
      const hint=puzzleAPI.hint(run.board,target(),hazard());
      if(!hint){nextBoard();status(copy.reshuffle);}
      else{run.hot=hint;status(copy.otherMatch);}
    }
    if(run.moves<=0){show("moves");return;}
    run.active=true;refreshPuzzle();
    if(document.activeElement?.classList.contains("tile"))boardCells[run.focus]?.focus({preventScroll:true});
  }
  function guideStep(n,total,title,detail){
    stage="guide";overlay="";revision++;root.dataset.stage=stage;root.dataset.panel="";
    root.replaceChildren();
    if(n&&total)$("step").textContent=text("step",{n,total});
    else if(root.dataset.chapter==="menu")$("step").textContent=guideWords.book;
    $("headline").textContent=title;$("instruction").textContent=detail;
    setWallet();
  }
  function guideScene(type="farm"){
    const scene=add(root,"div",type==="room"?"room":"farm");
    if(type==="room")img(scene,"window","room-window");
    else{
      img(scene,"tree","tree one");img(scene,"tree","tree two");img(scene,"pond","pond");
    }
    return scene;
  }
  function guideObject(parent,{id,asset,label,x,y,w,action:use}){
    const b=iconButton(parent,"object guide-object",id,asset,label,use);
    b.style.left=x+"%";b.style.top=y+"%";b.style.width=w+"%";
    if(use)highlight(b);
    return b;
  }
  function guideDock(handlers={}){
    const dock=add(root,"nav","dock guide-dock");dock.setAttribute("aria-label",copy.farm);
    const tabs=[
      ["farm","trainingFarmTab","farmIcon",copy.farm],["bag","trainingBagTab","bagIcon",guideWords.bag],
      ["shop","trainingShopTab","shopIcon",guideWords.shop],["missions","trainingMissionsTab","ui-painted/star.webp",guideWords.missions],
      ["more","trainingMoreTab","",guideWords.more]
    ];
    if(handlers.settings)tabs.push(["settings","trainingSettingsTab","ui-painted/settings.webp",guideWords.settings]);
    for(const [name,id,icon,label] of tabs){
      const fn=handlers[name];
      const b=icon?iconButton(dock,"dock-button",id,icon,label,fn):
        button(dock,"dock-button","…",fn,id);
      b.setAttribute("aria-label",label);
      if(fn)highlight(b);
    }
    return dock;
  }
  function guidePanel(title){
    const card=add(root,"section","guide-panel");
    if(title)add(card,"h2",null,title);
    return card;
  }
  function guideSheet(scene,title){
    const wrap=add(scene,"div","sheet-cover");
    const card=add(wrap,"section","sheet guide-sheet");
    if(title)add(card,"h2",null,title);
    return card;
  }
  function resetChapter(){
    chapterWallet=null;run=null;drag=null;revision++;
    $("step").textContent="";
    $("step").removeAttribute("data-current");
  }
  function startBasic(){
    wallet=25;seedCount=0;cropCount=0;bed="empty";cleared=false;group=1;position=false;placed=false;
    show("cleanup","",false);
  }
  function later(fn,ms){
    const view=revision;return setTimeout(()=>{if(!leaving&&revision===view)fn();},ms);
  }
  function exit(outcome){
    if(leaving)return;
    leaving=true;
    if(window.parent!==window)window.parent.postMessage({type:"littlefarm-training",outcome},"*");
    else location.assign("../");
  }
  $("trainingLabel").textContent=copy.label;$("private").textContent=copy.private;$("skip").textContent=copy.skip;
  $("skip").onclick=()=>exit("skip");
  addEventListener("keydown",event=>{
    if(event.key==="Escape"){event.preventDefault();exit("skip");}
  });
  practiceCourse=createFarmTrainingCourse({locale,copy,root,step:guideStep,scene:guideScene,add,img,action,button,
    object:guideObject,dock:guideDock,panel:guidePanel,sheet:guideSheet,later,play:guidePuzzle,exit,startBasic,reset:resetChapter,
    wallet(held){chapterWallet={coins:0,seeds:0,crops:0,...held};setWallet();}
  });
  if(new URLSearchParams(location.search).get("start")==="basic")practiceCourse.startFull();
  else practiceCourse.home();
  if(window.parent!==window)window.parent.postMessage({type:"littlefarm-training",outcome:"ready"},"*");
})();
