function renderMissionDetails(){
      const detail=document.getElementById("missionDetail");if(!detail)return;
      detail.replaceChildren();detail.classList.toggle("is-harvest",gameMode==="harvest");detail.classList.toggle("is-plant",gameMode==="plant");
      detail.hidden=gameMode==="cleanup";if(detail.hidden)return;
      if(gameMode==="plant"){
        for(const [kind,need] of Object.entries(PLANT_RECIPE)){
          const chip=document.createElement("span"), image=document.createElement("img");
          chip.dataset.kind=kind; image.src=tileSpriteUri({type:kind}); image.alt=tileLabel(kind);
          const count=missionProgress[kind]||0;
          chip.append(image);if(count>=need)chip.insertAdjacentHTML("beforeend",farmSprite("check","mission-check"));else chip.append(count+"/"+need);detail.append(chip);
        }
        return;
      }
      const chips=[
        {text:Math.min(collected,HARVEST_GOAL)+"/"+HARVEST_GOAL,label:cropName(activeCropId),src:cropRasterSprite(activeCropId)},
        {label:GAME_COPY[language].scissors,src:farmRasterSprite("scissors")},
        {label:GAME_COPY[language].dangerDetail,src:farmRasterSprite("bug")},
        {text:"+10",label:gameText("goldReward"),src:farmSpriteData.star}
      ];
      for(const {text,label,src} of chips){
        const chip=document.createElement("span"),image=document.createElement("img");
        image.src=src;image.alt=label;chip.title=label;chip.append(image,text||"");detail.append(chip);
      }
    }
    const FARM_SAVE_VERSION=14;
    const FARM_MAX_LAND_EXPANSIONS=12;
    const FARM_LAND_SIDES=["east","west","north","south"];
    function normalizeLandSides(saved){
      const counts={},legacyEast=Number(saved?.landExpansionCount)||0;
      let remaining=FARM_MAX_LAND_EXPANSIONS;
      for(const side of FARM_LAND_SIDES){
        const raw=saved?.landSides?Number(saved.landSides[side])||0:(side==="east"?legacyEast:0);
        counts[side]=Math.max(0,Math.min(remaining,Math.floor(raw)));remaining-=counts[side];
      }
      return counts;
    }
    function normalizePurchasedLand(saved,sides){
      const owned=new Set();
      for(let y=-sides.north;y<=sides.south;y++)for(let x=-sides.west;x<=sides.east;x++)owned.add(x+","+y);
      const paid=[],max=Math.max(0,45-Object.values(sides).reduce((sum,n)=>sum+n,0));
      if(!Array.isArray(saved.landPlots))return paid;
      for(const id of saved.landPlots.slice(0,100)){
        if(paid.length>=max)break;
        if(typeof id!=="string"||!/^-?\d{1,2},-?\d{1,2}$/.test(id)||owned.has(id))continue;
        const [x,y]=id.split(",").map(Number);
        if(x+","+y!==id||![[x-1,y],[x+1,y],[x,y-1],[x,y+1]].some(pair=>owned.has(pair.join(","))))continue;
        paid.push(id);owned.add(id);
      }
      return paid;
    }
    const FARM_SAVE_KEY="littleFarmProgressV2";
    const FARM_BACKUP_KEY="littleFarmProgressV2_backup";
    const normalizePendingYield=(plant,crop)=>Math.min(crop.maxHarvest+1,Math.max(0,Math.floor(Number(plant.pendingYield)||0)));
    const normalizeBestCombo=value=>Number.isSafeInteger(value)&&value>=2?value:0;
    const FARM_RENAME_COST=10000;
    function normalizeFarmPlayerName(raw){
      if(typeof raw!=="string"||raw.length>100)return "";
      const name=raw.normalize("NFC").replace(/\p{Zs}+/gu," ").trim();
      return name.length>=3&&name.length<=24&&/^[\p{L}\p{N}][\p{L}\p{M}\p{N} ._'’-]*$/u.test(name)?name:"";
    }
    function farmPublicName(uid){return farmState.playerName||(uid?"Farm "+uid.slice(-8):"");}
    function farmRenameCost(){return farmState.playerNameChanged?FARM_RENAME_COST:0;}
    function renameFarmPlayer(raw){
      const name=normalizeFarmPlayerName(raw);
      if(!name)return "invalid";
      if(name===farmPublicName(window.LittleFarmProfileUid))return "same";
      const cost=farmRenameCost();
      if(farmState.coins<cost)return "poor";
      const before={playerName:farmState.playerName,playerNameChanged:farmState.playerNameChanged,coins:farmState.coins};
      Object.assign(farmState,{playerName:name,playerNameChanged:true,coins:farmState.coins-cost});
      if(!persistFarmState()){Object.assign(farmState,before);return "failed";}
      return null;
    }
    function normalizeFarmSave(saved){
      const ids=farmRegions.map(r=>r.id),unlocked=Array.isArray(saved.unlockedRegions)?saved.unlockedRegions.filter(id=>ids.includes(id)):[];
      if(!unlocked.includes("home"))unlocked.unshift("home");
      const previousSchema=Number(saved.schemaVersion||2);
      const xp=storedFarmInteger(farmInteger(saved.xp));
      const legacyPhase=Math.max(1,Math.floor(Number(saved.phase)||1));
      const phase=Math.min(CLEANUP_PHASES+1,legacyPhase);
      const debrisRemaining={...normalizeCleanupDebris(phase,previousSchema<7?null:saved.debrisRemaining),directVersion:2};
      const sourcePlots=Array.isArray(saved.plots)?saved.plots:[],sourceBeds=Array.isArray(saved.clearedPlots)?saved.clearedPlots:[];
      const hadLegacyAllBeds=previousSchema<9&&legacyPhase>10;
      let last=Math.max(sourcePlots.length,sourceBeds.length)-1;
      while(last>=0&&!sourceBeds[last]&&!CROP_BY_ID[sourcePlots[last]?.crop])last--;
      const bedCount=Math.max(hadLegacyAllBeds?12:1,last+1);
      const plots=Array.from({length:bedCount},(_,i)=>sourcePlots[i]||null);
      const storedSeeds=saved.seeds&&typeof saved.seeds==="object"?saved.seeds:{};
      const seeds=emptySeedInventory();
      for(const crop of CROP_CATALOG)seeds[crop.id]=Math.max(0,Math.floor(Number(storedSeeds[crop.id])||0));
      if(Number(saved.schemaVersion||2)<5&&seeds.carrot===0)seeds.carrot=5;
      const safePlots=plots.map(plot=>{
        if(!plot||!CROP_BY_ID[plot.crop])return null;
        const crop=CROP_BY_ID[plot.crop],plantedAt=Math.max(0,Number(plot.plantedAt)||Date.now()),safe={crop:crop.id,plantedAt};
        if(plot.guaranteedGold===true)safe.guaranteedGold=true;
        if(crop.perennial){
          safe.fruitReadyAt=Math.max(plantedAt,Number(plot.fruitReadyAt)||plantedAt+crop.growthMs);
          safe.harvestCount=farmCookingCount(plot.harvestCount);
        }
        const cycle=FarmWeather.cycleAt({...safe,weatherCycleAt:plot.weatherCycleAt},crop);if(cycle!==null)safe.weatherCycleAt=cycle;
        const pending=normalizePendingYield(plot,crop);if(pending){safe.pendingYield=pending;safe.pendingGold=normalizeFarmGoldCount(plot.pendingGold,pending);}
        return safe;
      });
      const fieldCrops=Array.isArray(saved.fieldCrops)?saved.fieldCrops.slice(0,200).flatMap((entry,index)=>{
        if(!entry||!CROP_BY_ID[entry.crop])return [];
        const crop=CROP_BY_ID[entry.crop],plantedAt=Math.max(0,Number(entry.plantedAt)||Date.now());
        const safe={id:String(entry.id||`field-crop-${index}`).slice(0,80),x:Math.max(0,Math.min(100,Number(entry.x)||0)),y:Math.max(0,Math.min(100,Number(entry.y)||0)),crop:crop.id,plantedAt};
        if(crop.perennial){
          safe.fruitReadyAt=Math.max(plantedAt,Number(entry.fruitReadyAt)||plantedAt+crop.growthMs);
          safe.harvestCount=farmCookingCount(entry.harvestCount);
        }
        const cycle=FarmWeather.cycleAt({...safe,weatherCycleAt:entry.weatherCycleAt},crop);if(cycle!==null)safe.weatherCycleAt=cycle;
        if(entry.guaranteedGold===true)safe.guaranteedGold=true;
        const pending=normalizePendingYield(entry,crop);if(pending){safe.pendingYield=pending;safe.pendingGold=normalizeFarmGoldCount(entry.pendingGold,pending);}
        return [safe];
      }):[];
      const clearedPlots=Array.from({length:bedCount},(_,i)=>(hadLegacyAllBeds&&i<12)||!!sourceBeds[i]||!!safePlots[i]);
      if(phase>CLEANUP_PHASES&&!clearedPlots.some(Boolean))clearedPlots[0]=true;
      if(legacyPhase>10&&!clearedPlots.some(Boolean))clearedPlots[0]=true;
      const previousCrop=Object.hasOwn(CROP_BY_ID,saved.selectedCrop)?CROP_BY_ID[saved.selectedCrop]:null;
      const selectedCrop=previousCrop&&(seeds[previousCrop.id]>0||previousCrop.unlockLevel<=levelFromXp(xp))?previousCrop.id:"carrot";
      const landSides=normalizeLandSides(saved);
      const accepted=saved.termsAccepted,termsAccepted=Number.isSafeInteger(accepted?.version)&&accepted.version>0&&Number.isSafeInteger(accepted.at)&&accepted.at>0?{version:accepted.version,at:accepted.at}:null;
      const mailboxSeen=Array.isArray(saved.mailboxSeen)?[...new Set(saved.mailboxSeen.slice(-96).filter(id=>typeof id==="string"&&/^[a-z0-9-]{1,64}$/.test(id)))]:[];
      const skills=typeof FarmSkillTree==="undefined"?{}:FarmSkillTree.normalizeLevels(saved.skills);
      const ellieCooking=typeof normalizeFarmEllieCooking==="function"?normalizeFarmEllieCooking(saved.ellieCooking):null;
      const skillCarry=typeof FarmSkillTree==="undefined"?{}:FarmSkillTree.normalizeCarry(saved.skillCarry,skills);
      const skillTrail=typeof FarmSkillTree==="undefined"?null:FarmSkillTree.normalizeTrail(saved.skillTrail);
      const skillNodeLevels=typeof FarmSkillTree==="undefined"?{}:FarmSkillTree.normalizeNodeLevels(saved.skillNodeLevels);
      const houseLevel=Math.min(FARM_HOUSE_MAX,Math.max(0,Math.floor(Number(saved.houseLevel)||0)));
      return {
        schemaVersion:FARM_SAVE_VERSION,
        ...(Object.keys(skills).length?{skills}:{}),
        ...(Object.keys(skillCarry).length?{skillCarry}:{}),
        ...(ellieCooking?{ellieCooking}:{}),
        ...(skillTrail?{skillTrail}:{}),
        ...(skillTrail&&Object.keys(skillNodeLevels).length?{skillNodeLevels}:{}),
        missions:FarmMissionState.normalize(saved.missions,saved),
        ...(saved.friendHarvest&&typeof FarmFriendHarvest!=="undefined"?{friendHarvest:FarmFriendHarvest.normalize(saved.friendHarvest)}:{}),
        friendshipMedals:Number.isSafeInteger(saved.friendshipMedals)&&saved.friendshipMedals>0?saved.friendshipMedals:0,
        ...(globalThis.LittleFarmSeasonPass?{seasonPass:globalThis.LittleFarmSeasonPass.normalize(saved.seasonPass)}:{}),
        ...(mailboxSeen.length?{mailboxSeen}:{}),
        ...(termsAccepted?{termsAccepted}:{}),
        ...(typeof FarmLoginRewards!=="undefined"&&FarmLoginRewards.normalize(saved.loginRewards)?{loginRewards:FarmLoginRewards.normalize(saved.loginRewards)}:{}),
        playerName:normalizeFarmPlayerName(saved.playerName),playerNameChanged:saved.playerNameChanged===true,
        coins:Number.isFinite(Number(saved.coins))?Math.max(0,Math.floor(Number(saved.coins))):0,
        houseLevel,stove:normalizeFarmStove(saved.stove,houseLevel),interior:normalizeHouseInterior(saved.interior,houseLevel),
        landSides,landPlots:normalizePurchasedLand(saved,landSides),
        xp,bestCombo:normalizeBestCombo(saved.bestCombo),level:levelFromXp(xp),phase,
        phaseProgress:phase<=CLEANUP_PHASES?Math.max(0,Math.floor(Number(saved.phaseProgress)||0)):0,
        phaseGoal:phase<=CLEANUP_PHASES?(saved.phaseGoal?Math.max(1,Math.floor(Number(saved.phaseGoal))):8+Math.min(6,phase-1)):0,
        debrisRemaining,unlockedRegions:unlocked,
        regionId:unlocked.includes(saved.regionId)?saved.regionId:"home",
        seeds,selectedCrop,wood:farmCookingCount(saved.wood),cookedInventory:normalizeFarmCookedInventory(saved.cookedInventory),
        goldenInventory:normalizeFarmGold(saved.goldenInventory),cookingJob:normalizeFarmCookingJob(saved.cookingJob),poultry:normalizePoultry(saved.poultry),
        plots:safePlots,clearedPlots,fieldCrops,harvestInventory:Object.fromEntries(CROP_CATALOG.map(c=>[c.id,Math.max(0,Math.floor(Number(saved.harvestInventory?.[c.id])||0))]))
      };
    }
    function loadFarmState(){
      for(const key of [FARM_SAVE_KEY,FARM_BACKUP_KEY]){
        try{
          const raw=FarmSaveStore.get(key);if(!raw)continue;
          const saved=JSON.parse(raw);if(!saved||typeof saved!=="object"||Array.isArray(saved))continue;
          if(Number(saved.schemaVersion||2)>FARM_SAVE_VERSION)continue;
          return normalizeFarmSave(saved);
        }catch(_){/* Try the previous good snapshot. */}
      }
      return normalizeFarmSave({});
    }
    let farmState=loadFarmState();
    farmState.level=levelFromXp(farmState.xp||0);
    if(FarmSaveStore.get(FARM_SAVE_KEY)){
      document.addEventListener("DOMContentLoaded",()=>persistFarmState(),{once:true});
    }
    let levelUpTimer=null;
    function compactFarmCount(value){
      const digits=value.toString();
      if(digits.length<=3)return digits;
      const group=Math.floor((digits.length-1)/3),leading=digits.length-group*3;
      const suffix=["","k","M","B","T","Qa","Qi"][group];
      if(!suffix)return digits[0]+"e"+(digits.length-1);
      const decimal=leading===1&&digits[1]!=="0"?(language==="pt-BR"?",":".")+digits[1]:"";
      return digits.slice(0,leading)+decimal+suffix;
    }
    function updateProgressHud(){
      const xp=farmInteger(farmState.xp),level=exactLevelFromXp(xp),start=xpThreshold(level);
      const earned=xp-start,needed=xpThreshold(level+1n)-start,copy=LEVEL_COPY[language];
      farmState.level=storedFarmInteger(level);
      const shown=compactFarmCount(level),formatted=new Intl.NumberFormat(language);
      const xpLabelFor=value=>value<100000n?value.toString():compactFarmCount(value);
      const progressShort=xpLabelFor(earned)+" / "+xpLabelFor(needed);
      const progressFull=formatted.format(earned)+" / "+formatted.format(needed)+" "+copy.xp;
      const progressWidth=(Number(earned*10000n/needed)/100)+"%";
      for (const ids of [
        ["homeFarmLevel", "homeXpReadout", "homeXpFill"],
        ["gameFarmLevel", "xpReadout", "xpFill"]
      ]) {
        const [levelLabel, xpLabel, xpFill] = ids.map(id => document.getElementById(id));
        levelLabel.textContent=shown;
        levelLabel.dataset.digits=String(shown.length);
        levelLabel.title=MOBILE_COPY[language].level+" "+formatted.format(level);
        xpLabel.textContent=progressShort+(ids[0]==="homeFarmLevel"?" "+copy.xp:"");
        xpLabel.title=progressFull;
        xpFill.style.width=progressWidth;
        levelLabel.closest(".player-badge,.farm-profile")?.setAttribute("aria-label",levelLabel.title+" · "+progressFull);
      }
      const next=LEVEL_REWARDS.find(reward=>reward.level>level),icon=document.getElementById("nextUnlockIcon"),label=document.getElementById("nextUnlockLabel");
      if(icon)icon.innerHTML=farmSprite(next?.id||"lock");
      if(label)label.textContent=next?copy.next+" · "+copy[next.id]:copy.chapter;
    }
    function showLevelUp(level,reward){
      const banner=document.getElementById("levelUpBanner"),title=document.getElementById("levelUpTitle"),rewardText=document.getElementById("levelUpReward");
      if(!banner)return;const copy=LEVEL_COPY[language];
      title.textContent=copy.levelUp+"  "+compactFarmCount(level);
      title.setAttribute("aria-label",copy.levelUp+" "+new Intl.NumberFormat(language).format(level));
      rewardText.textContent=reward?copy.unlocked+": "+copy[reward.id]:"";
      banner.classList.remove("show");void banner.offsetWidth;banner.classList.add("show");clearTimeout(levelUpTimer);levelUpTimer=setTimeout(()=>banner.classList.remove("show"),1900);
    }
    function grantFarmXp(amount,{requireSave=false}={}){
      const oldXp=farmState.xp,oldLevel=farmState.level,oldCarry=farmState.skillCarry;
      const previous=exactLevelFromXp(oldXp);
      const raw=farmInteger(amount),earned=typeof farmSkillReward==="function"?farmSkillReward("xp",raw):{amount:raw};
      if(typeof applyFarmSkillCarry==="function")applyFarmSkillCarry("xp",earned.carry);
      farmState.xp=storedFarmInteger(farmInteger(farmState.xp)+earned.amount);
      const current=exactLevelFromXp(farmState.xp);farmState.level=storedFarmInteger(current);
      if(!persistFarmState()&&requireSave){
        farmState.xp=oldXp;farmState.level=oldLevel;
        if(oldCarry===undefined)delete farmState.skillCarry;
        else farmState.skillCarry=oldCarry;
        return null;
      }
      const reward=LEVEL_REWARDS.find(item=>item.level>previous&&item.level<=current);updateProgressHud();
      if(current>previous)showLevelUp(current,reward);
      return storedFarmInteger(earned.amount);
    }
    function getUnlockedKinds(){return debrisKinds.slice();}
    function cleanupMissionProgressPercent(){
      const phase=Math.max(1,Math.floor(Number(farmState?.phase)||1));
      const goalFor=current=>8+Math.min(6,current-1);
      const total=Array.from({length:CLEANUP_PHASES},(_,index)=>goalFor(index+1)).reduce((sum,value)=>sum+value,0);
      const finishedPhases=Math.min(CLEANUP_PHASES,Math.max(0,phase-1));
      let completed=0;
      for(let current=1;current<=finishedPhases;current++)completed+=goalFor(current);
      if(phase<=CLEANUP_PHASES)completed+=Math.max(0,Math.min(goalFor(phase),Number(farmState?.phaseProgress)||0));
      return Math.max(0,Math.min(100,completed/total*100));
    }
    let selectedRegionIndex=Math.max(0,farmRegions.findIndex(region=>region.id===farmState.regionId));
    let farmToastTimer=null;
    let settingsReturnFocus=null;

    function regionSpriteUse(id,x,y,w,h,z=5,extraClass=""){
      const aliases={house:"farmhouse",coop:"chicken_coop",barn:"red_barn",cabin:"wood_cabin","crop-bed":"carrot_bed","locked-lot":"soil",pine:"pine_tree","apple-tree":"apple_tree",lake:"pond",sunflowers:"sunflower_bed",chicken:"hen"};
      const key=aliases[id]||id,src=MAP_SPRITES[key];if(!src)return "";
      const left=(x/520*100).toFixed(4),top=(y/610*100).toFixed(4),width=(w/520*100).toFixed(4),height=(h/610*100).toFixed(4);
      return '<img class="map-sprite '+(extraClass||"")+'" src="'+src+'" alt="" aria-hidden="true" draggable="false" style="left:'+left+'%;top:'+top+'%;width:'+width+'%;height:'+height+'%;z-index:'+z+'">';
    }
    function renderFarmSites(region,opened,isCleared){
      const layer=document.getElementById("farmSiteLayer");
      const copy=FARM_SCREEN_COPY[language]||FARM_SCREEN_COPY["pt-BR"];
      const active=region.id==="home"&&opened;
      layer.hidden=!active;
      layer.classList.toggle("is-cleared",isCleared);
      if(!active){layer.replaceChildren();return;}
      const layouts=isCleared
        ?[["3%","23%","22%","8%"],["27%","23%","22%","8%"],["51%","23%","22%","8%"],["75%","23%","22%","8%"]]
        :[["4%","27%","43%","15%"],["53%","27%","43%","15%"],["4%","44%","43%","15%"],["53%","44%","43%","15%"]];
      const completePhases=Math.min(CLEANUP_PHASES,Math.max(0,farmState.phase-1));
      const phasePart=farmState.phase<=CLEANUP_PHASES?Math.max(0,Math.min(1,(farmState.phaseProgress||0)/Math.max(1,farmState.phaseGoal||12))):0;
      layer.replaceChildren();
      FARM_FUTURE_SITES.forEach((site,index)=>{
        const [left,top,width,height]=layouts[index];
        const clean=farmState.phase>site.cleanAt;
        const progress=Math.min(100,Math.max(0,(completePhases+(farmState.phase<=site.cleanAt?phasePart:0))/site.cleanAt*100));
        const name=copy.names[index];
        const state=clean?copy.ready:copy.dirty.replace("{phase}",site.cleanAt);
        const button=document.createElement("button");
        button.type="button";button.className="farm-site "+(clean?"is-clean":"is-dirty");
        button.dataset.site=site.id;button.dataset.clean=String(clean);
        button.style.left=left;button.style.top=top;button.style.width=width;button.style.height=height;
        button.setAttribute("aria-label",name+". "+state+". "+(clean?copy.tapReady:copy.tapDirty));
        button.innerHTML='<span class="site-art" aria-hidden="true" style="background-position:'+(site.icon*100/3)+'% '+(clean?"100%":"0%")+'"></span><span class="site-badge" aria-hidden="true">'+FARM_SITE_ICONS[site.icon]+'</span><span class="site-plaque"><b class="site-name"></b><small class="site-state"></small></span><span class="site-progress" aria-hidden="true"><i></i></span>';
        button.querySelector(".site-name").textContent=name;
        button.querySelector(".site-state").textContent=clean?copy.future:state;
        button.querySelector(".site-progress i").style.width=(clean?100:progress)+"%";
        button.addEventListener("click",()=>{
          if(clean)showFarmToast(copy.readyToast);
          else startCurrentPhase();
        });
        layer.appendChild(button);
      });
    }
    function renderFarmRegion(){
      const art=document.getElementById("farmMapArt");
      art.innerHTML="";art.style.backgroundImage="linear-gradient(180deg,#94d66b 0%,#76bd50 47%,#62a847 100%)";art.style.backgroundSize="cover";art.style.backgroundPosition="center";art.style.backgroundRepeat="no-repeat";art.classList.remove("region-locked");
      const farm=document.getElementById("farmScreen");
      const isCleared=farmState.phase>CLEANUP_PHASES;
      farm.classList.toggle("is-cleared",isCleared);
      farm.classList.toggle("is-wild",!isCleared);
      const cleanupPercent=cleanupMissionProgressPercent();
      const groundProps=document.getElementById("groundProps");
      if(groundProps){
        groundProps.hidden=isCleared;
        groundProps.querySelectorAll(".ground-prop").forEach(prop=>{
          const removeAt=Math.max(0,Math.min(100,Number(prop.dataset.cleanupAt)||100));
          prop.hidden=isCleared||cleanupPercent>=removeAt;
        });
      }
      document.getElementById("farmMapPlane").classList.remove("is-region");
      document.getElementById("farmLeafFx").hidden=true;
      document.getElementById("henHotspot").hidden=true;
      const phaseSign=document.getElementById("phaseTrailSign");
      phaseSign.hidden=isCleared;
      if(!isCleared){
        const current=Math.max(1,Math.min(CLEANUP_PHASES,farmState.phase));
        const goal=Math.max(1,Number(farmState.phaseGoal)||12);
        const progress=Math.max(0,Math.min(goal,Number(farmState.phaseProgress)||0));
        document.getElementById("phaseSignLabel").textContent=language==="en"?"Level":language==="zh"?"关卡":"Fase";
        document.getElementById("phaseSignNumber").textContent=String(current);
        document.getElementById("phaseSignProgress").textContent=progress+"/"+goal;
        document.getElementById("phaseSignMeterFill").style.width=(progress/goal*100)+"%";
        phaseSign.setAttribute("aria-label",(language==="en"?"Play level ":language==="zh"?"开始第":"Jogar fase ")+current);
      }
      const region=farmRegions[selectedRegionIndex]||farmRegions[0];
      renderFarmSites(region,farmState.unlockedRegions.includes(region.id),isCleared);
      document.getElementById("regionLockShade").hidden=true;
      const grid=document.getElementById("plantingGrid");
      if(grid.hidden===isCleared)grid.hidden=!isCleared;
      grid.inert=!isCleared;
      if(isCleared)renderPlantingPlots();
      if(window.LittleFarmWorld?.refresh)window.LittleFarmWorld.refresh();
    }
        function chooseFarmRegion(step){selectedRegionIndex=(selectedRegionIndex+step+farmRegions.length)%farmRegions.length;renderFarmRegion();}

    
