/* A spotlight around real controls. It only runs in the isolated practice farm. */
export const practiceRoutes={
 clean:[".farm-debris-clean[data-clean-debris]"],
 seed:["#farmShopPurchase[open] #farmShopPurchaseConfirm","#seedShop.show #seedCatalog .seed-card:not(.planting-bed-card) .seed-buy","#seedShop.show #shopBuyTab","#farmShopButton"],
 plant:["#seedPicker.show .owned-seed-option",".plant-plot.empty-plot"],
 harvest:[".plant-plot.ready"],
 inside:["#farmHouseCard[open] #houseEnter","#farmHouse"],
 batch:["#farmHarvestAllButton"],
 sell:["#inventorySaleConfirmation[open] #inventoryBulkConfirm","#farmInventory.show #inventorySellAll","#farmInventory.show #inventoryShopButton","#farmInventoryButton"],
 edit:["#farmScreen.is-world-editing .plant-plot","#farmScreen.is-world-editing #farmHouse",".plant-plot.empty-plot","#farmHouse"],
 land:["#farmLandDialog[open] button[value=buy]",".farm-land-price"],
 fire:["#farmShopPurchase[open] #farmShopPurchaseConfirm","#seedShop.show #buildCatalog .farm-cooking-shop button","#seedShop.show #shopBuildTab","#farmShopButton"],
 cook:["#farmCookingDialog[open] .farm-cooking-job-collect","#farmCookingDialog[open] .farm-cooking-recipe.is-cookable button",".farm-campfire-button"],
 mill:["#farmLivestockDialog[open] [data-livestock-puzzle='mill-feed']","#farmLivestockDialog[open] .farm-cooking-recipe button","[data-livestock-kind=mill]"],
 feed:["#farmPoultryDialog[open] [data-livestock-puzzle='feed-hens']","[data-poultry-kind=coop]"],
 eggs:["#farmPoultryDialog[open] #poultryCollectEgg","[data-poultry-kind=coop]"],
 incubate:["#farmPoultryDialog[open] .farm-poultry-hatch","#farmPoultryDialog[open] #poultryStartIncubation","[data-poultry-kind=incubator]"],
 store:[".farm-livestock-removal-confirm[open] .farm-account-buttons button:last-of-type","#farmPoultryDialog[open] .farm-livestock-removal[open] .farm-livestock-removal-row button","#farmPoultryDialog[open] .farm-livestock-removal summary","[data-poultry-kind=coop]"],
 worm:["#wormFarmDialog[open] #wormFarmCollect","#wormFarmDialog[open] .farm-cooking-recipe button","[data-poultry-kind=wormFarm]","[data-worm-farm]"],
 fish:["[data-fishing-spot]"],
 stove:["#farmStoveDialog[open] #interiorStoveCollect","#farmStoveDialog[open] button[data-recipe]","[data-house-furniture=stove]","#farmHouseCard[open] #houseEnter","#farmHouse"],
 wool:["#farmTextileDialog[open] #textileCollect","#farmTextileDialog[open] .farm-cooking-recipe button","[data-house-furniture=loom]","#farmHouseCard[open] #houseEnter","#farmHouse"],
 dye:["#farmTextileDialog[open] #textileCollect","#farmTextileDialog[open] .farm-cooking-recipe button","[data-house-furniture=basin]","#farmHouseCard[open] #houseEnter","#farmHouse"],
 sew:["#farmWardrobeDialog[open] [data-sew-outfit=sewing-blue-dress]","#farmWardrobeDialog[open] .farm-cooking-recipe button","[data-house-furniture=sewing]","#farmHouseCard[open] #houseEnter","#farmHouse"],
 wear:["#farmWardrobeDialog[open] [data-equip-outfit=sewing-blue-dress]","#farmWardrobeDialog[open] .farm-cooking-recipe button","[data-house-furniture=wardrobe]","#farmHouseCard[open] #houseEnter","#farmHouse"],
 arrange:["#houseArrangeFurniture","#houseEditor"],
 bed:["#farmBedDialog[open] #farmBedRest","[data-house-furniture=bed]","#farmHouseCard[open] #houseEnter","#farmHouse"],
 diary:["#farmMoreMenu:not([hidden]) #farmEllieMenuButton","#farmMoreButton"],
 ellieSkill:["#farmShopPurchase[open] #farmShopPurchaseConfirm","#farmEllieDialog[open] #farmEllieCookBuy","#farmEllieDialog[open] [data-ellie-skill=cook]","#farmEllieDialog[open] #farmEllieSkillsButton","#farmMoreMenu:not([hidden]) #farmEllieMenuButton","#farmMoreButton"],
 skill:["#farmSkillsDialog[open] .farm-skill-buy","#farmSkillsDialog[open] .farm-skill-node","#farmMoreMenu:not([hidden]) #farmSkillsButton","#farmMoreButton"],
 skillUpgrade:["#farmSkillsDialog[open] .farm-skill-buy","#farmSkillsDialog[open] .farm-skill-node","#farmMoreMenu:not([hidden]) #farmSkillsButton","#farmMoreButton"],
 mission:["#farmMissionsDialog[open] .farm-mission-claim:not(#farmPracticeStart)","#farmMissionsButton"],
 rank:["#farmVisitsDialog[open] .farm-rank-eye","#farmMoreMenu:not([hidden]) #farmRankingButton","#farmMoreButton"],
 name:[".farm-name-dialog[open] input",".farm-player-name-button","#farmProfileSettingsButton"]
};
const closeSelectors="#closeSeedShop,#closeInventory,#closeSeedPicker,#closeSettings,.farm-cooking-close,.seed-shop-close,.farm-visit-back,.farm-ellie-close,#houseInteriorExit,#worldEditorClose";
const messages={
 "pt-BR":["Toque aqui","Junte estas peças","Arraste até aqui","Segure aqui","Aguarde…"],
 en:["Tap here","Match these tiles","Drag here","Hold here","Wait…"],
 es:["Toca aquí","Combina estas piezas","Arrastra hasta aquí","Mantén pulsado aquí","Espera…"],
 ja:["ここをタップ","このピースをそろえる","ここまでドラッグ","ここを長押し","お待ちください…"],
 zh:["点击这里","交换这些棋子","拖到这里","长按这里","请稍等…"]
};
function valid(node){
 return node instanceof HTMLElement&&!node.matches(':disabled,[aria-disabled=true]')&&!node.closest('[hidden],.screen-hidden')&&
  node.getClientRects().length>0&&getComputedStyle(node).visibility==="visible";
}
function drawn(node){
 if(!valid(node))return false;
 const {left,right,top,bottom}=node.getBoundingClientRect();
 const x=Math.max(0,left),y=Math.max(0,top),w=Math.min(innerWidth,right)-x,h=Math.min(innerHeight,bottom)-y;
 return w>=8&&h>=8&&node.contains(document.elementFromPoint(x+w/2,y+h/2));
}
function hintPair(){
 let best=null,bestScore=-1;
 const goal=gameMode==="cleanup"?pendingCleanupDebris:preparationGoalType();
 for(let i=0;i<grid.length;i++)for(const j of [i+1,i+SIZE]){
  if(j>=grid.length||!adjacent(i,j)||!grid[i]||!grid[j])continue;
  swapInGrid(i,j);
  try{
   const matches=findMatches();if(!playableMatch(matches))continue;
   const keys=[...matches.keys()];
   const useful=keys.filter(k=>goal?grid[k].type===goal:
     gameMode==="harvest"?harvestTargetType(grid[k]):gameMode==="plant"?(PLANT_RECIPE[grid[k].type]||0)>(missionProgress[grid[k].type]||0):false).length;
   const score=useful*10+keys.length;
   if(score>bestScore){best=[i,j];bestScore=score;}
  }finally{swapInGrid(i,j);}
 }
 return best;
}
function harvestTargetType(piece){
 const batch=pendingHarvest?.batch;
 return batch?FarmBatchHarvest.remaining(batch.goals,batch.progress,harvestCropType(piece))>0:harvestCropType(piece)===activeCropId;
}

