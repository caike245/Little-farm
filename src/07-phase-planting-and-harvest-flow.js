function startCurrentPhase(){
      if(farmState.phase>CLEANUP_PHASES){
        // Keep the main action aligned with the next farm task after the land is cleared.
        const plotIndex=farmState.clearedPlots.findIndex((cleared,index)=>cleared&&!farmState.plots[index]);
        const preferredCrop=farmState.selectedCrop||"carrot";
        const cropId=(farmState.seeds[preferredCrop]||0)>0?preferredCrop:CROP_CATALOG.find(crop=>(farmState.seeds[crop.id]||0)>0)?.id;
        if(plotIndex>=0&&cropId){startPlantingRun(plotIndex,cropId);return;}
        const dirtyPlot=farmState.clearedPlots.findIndex((cleared,index)=>!cleared&&!farmState.plots[index]);
        if(dirtyPlot>=0){startPlotCleaningRun(dirtyPlot);return;}
        if(plotIndex>=0){openSeedShop();return;}
        showFarmToast(({"pt-BR":"Todos os canteiros estão ocupados.",en:"All garden beds are occupied.",zh:"所有菜床都已占用。"})[language]||"Todos os canteiros estão ocupados.");
        return;
      }
      pendingPlotClean=null;pendingPlant=null;pendingHarvest=null;gameMode="cleanup";
      activePhase=farmState.phase;activeTarget=phaseTargetFor(farmState.phase);activeKinds=debrisKinds.slice();
      farmState.phaseGoal=8+Math.min(6,farmState.phase-1);
      farmScreen.classList.add("screen-hidden");puzzleScreen.classList.remove("screen-hidden");document.body.classList.remove("farm-view");
      createBoard();startMusic();
    }
    function startPlotCleaningRun(index){pendingPlotClean=index;gameMode="cleanup";activePhase=1;activeTarget=null;activeKinds=debrisKinds.slice();pendingPlant=null;pendingHarvest=null;farmScreen.classList.add("screen-hidden");puzzleScreen.classList.remove("screen-hidden");document.body.classList.remove("farm-view");createBoard();startMusic();}

    const SEED_PACKS=Object.fromEntries(CROP_CATALOG.map(crop=>[crop.id,crop.seedPack||3]));
    function renderPlantingPlots(){
      const grid=document.getElementById("plantingGrid");
      if(grid.children.length===12){updatePlantingPlots();return;}
      grid.replaceChildren();
      farmState.plots.forEach((plot,index)=>{
        const button=document.createElement("button");button.type="button";button.className="plant-plot";button.dataset.index=index;
        const icon=document.createElement("span");icon.className="crop-sprout";icon.setAttribute("aria-hidden","true");button.appendChild(icon);
        const label=document.createElement("span");label.className="plot-action";button.appendChild(label);
        button.addEventListener("click",()=>handlePlotTap(index));grid.appendChild(button);
      });
      updatePlantingPlots();
    }
    function formatGrowthTime(milliseconds){const seconds=Math.max(0,Math.ceil(milliseconds/1000));return String(Math.floor(seconds/60)).padStart(2,"0")+":"+String(seconds%60).padStart(2,"0");}
    function updatePlantingPlots(){
      const grid=document.getElementById("plantingGrid");if(grid.hidden)return;
      const now=Date.now();
      farmState.plots.forEach((plot,index)=>{
        const button=grid.children[index];if(!button)return;
        const icon=button.querySelector(".crop-sprout"),label=button.querySelector(".plot-action");
        button.className="plant-plot";
        button.style.backgroundImage='url("'+CROP_STAGE_SPRITES.bedEmpty+'")';
        button.style.backgroundSize="contain";button.style.backgroundPosition="center";button.style.backgroundRepeat="no-repeat";
        if(!farmState.clearedPlots[index]){
          icon.style.backgroundImage='url("'+EXTRA_SPRITES["trash-pile"]+'")';button.classList.add("dirty-plot");label.textContent=language==="en"?"Clean":language==="zh"?"清理":"Limpar";button.setAttribute("aria-label",language==="en"?"Clean garden bed "+(index+1):language==="zh"?"清理菜床 "+(index+1):"Limpar canteiro "+(index+1));return;
        }
        if(!plot){
          const seedCrop=CROP_BY_ID[selectedSeedCrop]||CROP_BY_ID.carrot;
          icon.style.backgroundImage="none";
          button.classList.add("empty-plot");label.textContent="＋";
          button.setAttribute("aria-label",gameText("select")+" "+cropName(seedCrop.id)+" · "+(farmState.seeds[seedCrop.id]||0)+" "+gameText("seed"));return;
        }
        // Any planted crop replaces the empty-bed artwork with the plant directly on the field.
        button.style.backgroundImage="none";
        button.style.backgroundColor="transparent";
        button.style.border="0";
        button.style.boxShadow="none";
        const crop=CROP_BY_ID[plot.crop]||CROP_BY_ID.carrot,elapsed=Math.max(0,now-plot.plantedAt),sproutStage=elapsed<crop.growthMs;
        const fruitReady=crop.perennial&&now>=Number(plot.fruitReadyAt||plot.plantedAt+crop.growthMs);
        let status="",remaining=0;
        if(crop.perennial){
          if(sproutStage){icon.style.backgroundImage='url("'+FRUIT_SPROUT_SPRITE+'")';status=gameText("growing");remaining=crop.growthMs-elapsed;}
          else if(!fruitReady){icon.style.backgroundImage='url("'+FRUIT_STAGE_SPRITES[crop.id].tree+'")';status=language==="en"?"Fruit in":language==="zh"?"结果中":"Frutificando";remaining=Number(plot.fruitReadyAt||plot.plantedAt+crop.growthMs)-now;}
          else{icon.style.backgroundImage='url("'+FRUIT_STAGE_SPRITES[crop.id].fruit+'")';}
        }else if(crop.id==="carrot"){
          const ready=elapsed>=crop.growthMs,progress=elapsed/crop.growthMs;
          const art=ready?CROP_STAGE_SPRITES.carrotReady:progress<.45?CROP_STAGE_SPRITES.carrotSeedling:CROP_STAGE_SPRITES.carrotGrowing;
          icon.style.backgroundImage='url("'+art+'")';if(!ready){status=gameText("growing");remaining=crop.growthMs-elapsed;}
        }else{
          const ready=elapsed>=crop.growthMs;
          // Todo vegetal não perene mostra o broto rasterizado enquanto cresce; a arte do vegetal só entra pronto.
          const art=ready?cropRasterSprite(crop.id,"produce"):FRUIT_SPROUT_SPRITE;
          
          icon.style.backgroundImage='url("'+art+'")';
          icon.style.backgroundSize="contain";icon.style.backgroundPosition="center bottom";icon.style.backgroundRepeat="no-repeat";
          if(!ready){status=gameText("growing");remaining=crop.growthMs-elapsed;}
        }
        const ready=crop.perennial?fruitReady:elapsed>=crop.growthMs;
        button.classList.add("planted","crop-"+crop.id);button.classList.toggle("ready",ready);button.classList.toggle("perennial",crop.perennial);button.classList.toggle("fruit-stage-sprout",crop.perennial&&sproutStage);button.classList.toggle("fruit-stage-empty",crop.perennial&&!sproutStage&&!fruitReady);button.classList.toggle("fruit-stage-loaded",crop.perennial&&fruitReady);
        label.textContent=ready?(language==="en"?"Harvest":language==="zh"?"收获":"Colher"):(status+" · "+formatGrowthTime(remaining));
        button.setAttribute("aria-label",cropName(crop.id)+" · "+(ready?(language==="en"?"Harvest":language==="zh"?"收获":"Colher"):status+" · "+formatGrowthTime(remaining)));
      });
    }
    function beginFarmPuzzle(mode,cropId,plotIndex){
      gameMode=mode;activeCropId=cropId;pendingPlant=mode==="plant"?{plotIndex,crop:cropId}:null;pendingHarvest=mode==="harvest"?{plotIndex,crop:cropId}:null;
      missionProgress={seed:0,soil:0,water:0,manure:0};harvestBugHit=false;
      farmScreen.classList.add("screen-hidden");puzzleScreen.classList.remove("screen-hidden");document.body.classList.remove("farm-view");
      createBoard();startMusic();
    }
    function startPlantingRun(index,cropId){
      const crop=CROP_BY_ID[cropId];if(!crop)return;
      if(levelFromXp(farmState.xp)<crop.unlockLevel){showFarmToast(gameText("lockedAt").replace("{level}",crop.unlockLevel));openSeedShop();return;}
      if((farmState.seeds[cropId]||0)<1){showFarmToast(gameText("seedNeed"));openSeedShop();return;}
      beginFarmPuzzle("plant",cropId,index);
    }
    function startHarvestRun(index,cropId){beginFarmPuzzle("harvest",cropId,index);}
    
