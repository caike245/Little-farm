/* Isolated lesson: no game state, account data, ranking requests or persistence. */
FarmTrainingChapters.farm=function(api){
  "use strict";
  const local={
    "pt-BR":{
      titles:["Abra as missões","Entregue as cenouras","Resgate a missão diária","Conheça as missões da conta","Abra o ranking","Visite a fazenda vizinha","Segure a árvore para editar","Mova a árvore e salve","Escolha o nome do jogador"],
      hints:["Toque em Missões no menu da fazenda.","A diária de treino pede 2 cenouras. Confira a quantidade e confirme a entrega. As diárias mudam às 21h de Brasília.","A recompensa não entra sozinha. Resgate para receber moedas de treino.","Troque para Da conta e resgate a meta de treino já concluída. Essas missões não reiniciam todo dia.","Toque em Mais, depois em Ranking. O ícone de olho abre a fazenda de outro jogador.","Nesta visita você pode olhar a fazenda, mas não pode editar nem colher. Volte para a sua fazenda de treino.","Pressione e segure a árvore destacada até abrir o editor. No jogo, dá também para abrir o editor pelas Configurações.","Arraste a árvore para o espaço verde ou toque nele. A área vermelha está ocupada pelo poço. Depois confirme a mudança.","Abra Configurações para testar a troca de nome. A primeira é grátis e as seguintes custam 10.000 moedas. Você também pode manter o nome."],
      daily:"Diárias",account:"Da conta",missions:"Missões",delivery:"Entregar 2 cenouras",selectCarrot:"Selecionar 2 cenouras do estoque",deliver:"Confirmar entrega",deliveryCheck:"Serão usadas 2 cenouras de treino.",claim:"Resgatar 40 moedas",accountGoal:"Faça sua primeira entrega",accountClaim:"Resgatar 25 moedas",more:"Mais opções",ranking:"Ranking",rankKind:"Nível",neighbor:"Luana da Fazenda",visit:"Visitar fazenda de Luana",readonly:"Somente visita",back:"Voltar à fazenda",house:"Casa da fazenda",well:"Poço",tree:"Árvore",trainingTree:"Árvore de treino",placed:"Posição escolhida. Toque em Salvar cenário para confirmar.",blocked:"O poço ocupa este espaço. Escolha a área verde.",valid:"Espaço livre para a árvore",invalid:"Área ocupada pelo poço",save:"Salvar cenário",settings:"Configurações",change:"Alterar nome",nickname:"Nome de treino",confirmName:"Confirmar troca grátis",invalidName:"Escolha um nome de 2 a 28 caracteres diferente do atual.",keep:"Manter meu nome",end:"Concluir este treino",done:"Treino concluído!",doneBody:"Você praticou missões, visita pelo ranking e edição de cenário. A sua fazenda, o saldo e o nome real continuam como estavam.",current:"Nome atual",afterName:"Uma próxima troca custaria 10.000 moedas no jogo.",carrots:"Cenouras prontas na fazenda visitada"
    },
    en:{
      titles:["Open Missions","Deliver the carrots","Claim the daily reward","Explore account missions","Open the rankings","Visit a neighbor’s farm","Hold the tree to edit","Move the tree and save","Choose a player name"],
      hints:["Tap Missions in the farm menu.","This practice daily mission needs 2 carrots. Check the quantity and confirm delivery. Daily missions reset at 21:00 Brasília time.","Claim the reward to receive practice coins. It isn’t collected automatically.","Switch to Account and claim the completed practice milestone. These missions don’t reset daily.","Tap More, then Rankings. The eye icon opens another player’s farm.","You can view this farm, but you can’t edit or harvest. Return to your practice farm.","Press and hold the outlined tree to open the editor. In the game, you can also open it through Settings.","Drag the tree to the green spot, or tap the spot. The red area is occupied by the well. Then confirm the change.","Open Settings to try changing your name. The first change is free; later ones cost 10,000 coins. You can also keep your name."],
      daily:"Daily",account:"Account",missions:"Missions",delivery:"Deliver 2 carrots",selectCarrot:"Select 2 carrots from stock",deliver:"Confirm delivery",deliveryCheck:"This uses 2 practice carrots.",claim:"Claim 40 coins",accountGoal:"Make your first delivery",accountClaim:"Claim 25 coins",more:"More options",ranking:"Rankings",rankKind:"Level",neighbor:"Farmer Luana",visit:"Visit Luana’s farm",readonly:"Visit only",back:"Back to the farm",house:"Farmhouse",well:"Well",tree:"Tree",trainingTree:"Practice tree",placed:"Position selected. Tap Save layout to confirm.",blocked:"The well occupies this space. Choose the green area.",valid:"Free space for the tree",invalid:"Occupied by the well",save:"Save layout",settings:"Settings",change:"Change name",nickname:"Practice name",confirmName:"Confirm free change",invalidName:"Choose a different name, 2 to 28 characters long.",keep:"Keep my name",end:"Finish this lesson",done:"Practice complete!",doneBody:"You practiced missions, a ranking visit and farm editing. Your real farm, balance and name were not changed.",current:"Current name",afterName:"Your next change would cost 10,000 coins in the game.",carrots:"Ready carrots on the farm you’re visiting"
    },
    zh:{
      titles:["打开任务","交付胡萝卜","领取每日奖励","查看账号任务","打开排行榜","访问邻居农场","长按树木进入编辑","移动树木并保存","选择玩家名字"],
      hints:["点按农场菜单中的任务。","练习每日任务需要 2 根胡萝卜。核对数量后确认交付。每日任务在巴西利亚时间 21:00 刷新。","奖励不会自动入账。请领取练习金币。","切换至账号并领取已完成的练习奖励。账号任务不会每天重置。","打开更多，再点排行榜。眼睛图标可访问其他玩家的农场。","可浏览邻居农场，但不能编辑或收获。请返回练习农场。","长按标记的树木以打开编辑器，正式游戏里也能从设置进入编辑。","将树拖到绿色位置，或点按该位置。红色区域被水井占用。然后确认修改。","打开设置练习改名。第一次免费，以后需要 10,000 金币。也可以保留原名。"],
      daily:"每日",account:"账号",missions:"任务",delivery:"交付 2 根胡萝卜",selectCarrot:"从库存选择 2 根胡萝卜",deliver:"确认交付",deliveryCheck:"将使用 2 根练习胡萝卜。",claim:"领取 40 金币",accountGoal:"完成首次交付",accountClaim:"领取 25 金币",more:"更多选项",ranking:"排行榜",rankKind:"等级",neighbor:"露安娜农场",visit:"访问露安娜的农场",readonly:"只可参观",back:"返回农场",house:"农舍",well:"水井",tree:"树木",trainingTree:"练习树木",placed:"已选择位置，点按保存布局确认。",blocked:"水井占用了此区域，请选择绿色区域。",valid:"可放置树木的空位",invalid:"水井占用区域",save:"保存布局",settings:"设置",change:"更改名字",nickname:"练习名字",confirmName:"确认免费修改",invalidName:"请选择不同的名字，长度为 2 到 28 个字符。",keep:"保留名字",end:"完成本节练习",done:"练习完成！",doneBody:"你练习了任务、排行榜访问和农场编辑。实际农场、余额和名字均未更改。",current:"当前名字",afterName:"游戏中下一次改名需要 10,000 金币。",carrots:"邻居农场中成熟的胡萝卜"
    }
  };
  const t=local[api.locale]||local["pt-BR"];
  const art={tree:"farm-painted/tree-pine.png",well:"farm-painted/well.png",house:"house-upgrades/stage-02.webp",coop:"farm-poultry/coop.webp",bed:"crops/bed-raised.webp",carrot:"field-crops/carrot-ready.webp",raw:"game-sprites/crops/carrot.webp"};
  const source={x:15,y:22,w:25},dest={x:65,y:56,w:25},well={x:40,y:46,w:22};
  let coins=50,crops=3,position=source,name=api.locale==="zh"?"练习玩家":api.locale==="en"?"Farmer":"Fazendeiro";
  const stage=(n)=>{
    api.step(n,9,t.titles[n-1],t.hints[n-1]);
    api.wallet({coins,seeds:0,crops});
    api.root.dataset.farmLesson=String(n);
  };
  function object(scene,id,asset,label,area,action){
    return api.object(scene,{id,asset,label,...area,action});
  }
  function farm(){
    const s=api.scene();s.classList.add("farm-practice-editor-scene");
    object(s,"trainingEditorFarmhouse",art.house,t.house,{x:40,y:3,w:30});
    object(s,"trainingEditorWell",art.well,t.well,well);
    return s;
  }
  function normal(s,action){
    const tree=object(s,"trainingEditorTree",art.tree,t.trainingTree,position,action);
    if(action)tree.classList.add("highlight","farm-practice-hold");return tree;
  }
  function missionView(which){
    stage({entry:1,daily:2,select:2,confirm:2,claim:3,accountTab:4,account:4}[which]);
    const s=farm();normal(s);
    api.dock(which==="entry"?{missions:()=>missionView("daily")}:{});
    if(which==="entry")return;
    const panel=api.sheet(s,t.missions);panel.classList.add("farm-practice-mission");
    const tabs=api.add(panel,"div","farm-practice-tabs");
    api.button(tabs,"action",t.daily,null,"trainingFarmDailyTab");
    const account=api.button(tabs,"action",t.account,which==="accountTab"?()=>missionView("account"):null,"trainingFarmAccountTab");
    if(which==="accountTab")account.classList.add("highlight");
    const badge=api.add(panel,"div","farm-practice-goods");
    api.img(badge,art.raw);api.add(badge,"strong",null,which==="account"?t.accountGoal:which==="confirm"?t.deliveryCheck:t.delivery);
    switch(which){
      case "daily":api.action(panel,t.delivery,()=>missionView("select"),"trainingFarmDelivery");break;
      case "select":{
        const carrot=api.action(panel,t.selectCarrot,()=>missionView("confirm"),"trainingFarmSelectCarrots");
        const icon=api.img(carrot,art.raw);carrot.prepend(icon);carrot.classList.add("farm-practice-delivery-item");
        break;
      }
      case "confirm":api.action(panel,t.deliver,()=>{crops-=2;missionView("claim");},"trainingFarmConfirmDelivery");break;
      case "claim":api.action(panel,t.claim,()=>{coins+=40;missionView("accountTab");},"trainingFarmClaimDaily");break;
      case "account":api.action(panel,t.accountClaim,()=>{coins+=25;rankView("entry");},"trainingFarmClaimAccount");break;
    }
  }
  function rankView(which){
    stage(which==="visit"?6:5);
    if(which==="visit"){
      const s=api.scene();s.classList.add("farm-practice-neighbor");
      object(s,"trainingNeighborHouse",art.house,t.neighbor,{x:11,y:16,w:37});
      object(s,"trainingNeighborCoop",art.coop,t.neighbor,{x:73,y:14,w:22});
      object(s,"trainingNeighborTree",art.tree,t.tree,{x:55,y:10,w:23});
      const bed=object(s,"trainingNeighborBed",art.bed,t.carrots,{x:60,y:67,w:26});
      api.img(bed,art.carrot,"farm-practice-ripe");
      const banner=api.add(s,"strong","farm-practice-visit-banner",t.neighbor+" · "+t.readonly);
      banner.setAttribute("role","status");
      api.action(api.root,t.back,holdView,"trainingFarmVisitBack");
      return;
    }
    const s=farm();normal(s);
    api.dock(which==="entry"?{more:()=>rankView("more")}:{});
    if(which==="entry")return;
    const panel=api.sheet(s,which==="more"?t.more:t.ranking);
    if(which==="more"){
      api.action(panel,t.ranking,()=>rankView("ranking"),"trainingFarmRanking");
      return;
    }
    const table=api.add(panel,"div","farm-practice-rank");
    api.add(table,"strong",null,t.rankKind);
    api.add(table,"span",null,"1  ·  "+t.neighbor+"  ·  24");
    const eye=api.action(table,"",()=>rankView("visit"),"trainingFarmRankingEye");
    // Use the same eye silhouette as the game ranking, alongside the named row.
    eye.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12s3.7-5.8 9.5-5.8 9.5 5.8 9.5 5.8-3.7 5.8-9.5 5.8S2.5 12 2.5 12Z" fill="#fff2ca" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="12" r="3.15" fill="#678359" stroke="currentColor" stroke-width="1.15"/><circle cx="11.25" cy="10.9" r="1" fill="#fff7d9"/></svg>';
    eye.setAttribute("aria-label",t.visit);eye.title=t.visit;
  }
  function holdView(){
    stage(7);const s=farm();
    const active=()=>editorView();
    const tree=normal(s,()=>{});
    // An accessible keyboard activation is a substitute for a pointer hold, not a tap.
    tree.onclick=e=>{if(e.detail===0&&!e.pointerType)active();};
    let press=null;
    function stop(){clearTimeout(press?.timer);press=null;tree.classList.remove("is-holding");}
    tree.addEventListener("pointerdown",e=>{
      if(e.button!==0||!e.isPrimary)return;
      stop();tree.setPointerCapture?.(e.pointerId);tree.classList.add("is-holding");
      press={id:e.pointerId,x:e.clientX,y:e.clientY,timer:setTimeout(()=>{
        if(tree.isConnected){stop();active();}
      },520)};
    });
    tree.addEventListener("pointermove",e=>{
      if(press?.id===e.pointerId&&Math.hypot(e.clientX-press.x,e.clientY-press.y)>8)stop();
    });
    for(const type of ["pointerup","pointercancel","lostpointercapture"])tree.addEventListener(type,stop);
    tree.addEventListener("contextmenu",e=>e.preventDefault());
    api.signal?.addEventListener("abort",stop,{once:true});
  }
  function editorView(){
    stage(8);const s=farm();
    const notice=api.add(api.root,"p","farm-practice-edit-status");
    notice.id="trainingFarmEditStatus";notice.setAttribute("role","status");
    const illegal=api.button(s,"farm-practice-zone is-blocked",null,()=>{notice.textContent=t.blocked;},"trainingFarmCollision");
    illegal.setAttribute("aria-label",t.invalid);
    const legal=api.button(s,"farm-practice-zone is-legal highlight",null,place,"trainingFarmMoveSpot");
    legal.setAttribute("aria-label",t.valid);
    const tree=normal(s,()=>{});
    tree.classList.remove("farm-practice-hold");
    tree.classList.add("farm-practice-draggable");
    let placed=false,drag=null,committed=false,saveTouch=null;
    const save=api.button(api.root,"action",t.save,null,"trainingFarmSave");
    function commit(){
      if(!placed||committed)return;
      committed=true;settingsView("entry");
    }
    // A fresh stationary touch after a dragged placement is valid even if Safari/
    // Chromium suppresses a synthesized click from a closely preceding gesture.
    save.addEventListener("pointerdown",e=>{if(e.isPrimary&&e.pointerType==="touch")saveTouch=[e.pointerId,e.clientX,e.clientY];});
    save.addEventListener("pointercancel",()=>{saveTouch=null;});
    save.addEventListener("pointerup",e=>{
      if(saveTouch?.[0]!==e.pointerId)return;
      const [,x,y]=saveTouch;saveTouch=null;
      if(Math.hypot(e.clientX-x,e.clientY-y)<12&&save.contains(document.elementFromPoint(e.clientX,e.clientY)))commit();
    });
    function place(){
      if(placed)return;
      placed=true;position=dest;
      tree.style.left=dest.x+"%";tree.style.top=dest.y+"%";
      tree.classList.remove("highlight");
      legal.classList.remove("highlight");legal.disabled=true;
      notice.textContent=t.placed;save.classList.add("highlight");save.disabled=false;
      save.onclick=commit;save.focus({preventScroll:true});
    }
    tree.addEventListener("pointerdown",e=>{
      if(placed||e.button!==0||!e.isPrimary)return;
      drag={id:e.pointerId,x:e.clientX,y:e.clientY};
      tree.setPointerCapture?.(e.pointerId);
    });
    tree.addEventListener("pointermove",e=>{
      if(drag?.id!==e.pointerId)return;
      const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
      if(Math.hypot(dx,dy)>=8){tree.style.transform="translate("+dx+"px,"+dy+"px)";tree.classList.add("is-dragging");}
    });
    tree.addEventListener("pointerup",e=>{
      if(drag?.id!==e.pointerId)return;
      const moved=Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>=8;
      resetDrag();if(!moved)return;
      const hit=(el)=>{const r=el.getBoundingClientRect();return e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom;};
      if(hit(legal))place();else if(hit(illegal))notice.textContent=t.blocked;
    });
    tree.addEventListener("pointercancel",resetDrag);tree.addEventListener("lostpointercapture",resetDrag);
    function resetDrag(){drag=null;tree.style.transform="";tree.classList.remove("is-dragging");}
    api.dock({});
  }
  function settingsView(which){
    stage(9);
    const s=farm();normal(s);
    api.dock(which==="entry"?{settings:()=>settingsView("menu")}:{});
    const finish=()=>api.finish(t.done,t.doneBody);
    if(which==="entry"){
      api.button(api.root,"action",t.keep,finish,"trainingFarmKeepName");return;
    }
    const panel=api.sheet(s,t.settings);api.add(panel,"p",null,t.current+": "+name);
    if(which==="menu")api.action(panel,t.change,()=>settingsView("change"),"trainingFarmEditName");
    if(which==="change"){
      const input=api.add(panel,"input","farm-practice-name");
      input.type="text";input.maxLength=28;input.id="trainingFarmName";input.autocomplete="off";input.setAttribute("aria-label",t.nickname);input.value=name;
      const status=api.add(panel,"p");status.setAttribute("role","status");
      api.action(panel,t.confirmName,()=>{
        const value=input.value.trim().replace(/\s+/gu," ");
        if(Array.from(value).length<2||Array.from(value).length>28||value===name){status.textContent=t.invalidName;return;}
        name=value;settingsView("changed");
      },"trainingFarmSaveName");
    }
    if(which==="changed"){
      api.add(panel,"p",null,t.afterName);
      api.action(panel,t.end,finish,"trainingFarmFinish");
    }else api.button(panel,"action",t.keep,finish,"trainingFarmKeepName");
  }
  missionView("entry");
};
