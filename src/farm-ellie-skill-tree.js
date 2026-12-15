/* Skill branches are revealed from the player’s saved Ellie abilities. */
const FarmEllieSkillTree=(()=>{
  const nodes=Object.freeze([
    {id:"ellie",parent:null,x:0,y:0,branch:"farm"},
    {id:"cook",parent:"ellie",x:-88,y:0,branch:"cooking",price:FARM_ELLIE_COOK_PRICE,buy:"farmEllieCookBuy",toggle:["farmEllieCookPause","farmEllieCookStart"]},
    {id:"worms",parent:"ellie",x:88,y:-55,branch:"farm",price:FARM_ELLIE_WORM_PRICE,level:FARM_FISHING_MIN_LEVEL,buy:"farmEllieWormBuy",toggle:["farmEllieWormToggle","farmEllieWormToggle"]},
    {id:"fish",parent:"ellie",x:88,y:55,branch:"animals",price:FARM_ELLIE_FISHING_PRICE,level:FARM_FISHING_MIN_LEVEL,buy:"farmEllieFishBuy",toggle:["farmEllieFishToggle","farmEllieFishToggle"]},
    {id:"mill",parent:"ellie",x:-88,y:76,branch:"farm",price:FARM_ELLIE_MILL_PRICE,level:POULTRY_BUILDINGS.mill.level,buy:"farmEllieMillBuy",toggle:["farmEllieMillToggle","farmEllieMillToggle"]},
    {id:"sew",parent:"ellie",x:0,y:-86,branch:"farm",price:1500,buy:"farmEllieSewBuy"},
    {id:"cookAfk",parent:"cook",x:-184,y:-55,branch:"cooking",price:FARM_ELLIE_AFK_PRICE,buy:"farmEllieAfkBuy",afk:true},
    {id:"wormsAfk",parent:"worms",x:184,y:-109,branch:"farm",price:FARM_ELLIE_WORM_AFK_PRICE,buy:"farmEllieWormAfkBuy",afk:true},
    {id:"fishAfk",parent:"fish",x:184,y:109,branch:"animals",price:FARM_ELLIE_FISH_AFK_PRICE,buy:"farmEllieFishAfkBuy",afk:true},
    {id:"millAfk",parent:"mill",x:-184,y:131,branch:"farm",price:FARM_ELLIE_MILL_AFK_PRICE,buy:"farmEllieMillAfkBuy",afk:true}
  ].map(Object.freeze));
  function view(state,level){
    const cook=state?.ellieCooking?.unlocked===true?state.ellieCooking:null;
    const worms=typeof state?.poultry?.wormRaising?.enabled==="boolean"?state.poultry.wormRaising:null;
    const fish=typeof state?.poultry?.fishing?.enabled==="boolean"?state.poultry.fishing:null;
    const mill=typeof state?.poultry?.milling?.enabled==="boolean"?state.poultry.milling:null;
    const sew=state?.poultry?.wardrobe?.ellieSewing===true?{enabled:true}:null;
    const modes={cook,worms,fish,mill,sew,millAfk:mill?.afk===true?mill:null,cookAfk:cook?.afk===true?cook:null,wormsAfk:worms?.afk===true?worms:null,fishAfk:fish?.afk===true?fish:null};
    return nodes.filter(node=>!node.afk||!!modes[node.parent]).map(node=>({...node,
      owned:node.id==="ellie"||!!modes[node.id],
      active:node.id==="ellie"||modes[node.id]?.enabled===true,
      locked:!modes[node.id]&&level<(node.level||1)
    }));
  }
  return Object.freeze({view,total:nodes.length-1});
})();
const FARM_ELLIE_TREE_COPY={
  "pt-BR":{
    board:"Árvore de habilidades da Ellie",intro:"Arraste o mapa e toque em um nó. Algumas habilidades têm uma versão AFK.",center:"Voltar para Ellie",
    origin:"Ajudas da Ellie",originInfo:"Escolha um ramo para ensinar a Ellie a cozinhar, criar minhocas, pescar, usar a moenda ou costurar.",
    coins:"Suas moedas",progress:"Habilidades aprendidas",status:"Estado",price:"Custo",learn:"Aprender",toggleOn:"Retomar",toggleOff:"Pausar",
    owned:"Aprendida",paused:"Pausada",active:"Ativa",available:"Disponível",locked:"Libera no nível {n}",missing:"Faltam {n} moedas.",
    saved:"Habilidade aprendida!",revealed:"Novo nó disponível: {name}.",changed:"Não foi possível salvar. Nenhuma moeda foi gasta.",afkPaused:"A pausa da habilidade principal também vale para o modo AFK.",
    sew:"Costureira",sewDetail:"Quando você inicia uma roupa na máquina dentro de casa, Ellie se senta e costura até terminar.",
    short:{sew:"Costureira",cook:"Cozinha",worms:"Minhocas",fish:"Pesca",cookAfk:"Cozinha AFK",wormsAfk:"Minhocas AFK",fishAfk:"Pesca AFK",mill:"Moedora",millAfk:"Moedora AFK"}
  },
  en:{
    board:"Ellie’s skill tree",intro:"Drag the map and tap a node. Some skills have an AFK version.",center:"Back to Ellie",
    origin:"Ellie’s help",originInfo:"Choose a branch to teach Ellie to cook, raise worms, fish, use the mill or sew.",
    coins:"Your coins",progress:"Skills learned",status:"Status",price:"Cost",learn:"Learn",toggleOn:"Resume",toggleOff:"Pause",
    owned:"Learned",paused:"Paused",active:"Active",available:"Available",locked:"Unlocks at level {n}",missing:"You need {n} more coins.",
    saved:"Skill learned!",revealed:"New node available: {name}.",changed:"Could not save. No coins were spent.",afkPaused:"Pausing the main skill also pauses its AFK version.",
    sew:"Seamstress",sewDetail:"When you start an outfit at the machine inside the house, Ellie sits and sews until the outfit is ready.",
    short:{sew:"Sewing",cook:"Cooking",worms:"Worms",fish:"Fishing",cookAfk:"AFK cooking",wormsAfk:"AFK worms",fishAfk:"AFK fishing",mill:"Milling",millAfk:"AFK milling"}
  },
  zh:{
    board:"艾莉的技能树",intro:"拖动地图并选择节点。部分技能有离线版本。",center:"回到艾莉",
    origin:"艾莉的帮助",originInfo:"选择分支，教艾莉烹饪、养蚯蚓、钓鱼、使用磨坊或缝纫。",
    coins:"你的金币",progress:"已学习技能",status:"状态",price:"费用",learn:"学习",toggleOn:"恢复",toggleOff:"暂停",
    owned:"已学会",paused:"已暂停",active:"已启用",available:"可学习",locked:"{n} 级解锁",missing:"还差 {n} 金币。",
    saved:"技能已学会！",revealed:"新节点已解锁：{name}。",changed:"保存失败，未花费金币。",afkPaused:"暂停基础技能也会暂停其离线版本。",
    sew:"缝纫师",sewDetail:"在屋里的缝纫机开始制作衣服后，艾莉会坐下来缝纫，直到衣服制作完成。",
    short:{sew:"缝纫",cook:"烹饪",worms:"养蚯蚓",fish:"钓鱼",cookAfk:"离线烹饪",wormsAfk:"离线养殖",fishAfk:"离线钓鱼",mill:"磨坊",millAfk:"离线磨坊"}
  },
    es: {
      "board": "Árbol de habilidades de Ellie",
      "intro": "Arrastra el mapa y toca un nodo. Algunas habilidades funcionan sin conexión.",
      "center": "Volver a Ellie",
      "origin": "Ayuda de Ellie",
      "originInfo": "Elige una rama para enseñarle a cocinar, criar lombrices, pescar, usar el molino o coser.",
      "coins": "Tus monedas",
      "progress": "Habilidades aprendidas",
      "status": "Estado",
      "price": "Costo",
      "learn": "Aprender",
      "toggleOn": "Reanudar",
      "toggleOff": "Pausar",
      "owned": "Aprendida",
      "paused": "En pausa",
      "active": "Activa",
      "available": "Disponible",
      "locked": "Disponible en el nivel {n}",
      "missing": "Te faltan {n} monedas.",
      "saved": "¡Habilidad aprendida!",
      "revealed": "Nuevo nodo disponible: {name}.",
      "changed": "No se pudo guardar. No se gastaron monedas.",
      "afkPaused": "Pausar la habilidad principal también pausa su versión sin conexión.",
      "sew": "Costurera",
      "sewDetail": "Cuando empiezas una prenda en la máquina de casa, Ellie se sienta a coser hasta terminarla.",
      "short": {
        "sew": "Costura",
        "cook": "Cocina",
        "worms": "Lombrices",
        "fish": "Pesca",
        "cookAfk": "Cocina sin conexión",
        "wormsAfk": "Cría sin conexión",
        "fishAfk": "Pesca sin conexión",
        "mill": "Molino",
        "millAfk": "Molino sin conexión"
      }
    },
    ja: {
      "board": "エリーのスキルツリー",
      "intro": "マップをドラッグして、ノードをタップしてください。一部のスキルはオフラインでも使えます。",
      "center": "エリーに戻る",
      "origin": "エリーのお手伝い",
      "originInfo": "枝を選んで、料理、ミミズ飼育、釣り、風車小屋での加工、裁縫を教えましょう。",
      "coins": "所持コイン",
      "progress": "習得済みスキル",
      "status": "状態",
      "price": "費用",
      "learn": "習得",
      "toggleOn": "再開",
      "toggleOff": "一時停止",
      "owned": "習得済み",
      "paused": "一時停止中",
      "active": "有効",
      "available": "習得可能",
      "locked": "レベル{n}で解放",
      "missing": "あと{n}コイン必要です。",
      "saved": "スキルを習得しました！",
      "revealed": "新しいノードが解放されました：{name}。",
      "changed": "保存できませんでした。コインは消費されていません。",
      "afkPaused": "基本スキルを一時停止すると、オフライン版も停止します。",
      "sew": "仕立て屋",
      "sewDetail": "家のミシンで服作りを始めると、エリーが座って完成まで縫い続けます。",
      "short": {
        "sew": "裁縫",
        "cook": "料理",
        "worms": "ミミズ",
        "fish": "釣り",
        "cookAfk": "オフライン料理",
        "wormsAfk": "オフライン飼育",
        "fishAfk": "オフライン釣り",
        "mill": "風車小屋",
        "millAfk": "オフライン加工"
      }
    }
};
function mountEllieSkillTree(panel,{host,portrait}){
  const strings=()=>FARM_ELLIE_TREE_COPY[language]||FARM_ELLIE_TREE_COPY["pt-BR"];
  const text=(key,values={})=>strings()[key].replace(/\{(\w+)\}/g,(_,k)=>values[k]??"");
  const add=(parent,tag,cls,value)=>{
    const el=document.createElement(tag);
    if(cls)el.className=cls;
    if(value!==undefined)el.textContent=value;
    parent.append(el);return el;
  };
  const image=(parent,src)=>{
    const art=add(parent,"img");art.alt="";art.draggable=false;art.src=src;return art;
  };
  const button=(parent,cls,action)=>{
    const el=add(parent,"button",cls);el.type="button";
    if(action)el.addEventListener("click",action);
    return el;
  };
  function descriptors(id){
    const data={
      ellie:[text("origin"),text("originInfo"),portrait()],
      cook:[ellieCookText("title"),ellieCookText("intro")+" "+ellieCookText("help"),FARM_COOKING_ASSETS.fire],
      cookAfk:[ellieCookText("afk"),ellieCookText("afkHelp"),FARM_COOKING_ASSETS.fire],
      worms:[ellieGatherText("worm"),ellieGatherText("intro"),FARM_WORM_FARM_ART],
      wormsAfk:[ellieGatherText("wormAfk"),ellieGatherText("wormAway"),FARM_WORM_FARM_ART],
      fish:[farmFishingText("ellie"),farmFishingText("blurb"),fishMatchArt("fish-hook")],
      fishAfk:[ellieGatherText("fishAfk"),ellieGatherText("fishAway"),fishMatchArt("fish-hook")],
      mill:[ellieMillText("mill"),ellieMillText("intro"),livestockArt("mill")],
      sew:[text("sew"),text("sewDetail"),"assets/farm-interior/sewing-machine.webp"],
      millAfk:[ellieMillText("afk"),ellieMillText("away"),livestockArt("mill")]
    };
    return data[id];
  }
  const header=add(panel,"header","ellie-tree-top");
  const headerTitle=add(header,"strong");
  const money=add(header,"div","farm-skill-balance");
  image(money,farmSpriteData.coin);
  const moneyLabel=add(money,"span"),balance=add(money,"strong");
  const map=add(panel,"section","farm-skill-map ellie-tree-map");
  const toolbar=add(map,"div","farm-skill-toolbar");
  const intro=add(toolbar,"p","farm-skill-intro");
  const home=button(toolbar,"farm-skill-center",centerBoard);image(home,farmSpriteData.home);
  const viewport=add(map,"div","farm-skill-board-viewport");viewport.tabIndex=0;viewport.setAttribute("role","region");
  const board=add(viewport,"div","farm-skill-board");
  const detail=add(panel,"section","farm-skill-detail");
  const title=add(detail,"h3","farm-skill-name");title.tabIndex=-1;
  const info=add(detail,"p","farm-skill-description");
  const stats=add(detail,"div","farm-skill-stats");
  const actions=add(detail,"div","farm-skill-actions");
  const hint=add(detail,"p","farm-skill-hint");hint.setAttribute("role","status");

  const width=530,height=406,ox=265,oy=203,svgNS="http://www.w3.org/2000/svg";
  board.style.width=width+"px";board.style.height=height+"px";
  board.style.setProperty("--farm-skill-grid","44px");
  const stopPan=mountFarmSkillBoardPan(viewport,{host,active:()=>host.open&&!panel.hidden,centerBoard,stepSize:72});
  let visible=new Map(),selected="ellie",boardKey="",detailKey="";
  function centerBoard(){
    stopPan();
    viewport.scrollTo(ox-viewport.clientWidth/2,oy-viewport.clientHeight/2);
  }
  function label(node){
    if(node.locked)return text("locked",{n:node.level});
    return !node.owned?text("available"):node.active?text("active"):text("paused");
  }
  function drawBoard(){
    const focus=document.activeElement?.dataset?.ellieSkill;
    const svg=document.createElementNS(svgNS,"svg");
    svg.setAttribute("viewBox","0 0 "+width+" "+height);svg.setAttribute("aria-hidden","true");
    board.replaceChildren(svg);
    for(const node of visible.values()){
      if(!node.parent)continue;
      const from=visible.get(node.parent),to=node;
      const x1=ox+from.x,y1=oy+from.y,x2=ox+to.x,y2=oy+to.y;
      const corner=(x1+x2)/2;
      const path=document.createElementNS(svgNS,"path");
      path.dataset.ellieEdge=node.id;path.setAttribute("d","M"+x1+" "+y1+" H"+corner+" L"+(corner+(x2-x1)*.18)+" "+y2+" H"+x2);
      path.classList.toggle("grown",node.owned);svg.append(path);
    }
    for(const node of visible.values()){
      const [name,,src]=descriptors(node.id),el=button(board,"farm-skill-node",()=>select(node.id));
      el.dataset.ellieSkill=node.id;el.dataset.branch=node.branch;
      el.style.left=ox+node.x+"px";el.style.top=oy+node.y+"px";
      el.classList.toggle("map-origin",node.id==="ellie");
      el.classList.toggle("unlocked",node.owned);
      el.classList.toggle("ellie-tree-level-locked",node.locked);
      el.setAttribute("aria-label",name+(node.id==="ellie"?"":" · "+label(node)));
      image(el,src);
      add(el,"span","farm-skill-label",strings().short[node.id]||"Ellie");
      if(node.id!=="ellie"&&(node.owned||node.locked||node.afk))
        add(el,"b","farm-skill-level",node.owned?(node.active?"✓":"Ⅱ"):node.locked?String(node.level):"AFK");
      if(focus===node.id)el.focus({preventScroll:true});
    }
    syncSelected();
  }
  function syncSelected(){
    for(const el of board.querySelectorAll("[data-ellie-skill]"))
      el.setAttribute("aria-pressed",String(el.dataset.ellieSkill===selected));
    for(const path of board.querySelectorAll("[data-ellie-edge]"))
      path.classList.toggle("chosen",path.dataset.ellieEdge===selected);
  }
  function select(id){
    if(!visible.has(id))return;
    selected=id;syncSelected();drawDetail();
  }
  function effectStatus(id){
    if(id==="cook"){
      if(!hasFarmCampfire())return ellieCookText("noFire");
      const job=farmState.cookingJob;
      if(ellieOwnsCookingJob(job))return ellieCookText(Date.now()<job.readyAt?"cooking":"ready",{name:farmCookingName(job.id)});
      if(job)return ellieCookText("busy");
      if(!FARM_ELLIE_COOK_RECIPES.some(recipe=>recipe.level<=levelFromXp(farmState.xp)))return ellieCookText("noRecipes");
      if(ellieCampfireBlocked)return ellieCookText("blocked");
      if(!bestEllieCookingRecipe())return ellieCookText("missing");
    }else if(id==="mill"||id==="millAfk")return ellieMillStatus();
    else if(id==="worms"){
      if(!poultryOwned("wormFarm"))return ellieGatherText("noBuilding");
      if(!farmState.poultry.wormJob&&inventoryStock("worm","worm")>0)return ellieGatherText("stocked");
    }
    return "";
  }
  function runPurchase(id){
    if(id==="cook")return purchaseEllieCooking();
    if(id==="cookAfk")return purchaseEllieAfk();
    if(id==="worms")return setEllieWormRaising(true);
    if(id==="wormsAfk")return purchaseEllieGatherAfk("wormRaising");
    if(id==="fish")return setEllieFishing(true);
    if(id==="fishAfk")return purchaseEllieGatherAfk("fishing");
    if(id==="mill")return setEllieMilling(true);
    if(id==="millAfk")return purchaseEllieMillAfk();
    if(id==="sew")return typeof purchaseEllieSewing==="function"&&purchaseEllieSewing()==="ok";
    return false;
  }
  function runToggle(node){
    if(node.id==="cook")return setEllieCookingEnabled(!node.active);
    if(node.id==="worms")return setEllieWormRaising(!node.active);
    if(node.id==="fish")return setEllieFishing(!node.active);
    if(node.id==="mill")return setEllieMilling(!node.active);
    return false;
  }
  function actionFinished(ok,purchase){
    render();
    const node=visible.get(selected);
    const child=ok&&purchase?[...visible.values()].find(other=>other.parent===node.id&&other.afk&&!other.owned):null;
    if(child){
      stopPan();
      viewport.scrollTo(ox+(node.x+child.x)/2-viewport.clientWidth/2,oy+(node.y+child.y)/2-viewport.clientHeight/2);
    }
    drawDetail(ok?(child?text("revealed",{name:descriptors(child.id)[0]}):purchase?text("saved"):label(node)):text("changed"));
    title.focus({preventScroll:true});
  }
  function describeDetailKey(node){
    return JSON.stringify([boardKey,selected,farmState.coins,node.active?effectStatus(selected):""]);
  }
  function drawDetail(message=""){
    const node=visible.get(selected);if(!node)return;
    detailKey=describeDetailKey(node);
    const [name,description]=descriptors(node.id);
    title.textContent=name;info.textContent=description;stats.replaceChildren();actions.replaceChildren();hint.textContent=message;
    const field=(name,value)=>{
      const card=add(stats,"div","farm-skill-stat");
      add(card,"span",null,name);add(card,"b",null,value);
    };
    if(node.id==="ellie"){
      const n=[...visible.values()].filter(n=>n.id!=="ellie"&&n.owned).length;
      field(text("progress"),farmQuantity(n)+" / "+FarmEllieSkillTree.total);return;
    }
    field(text("status"),label(node));
    if(!node.owned)field(text("price"),farmQuantity(node.price));
    if(node.locked){if(!message)hint.textContent=label(node);return;}
    if(node.owned){
      if(!message){
        if(node.afk&&!node.active)hint.textContent=text("afkPaused");
        else if(!node.afk&&node.active)hint.textContent=effectStatus(node.id);
      }
      if(node.toggle){
        const toggle=button(actions,"",()=>actionFinished(runToggle(node),false));
        toggle.id=node.toggle[node.active?0:1];toggle.textContent=text(node.active?"toggleOff":"toggleOn");
      }
      return;
    }
    const short=Math.max(0,node.price-farmState.coins);
    const buy=button(actions,"");buy.id=node.buy;buy.disabled=short>0;
    add(buy,"span",null,text("learn"));image(buy,farmSpriteData.coin);add(buy,"b",null,farmQuantity(node.price));
    if(!message&&short)hint.textContent=text("missing",{n:farmQuantity(short)});
    bindFarmShopPurchase(buy,{item:name,price:node.price},()=>actionFinished(runPurchase(node.id),true));
  }
  function render(force=false){
    // The purchase confirmation validates the exact originating button.
    // Keep it connected across background diary refreshes until confirmation closes.
    if(document.getElementById("farmShopPurchase")?.open)return;
    visible=new Map(FarmEllieSkillTree.view(farmState,levelFromXp(farmState.xp)).map(node=>[node.id,node]));
    const opened=force&&board.offsetParent!==null;
    if(opened||!visible.has(selected))selected="ellie";
    const nextBoard=JSON.stringify([language,portrait(),[...visible.values()].map(n=>[n.id,n.owned,n.active,n.locked])]);
    if(force||nextBoard!==boardKey){
      boardKey=nextBoard;headerTitle.textContent=text("board");moneyLabel.textContent=text("coins");
      intro.textContent=text("intro");home.title=text("center");home.setAttribute("aria-label",home.title);
      viewport.setAttribute("aria-label",text("board"));drawBoard();
    }
    balance.textContent=farmQuantity(farmState.coins);
    const selectedNode=visible.get(selected);
    if(force||describeDetailKey(selectedNode)!==detailKey)drawDetail();
    if(opened)centerBoard();
  }
  return {render,stopPan};
}
