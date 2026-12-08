function renderCleanupScene(){
      const scene=document.getElementById("cleanupScene");if(!scene)return;
      const visible=debrisKinds.filter(kind=>(farmState.debrisRemaining?.[kind]||0)>0);
      scene.classList.toggle("empty",visible.length===0);
      scene.innerHTML=visible.map(kind=>{const remaining=farmState.debrisRemaining[kind]||0,percent=Math.max(0,Math.min(100,remaining/24*100));return '<span class="farm-clean-meter" data-kind="'+kind+'"><img src="'+DEBRIS_SPRITES[kind]+'" alt="" aria-hidden="true"><b>'+remaining+'</b><i><em style="width:'+percent+'%"></em></i></span>';}).join('');
    }
    function updateFarmScreen(){
      updateProgressHud();renderCleanupScene();
      document.getElementById("farmCoinCount").textContent=farmState.coins;document.getElementById("gameCoinCount").textContent=farmState.coins;
      const cleanup=farmState.phase<=CLEANUP_PHASES;
      const clearedTitle=document.getElementById("clearedFarmTitle");clearedTitle.hidden=cleanup;clearedTitle.textContent=MOBILE_COPY[language].soilTitle;
      const invCount=document.getElementById("farmInventoryCount");
      if(invCount){invCount.textContent=String(inventoryQuantity());document.getElementById("farmInventoryButton").setAttribute("aria-label",inventoryCapacityText());}
      const shopButton=document.getElementById("farmShopButton");shopButton.hidden=false;shopButton.setAttribute("aria-label",houseText("shop"));
      document.getElementById("henHotspot").hidden=true;document.getElementById("henCountPill").hidden=true;
      document.getElementById("farmCoinPill").setAttribute("aria-label",ft("farmCoins")+": "+farmState.coins);
      renderFarmRegion();
      window.updateFarmEditorAvailability?.();
      window.updateFreeFieldCrops?.();
      window.renderFarmHouse?.();
      refreshHarvestAll();
      if(typeof syncPoultryMap==="function")syncPoultryMap();
      if(typeof syncLivestockMap==="function")syncLivestockMap();
    }
    function showFarmToast(message){
      const toast=document.getElementById("farmToast");toast.textContent=message;toast.classList.add("show");
      clearTimeout(farmToastTimer);farmToastTimer=setTimeout(()=>toast.classList.remove("show"),2400);
    }
    function persistFarmState(){
      farmState.schemaVersion=FARM_SAVE_VERSION;farmState.level=levelFromXp(farmState.xp||0);
      try{const previous=FarmSaveStore.get(FARM_SAVE_KEY);if(previous){JSON.parse(previous);FarmSaveStore.set(FARM_BACKUP_KEY,previous,{quiet:true});}}catch(_){/* Never copy corrupt bytes into the backup. */}
      const previousEllieCooking=farmState.ellieCooking;
      if(previousEllieCooking?.afk){
        farmState.ellieCooking={...previousEllieCooking,afkAt:Math.max(previousEllieCooking.afkAt||0,Date.now())};
      }
      const trackGather=typeof hasEllieGatherAfk==="function"&&hasEllieGatherAfk();
      const previousGatherAt=trackGather?farmState.poultry.ellieGatherAt:undefined;
      if(trackGather)farmState.poultry.ellieGatherAt=Math.max(previousGatherAt||0,Date.now());
      const previousMilling=farmState.poultry?.milling;
      if(previousMilling?.afk)farmState.poultry.milling={...previousMilling,afkAt:Math.max(previousMilling.afkAt||0,Date.now())};
      try{FarmSaveStore.set(FARM_SAVE_KEY,JSON.stringify(farmState));return true;}
      catch(error){
        if(previousEllieCooking?.afk)farmState.ellieCooking=previousEllieCooking;
        if(previousMilling?.afk)farmState.poultry.milling=previousMilling;
        if(trackGather){
          if(previousGatherAt===undefined)delete farmState.poultry.ellieGatherAt;
          else farmState.poultry.ellieGatherAt=previousGatherAt;
        }
        console.warn("Little Farm could not save progress",error);return false;
      }
    }
    function saveFarmState(){persistFarmState();updateFarmScreen();}
    function renderPreparationMatchDetails(danger,warning){
      const detail=document.getElementById("missionDetail");
      detail.hidden=false;detail.classList.remove("is-harvest","is-plant");
      const hint=document.createElement("span");
      hint.className="cook-danger-hint";
      const art=document.createElement("img");art.src=tileSpriteUri({type:danger||preparationGoalType()});art.alt="";
      hint.append(art,warning);detail.replaceChildren(hint);
    }
    function updateHud(){
      updateProgressHud();
      goalCurrentEl.textContent="×"+Math.max(0,GOAL-collected);document.getElementById("goalTotal").textContent="";goalProgressEl.style.width=Math.min(100,collected/GOAL*100)+"%";movesEl.textContent=moves;
      document.querySelector(".goal-label").textContent=GAME_COPY[language].mission;
      document.getElementById("phaseChip").textContent=gameMode==="cleanup"&&pendingPlotClean!==null?(language==="en"?"Bed cleanup · ":language==="zh"?"菜床清理 · ":"Limpeza · Canteiro ")+(pendingPlotClean+1):gameMode==="plant"?GAME_COPY[language].plant+" · "+cropName(activeCropId):gameMode==="harvest"?GAME_COPY[language].harvest+" · "+cropName(activeCropId):cleanupText("phase")+" "+activePhase;
      puzzleScreen.classList.toggle("mode-cleanup",gameMode==="cleanup");
      puzzleScreen.classList.toggle("mode-plant",gameMode==="plant");
      puzzleScreen.classList.toggle("mode-harvest",gameMode==="harvest");
      const cook=gameMode==="cook",poultry=animalMatchRule();
      puzzleScreen.classList.toggle("mode-livestock",!!livestockMatchRule());
      puzzleScreen.classList.toggle("mode-cook",cook||!!poultry);
      const back=document.getElementById("backToFarm");
      const backLabel=cook&&pendingCook?.source==="stove"?cookingMatchText("back"):ft("goFarm");
      back.setAttribute("aria-label",backLabel);back.title=backLabel;
      document.getElementById("goFarmLabel").textContent=backLabel;
      puzzleScreen.classList.toggle("mode-incubate",gameMode==="incubate");
      puzzleScreen.classList.toggle("mode-collect-egg",gameMode==="collect-egg");
      if(poultry)document.getElementById("phaseChip").textContent=poultry.copy("title");
      if(cook)document.getElementById("phaseChip").textContent=cookingMatchText("title")+" · "+farmCookingName(pendingCook?.recipeId);
      const batch=gameMode==="harvest"?pendingHarvest?.batch:null;
      puzzleScreen.classList.toggle("mode-batch-harvest",!!batch);
      document.querySelector(".goal-count").setAttribute("aria-label",(cook?cookingMatchText("goal"):poultry?poultry.copy("goal"):batch?FarmBatchHarvest.text("goal",language):phaseGoalText())+": "+Math.min(collected,GOAL)+"/"+GOAL);
      if(batch)document.getElementById("phaseChip").textContent=FarmBatchHarvest.text("title",language);
      const goalKey=cook?"cook:"+pendingCook?.recipeId:poultry?gameMode+":"+poultry.kinds[0]+
        (gameMode==="worm-start"?":"+pendingPoultryPuzzle?.cropId:gameMode==="loom-spin"||gameMode==="basin-dye"?":"+pendingPoultryPuzzle?.key:""):
        batch?"batch:"+Object.keys(batch.goals).join(","):gameMode==="cleanup"?(activeTarget||"mixed"):gameMode+":"+activeCropId;
      if (goalIcon.dataset.kind !== goalKey) {
        goalIcon.dataset.kind = goalKey;
        if(cook||poultry){
          const art=document.createElement("img");art.src=cook?farmCookingArt(pendingCook?.recipeId):tileSpriteUri({type:poultry.kinds[0]});art.alt="";art.style.cssText="width:100%;height:100%;object-fit:contain";goalIcon.replaceChildren(art);
        }else if(batch){
          goalIcon.innerHTML=farmSprite("inventory","farm-ui-sprite");
        }else if(gameMode==="plant"||gameMode==="harvest"){
          goalIcon.innerHTML='<span class="produce-icon"></span>';
          goalIcon.firstElementChild.style.backgroundImage='url("'+(gameMode==="plant"?seedPacketSprite(activeCropId):cropRasterSprite(activeCropId,"produce"))+'")';
          goalIcon.firstElementChild.style.backgroundPosition="center";goalIcon.firstElementChild.style.backgroundSize="contain";goalIcon.firstElementChild.style.backgroundRepeat="no-repeat";
        }else if (activeTarget) {
          goalIcon.innerHTML = '<span class="produce-icon debris-icon"></span>';
          goalIcon.firstElementChild.style.backgroundImage = 'url("' + DEBRIS_SPRITES[activeTarget] + '")';
        } else {
          const pile=document.createElement("img");
          pile.src=EXTRA_SPRITES["trash-pile"];
          pile.style.cssText="width:100%;height:100%;object-fit:contain";
          goalIcon.replaceChildren(pile);
        }
      }
      if(cook)renderPreparationMatchDetails("cook-slop",cookingMatchText("warn"));
      else if(poultry)renderPreparationMatchDetails(poultry.danger,poultry.copy("warn"));
      else renderMissionDetails();
      if(typeof FarmHarvestBatchUI!=="undefined")FarmHarvestBatchUI.syncPuzzle(batch?.goals||null,batch?.progress||null);
      const moveChip = document.getElementById("moveChip");
      moveChip.classList.toggle("is-low", moves <= 5);
      moveChip.setAttribute("aria-label", MOBILE_COPY[language].moves + ": " + moves);
    }
    
