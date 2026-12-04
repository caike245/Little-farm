function startCurrentPhase(){
      if(farmState.phase>CLEANUP_PHASES){
        // Keep the main action aligned with the next farm task after the land is cleared.
        const plotIndex=farmState.clearedPlots.findIndex((cleared,index)=>cleared&&!farmState.plots[index]);
        const preferredCrop=farmState.selectedCrop||"carrot";
        const cropId=(farmState.seeds[preferredCrop]||0)>0?preferredCrop:CROP_CATALOG.find(crop=>(farmState.seeds[crop.id]||0)>0)?.id;
        if(plotIndex>=0&&cropId){startPlantingRun(plotIndex,cropId);return;}
        // Locked beds are purchased in the shop, never cleaned as part of phase replay.
        openSeedShop();
        return;
      }
      pendingPlotClean=null;pendingPlant=null;pendingHarvest=null;gameMode="cleanup";
      activePhase=farmState.phase;activeTarget=phaseTargetFor(farmState.phase);activeKinds=debrisKinds.slice();
      farmState.phaseGoal=8+Math.min(6,farmState.phase-1);
      farmScreen.classList.add("screen-hidden");puzzleScreen.classList.remove("screen-hidden");document.body.classList.remove("farm-view");
      createBoard();startMusic();
    }
    function startPlotCleaningRun(index){pendingPlotClean=index;gameMode="cleanup";activePhase=1;activeTarget=null;activeKinds=debrisKinds.slice();pendingPlant=null;pendingHarvest=null;farmScreen.classList.add("screen-hidden");puzzleScreen.classList.remove("screen-hidden");document.body.classList.remove("farm-view");createBoard();startMusic();}

    const FIELD_SPROUT_ART="assets/field-crops/sprout.webp";
    const fieldRipeArt=cropId=>"assets/field-crops/"+cropId+"-ready.webp";
    const fieldTreeArt=cropId=>"assets/field-crops/"+cropId+"-growing.webp";
    const SEED_PACKS=Object.fromEntries(CROP_CATALOG.map(crop=>[crop.id,crop.seedPack||3]));
    const freeCropLayer=document.createElement("div");
    freeCropLayer.className="farm-free-crop-layer";
    freeCropLayer.setAttribute("aria-label",language==="en"?"Field crops":language==="zh"?"田间作物":"Cultivos no terreno");
    farmScreen.appendChild(freeCropLayer);
    function updateFreeFieldCrops(){
      freeCropLayer.replaceChildren();
      for(const plot of farmState.fieldCrops||[]){
        const crop=CROP_BY_ID[plot.crop];if(!crop)continue;
        const button=document.createElement("button"),icon=document.createElement("span"),label=document.createElement("span");
        button.type="button";button.className="farm-field-crop";button.dataset.fieldCropId=plot.id;
        button.style.left=plot.x+"%";button.style.top=plot.y+"%";
        icon.className="farm-field-crop-art";icon.setAttribute("aria-hidden","true");label.className="farm-field-crop-status";
        const elapsed=Math.max(0,Date.now()-plot.plantedAt),sprout=elapsed<crop.growthMs;
        const fruitReady=crop.perennial&&Date.now()>=Number(plot.fruitReadyAt||plot.plantedAt+crop.growthMs);
        let status="",remaining=0,art="";
        if(crop.perennial){
          if(sprout){art=FIELD_SPROUT_ART;status=gameText("growing");remaining=crop.growthMs-elapsed;}
          else if(fruitReady)art=fieldRipeArt(crop.id);
          else{art=fieldTreeArt(crop.id);status=language==="en"?"Fruit in":language==="zh"?"结果中":"Frutificando";remaining=Number(plot.fruitReadyAt||plot.plantedAt+crop.growthMs)-Date.now();}
        }else if(crop.id==="carrot"){
          const progress=elapsed/crop.growthMs;art=elapsed>=crop.growthMs?fieldRipeArt(crop.id):progress<.45?FIELD_SPROUT_ART:CROP_STAGE_SPRITES.carrotGrowing;
          if(elapsed<crop.growthMs){status=gameText("growing");remaining=crop.growthMs-elapsed;}
        }else{
          art=elapsed>=crop.growthMs?fieldRipeArt(crop.id):FIELD_SPROUT_ART;
          if(elapsed<crop.growthMs){status=gameText("growing");remaining=crop.growthMs-elapsed;}
        }
        icon.style.backgroundImage='url("'+art+'")';
        const ready=crop.perennial?fruitReady:elapsed>=crop.growthMs;
        button.classList.toggle("ready",ready);button.classList.toggle("perennial",crop.perennial);
        label.textContent=plot.pendingYield?houseText("partial"):ready?(language==="en"?"Harvest":language==="zh"?"收获":"Colher"):status+" · "+formatGrowthTime(remaining);
        button.setAttribute("aria-label",cropName(crop.id)+" · "+label.textContent);
        button.append(icon,label);button.addEventListener("click",()=>handleFieldCropTap(plot.id));freeCropLayer.append(button);
      }
    }
    window.updateFreeFieldCrops=updateFreeFieldCrops;
    // Existing field crops stay harvestable, but new planting starts from a garden bed.
    const GARDEN_BED_ART={
      empty:"assets/crops/bed-empty.webp?v=meadow-1",
      carrot:["assets/crops/carrot-seedling.webp?v=meadow-1","assets/crops/carrot-growing.webp?v=meadow-1","assets/crops/carrot-ready.webp?v=meadow-1"]
    };
    function renderPlantingPlots(){
      const grid=document.getElementById("plantingGrid");
      while(grid.children.length>farmState.plots.length)grid.lastElementChild.remove();
      for(let index=grid.children.length;index<farmState.plots.length;index++){
        const button=document.createElement("button");button.type="button";button.className="plant-plot";button.dataset.index=index;
        const bed=document.createElement("span"),icon=document.createElement("span");
        bed.className="plot-bed-art";bed.setAttribute("aria-hidden","true");
        icon.className="plot-crop-art";icon.setAttribute("aria-hidden","true");button.append(bed,icon);
        const label=document.createElement("span");label.className="plot-action";button.appendChild(label);
        button.addEventListener("click",()=>handlePlotTap(index));grid.appendChild(button);
      }
      updatePlantingPlots();
      updateFreeFieldCrops();
    }
    function formatGrowthTime(milliseconds){const seconds=Math.max(0,Math.ceil(milliseconds/1000));return String(Math.floor(seconds/60)).padStart(2,"0")+":"+String(seconds%60).padStart(2,"0");}
    function updatePlantingPlots(){
      const grid=document.getElementById("plantingGrid");if(grid.hidden)return;
      const now=Date.now();
      farmState.plots.forEach((plot,index)=>{
        const button=grid.children[index];if(!button)return;
        const bed=button.querySelector(".plot-bed-art"),icon=button.querySelector(".plot-crop-art"),label=button.querySelector(".plot-action");
        button.className="plant-plot";
        button.hidden=!farmState.clearedPlots[index];
        if(button.hidden)return;
        let bedArt=GARDEN_BED_ART.empty;
        icon.hidden=true;icon.style.backgroundImage="";
        if(!plot){
          bed.style.backgroundImage='url("'+bedArt+'")';
          const seedCrop=CROP_BY_ID[selectedSeedCrop]||CROP_BY_ID.carrot;
          button.classList.add("empty-plot");label.textContent="+";
          button.setAttribute("aria-label",gameText("select")+" "+cropName(seedCrop.id)+" · "+(farmState.seeds[seedCrop.id]||0)+" "+gameText("seed"));return;
        }
        const crop=CROP_BY_ID[plot.crop]||CROP_BY_ID.carrot,elapsed=Math.max(0,now-plot.plantedAt);
        const sproutStage=elapsed<crop.growthMs,fruitAt=Number(plot.fruitReadyAt||plot.plantedAt+crop.growthMs);
        const ready=crop.perennial?now>=fruitAt:!sproutStage;
        let status="",remaining=0,art="";
        if(crop.id==="carrot"){
          // These three painted sprites all share the same soil and front rim.
          bedArt=GARDEN_BED_ART.carrot[ready?2:elapsed/crop.growthMs<.45?0:1];
        }else if(crop.perennial&&!sproutStage){
          art=ready?fieldRipeArt(crop.id):fieldTreeArt(crop.id);
        }else{
          art=ready?fieldRipeArt(crop.id):FIELD_SPROUT_ART;
        }
        if(!ready){
          status=sproutStage||!crop.perennial?gameText("growing"):(language==="en"?"Fruit in":language==="zh"?"结果中":"Frutificando");
          remaining=sproutStage||!crop.perennial?crop.growthMs-elapsed:fruitAt-now;
        }
        bed.style.backgroundImage='url("'+bedArt+'")';
        if(art){icon.hidden=false;icon.style.backgroundImage='url("'+art+'")';}
        button.classList.add("planted","crop-"+crop.id);
        button.classList.toggle("ready",ready);
        button.classList.toggle("is-tree",crop.perennial&&!sproutStage);
        button.classList.toggle("is-sprout",sproutStage);
        label.textContent=plot.pendingYield?houseText("partial"):ready?(language==="en"?"Harvest":language==="zh"?"收获":"Colher"):(status+" · "+formatGrowthTime(remaining));
        button.setAttribute("aria-label",cropName(crop.id)+" · "+(ready?(language==="en"?"Harvest":language==="zh"?"收获":"Colher"):status+" · "+formatGrowthTime(remaining)));
      });
    }
    function beginFarmPuzzle(mode,cropId,plotIndex){
      gameMode=mode;activeCropId=cropId;
      pendingPlant=mode==="plant"?(typeof plotIndex==="object"?{field:true,x:plotIndex.x,y:plotIndex.y,crop:cropId}:{plotIndex,crop:cropId}):null;
      pendingHarvest=mode==="harvest"?(typeof plotIndex==="object"?{fieldId:plotIndex.fieldId,crop:cropId}:{plotIndex,crop:cropId}):null;
      missionProgress={seed:0,soil:0,water:0,manure:0};harvestBugHit=false;
      farmScreen.classList.add("screen-hidden");puzzleScreen.classList.remove("screen-hidden");document.body.classList.remove("farm-view");
      createBoard();startMusic();
    }
    function startPlantingRun(index,cropId){
      const crop=CROP_BY_ID[cropId];if(!crop)return;
      if(levelFromXp(farmState.xp)<crop.unlockLevel){showFarmToast(gameText("lockedAt").replace("{level}",crop.unlockLevel));openSeedShop();return;}
      if((farmState.seeds[cropId]||0)<1){showFarmToast(gameText("seedNeed"));openSeedShop();return;}
      if(!Number.isInteger(index)||!farmState.clearedPlots[index]||farmState.plots[index])return;
      beginFarmPuzzle("plant",cropId,index);
    }
    function startHarvestRun(index,cropId){
      const crop=CROP_BY_ID[cropId],target=getHarvestTarget(typeof index==="object"?index:{plotIndex:index},cropId);
      if(!crop||!target)return;
      if(inventoryFree()===0){showFarmToast(houseText("full"));openSeedShop("sell");return;}
      const plant=target.list[target.index];
      if(plant.pendingYield){
        const harvest=storeHarvest(target,crop,plant.pendingYield);saveFarmState();
        showFarmToast("+ "+harvest.count+" · "+(harvest.left?houseText("left",{count:harvest.left}):inventoryCapacityText()));return;
      }
      beginFarmPuzzle("harvest",cropId,index);
    }
    function handleFieldCropTap(id){
      const plot=(farmState.fieldCrops||[]).find(entry=>entry.id===id);if(!plot)return;
      const crop=CROP_BY_ID[plot.crop]||CROP_BY_ID.carrot,now=Date.now(),elapsed=now-plot.plantedAt;
      if(elapsed<crop.growthMs){showFarmToast(gameText("growing")+" · "+formatGrowthTime(crop.growthMs-elapsed));return;}
      const fruitAt=Number(plot.fruitReadyAt||plot.plantedAt+crop.growthMs);
      if(crop.perennial&&now<fruitAt){showFarmToast((language==="en"?"Fruit in":language==="zh"?"结果中":"Frutificando")+" · "+formatGrowthTime(fruitAt-now));return;}
      startHarvestRun({fieldId:id},crop.id);
    }
    
