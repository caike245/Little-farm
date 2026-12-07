/* Anonymous visits still show only the outside of the farm. The interior belongs to its owner. */
const INTERIOR_COPY={
  "pt-BR":{
    house:"Casa da fazenda",enter:"Entrar na casa",leave:"Voltar à fazenda",upgrade:"Reformar a casa",max:"Casa totalmente reformada",
    level:"Reforma {level}/10",floor:"Piso firme: {count}/30 espaços",place:"Posicionar fogão",move:"Mover fogão",cancel:"Cancelar",close:"Fechar",
    space:"Esse espaço não comporta o fogão.",placeHint:"Toque num quadrado destacado para encaixar o fogão em uma área de 2 × 2.",spot:"Posicionar no espaço {n}",placed:"Fogão posicionado!",
    stove:"Fogão de quatro bocas",buy:"Comprar por {price} moedas",bought:"Fogão comprado. Entre na casa para posicionar.",
    owned:"Comprado. Coloque o fogão dentro da casa.",installed:"Instalado dentro da casa.",
    stoveInfo:"Faça 4 porções do mesmo prato de uma vez. Use 4 vezes os ingredientes da receita e 4 madeiras.",
    noStove:"Compre o fogão na aba Construções da loja.",openShop:"Ver Construções",noRecipes:"Nenhuma receita disponível neste nível.",
    ready:"4 pratos prontos",working:"Preparando 4 porções · {time}",collect:"Recolher 4 pratos",start:"Preparar 4 porções",
    started:"Os quatro pratos começaram a cozinhar.",collected:"4 pratos foram para o inventário.",fuel:"Madeira: {n} · precisa de 4",
    ingredients:"Ingredientes insuficientes para 4 porções.",wood:"Você precisa de 4 madeiras.",busy:"Recolha a fornada anterior primeiro.",
    levelLock:"Receita ainda bloqueada.",save:"Não foi possível salvar. Tente de novo.",poor:"Moedas insuficientes.",clean:"Conclua a limpeza inicial para construir.",
    inventory:"Abra espaço no inventário para guardar os 4 pratos.",wait:"Os pratos ainda estão no fogo.",unavailable:"Ação indisponível agora.",position:"Esse espaço não comporta o fogão."
  },
  en:{
    house:"Farmhouse",enter:"Enter the house",leave:"Return to the farm",upgrade:"Renovate the house",max:"Farmhouse fully renovated",
    level:"Renovation {level}/10",floor:"Sound floor: {count}/30 spaces",place:"Place stove",move:"Move stove",cancel:"Cancel",close:"Close",
    space:"The stove doesn't fit there.",placeHint:"Tap a highlighted square to fit the stove in a 2 × 2 area.",spot:"Place at space {n}",placed:"Stove placed!",
    stove:"Four-burner stove",buy:"Buy for {price} coins",bought:"Stove purchased. Enter the house to place it.",
    owned:"Purchased. Place the stove inside the house.",installed:"Installed inside the house.",
    stoveInfo:"Make 4 servings of the same dish at once. Uses four times the recipe ingredients and 4 firewood.",
    noStove:"Buy the stove from Buildings in the shop.",openShop:"See Buildings",noRecipes:"No recipes available at this level.",
    ready:"4 dishes ready",working:"Cooking 4 servings · {time}",collect:"Collect 4 dishes",start:"Cook 4 servings",
    started:"All four portions have started cooking.",collected:"4 dishes went into your inventory.",fuel:"Firewood: {n} · needs 4",
    ingredients:"Not enough ingredients for 4 servings.",wood:"You need 4 firewood.",busy:"Collect the previous batch first.",
    levelLock:"Recipe still locked.",save:"Couldn't save. Please try again.",poor:"Not enough coins.",clean:"Finish the initial cleanup before building.",
    inventory:"Free up inventory space for all 4 dishes.",wait:"The dishes are still cooking.",unavailable:"Action unavailable right now.",position:"The stove doesn't fit there."
  },
  zh:{
    house:"农舍",enter:"进入农舍",leave:"返回农场",upgrade:"翻新农舍",max:"农舍已完全翻新",
    level:"翻新等级 {level}/10",floor:"完好地板：{count}/30 格",place:"放置炉灶",move:"移动炉灶",cancel:"取消",close:"关闭",
    space:"这里放不下炉灶。",placeHint:"点击高亮位置，把炉灶放在 2 × 2 的完好地板上。",spot:"放置在第 {n} 格",placed:"炉灶已放置！",
    stove:"四眼炉灶",buy:"花费 {price} 金币购买",bought:"已购买炉灶，进入农舍即可放置。",
    owned:"已购买，请在农舍内放置。",installed:"已安装在农舍内。",
    stoveInfo:"一次制作 4 份相同菜肴，消耗 4 倍食材和 4 份木材。",
    noStove:"可在商店的建筑页购买炉灶。",openShop:"查看建筑",noRecipes:"当前等级没有可用菜谱。",
    ready:"4 份菜肴已完成",working:"正在烹饪 4 份 · {time}",collect:"收取 4 份菜肴",start:"制作 4 份",
    started:"四份菜肴已开始烹饪。",collected:"4 份菜肴已放入背包。",fuel:"木材：{n} · 需要 4 份",
    ingredients:"食材不足，无法制作 4 份。",wood:"需要 4 份木材。",busy:"请先收取上一批菜肴。",
    levelLock:"菜谱尚未解锁。",save:"保存失败，请重试。",poor:"金币不足。",clean:"请先完成初始清理。",
    inventory:"请腾出可以存放 4 份菜肴的背包空间。",wait:"菜肴还没完成。",unavailable:"目前无法执行。",position:"这里放不下炉灶。"
  }
};
const interiorText=(key,values={})=>((INTERIOR_COPY[language]||INTERIOR_COPY["pt-BR"])[key]||"").replace(/\{(\w+)\}/g,(_,name)=>values[name]??"");
const interiorArt=name=>"assets/farm-interior/"+name+".webp";
let farmHouseCard=null,stoveDialog=null,houseRoom=null,housePlacing=false,stoveMessage="";
function interiorCanOpen(){
  return window.LittleFarmCanPlay?.()===true&&!shopBrowseOnly()&&
    !document.querySelector("#farmLoginGate[open],.farm-visits-dialog[open]")&&
    !document.getElementById("farmScreen").classList.contains("is-world-editing");
}
function openFarmHouseCard(){
  if(!interiorCanOpen()||document.body.classList.contains("farm-interior-view")||document.querySelector("dialog[open]"))return false;
  closeOtherMenus();
  if(!farmHouseCard){
    farmHouseCard=farmCookNode(document.body,"dialog","farm-account-dialog farmhouse-card");
    farmHouseCard.id="farmHouseCard";farmHouseCard.setAttribute("aria-labelledby","houseCardTitle");
  }
  renderFarmHouseCard();farmHouseCard.showModal();return true;
}
function renderFarmHouseCard(){
  const card=farmHouseCard,level=farmState.houseLevel;
  card.replaceChildren();
  const header=farmCookNode(card,"header","farm-cooking-heading");
  farmCookNode(header,"h2","farm-cooking-title-wrap",interiorText("house")).id="houseCardTitle";
  const close=farmCookButton(header,"×",()=>card.close());
  close.classList.add("farm-cooking-close");
  close.setAttribute("aria-label",interiorText("close"));
  farmCookArt(card,houseStageSprite(level),"farmhouse-card-art");
  farmCookNode(card,"b","",houseStageName(level));
  farmCookNode(card,"p","",interiorText("level",{level})+" · "+inventoryCapacityText());
  const buttons=farmCookNode(card,"div","farm-account-buttons");
  const enter=farmCookButton(buttons,interiorText("enter"),()=>{card.close();openFarmInterior();});
  enter.id="houseEnter";enter.autofocus=true;
  if(level<FARM_HOUSE_MAX){
    const price=nextHouseCost();
    const upgrade=farmCookButton(buttons,houseText("action",{price}),null);
    upgrade.id="houseCardUpgrade";upgrade.disabled=farmState.coins<price;
    bindFarmShopPurchase(upgrade,{item:interiorText("upgrade")+" · "+houseStageName(level+1),price},()=>{
      buyHouseUpgrade(level);renderFarmHouseCard();card.querySelector("#houseEnter")?.focus();
    });
  }else farmCookNode(card,"p","",interiorText("max"));
}
function openFarmInterior(){
  if(!interiorCanOpen())return false;
  closeOtherMenus();housePlacing=false;
  if(!houseRoom){
    houseRoom=farmCookNode(document.body,"main","farm-interior-room");
    houseRoom.id="farmInterior";houseRoom.setAttribute("aria-labelledby","houseInteriorTitle");
  }
  houseRoom.hidden=false;document.body.classList.add("farm-interior-view");
  document.getElementById("farmScreen").inert=true;
  document.getElementById("farmDock").inert=true;
  renderFarmInterior();
  houseRoom.querySelector("#houseInteriorExit")?.focus();
  return true;
}
function closeFarmInterior(restoreFocus=false){
  if(farmHouseCard?.open)farmHouseCard.close();
  if(stoveDialog?.open)stoveDialog.close();
  if(!houseRoom||houseRoom.hidden)return;
  houseRoom.hidden=true;housePlacing=false;
  document.body.classList.remove("farm-interior-view");
  document.getElementById("farmScreen").inert=false;
  document.getElementById("farmDock").inert=false;
  if(restoreFocus)document.getElementById("farmHouse")?.focus({preventScroll:true});
}
window.addEventListener("offline",()=>closeFarmInterior());
window.addEventListener("keydown",event=>{
  if(event.key==="Escape"&&houseRoom&&!houseRoom.hidden&&!document.querySelector("dialog[open]")){
    event.preventDefault();
    if(housePlacing){housePlacing=false;renderFarmInterior();}
    else closeFarmInterior(true);
  }
});
function roomButton(parent,label,handler,id){
  const button=farmCookButton(parent,label,handler);
  if(id)button.id=id;
  return button;
}
function renderFarmInterior(){
  const level=farmState.houseLevel, stove=farmState.stove;
  houseRoom.replaceChildren();houseRoom.style.setProperty("--repair-stage",level);
  houseRoom.dataset.condition=level<3?"ruin":level<7?"restored":"fine";
  const top=farmCookNode(houseRoom,"header","interior-header");
  const name=farmCookNode(top,"div","interior-title");
  farmCookNode(name,"h1","",interiorText("house")).id="houseInteriorTitle";
  farmCookNode(name,"p","",houseStageName(level)+" · "+interiorText("level",{level}));
  roomButton(top,interiorText("leave"),()=>closeFarmInterior(true),"houseInteriorExit");
  const scenery=farmCookNode(houseRoom,"div","interior-scene");
  const wall=farmCookNode(scenery,"div","interior-wall");
  farmCookArt(wall,interiorArt(level<3?"window-broken":"window"),"interior-window");
  const doorway=roomButton(wall,"",()=>closeFarmInterior(true));
  doorway.classList.add("interior-door");doorway.setAttribute("aria-label",interiorText("leave"));
  farmCookArt(doorway,interiorArt("door"));
  const floor=farmCookNode(scenery,"div","interior-floor");
  scenery.classList.toggle("placing",housePlacing);
  for(let i=0;i<HOUSE_INTERIOR_COLS*HOUSE_INTERIOR_ROWS;i++){
    const usable=houseFloorUsable(i,level),canPlace=housePlacing&&houseCanPlaceStove(i,level);
    const square=canPlace?roomButton(floor,"",()=>{
      const result=stovePlace(i);
      if(result==="ok"){housePlacing=false;renderFarmInterior();houseRoom.querySelector(".interior-stove")?.focus();}
      else houseRoom.querySelector(".interior-message").textContent=interiorText(result);
    }):farmCookNode(floor,"span","");
    square.className="interior-cell "+(usable?"is-sound":"is-broken");
    square.dataset.cell=i;square.style.setProperty("--grain",String((i*11)%17));
    if(canPlace){square.classList.add("fits");square.setAttribute("aria-label",interiorText("spot",{n:i+1}));}
  }
  if(stove?.position!==null&&stove?.position!==undefined&&!housePlacing){
    const appliance=roomButton(floor,"",openStoveDialog,"houseInteriorStove");
    appliance.className="interior-stove";
    appliance.style.setProperty("--stove-col",stove.position%HOUSE_INTERIOR_COLS);
    appliance.style.setProperty("--stove-row",Math.floor(stove.position/HOUSE_INTERIOR_COLS));
    farmCookArt(appliance,interiorArt("stove"),"interior-range-art");
    const burners=farmCookNode(appliance,"span","interior-burners");burners.setAttribute("aria-hidden","true");
    const marker=farmCookNode(appliance,"span","interior-ready");marker.setAttribute("aria-hidden","true");
  }
  const foot=farmCookNode(houseRoom,"footer","interior-footer");
  farmCookNode(foot,"strong","",interiorText("floor",{count:houseFloorCapacity(level)}));
  const message=farmCookNode(foot,"p","interior-message",housePlacing?interiorText("placeHint"):stove?.purchased?"":interiorText("noStove"));
  message.setAttribute("role","status");
  if(stove?.purchased){
    roomButton(foot,interiorText(housePlacing?"cancel":stove.position===null?"place":"move"),()=>{
      housePlacing=!housePlacing;renderFarmInterior();
      houseRoom.querySelector(housePlacing?".interior-cell.fits":"#housePositionButton")?.focus({preventScroll:true});
    },"housePositionButton");
  }else{
    roomButton(foot,interiorText("openShop"),()=>{closeFarmInterior();openSeedShop("build");});
  }
  syncFarmStoveVisuals();
}
function renderStoveShopCard(parent){
  const card=farmCookNode(parent,"article","house-shop-card farm-cooking-shop");
  farmCookArt(card,interiorArt("stove"),"farm-cooking-shop-art");
  const info=farmCookNode(card,"div","farm-cooking-shop-info");
  farmCookNode(info,"h3","",interiorText("stove"));
  farmCookNode(info,"p","",interiorText("stoveInfo"));
  if(farmState.stove?.purchased){
    farmCookNode(info,"strong","farm-cooking-built",interiorText(farmState.stove.position===null?"owned":"installed"));return;
  }
  const button=farmCookButton(info,interiorText("buy",{price:farmQuantity(HOUSE_STOVE_PRICE)}),null);
  const block=farmState.phase<=CLEANUP_PHASES?"clean":farmState.coins<HOUSE_STOVE_PRICE?"poor":null;
  button.id="shopBuyStove";button.disabled=shopBrowseOnly()||!!block;
  const status=farmCookNode(info,"p","farm-cooking-shop-status",block?interiorText(block):"");
  status.setAttribute("role","status");
  bindFarmShopPurchase(button,{item:interiorText("stove"),price:HOUSE_STOVE_PRICE},()=>{
    const result=stovePurchase();
    if(result==="ok"){updateSeedShop();showFarmToast(interiorText("bought"));}
    else status.textContent=interiorText(result);
  });
}
function openStoveDialog(){
  if(!interiorCanOpen()||!houseRoom||houseRoom.hidden||farmState.stove.position===null)return false;
  if(!stoveDialog){
    stoveDialog=farmCookNode(document.body,"dialog","farm-account-dialog farm-cooking-dialog farm-stove-dialog");
    stoveDialog.id="farmStoveDialog";stoveDialog.setAttribute("aria-labelledby","stoveDialogTitle");
  }
  stoveMessage="";renderStoveDialog();stoveDialog.showModal();return true;
}
function renderStoveDialog(){
  const dialog=stoveDialog,job=farmState.stove.job,level=levelFromXp(farmState.xp);
  const scroll=dialog.querySelector(".farm-cooking-list")?.scrollTop||0;
  dialog.replaceChildren();
  const head=farmCookNode(dialog,"header","farm-cooking-heading");
  farmCookArt(head,interiorArt("stove"),"farm-cooking-heading-art");
  const heading=farmCookNode(head,"div","farm-cooking-title-wrap");
  farmCookNode(heading,"h2","",interiorText("stove")).id="stoveDialogTitle";
  farmCookNode(heading,"p","",interiorText("stoveInfo"));
  const close=roomButton(head,"×",()=>dialog.close());
  close.classList.add("farm-cooking-close");close.setAttribute("aria-label",interiorText("close"));
  const fuel=farmCookNode(dialog,"div","farm-cooking-fuel");
  farmCookArt(fuel,FARM_COOKING_ASSETS.wood);
  farmCookNode(fuel,"strong","",interiorText("fuel",{n:farmQuantity(inventoryStock("wood"))}));
  if(job){
    const row=farmCookNode(dialog,"div","farm-cooking-job");
    farmCookArt(row,farmCookingArt(job.recipeId));
    const info=farmCookNode(row,"div","");
    farmCookNode(info,"strong","",farmCookingName(job.recipeId)+" ×4");
    farmCookNode(info,"div","farm-cooking-job-time").id="interiorStoveTimer";
    roomButton(row,interiorText("collect"),()=>{
      const result=stoveCollect();
      stoveMessage=interiorText(result==="ok"?"collected":result);renderStoveDialog();
    },"interiorStoveCollect");
  }
  farmCookNode(dialog,"p","farm-cooking-status",stoveMessage).setAttribute("role","status");
  const recipes=Array.from(FARM_RECIPE_MAP.values()).filter(recipe=>recipe.level<=level);
  recipes.sort((a,b)=>Number(!!stoveRecipeBlock(a))-Number(!!stoveRecipeBlock(b))||a.level-b.level);
  const list=farmCookNode(dialog,"section","farm-cooking-list");
  if(!recipes.length)farmCookNode(list,"p","farm-cooking-empty",interiorText("noRecipes"));
  for(const recipe of recipes){
    const row=farmCookNode(list,"article","farm-cooking-recipe");
    farmCookArt(row,farmCookingArt(recipe.id),"farm-cooking-dish");
    const info=farmCookNode(row,"div","farm-cooking-recipe-info");
    farmCookNode(info,"h3","",farmCookingName(recipe.id));
    farmCookNode(info,"p","farm-cooking-reason",timedCookText("time",{time:formatGrowthTime(recipe.prepSeconds*1000)}));
    const ingredients=farmCookNode(info,"ul","farm-cooking-ingredients");
    for(const [crop,units] of Object.entries(recipe.ingredients)){
      const chip=farmCookNode(ingredients,"li",inventoryStock("produce",crop)<units*4?"is-missing":"");
      farmCookArt(chip,cropRasterSprite(crop,"produce"));chip.append(cropName(crop)+" ×"+farmQuantity(units*4));
    }
    const block=stoveRecipeBlock(recipe);
    const go=roomButton(row,interiorText("start"),()=>{
      const result=stoveStartBatch(recipe.id);
      stoveMessage=interiorText(result==="ok"?"started":result);renderStoveDialog();
    });
    go.dataset.recipe=recipe.id;go.disabled=!!block;
    if(block&&block!=="busy")farmCookNode(info,"p","farm-cooking-reason",interiorText(block==="level"?"levelLock":block));
  }
  list.scrollTop=scroll;syncFarmStoveVisuals();
}
function syncFarmStoveVisuals(now=Date.now()){
  const job=farmState.stove?.job,busy=!!job&&now<job.readyAt,ready=!!job&&!busy;
  const stove=houseRoom&&!houseRoom.hidden?houseRoom.querySelector(".interior-stove"):null;
  if(stove){
    stove.classList.toggle("is-cooking",busy);
    stove.setAttribute("aria-label",interiorText("stove")+(ready?" · "+interiorText("ready"):""));
    const burners=stove.querySelector(".interior-burners"),recipe=job?.recipeId||"";
    if(burners.dataset.recipe!==recipe){
      burners.dataset.recipe=recipe;burners.replaceChildren();
      if(recipe)for(let i=0;i<HOUSE_STOVE_BATCH;i++)farmCookArt(burners,farmCookingArt(recipe));
    }
    const badge=stove.querySelector(".interior-ready");badge.hidden=!ready;badge.textContent=ready?interiorText("ready"):"";
  }
  if(stoveDialog){
    const time=stoveDialog.querySelector("#interiorStoveTimer"),collect=stoveDialog.querySelector("#interiorStoveCollect");
    if(time&&job){
      time.textContent=ready?interiorText("ready"):interiorText("working",{time:formatGrowthTime(job.readyAt-now)});
      collect.disabled=!ready;
    }
  }
}
window.addEventListener("DOMContentLoaded",()=>setInterval(()=>{if(houseRoom&&!houseRoom.hidden)syncFarmStoveVisuals();},1000));
