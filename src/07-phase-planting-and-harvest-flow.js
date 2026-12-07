// The starter field contains seven debris props and spans ten board wins.
    // Preserve the phase count used by older saves, and keep progress per physical prop.
    let pendingCleanupDebris=null;
    const CLEANUP_DEBRIS_WINS=Object.freeze({stone:1,branch:1,grass:1,bottle:1,can:2,snack:2,shoe:2});
    const DIRECT_CLEANUP_COPY={
      "pt-BR":{action:"Limpar",remaining:"{n} etapas restantes",farm:"Voltar à fazenda",partial:"Esta parte precisa de mais uma limpeza. O restante do terreno não mudou.",removed:"Você retirou o entulho escolhido e ganhou moedas.",lost:"O entulho escolhido continua no mapa. Tente mais uma vez."},
      en:{action:"Clean",remaining:"{n} passes left",farm:"Return to farm",partial:"This spot needs one more pass. The rest of the field is unchanged.",removed:"You removed the selected debris and earned coins.",lost:"The selected debris is still on the map. Try again."},
      zh:{action:"清理",remaining:"还需清理 {n} 次",farm:"返回农场",partial:"这里还需清理一次，其他地块没有变化。",removed:"你已清理选中的杂物并获得金币。",lost:"所选杂物仍在地图上，请再试一次。"}
    };
    const directCleanupText=key=>(DIRECT_CLEANUP_COPY[language]||DIRECT_CLEANUP_COPY["pt-BR"])[key];
    function remainingDirectCleanup(state=farmState){
      const wins=Math.max(0,Math.min(CLEANUP_PHASES,Math.trunc(Number(state.phase)||1)-1));
      const saved=state.debrisRemaining;
      if(saved?.directVersion===1){
        const valid=debrisKinds.every(kind=>Number.isInteger(saved[kind])&&saved[kind]>=0&&saved[kind]<=CLEANUP_DEBRIS_WINS[kind]);
        if(valid&&debrisKinds.reduce((sum,kind)=>sum+saved[kind],0)===CLEANUP_PHASES-wins)
          return Object.fromEntries(debrisKinds.map(kind=>[kind,saved[kind]]));
      }
      // Legacy phases removed pieces by a global percentage and saved mixed counts.
      // Migrate by completed wins, not those old piece counts; a remaining win always has a prop.
      let spent=wins;
      return Object.fromEntries(debrisKinds.map(kind=>{
        const quota=CLEANUP_DEBRIS_WINS[kind],resolved=Math.min(spent,quota);spent-=resolved;
        return [kind,quota-resolved];
      }));
    }
    function consumeDirectCleanup(kind){
      const remaining=remainingDirectCleanup();
      if(!(remaining[kind]>0))return null;
      remaining[kind]--;
      farmState.debrisRemaining={...remaining,directVersion:1};
      return remaining[kind];
    }
    function directCleanupKinds(kind){
      return [kind,...debrisKinds.filter(candidate=>candidate!==kind).slice(0,5)];
    }
    function startDirectCleanupRun(kind){
      if(!window.LittleFarmCanPlay?.()||!Object.hasOwn(CLEANUP_DEBRIS_WINS,kind)||remainingDirectCleanup()[kind]<=0
        ||farmScreen.classList.contains("screen-hidden")||farmScreen.classList.contains("is-world-editing"))return false;
      closeOtherMenus();
      pendingCleanupDebris=kind;pendingPlotClean=null;pendingPlant=null;pendingHarvest=null;gameMode="cleanup";
      farmScreen.classList.add("screen-hidden");puzzleScreen.classList.remove("screen-hidden");document.body.classList.remove("farm-view");
      createBoard();startMusic();return true;
    }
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
      const remaining=remainingDirectCleanup();
      const next=debrisKinds.find(kind=>remaining[kind]>0);
      if(next)startDirectCleanupRun(next);
    }
    function startPlotCleaningRun(index){pendingCleanupDebris=null;pendingPlotClean=index;gameMode="cleanup";activePhase=1;activeTarget=null;activeKinds=debrisKinds.slice();pendingPlant=null;pendingHarvest=null;farmScreen.classList.add("screen-hidden");puzzleScreen.classList.remove("screen-hidden");document.body.classList.remove("farm-view");createBoard();startMusic();}

    const FIELD_SPROUT_ART="assets/field-crops/sprout.webp";
    const fieldRipeArt=cropId=>cropId===FARM_WOOD_CROP?FARM_COOKING_ASSETS.tree:"assets/field-crops/"+cropId+"-ready.webp";
    const fieldTreeArt=cropId=>"assets/field-crops/"+cropId+"-growing.webp";
    const SEED_PACKS=Object.fromEntries(CROP_CATALOG.map(crop=>[crop.id,crop.seedPack||3]));
    const freeCropLayer=document.createElement("div");
    freeCropLayer.className="farm-free-crop-layer";
    freeCropLayer.setAttribute("aria-label",language==="en"?"Field crops":language==="zh"?"田间作物":"Cultivos no terreno");
    farmScreen.appendChild(freeCropLayer);
    function updateFreeFieldCrops(){
      // Keep legacy on-map crop targets mounted until a pending hold becomes a tap or an edit.
      if(farmScreen.classList.contains("is-map-hold-pending"))return;
      freeCropLayer.replaceChildren();
      for(const plot of farmState.fieldCrops||[]){
        const crop=CROP_BY_ID[plot.crop];if(!crop)continue;
        const button=document.createElement("button"),icon=document.createElement("span"),label=document.createElement("span");
        button.type="button";button.className="farm-field-crop";button.dataset.fieldCropId=plot.id;
        button.style.left=plot.x+"%";button.style.top=plot.y+"%";
        icon.className="farm-field-crop-art";icon.setAttribute("aria-hidden","true");label.className="farm-field-crop-status";
        const now=Date.now(),{elapsed,sproutAt,readyAt,production}=FarmWeather.growth(plot,crop,now),sprout=now<sproutAt;
        const fruitReady=crop.perennial&&now>=readyAt;
        let status="",remaining=0,art="";
        if(crop.perennial){
          if(sprout){art=FIELD_SPROUT_ART;status=gameText("growing");remaining=sproutAt-now;}
          else if(fruitReady)art=fieldRipeArt(crop.id);
          else{art=fieldTreeArt(crop.id);status=language==="en"?"Fruit in":language==="zh"?"结果中":"Frutificando";remaining=readyAt-now;}
        }else if(crop.id==="carrot"){
          const progress=elapsed/crop.growthMs;art=!sprout?fieldRipeArt(crop.id):progress<.45?FIELD_SPROUT_ART:CROP_STAGE_SPRITES.carrotGrowing;
          if(sprout){status=gameText("growing");remaining=sproutAt-now;}
        }else{
          art=!sprout?fieldRipeArt(crop.id):FIELD_SPROUT_ART;
          if(sprout){status=gameText("growing");remaining=sproutAt-now;}
        }
        icon.style.backgroundImage='url("'+art+'")';
        const ready=crop.perennial?fruitReady:!sprout;
        button.classList.toggle("ready",ready);button.classList.toggle("perennial",crop.perennial);
        label.textContent=plot.pendingYield?houseText("partial"):ready?farmHarvestLabel(production):status+" · "+formatGrowthTime(remaining);
        button.setAttribute("aria-label",cropName(crop.id)+" · "+label.textContent);
        button.append(icon,label);button.addEventListener("click",()=>handleFieldCropTap(plot.id));freeCropLayer.append(button);
      }
    }
    window.updateFreeFieldCrops=updateFreeFieldCrops;
    // Existing field crops stay harvestable, but new planting starts from a garden bed.
    const GARDEN_BED_ART={empty:"assets/crops/bed-raised.webp"};
    const tallBedCrop=crop=>crop.perennial||crop.category==="wood"||crop.id==="corn"||crop.id==="sugarcane";
    function renderPlantingPlots(){
      const grid=document.getElementById("plantingGrid");
      while(grid.children.length>farmState.plots.length)grid.lastElementChild.remove();
      for(let index=grid.children.length;index<farmState.plots.length;index++){
        const button=document.createElement("button");button.type="button";button.className="plant-plot";button.dataset.index=index;
        const bed=document.createElement("span"),icon=document.createElement("span");
        bed.className="plot-bed-art";bed.setAttribute("aria-hidden","true");
        bed.style.backgroundImage='url("'+GARDEN_BED_ART.empty+'")';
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
        const icon=button.querySelector(".plot-crop-art"),label=button.querySelector(".plot-action");
        button.className="plant-plot";
        button.hidden=!farmState.clearedPlots[index];
        if(button.hidden)return;
        if(!plot){
          icon.hidden=true;icon.style.backgroundImage="";
          const seedCrop=CROP_BY_ID[selectedSeedCrop]||CROP_BY_ID.carrot;
          button.classList.add("empty-plot");label.textContent="+";
          button.setAttribute("aria-label",gameText("select")+" "+cropName(seedCrop.id)+" · "+(farmState.seeds[seedCrop.id]||0)+" "+gameText("seed"));return;
        }
        const crop=CROP_BY_ID[plot.crop]||CROP_BY_ID.carrot,{elapsed,sproutAt,readyAt,production}=FarmWeather.growth(plot,crop,now);
        const sproutStage=now<sproutAt,ready=now>=readyAt;
        let status="",remaining=0,art="";
        if(crop.id==="carrot"){
          art=ready?fieldRipeArt(crop.id):elapsed>=crop.growthMs*.45?CROP_STAGE_SPRITES.carrotGrowing:FIELD_SPROUT_ART;
        }else if(crop.perennial&&!sproutStage){
          art=ready?fieldRipeArt(crop.id):fieldTreeArt(crop.id);
        }else{
          art=ready?fieldRipeArt(crop.id):FIELD_SPROUT_ART;
        }
        if(!ready){
          status=sproutStage||!crop.perennial?gameText("growing"):(language==="en"?"Fruit in":language==="zh"?"结果中":"Frutificando");
          remaining=(sproutStage?sproutAt:readyAt)-now;
        }
        const background='url("'+art+'")';
        icon.hidden=false;
        if(icon.style.backgroundImage!==background)icon.style.backgroundImage=background;
        button.classList.add("planted","crop-"+crop.id);
        button.classList.toggle("ready",ready);
        button.classList.toggle("is-tree",art!==FIELD_SPROUT_ART&&tallBedCrop(crop));
        button.classList.toggle("is-sprout",art===FIELD_SPROUT_ART);
        label.textContent=plot.pendingYield?houseText("partial"):ready?(crop.category==="wood"?farmCookingText("chop"):farmHarvestLabel(production)):(status+" · "+formatGrowthTime(remaining));
        button.setAttribute("aria-label",cropName(crop.id)+" · "+label.textContent);
      });
    }
    function startFarmCookingPuzzle(recipeId,preferGold=false){
      if(!FARM_RECIPE_MAP.has(recipeId)||!farmCookingCanPlay()||!hasFarmCampfire()||
        farmScreen.classList.contains("screen-hidden")||!puzzleScreen.classList.contains("screen-hidden"))return false;
      closeFarmCooking();startCookingBoard(recipeId,"campfire",preferGold);return true;
    }
    function startFarmStovePuzzle(recipeId,preferGold=false){
      const recipe=FARM_RECIPE_MAP.get(recipeId);
      if(!recipe||stoveRecipeBlock(recipe)||!puzzleScreen.classList.contains("screen-hidden")||
        !suspendFarmInteriorForPuzzle())return false;
      startCookingBoard(recipeId,"stove",preferGold);return true;
    }
    function startCookingBoard(recipeId,source,preferGold){
      closeOtherMenus();
      pendingPlant=null;pendingHarvest=null;pendingCleanupDebris=null;pendingPlotClean=null;farmReward=null;
      pendingCook={recipeId,source,preferGold:preferGold===true,state:farmState,uid:window.LittleFarmProfileUid};
      gameMode="cook";
      farmScreen.classList.add("screen-hidden");puzzleScreen.classList.remove("screen-hidden");document.body.classList.remove("farm-view");
      createBoard();startMusic();return true;
    }
    function cancelFarmCookingPuzzle(){
      if(gameMode!=="cook"&&!pendingCook)return;
      pendingCook=null;gameMode="cleanup";quitRun=true;boardRunId++;busy=false;
    }
    function startPoultryIncubationPuzzle(eggKind="egg"){return startPoultryPuzzle("incubate",()=>poultryCanIncubate(eggKind),eggKind);}
    function startPoultryBatchIncubationPuzzle(eggs){
      if(!Array.isArray(eggs)||eggs.length<2)return false;
      const batch=Object.freeze(eggs.slice());
      return startPoultryPuzzle("incubate",()=>!poultryIncubationPlanBlock(batch),undefined,batch);
    }
    function startPoultryEggCollectionPuzzle(){return startPoultryPuzzle("collect-egg",poultryCanCollectEggs);}
    function startLivestockPuzzle(mode){
      if(!livestockMatchRule(mode))return false;
      if(typeof livestockDirectFeedingActive==="function"&&livestockDirectFeedingActive(mode)){
        if(farmScreen.classList.contains("screen-hidden"))return false;
        return finishLivestockDirectFeed(mode);
      }
      return startPoultryPuzzle(mode,()=>livestockPuzzleCanStart(mode));
    }
    function cancelLivestockPuzzle(){
      if(livestockMatchRule())cancelPoultryPuzzle(gameMode);
      else if(pendingPoultryPuzzle&&livestockMatchRule(pendingPoultryPuzzle.mode))cancelPoultryPuzzle(pendingPoultryPuzzle.mode);
    }
    function startPoultryPuzzle(mode,canStart,eggKind,eggs){
      if(!canStart()||farmScreen.classList.contains("screen-hidden")||!puzzleScreen.classList.contains("screen-hidden"))return false;
      if(livestockMatchRule(mode))closeLivestockForPuzzle();
      else closePoultryDialog();
      closeOtherMenus();
      pendingPlant=null;pendingHarvest=null;pendingCleanupDebris=null;pendingPlotClean=null;farmReward=null;
      pendingPoultryPuzzle={mode,eggKind,eggs,state:farmState,uid:window.LittleFarmProfileUid};
      gameMode=mode;
      farmScreen.classList.add("screen-hidden");puzzleScreen.classList.remove("screen-hidden");document.body.classList.remove("farm-view");
      createBoard();startMusic();return true;
    }
    function cancelPoultryIncubationPuzzle(){cancelPoultryPuzzle("incubate");}
    function cancelPoultryEggCollectionPuzzle(){cancelPoultryPuzzle("collect-egg");}
    function cancelPoultryPuzzle(mode){
      if(gameMode!==mode&&pendingPoultryPuzzle?.mode!==mode)return;
      pendingPoultryPuzzle=null;gameMode="cleanup";quitRun=true;boardRunId++;busy=false;
    }
    function beginFarmPuzzle(mode,cropId,plotIndex){
      pendingCleanupDebris=null;gameMode=mode;activeCropId=cropId;
      pendingPlant=mode==="plant"?(typeof plotIndex==="object"?{field:true,x:plotIndex.x,y:plotIndex.y,crop:cropId}:{plotIndex,crop:cropId}):null;
      pendingHarvest=mode==="harvest"?(typeof plotIndex==="object"?{fieldId:plotIndex.fieldId,crop:cropId}:{plotIndex,crop:cropId}):null;
      if(pendingHarvest)pendingHarvest.weather=FarmWeather.kindAt(Date.now());
      missionProgress={seed:0,soil:0,water:0,manure:0};harvestBugHit=false;
      farmScreen.classList.add("screen-hidden");puzzleScreen.classList.remove("screen-hidden");document.body.classList.remove("farm-view");
      createBoard();startMusic();
    }
    function canDirectFarmPlant(crop){
      return !!crop&&!crop.perennial&&typeof farmSkillLevel==="function"&&farmSkillLevel("directPlant")>0;
    }
    function startPlantingRun(index,cropId){
      const crop=CROP_BY_ID[cropId];if(!crop)return false;
      if(!window.LittleFarmCanPlay?.()||farmState.phase<=CLEANUP_PHASES||
        farmScreen.classList.contains("screen-hidden")||farmScreen.classList.contains("is-world-editing"))return false;
      // Level locks purchases, not seeds the player already owns.
      if((farmState.seeds[cropId]||0)<1){showFarmToast(gameText("seedNeed"));openSeedShop();return false;}
      if(!Number.isInteger(index)||index<0||index>=farmState.plots.length||
        !farmState.clearedPlots[index]||farmState.plots[index])return false;
      if(canDirectFarmPlant(crop)){
        const plantedAt=Date.now(),previousChoice=farmState.selectedCrop,previousSeed=selectedSeedCrop;
        const totals=farmState.missions?.totals,previousPlantTotal=totals?.plant;
        farmState.plots[index]={crop:crop.id,plantedAt,weatherCycleAt:plantedAt};
        farmState.seeds[crop.id]--;
        farmState.selectedCrop=crop.id;
        selectedSeedCrop=crop.id;
        // This is a planting action, not a Match-3 victory. The XP award saves both together.
        FarmMissionState.record("plant");
        if(grantFarmXp(20,{requireSave:true})===null){
          farmState.plots[index]=null;farmState.seeds[crop.id]++;
          farmState.selectedCrop=previousChoice;selectedSeedCrop=previousSeed;
          if(totals&&previousPlantTotal!==undefined)totals.plant=previousPlantTotal;
          showFarmToast(language==="en"?"Could not save. Your seed was kept.":language==="zh"?"无法保存，种子已保留。":"Não foi possível salvar. Sua semente foi mantida.");
          return false;
        }
        updateFarmScreen();
        const copy=GAME_COPY[language]||GAME_COPY["pt-BR"];
        showFarmToast(copy.plantWinText.replace("{crop}",cropName(crop.id)));
      }else beginFarmPuzzle("plant",cropId,index);
      return true;
    }
    function farmCropSkillHarvestQuantity(base,production){
      // Roll once for each new harvest; any units that do not fit are stored as pending.
      const adjusted=FarmWeather.adjustedYield(base,production);
      return adjusted+Number(typeof farmSkillRoll==="function"&&farmSkillRoll("extraCrop"));
    }
    function readyHarvestEntries(now=Date.now()){
      const entries=[];
      const take=(plant,ref)=>{
        const crop=plant&&CROP_BY_ID[plant.crop];if(!crop||crop.category==="wood")return;
        if(plant.pendingYield||now>=FarmWeather.growth(plant,crop,now).readyAt)
          entries.push({...ref,crop:crop.id,plant,remaining:!!plant.pendingYield});
      };
      farmState.plots.forEach((plot,plotIndex)=>{if(farmState.clearedPlots[plotIndex])take(plot,{plotIndex});});
      for(const plant of farmState.fieldCrops||[])take(plant,{fieldId:plant.id});
      return entries;
    }
    function refreshHarvestAll(){
      if(typeof FarmHarvestBatchUI==="undefined")return;
      const count=farmState.phase>CLEANUP_PHASES?readyHarvestEntries().length:0;
      FarmHarvestBatchUI.syncFarm(count);
    }
    function putBatchHarvest(entries){
      if(!entries.some(entry=>farmHarvestHasRoom(CROP_BY_ID[entry.crop],entry.plant)))return null;
      const preparations=[];
      for(const entry of entries){
        const crop=CROP_BY_ID[entry.crop],target=getHarvestTarget(entry,entry.crop);
        if(!crop||target?.list[target.index]!==entry.plant)return null;
        const raw=entry.plant.pendingYield||crop.minHarvest+Math.floor(Math.random()*(crop.maxHarvest-crop.minHarvest+1));
        const quantity=entry.plant.pendingYield?raw:farmCropSkillHarvestQuantity(raw,FarmWeather.growth(entry.plant,crop).production);
        preparations.push({entry,crop,quantity,gold:entry.plant.pendingYield?entry.plant.pendingGold||0:rollFarmGold(quantity)});
      }
      const allowance=inventoryBatchAllowance(preparations);
      let stored=0,left=0,rare=0;
      preparations.forEach(({entry,crop,quantity,gold},i)=>{
        const target=getHarvestTarget(entry,crop.id);
        const result=storeHarvest(target,crop,quantity,allowance[i],gold);
        stored+=result.count;left+=result.left;rare+=result.gold;
      });
      return {stored,left,gold:rare};
    }
    function batchHarvestMessage({stored,left,gold}){
      return stored||left?FarmBatchHarvest.text("stored",language,{n:stored})+
        (gold?" · "+farmGoldText("found"):"")+(left?" · "+FarmBatchHarvest.text("left",language,{n:left}):""):FarmBatchHarvest.text("zero",language);
    }
    function startHarvestAll(){
      if(!window.LittleFarmCanPlay?.()||farmState.phase<=CLEANUP_PHASES||farmScreen.classList.contains("screen-hidden")
        ||farmScreen.classList.contains("is-world-editing")||document.querySelector("dialog[open],#overlay.show"))return false;
      const entries=readyHarvestEntries();if(entries.length<2)return false;
      if(!entries.some(entry=>farmHarvestHasRoom(CROP_BY_ID[entry.crop],entry.plant))){showFarmToast(houseText("full"));openInventory();return false;}
      const goals=FarmBatchHarvest.goals(entries),kinds=Object.keys(goals);
      if(!kinds.length){
        const result=putBatchHarvest(entries);
        if(result){saveFarmState();showFarmToast(batchHarvestMessage(result));}
        return !!result;
      }
      closeOtherMenus();
      gameMode="harvest";activeCropId=kinds[0];pendingPlant=null;pendingCleanupDebris=null;pendingPlotClean=null;
      pendingHarvest={weather:FarmWeather.kindAt(Date.now()),batch:{entries,goals,progress:FarmBatchHarvest.blank(goals)}};
      farmScreen.classList.add("screen-hidden");puzzleScreen.classList.remove("screen-hidden");document.body.classList.remove("farm-view");
      createBoard();startMusic();return true;
    }
    function startHarvestRun(index,cropId){
      const crop=CROP_BY_ID[cropId],target=getHarvestTarget(typeof index==="object"?index:{plotIndex:index},cropId);
      if(!crop||!target)return;
      const plant=target.list[target.index];
      if(!cropReadyToHarvest(plant,crop))return;
      if(!farmHarvestHasRoom(crop,plant)){showFarmToast(houseText("full"));openInventory();return;}
      if(plant.pendingYield){
        const harvest=storeHarvest(target,crop,plant.pendingYield);saveFarmState();
        showFarmToast("+ "+harvest.count+" · "+(harvest.gold?farmGoldText("found")+" · ":"")+(harvest.left?houseText("left",{count:harvest.left}):inventoryCapacityText()));return;
      }
      beginFarmPuzzle("harvest",cropId,index);
    }
    function farmHarvestLabel(production){
      const label=language==="en"?"Harvest":language==="zh"?"收获":"Colher";
      return production<1?label+" · −"+Math.round((1-production)*100)+"%":label;
    }
    function cropReadyToHarvest(plot,crop,now=Date.now()){
      const {sproutAt,readyAt}=FarmWeather.growth(plot,crop,now);
      if(now>=readyAt||plot.pendingYield)return true;
      const status=now<sproutAt?gameText("growing"):(language==="en"?"Fruit in":language==="zh"?"结果中":"Frutificando");
      showFarmToast(status+" · "+formatGrowthTime((now<sproutAt?sproutAt:readyAt)-now));return false;
    }
    function handleFieldCropTap(id){
      const plot=(farmState.fieldCrops||[]).find(entry=>entry.id===id);if(!plot)return;
      const crop=CROP_BY_ID[plot.crop]||CROP_BY_ID.carrot;
      if(crop.category==="wood"){harvestFarmWood({fieldId:id});return;}
      startHarvestRun({fieldId:id},crop.id);
    }