export function mountPracticeFocus({send,locale}){
 const words=messages[locale]||messages["pt-BR"];
 const layer=document.createElement("div");layer.className="practice-focus-layer";layer.setAttribute("aria-hidden","true");layer.setAttribute("popover","manual");document.body.append(layer);
 let action=null,done=false,pair=null,boardVersion=null,allowed=[],lastPlace=null,lastScroll=null,front=null;
 const rings=Array.from({length:2},()=>{
  const ring=document.createElement("div");ring.className="practice-focus-ring";layer.append(ring);
  const chip=document.createElement("span");ring.append(chip);return [ring,chip];
 });
 const available=selector=>[...document.querySelectorAll(selector)].filter(valid);
 const first=selector=>available(selector).find(drawn);
 const topDialog=()=>[...document.querySelectorAll("dialog[open]")].findLast(d=>d.matches(":modal"));
 const owningPanel=()=>topDialog()||document.querySelector("#settingsOverlay.show,#seedPicker.show,#seedShop.show,#farmInventory.show");
 function nextTarget(){
   const panel=owningPanel();
   // These panels refresh their timers in place. Do not send the player
   // back and forth while the guided production is still running.
   if(action==="cook"&&panel?.id==="farmCookingDialog"&&farmState.cookingJob?.readyAt>Date.now())return null;
   if(action==="stove"&&panel?.id==="farmStoveDialog"&&farmState.stove.job&&!first("#interiorStoveCollect")&&panel.querySelector("#interiorStoveCollect:disabled"))return null;
   if(action==="worm"&&panel?.id==="wormFarmDialog"&&farmState.poultry.wormJob?.readyAt>Date.now())return null;
   if((action==="wool"||action==="dye")&&panel?.id==="farmTextileDialog"&&panel.querySelector("#textileTimer")&&!first("#textileCollect"))return null;
   if(action==="eggs"&&panel?.id==="farmPoultryDialog"&&!first("#poultryCollectEgg"))return null;
   if(action==="sew"&&farmSewingJob())return null;
   if(action==="bed"&&first("#houseFinishEdit"))return first("#houseFinishEdit");
   if(action!=="edit"&&document.querySelector(".is-world-editing"))return first("#worldEditorClose");
   for(const selector of practiceRoutes[action]||[]){
    const matches=available(selector).filter(n=>!panel||panel.contains(n));if(!matches.length)continue;
    const node=matches.find(drawn);
    if(node)return node;
    const candidate=matches[0];
    if(panel&&lastScroll!==candidate){
      lastScroll=candidate;candidate.scrollIntoView({block:"nearest",inline:"nearest"});
      if(drawn(candidate))return candidate;
    }
   }
   if(panel){
    const exit=available(closeSelectors).find(n=>panel.contains(n)&&drawn(n));
    if(exit)return exit;
   }
   if(document.body.classList.contains("farm-interior-view"))return first("#houseInteriorExit");
   return null;
 }
 function update(){
   const puzzle=action&&!document.getElementById("puzzleScreen").classList.contains("screen-hidden");
   allowed=[];
   let mode=0;
   if(action&&document.querySelector("#overlay.show"))allowed=[first(resultWon&&gameMode!=="worm-start"&&!(gameMode==="cook"&&pendingCook?.source==="stove")?"#goFarmButton":"#playAgain")].filter(Boolean);
   else if(puzzle){
    if(!busy&&!finished){
     if(boardVersion!==grid||!pair){pair=hintPair();boardVersion=grid;}
     // After the first tap the ring names the exact second tile.
     if(pair){
       allowed=(pair.includes(selected)?pair.filter(i=>i!==selected):pair).map(i=>first('#board .tile[data-index="'+i+'"]')).filter(Boolean);
       mode=1;
     }
    }else if(busy){pair=null;boardVersion=null;}
   }else if(action&&!done){
    const node=nextTarget();if(node)allowed=[node];
    if(action==="edit"&&node&&node.matches(".plant-plot,#farmHouse"))mode=document.querySelector(".is-world-editing")?2:3;
   }
   refreshName();
   const dialog=topDialog();
   if(front!==dialog&&layer.matches(":popover-open"))layer.hidePopover();
   front=dialog;
   if(allowed.length&&!layer.matches(":popover-open"))layer.showPopover();
   if(!allowed.length&&layer.matches(":popover-open"))layer.hidePopover();
   let lowest=0;
   for(let i=0;i<rings.length;i++){
    const [ring,chip]=rings[i],node=allowed[i];ring.hidden=!node;if(!node)continue;
    const rect=node.getBoundingClientRect(),left=Math.max(2,rect.left-3),top=Math.max(2,rect.top-3);
    ring.style.cssText="left:"+left+"px;top:"+top+"px;width:"+Math.max(8,Math.min(innerWidth-left-2,rect.right-left+3))+"px;height:"+Math.max(8,Math.min(innerHeight-top-2,rect.bottom-top+3))+"px";
    ring.classList.toggle("practice-focus-low",top<48);
    chip.hidden=i>0;chip.textContent=words[mode];chip.style.left=Math.min(0,innerWidth-left-chip.offsetWidth-8)+"px";lowest=Math.max(lowest,rect.bottom);
   }
   const place=lowest>innerHeight*.56?"top":"bottom";
   if(place!==lastPlace){lastPlace=place;send("placement",place);}
 }
 function guard(event){
   if(action===null)return;
   if(!(event.target instanceof Element))return;
   // Preserve already-accepted drag/swipe pointer capture; only starts/clicks are gated.
   if(event.type==="pointerdown"){
     if(allowed.some(node=>node===event.target||node.contains(event.target)))return;
     // Scrolling through a shop/card remains possible, but clicks cannot activate its other controls.
     if(event.pointerType==="touch"&&event.target.closest("dialog[open], .seed-shop-overlay.show")&&!event.target.closest("#board")){event.stopImmediatePropagation();return;}
   }else if(allowed.some(node=>node===event.target||node.contains(event.target))){
      return;
   }
   event.preventDefault();event.stopImmediatePropagation();
 }
 function refreshName(){
   if(action!=="name"||done)return;
   const input=first(".farm-name-dialog[open] input");
   if(input&&input.value.trim()&&input.value.trim()!==farmState.playerName){
    const submit=first(".farm-name-dialog[open] button[type=submit]");
    if(submit&&!allowed.includes(submit))allowed.push(submit);
   }
 }
 for(const type of ["pointerdown","click","contextmenu","dblclick"])document.addEventListener(type,guard,true);
 document.addEventListener("keydown",event=>{
  if(action===null||["Tab","Shift","Control","Meta","Alt"].includes(event.key))return;
  if(allowed.includes(document.activeElement)&&document.activeElement.matches("input,textarea,select"))return;
  if((event.key==="Enter"||event.key===" ")&&allowed.some(n=>n.contains(document.activeElement)))return;
  event.preventDefault();event.stopImmediatePropagation();
 },true);
 document.addEventListener("cancel",event=>{if(action!==null&&event.target instanceof HTMLDialogElement){event.preventDefault();event.stopImmediatePropagation();}},true);
 function tick(){try{update();}finally{setTimeout(tick,48);}}
 setTimeout(tick,48);
 return {
  step(id){action=id;done=false;pair=null;boardVersion=null;lastScroll=null;update();},
  complete(){done=true;update();},
  allowSwap(a,b){return !action||!!pair&&pair.includes(a)&&pair.includes(b)&&a!==b;}
 };
}
