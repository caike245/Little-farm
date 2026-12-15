// One Match-3 win clears each of the five starter props.
    let pendingCleanupDebris=null;
    const DIRECT_CLEANUP_COPY={
      "pt-BR":{action:"Limpar",remaining:"{n} etapas restantes",farm:"Voltar à fazenda",partial:"Esta parte precisa de mais uma limpeza. O restante do terreno não mudou.",removed:"Você retirou o entulho escolhido e ganhou moedas.",lost:"O entulho escolhido continua no mapa. Tente mais uma vez.","bedPhase":"Limpeza · Canteiro {n}","bedTitle":"Canteiro limpo!","bedText":"Este canteiro já pode receber sementes. Limpe os outros quando quiser."},
      en:{action:"Clean",remaining:"{n} passes left",farm:"Return to farm",partial:"This spot needs one more pass. The rest of the field is unchanged.",removed:"You removed the selected debris and earned coins.",lost:"The selected debris is still on the map. Try again.","bedPhase":"Bed cleanup · {n}","bedTitle":"Bed cleared!","bedText":"This bed is ready to plant. Clear the others whenever you like."},
      zh:{action:"清理",remaining:"还需清理 {n} 次",farm:"返回农场",partial:"这里还需清理一次，其他地块没有变化。",removed:"你已清理选中的杂物并获得金币。",lost:"所选杂物仍在地图上，请再试一次。","bedPhase":"菜床清理 · {n}","bedTitle":"菜床清理完成！","bedText":"这块菜床可以播种了。其他菜床可以随时清理。"},
      es:{"action":"Limpiar","remaining":"Faltan {n} etapas","farm":"Volver a la granja","partial":"Aún falta limpiar esta zona una vez más. El resto del terreno no cambió.","removed":"Retiraste los escombros que elegiste y ganaste monedas.","lost":"Los escombros siguen en el mapa. Inténtalo de nuevo.","bedPhase":"Limpieza · Cantero {n}","bedTitle":"¡Cantero limpio!","bedText":"Ya puedes sembrar en este cantero. Limpia los demás cuando quieras."},
      ja:{"action":"片づける","remaining":"残り {n} 回","farm":"農場に戻る","partial":"ここはあと1回の片づけが必要です。ほかの場所は変わりません。","removed":"選んだガラクタを片づけて、コインを獲得しました。","lost":"ガラクタはまだ残っています。もう一度挑戦しましょう。","bedPhase":"畑の片づけ · {n}","bedTitle":"畑の片づけ完了！","bedText":"この畑に種をまけるようになりました。ほかの畑はいつでも片づけられます。"}
    };
    const directCleanupText=key=>(DIRECT_CLEANUP_COPY[language]||DIRECT_CLEANUP_COPY["pt-BR"])[key];
    function cleanupResultLabels(won){
      const direct=Boolean(pendingCleanupDebris),bed=pendingPlotClean!==null;
      const complete=!bed&&farmState.phase>CLEANUP_PHASES;
      if(!won)return {title:cleanupText("loseTitle"),detail:direct?directCleanupText("lost"):cleanupText("loseText"),action:t("retry")};
      if(bed)return {title:directCleanupText("bedTitle"),detail:directCleanupText("bedText"),action:GAME_COPY[language].continue};
      return {
        title:cleanupText(complete?"cleanupCompleteTitle":"winTitle"),
        detail:complete?cleanupText("finalText"):direct?directCleanupText("removed"):cleanupText("winText"),
        action:direct?directCleanupText("farm"):MOBILE_COPY[language][complete?"shop":"nextPhase"]
      };
    }
    function paintCleanupResult(won){
      const copy=cleanupResultLabels(won);
      document.getElementById("resultTitle").textContent=copy.title;
      document.getElementById("resultText").textContent=copy.detail;
      document.getElementById("playAgain").textContent=copy.action;
    }
    function remainingDirectCleanup(state=farmState){
      return normalizeCleanupDebris(state.phase,state.debrisRemaining);
    }
    function consumeDirectCleanup(kind){
      const remaining=remainingDirectCleanup();
      if(!remaining[kind])return null;
      farmState.debrisRemaining={...remaining,[kind]:0,directVersion:2};
      return 0;
    }
    function directCleanupKinds(kind){
      return [kind,...debrisKinds.filter(candidate=>candidate!==kind).slice(0,5)];
    }
    function startDirectCleanupRun(kind){
      if(!window.LittleFarmCanPlay?.()||!STARTER_CLEANUP_KINDS.includes(kind)||remainingDirectCleanup()[kind]<=0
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
    const fieldCropNodes=new Map(),bedNodes=new WeakMap();
    const growthTimerLayer=document.createElement("div");
    growthTimerLayer.className="farm-growth-timer-layer";
    growthTimerLayer.setAttribute("aria-hidden","true");
    farmScreen.appendChild(growthTimerLayer);
    function syncGrowthTimerPosition(button,entry=bedNodes.get(button)){
      const slot=entry?.growthTimer;
      if(!slot||slot.hidden)return;
      const {left,top}=button.style;
      slot.toggleAttribute("data-positioned",Boolean(left&&top));
      if(slot.style.left!==left)slot.style.left=left;
      if(slot.style.top!==top)slot.style.top=top;
    }
    function setGrowthTimer(entry,countdown){
      if(!entry.growthTimer&&!countdown)return;
      if(!entry.growthTimer){
        const slot=document.createElement("span"),badge=document.createElement("span");
        slot.className="farm-growth-timer-slot"+(entry.field?" is-field-timer":"");
        badge.className="farm-growth-timer-badge";slot.append(badge);growthTimerLayer.append(slot);entry.growthTimer=slot;
      }
      const slot=entry.growthTimer;
      if(slot.hidden!==!countdown)slot.hidden=!countdown;
      if(countdown){setCropLabel(slot.firstElementChild,countdown);syncGrowthTimerPosition(entry.button,entry);}
    }
    const cropFruitStatus=()=>({en:"Fruit in",zh:"结果中",es:"Fructificando",ja:"結実中"}[language]||"Frutificando");
    function setCropLabel(node,value){if(node.textContent!==value)node.textContent=value;}
    function setCropAria(node,value){if(node.getAttribute("aria-label")!==value)node.setAttribute("aria-label",value);}
    // Bottom anchors by visible silhouette rather than the transparent sprite box.
    // [planted bed, legacy open-field plant] percent of the hit area.
    const harvestAnchorByCrop=Object.freeze({
      "carrot":[81,50],"tomato":[91,59],"strawberry":[116,51],"blueberry":[127,56],
      "corn":[129,58],"banana":[129,58],"potato":[89,56],"orange":[129,58],
      "grape":[129,59],"broccoli":[87,54],"apple":[129,59],"cucumber":[83,52],
      "pumpkin":[83,52],"pear":[129,59],"eggplant":[91,59],"peach":[129,59],
      "pepper":[91,59],"pineapple":[129,58],"lettuce":[81,50],"watermelon":[124,55],
      "wood-tree":[129,58],"sugarcane":[129,59],"hay":[75,46],"wheat":[91,58]
    });
    function setPaintedCropScale(entry,id,stage){
      const seed=FARM_FRUIT_PATCHES.has(id)?entry.field?farmPatchSeed(entry.x,entry.y):Number(entry.button.dataset.patchSeed)||0:0;
      const key=id+":"+stage+":"+seed;if(entry.cropPaintKey===key)return;
      entry.cropPaintKey=key;
      const size=farmCropVisualSize(id,stage),layout=farmFruitPatch(id,stage,seed);
      entry.fruitPatch=layout;
      const {icon}=entry;
      icon.classList.toggle("is-fruit-patch",!!layout);
      if(layout){
        // One element and shared art, with as many layers as this bed needs.
        const layers=layout.slice().reverse();
        icon.style.setProperty("--fruit-patch-images",layers.map(()=>"var(--crop-art)").join(","));
        icon.style.setProperty("--fruit-patch-sizes",layers.map(([, ,w])=>w*100+"% "+w*100+"%").join(","));
        icon.style.setProperty("--fruit-patch-positions",layers.map(([x,y,w])=>
          (x-w*.5)/(1-w)*100+"% "+(y-w)/(1-w)*100+"%").join(","));
      }
      if(entry.field)entry.icon.style.setProperty("--field-crop-scale",String(size));
      else {
        entry.icon.style.setProperty("--plot-crop-size",size*100+"%");
        entry.icon.style.setProperty("--plot-crop-base",(38-size*6)+"%");
      }
    }
    function setHarvestBubble(entry,crop,ready){
      const item=ready?crop.id:"";
      const patch=ready?entry.fruitPatch:null;
      if(entry.harvestItem===item&&entry.harvestPatch===patch)return;
      entry.harvestItem=item;entry.harvestPatch=patch;
      entry.label.classList.toggle("harvest-bubble",!!item);
      if(!item){entry.label.style.removeProperty("--harvest-item");return;}
      const art=crop.category==="wood"?"assets/farm-painted/wood-item.webp":cropRasterSprite(item);
      const anchor=harvestAnchorByCrop[item];
      if(anchor){
        const size=farmCropVisualSize(item,"ready"),oldSize=entry.field?1:tallBedCrop(crop)?1.16:.74;
        const offset=patch?(entry.field?59:Math.max(57,Math.min(item==="grape"?98:83,100*(1-Math.min(...patch.map(([,y,w])=>y-w)))-2))):
          Math.max(entry.field?37:52,anchor[entry.field?1:0]+(size-oldSize)*(entry.field?46:74));
        entry.label.style.setProperty("--harvest-anchor",Math.round(offset)+"%");
      }
      else entry.label.style.removeProperty("--harvest-anchor");
      entry.label.style.setProperty("--harvest-item",'url("'+new URL(art,document.baseURI).href+'")');
    }
    function updateFreeFieldCrops(){
      // Keep legacy on-map crop targets mounted until a pending hold becomes a tap or an edit.
      if(farmScreen.classList.contains("is-map-hold-pending"))return;
      const seen=new Set(),now=Date.now();
      for(const plot of farmState.phase>CLEANUP_PHASES?(farmState.fieldCrops||[]):[]){
        const crop=CROP_BY_ID[plot.crop];if(!crop)continue;
        seen.add(plot.id);
        let entry=fieldCropNodes.get(plot.id);
        if(!entry){
          const button=document.createElement("button"),icon=document.createElement("span"),label=document.createElement("span");
          button.type="button";button.className="farm-field-crop";button.dataset.fieldCropId=plot.id;
          icon.className="farm-field-crop-art";icon.setAttribute("aria-hidden","true");label.className="farm-field-crop-status";
          const id=plot.id;button.addEventListener("click",()=>handleFieldCropTap(id));
          button.append(icon,label);freeCropLayer.append(button);
          entry={button,icon,label,field:true};fieldCropNodes.set(id,entry);
        }
        const {button,icon,label}=entry;
        if(entry.x!==plot.x){entry.x=plot.x;button.style.left=plot.x+"%";}
        if(entry.y!==plot.y){entry.y=plot.y;button.style.top=plot.y+"%";}
        const {elapsed,sproutAt,readyAt,production}=FarmWeather.growth(plot,crop,now),sprout=now<sproutAt;
        const fruitReady=crop.perennial&&now>=readyAt;
        let status="",art="";
        if(crop.perennial){
          if(sprout){art=FIELD_SPROUT_ART;status=gameText("growing");}
          else if(fruitReady)art=fieldRipeArt(crop.id);
          else{art=fieldTreeArt(crop.id);status=cropFruitStatus();}
        }else if(crop.id==="carrot"){
          const progress=elapsed/crop.growthMs;art=!sprout?fieldRipeArt(crop.id):progress<.45?FIELD_SPROUT_ART:CROP_STAGE_SPRITES.carrotGrowing;
          if(sprout){status=gameText("growing");}
        }else{
          art=!sprout?fieldRipeArt(crop.id):FIELD_SPROUT_ART;
          if(sprout){status=gameText("growing");}
        }
        if(entry.art!==art){entry.art=art;icon.style.setProperty("--crop-art",'url("'+new URL(art,document.baseURI).href+'")');}
        const ready=!!plot.pendingYield||(crop.perennial?fruitReady:!sprout);
        setPaintedCropScale(entry,crop.id,art===FIELD_SPROUT_ART?"sprout":ready?"ready":"growing");
        setHarvestBubble(entry,crop,ready);
        if(entry.ready!==ready){entry.ready=ready;button.classList.toggle("ready",ready);}
        if(entry.perennial!==crop.perennial){entry.perennial=crop.perennial;button.classList.toggle("perennial",!!crop.perennial);}
        const countdown=ready?"":formatGrowthTime(Math.max(0,readyAt-now));
        const fullLabel=plot.pendingYield?houseText("partial"):ready?(crop.category==="wood"?farmCookingText("chop"):farmHarvestLabel(production)):status+" · "+countdown;
        setGrowthTimer(entry,countdown);
        label.hidden=!ready;setCropLabel(label,ready?fullLabel:"");
        setCropAria(button,cropName(crop.id)+" · "+fullLabel);
      }
      for(const [id,entry] of fieldCropNodes)if(!seen.has(id)){entry.growthTimer?.remove();entry.button.remove();fieldCropNodes.delete(id);}
    }
    window.updateFreeFieldCrops=updateFreeFieldCrops;
    // Existing field crops stay harvestable, but new planting starts from a garden bed.
    const GARDEN_BED_ART={empty:"assets/crops/bed-raised.webp"};
    const tallBedCrop=crop=>crop.perennial||crop.category==="wood"||crop.id==="corn"||crop.id==="sugarcane";
    function renderPlantingPlots(){
      const grid=document.getElementById("plantingGrid");
      while(grid.children.length>farmState.plots.length){
        bedNodes.get(grid.lastElementChild)?.growthTimer?.remove();grid.lastElementChild.remove();
      }
      for(let index=grid.children.length;index<farmState.plots.length;index++){
        const button=document.createElement("button");button.type="button";button.className="plant-plot";button.dataset.index=index;
        const bed=document.createElement("span"),icon=document.createElement("span");
        bed.className="plot-bed-art";bed.setAttribute("aria-hidden","true");
        bed.style.backgroundImage='url("'+GARDEN_BED_ART.empty+'")';
        icon.className="plot-crop-art";icon.setAttribute("aria-hidden","true");button.append(bed,icon);
        const label=document.createElement("span");label.className="plot-action";button.appendChild(label);bedNodes.set(button,{button,icon,label,art:null});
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
        const entry=bedNodes.get(button);if(!entry)return;
        const {icon,label}=entry,hidden=!farmState.clearedPlots[index];
        if(button.hidden!==hidden)button.hidden=hidden;
        if(hidden){setGrowthTimer(entry,"");return;}
        if(!plot){
          if(!icon.hidden)icon.hidden=true;
          if(entry.art){entry.art=null;icon.style.removeProperty("--crop-art");}
          if(button.className!=="plant-plot empty-plot")button.className="plant-plot empty-plot";
          const seedCrop=CROP_BY_ID[selectedSeedCrop]||CROP_BY_ID.carrot;
          setHarvestBubble(entry,null,false);
          setGrowthTimer(entry,"");label.hidden=true;setCropLabel(label,"");
          setCropAria(button,gameText("select")+" "+cropName(seedCrop.id)+" · "+(farmState.seeds[seedCrop.id]||0)+" "+gameText("seed"));return;
        }
        const crop=CROP_BY_ID[plot.crop]||CROP_BY_ID.carrot,{elapsed,sproutAt,readyAt,production}=FarmWeather.growth(plot,crop,now);
        const sproutStage=now<sproutAt,ready=!!plot.pendingYield||now>=readyAt;
        let status="",art="";
        if(crop.id==="carrot"){
          art=ready?fieldRipeArt(crop.id):elapsed>=crop.growthMs*.45?CROP_STAGE_SPRITES.carrotGrowing:FIELD_SPROUT_ART;
        }else if(crop.perennial&&!sproutStage){
          art=ready?fieldRipeArt(crop.id):fieldTreeArt(crop.id);
        }else{
          art=ready?fieldRipeArt(crop.id):FIELD_SPROUT_ART;
        }
        if(!ready){
          status=sproutStage||!crop.perennial?gameText("growing"):cropFruitStatus();
        }
        if(icon.hidden)icon.hidden=false;
        if(entry.art!==art){entry.art=art;icon.style.setProperty("--crop-art",'url("'+new URL(art,document.baseURI).href+'")');}
        setPaintedCropScale(entry,crop.id,art===FIELD_SPROUT_ART?"sprout":ready?"ready":"growing");
        setHarvestBubble(entry,crop,ready);
        const classes="plant-plot planted crop-"+crop.id+(ready?" ready":"")+
          (art!==FIELD_SPROUT_ART&&tallBedCrop(crop)?" is-tree":"")+(art===FIELD_SPROUT_ART?" is-sprout":"");
        if(button.className!==classes)button.className=classes;
        const countdown=ready?"":formatGrowthTime(Math.max(0,readyAt-now));
        const fullLabel=plot.pendingYield?houseText("partial"):ready?(crop.category==="wood"?farmCookingText("chop"):farmHarvestLabel(production)):status+" · "+countdown;
        setGrowthTimer(entry,countdown);
        label.hidden=!ready;setCropLabel(label,ready?fullLabel:"");
        setCropAria(button,cropName(crop.id)+" · "+fullLabel);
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
    function farmFriendHarvestMatch(){return gameMode==="harvest"?pendingHarvest?.friend||null:null;}
    function finishFarmFriendHarvestMatch(won=false,reason="cancel",restore=true){
      const attempt=farmFriendHarvestMatch();if(!attempt)return false;
      const valid=attempt.state===farmState&&attempt.uid===window.LittleFarmProfileUid;
      pendingHarvest=null;gameMode="cleanup";quitRun=true;busy=false;finished=true;boardRunId++;
      overlay.classList.remove("show");puzzleScreen.classList.add("screen-hidden");farmScreen.classList.remove("screen-hidden");
      document.body.classList.add("farm-view");
      attempt.done(valid&&won,valid?reason:"cancel",valid&&restore);
      return true;
    }
    window.startFarmFriendHarvestMatch=(cropId,done)=>{
      if(typeof done!=="function"||!Object.hasOwn(CROP_BY_ID,cropId)||!window.LittleFarmCanPlay?.()||
        !puzzleScreen.classList.contains("screen-hidden")||farmScreen.classList.contains("screen-hidden"))return false;
      pendingCleanupDebris=null;pendingPlotClean=null;pendingPlant=null;farmReward=null;
      gameMode="harvest";activeCropId=cropId;
      pendingHarvest={crop:cropId,weather:FarmWeather.kindAt(Date.now()),friend:{state:farmState,uid:window.LittleFarmProfileUid,done}};
      missionProgress={};harvestBugHit=false;
      farmScreen.classList.add("screen-hidden");puzzleScreen.classList.remove("screen-hidden");document.body.classList.remove("farm-view");
      try{createBoard();startMusic();}
      catch(err){finishFarmFriendHarvestMatch(false,"error");console.error("Friend harvest Match-3 failed",err);}
      return true;
    };
    window.cancelFarmFriendHarvestMatch=()=>finishFarmFriendHarvestMatch(false,"cancel",false);
    function beginFarmPuzzle(mode,cropId,plotIndex,golden=false){
      pendingCleanupDebris=null;gameMode=mode;activeCropId=cropId;
      pendingPlant=mode==="plant"?(typeof plotIndex==="object"?{field:true,x:plotIndex.x,y:plotIndex.y,crop:cropId}:{plotIndex,crop:cropId}):null;
      pendingHarvest=mode==="harvest"?(typeof plotIndex==="object"?{fieldId:plotIndex.fieldId,crop:cropId}:{plotIndex,crop:cropId}):null;
      if(pendingPlant&&golden===true)pendingPlant.golden=true;
      if(pendingHarvest)pendingHarvest.weather=FarmWeather.kindAt(Date.now());
      missionProgress={seed:0,soil:0,water:0,manure:0};harvestBugHit=false;
      farmScreen.classList.add("screen-hidden");puzzleScreen.classList.remove("screen-hidden");document.body.classList.remove("farm-view");
      createBoard();startMusic();
    }
    function canDirectFarmPlant(crop){
      return !!crop&&!crop.perennial&&typeof farmSkillLevel==="function"&&farmSkillLevel("directPlant")>0;
    }
    function startPlantingRun(index,cropId,golden=false){
      const crop=CROP_BY_ID[cropId];if(!crop)return false;
      if(!window.LittleFarmCanPlay?.()||farmState.phase<=CLEANUP_PHASES||
        farmScreen.classList.contains("screen-hidden")||farmScreen.classList.contains("is-world-editing"))return false;
      // Level locks purchases, not seeds the player already owns.
      if((golden?farmGoldStock("seed",cropId):(farmState.seeds[cropId]||0))<1){showFarmToast(gameText("seedNeed"));openSeedShop();return false;}
      if(!Number.isInteger(index)||index<0||index>=farmState.plots.length||
        !farmState.clearedPlots[index]||farmState.plots[index])return false;
      if(canDirectFarmPlant(crop)){
        const plantedAt=Date.now(),previousChoice=farmState.selectedCrop,previousSeed=selectedSeedCrop;
        const totals=farmState.missions?.totals,previousPlantTotal=totals?.plant,previousPass=farmState.seasonPass;
        farmState.plots[index]={crop:crop.id,plantedAt,weatherCycleAt:plantedAt,...(golden?{guaranteedGold:true}:{})};
        if(golden)changeFarmSeed(crop.id,true,-1);else farmState.seeds[crop.id]--;
        farmState.selectedCrop=crop.id;
        selectedSeedCrop=crop.id;
        // This is a planting action, not a Match-3 victory. The XP award saves both together.
        FarmMissionState.record("plant");
        if(grantFarmXp(20,{requireSave:true})===null){
          farmState.plots[index]=null;if(golden)changeFarmSeed(crop.id,true,1);else farmState.seeds[crop.id]++;
          farmState.selectedCrop=previousChoice;selectedSeedCrop=previousSeed;
          if(totals&&previousPlantTotal!==undefined)totals.plant=previousPlantTotal;
          farmState.seasonPass=previousPass;
          showFarmToast(language==="en"?"Could not save. Your seed was kept.":language==="zh"?"无法保存，种子已保留。":"Não foi possível salvar. Sua semente foi mantida.");
          return false;
        }
        updateFarmScreen();
        const copy=GAME_COPY[language]||GAME_COPY["pt-BR"];
        showFarmToast(copy.plantWinText.replace("{crop}",cropName(crop.id)));
      }else beginFarmPuzzle("plant",cropId,index,golden);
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
        preparations.push({entry,crop,...(typeof farmSeedFirstYield==="function"?farmSeedFirstYield(entry.plant,quantity):{quantity,gold:entry.plant.pendingYield?entry.plant.pendingGold||0:rollFarmGold(quantity)})});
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
      const status=now<sproutAt?gameText("growing"):cropFruitStatus();
      showFarmToast(status+" · "+formatGrowthTime((now<sproutAt?sproutAt:readyAt)-now));return false;
    }
    function handleFieldCropTap(id){
      const plot=(farmState.fieldCrops||[]).find(entry=>entry.id===id);if(!plot)return;
      const crop=CROP_BY_ID[plot.crop]||CROP_BY_ID.carrot;
      if(crop.category==="wood"){harvestFarmWood({fieldId:id});return;}
      startHarvestRun({fieldId:id},crop.id);
    }
