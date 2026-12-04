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
      const cleanupBar=document.getElementById("cleanupMissionProgress");
      const cleanupPercent=cleanupMissionProgressPercent();
      if(cleanupBar){const value=Math.round(cleanupPercent);cleanupBar.hidden=!cleanup;cleanupBar.setAttribute("aria-valuenow",String(value));cleanupBar.setAttribute("aria-valuetext",value+"%");cleanupBar.setAttribute("aria-label",({"pt-BR":"Progresso da limpeza inicial",en:"Initial cleanup progress",zh:"初始清理进度"})[language]||"Progresso da limpeza inicial");document.getElementById("cleanupMissionProgressFill").style.width=cleanupPercent+"%";}
      document.getElementById("farmZoneProgress").hidden=cleanup;
      const screenCopy=FARM_SCREEN_COPY[language]||FARM_SCREEN_COPY["pt-BR"];
      document.getElementById("farmTitle").textContent=cleanup?cleanupText("farmTitle"):MOBILE_COPY[language].soilTitle;
      const cleared=farmState.clearedPlots.filter(Boolean).length;
      const readySites=FARM_FUTURE_SITES.filter(site=>farmState.phase>site.cleanAt).length;
      document.getElementById("farmZoneProgress").textContent=cleanup
        ?screenCopy.summary.replace("{clean}",readySites).replace("{phase}",Math.min(farmState.phase,CLEANUP_PHASES))
        :(language==="en"?cleared+(cleared===1?" garden bed ready":" garden beds ready"):language==="zh"?cleared+" 个菜床已准备":cleared+(cleared===1?" canteiro pronto":" canteiros prontos"));
      const clearedTitle=document.getElementById("clearedFarmTitle");clearedTitle.hidden=cleanup;clearedTitle.textContent=MOBILE_COPY[language].soilTitle;
      const startButton=document.getElementById("startGameButton");startButton.disabled=false;startButton.classList.remove("is-disabled");
      const invCount=document.getElementById("farmInventoryCount");
      if(invCount){invCount.textContent=String(inventoryQuantity());document.getElementById("farmInventoryButton").setAttribute("aria-label",inventoryCapacityText());}
      const hasOpenBed=farmState.clearedPlots.some((cleared,index)=>cleared&&!farmState.plots[index]);
      const hasSeeds=CROP_CATALOG.some(crop=>(farmState.seeds[crop.id]||0)>0);
      const canPlant=hasOpenBed&&hasSeeds;
      const startCopy={"pt-BR":{plant:"Jogar plantio"},en:{plant:"Play planting"},zh:{plant:"开始种植"}}[language]||{"pt-BR":{plant:"Jogar plantio"}}["pt-BR"];
      const startLabel=document.getElementById("startGameLabel");startLabel.textContent=cleanup?cleanupText("start"):canPlant?startCopy.plant:"";startLabel.dataset.label=startLabel.textContent;startButton.hidden=!cleanup&&!canPlant;
      const shopButton=document.getElementById("farmShopButton"),shopLabel=houseText("shop");shopButton.hidden=cleanup;shopButton.setAttribute("aria-label",shopLabel);document.getElementById("farmShopButtonLabel").textContent=shopLabel;
      document.getElementById("henHotspot").hidden=true;document.getElementById("henCountPill").hidden=true;
      document.getElementById("farmCoinPill").setAttribute("aria-label",ft("farmCoins")+": "+farmState.coins);
      renderFarmRegion();
      window.updateFarmEditorAvailability?.();
      window.updateFreeFieldCrops?.();
      window.renderFarmHouse?.();
    }
    function showFarmToast(message){
      const toast=document.getElementById("farmToast");toast.textContent=message;toast.classList.add("show");
      clearTimeout(farmToastTimer);farmToastTimer=setTimeout(()=>toast.classList.remove("show"),2400);
    }
    function persistFarmState(){
      farmState.schemaVersion=FARM_SAVE_VERSION;farmState.level=levelFromXp(farmState.xp||0);
      try{const previous=localStorage.getItem(FARM_SAVE_KEY);if(previous){JSON.parse(previous);localStorage.setItem(FARM_BACKUP_KEY,previous);}}catch(_){/* Never copy corrupt bytes into the backup. */}
      try{localStorage.setItem(FARM_SAVE_KEY,JSON.stringify(farmState));}
      catch(error){console.warn("Little Farm could not save progress",error);}
    }
    function saveFarmState(){persistFarmState();updateFarmScreen();}
    function updateHud(){
      updateProgressHud();
      goalCurrentEl.textContent="×"+Math.max(0,GOAL-collected);document.getElementById("goalTotal").textContent="";goalProgressEl.style.width=Math.min(100,collected/GOAL*100)+"%";movesEl.textContent=moves;
      document.querySelector(".goal-label").textContent=GAME_COPY[language].mission;
      document.querySelector(".goal-count").setAttribute("aria-label",phaseGoalText()+": "+Math.min(collected,GOAL)+"/"+GOAL);
      document.getElementById("phaseChip").textContent=gameMode==="cleanup"&&pendingPlotClean!==null?(language==="en"?"Bed cleanup · ":language==="zh"?"菜床清理 · ":"Limpeza · Canteiro ")+(pendingPlotClean+1):gameMode==="plant"?GAME_COPY[language].plant+" · "+cropName(activeCropId):gameMode==="harvest"?GAME_COPY[language].harvest+" · "+cropName(activeCropId):cleanupText("phase")+" "+activePhase;
      puzzleScreen.classList.toggle("mode-cleanup",gameMode==="cleanup");
      puzzleScreen.classList.toggle("mode-plant",gameMode==="plant");
      puzzleScreen.classList.toggle("mode-harvest",gameMode==="harvest");
      const goalKey=gameMode==="cleanup"?(activeTarget||"mixed"):gameMode+":"+activeCropId;
      if (goalIcon.dataset.kind !== goalKey) {
        goalIcon.dataset.kind = goalKey;
        if(gameMode==="plant"||gameMode==="harvest"){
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
      renderMissionDetails();
      const moveChip = document.getElementById("moveChip");
      moveChip.classList.toggle("is-low", moves <= 5);
      moveChip.setAttribute("aria-label", MOBILE_COPY[language].moves + ": " + moves);
    }
    
