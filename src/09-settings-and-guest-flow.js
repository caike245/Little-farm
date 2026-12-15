function changeMusicVolume(amount){
      musicVolume=Math.max(0,Math.min(100,Math.round((musicVolume+amount)*100)))/100;
      persistAudioPreferences();syncAudioSettingsControls();syncAudioBuses();syncFarmTheme();
    }
    syncAudioSettingsControls();
    volumeDown.addEventListener("click",()=>changeMusicVolume(-.1));volumeUp.addEventListener("click",()=>changeMusicVolume(.1));
    const loginLanguage=document.getElementById("farmLoginLanguage"),loginLanguageLabel=document.getElementById("farmLoginLanguageLabel");
    function syncLoginLanguage(){if(loginLanguage)loginLanguage.value=language;if(loginLanguageLabel)loginLanguageLabel.textContent=t("language");}
    languageSelect.addEventListener("change",()=>{
      language=Object.hasOwn(translations,languageSelect.value)?languageSelect.value:"pt-BR";
      try{localStorage.setItem("littleFarmLanguage",language);}catch(_){}
      applyLanguage();syncLoginLanguage();
    });
    loginLanguage?.addEventListener("change",()=>{languageSelect.value=loginLanguage.value;languageSelect.dispatchEvent(new Event("change",{bubbles:true}));});
    syncLoginLanguage();if(loginLanguage)loginLanguage.disabled=false;
    document.getElementById("menuFarm").addEventListener("click", () => {closeSettingsMenu(); returnToFarm();});
    function openSettings(event){
      const inGame = !puzzleScreen.classList.contains("screen-hidden");
      document.getElementById("farmAccountSettings").hidden=inGame;
      document.getElementById("farmEditorSetting").hidden = inGame;
      document.getElementById("menuFarm").hidden = !inGame;
      document.getElementById("menuFarmLabel").textContent = ft("goFarm");
      settingsReturnFocus=event.currentTarget;
      closeOtherMenus("settingsOverlay");
      settingsOverlay.classList.add("show");closeSettings.focus();
    }
    function closeSettingsMenu(){settingsOverlay.classList.remove("show");(settingsReturnFocus||settingsButton).focus();}
    settingsButton.addEventListener("click",openSettings);
    farmSettingsButton.addEventListener("click",event=>{if(settingsOverlay.classList.contains("show"))closeSettingsMenu();else openSettings(event);});
    closeSettings.addEventListener("click",closeSettingsMenu);
    settingsOverlay.addEventListener("click",event=>{if(event.target===settingsOverlay)closeSettingsMenu();});
    document.addEventListener("keydown",event=>{if(event.key==="Escape"&&settingsOverlay.classList.contains("show"))closeSettingsMenu();});
    document.getElementById("hintButton").addEventListener("click",()=>{
      if(busy||finished)return;
      for(let i=0;i<grid.length;i++){
        for(const j of [i+1,i+SIZE]){
          if(j>=grid.length||!adjacent(i,j))continue;
          swapInGrid(i,j);const valid=playableMatch(findMatches());swapInGrid(i,j);
          if(valid){
            const cells=[boardEl.children[i],boardEl.children[j]];cells.forEach(cell=>{cell.classList.add("hint");setTimeout(()=>cell.classList.remove("hint"),1600);});
            setStatus("hintTry");return;
          }
        }
      }
      shuffleBoard();
    });
    document.body.classList.add("farm-view");
    document.getElementById("goFarmButton").addEventListener("click",()=>document.body.classList.add("farm-view"));
    const dock=document.getElementById("farmDock"),dockFarm=document.getElementById("farmActionsButton");
    const dockMore=document.getElementById("farmMoreButton"),dockMoreMenu=document.getElementById("farmMoreMenu");
    const dockClock=document.getElementById("farmMoreClock"),dockClockTime=document.getElementById("farmMoreClockTime");
    const farmMoreCopy=()=>({
      "pt-BR":["Mais","Mais opções","Hora da fazenda","Dia","Noite"],
      en:["More","More options","Farm time","Day","Night"],
      es:["Más","Más opciones","Hora de la granja","Día","Noche"],
      ja:["その他","その他の設定","農場の時刻","昼","夜"],
      zh:["更多","更多选项","农场时间","白天","夜晚"]
    })[language]||["Mais","Mais opções","Hora da fazenda","Dia","Noite"];
    let dockClockTimer=null;
    function drawFarmMoreClock(){
      if(dockMoreMenu.hidden||document.hidden||typeof farmGameClock!=="function")return;
      const {hours,minutes,night}=farmGameClock();
      const value=[hours,minutes].map(part=>String(part).padStart(2,"0")).join(":");
      if(dockClockTime.dateTime!==value){dockClockTime.dateTime=value;dockClockTime.textContent=value;}
      const period=String(night===true);
      if(dockClock.dataset.night!==period)dockClock.dataset.night=period;
      const copy=farmMoreCopy(),title=copy[night?4:3];
      if(dockClock.title!==title)dockClock.title=title;
      if(dockClock.hidden)dockClock.hidden=false;
    }
    function syncFarmMoreClock(){
      if(dockMoreMenu.hidden||document.hidden){
        if(dockClockTimer!==null)clearInterval(dockClockTimer);
        dockClockTimer=null;
        return;
      }
      drawFarmMoreClock();
      if(dockClockTimer===null)dockClockTimer=setInterval(drawFarmMoreClock,400);
    }
    document.addEventListener("visibilitychange",syncFarmMoreClock);
    window.addEventListener("littlefarm-clock-change",drawFarmMoreClock);
    function closeFarmMore(restoreFocus=false){
      if(dockMoreMenu.hidden)return;
      dockMoreMenu.hidden=true;
      syncFarmMoreClock();
      dockMore.setAttribute("aria-expanded","false");
      updateDockSelection();
      if(restoreFocus)dockMore.focus({preventScroll:true});
    }
    function localizeFarmMore(){
      const copy=farmMoreCopy();
      document.getElementById("farmMoreLabel").textContent=copy[0];
      dockMore.setAttribute("aria-label",copy[1]);
      document.getElementById("farmMoreClockLabel").textContent=copy[2];
    }
    dockMore.addEventListener("click",()=>{
      if(!dockMoreMenu.hidden){closeFarmMore();return;}
      if(!puzzleScreen.classList.contains("screen-hidden")||dock.inert)return;
      dockMoreMenu.hidden=false;dockMore.setAttribute("aria-expanded","true");
      syncFarmMoreClock();
      updateDockSelection();
    });
    document.addEventListener("pointerdown",event=>{
      if(!dockMoreMenu.contains(event.target)&&!dockMore.contains(event.target))closeFarmMore();
    },true);
    document.addEventListener("keydown",event=>{
      if(event.key==="Escape"&&!dockMoreMenu.hidden){closeFarmMore(true);event.preventDefault();}
    });
    document.getElementById("languageSelect").addEventListener("change",()=>{closeFarmMore();localizeFarmMore();});
    localizeFarmMore();
    if(typeof mountFarmLoginRewards==="function")mountFarmLoginRewards(dockMoreMenu,closeFarmMore);

    const inventoryPanel=document.getElementById("farmInventory"),shopPanel=document.getElementById("seedShop");
    const panels=[["settings",settingsOverlay,farmSettingsButton],["inventory",inventoryPanel,document.getElementById("farmInventoryButton")],["shop",shopPanel,document.getElementById("farmShopButton")]];
    let previousBrowse;
    function updateDockSelection(){
      const selected=panels.find(([,panel])=>panel.classList.contains("show"));
      const active=document.querySelector("#farmMissionsDialog[open]")?document.getElementById("farmMissionsButton"):
        !dockMoreMenu.hidden||document.querySelector("#farmVisitsDialog[open],#farmSkillsDialog[open],#farmEllieDialog[open],#farmLoginRewardsDialog[open]")?dockMore:
        selected?.[2]||dockFarm;
      farmSettingsButton.setAttribute("aria-pressed",String(active===farmSettingsButton));
      for(const item of dock.querySelectorAll(":scope > .dock-tab")){
        item.classList.toggle("is-current",item===active);
        item.setAttribute("aria-pressed",String(item===active));
      }
      for(const [,panel,item] of panels)item.setAttribute("aria-expanded",String(panel.classList.contains("show")));
      const browse=shopBrowseOnly();
      if(previousBrowse!==browse&&shopPanel.classList.contains("show"))updateSeedShop();
      previousBrowse=browse;
    }
    const dockObserver=new MutationObserver(()=>{
      if(!puzzleScreen.classList.contains("screen-hidden")||dock.inert)closeFarmMore();
      updateDockSelection();
    });
    for(const panel of [puzzleScreen,...panels.map(([,panel])=>panel)])
      dockObserver.observe(panel,{attributes:true,attributeFilter:["class"]});
    dockObserver.observe(dock,{attributes:true,attributeFilter:["inert"]});
    window.addEventListener("littlefarm-missions-visibility",updateDockSelection);
    window.addEventListener("littlefarm-more-visibility",updateDockSelection);
    updateDockSelection();
    dockFarm.addEventListener("click",()=>{
      if(!puzzleScreen.classList.contains("screen-hidden"))return;
      closeFarmMore();closeOtherMenus();dockFarm.focus();
    });
    applyLanguage();
    createBoard();updateFarmScreen();
    window.applyFarmAccountSave=(snapshot)=>{
      window.cancelFarmFriendHarvestMatch();
      closeFarmMore();window.closeFarmSkills?.();
      closeFarmShopPurchase();closeInventory(false);
      clearFarmInteriorPuzzleReturn();closeFarmInterior();
      closeFarmCooking();cancelFarmCookingPuzzle();
      closeLivestockForPuzzle();cancelLivestockPuzzle();cancelPoultryIncubationPuzzle();cancelPoultryEggCollectionPuzzle();
      farmState=normalizeFarmSave(snapshot.progress);
      selectedSeedCrop=farmState.selectedCrop;
      gameMode="cleanup";pendingPlant=null;pendingHarvest=null;pendingPlotClean=null;pendingCleanupDebris=null;farmReward=null;
      window.LittleFarmWorld.loadAccountWorld(snapshot.world?JSON.stringify(snapshot.world):null);
      returnToFarm();
      createBoard();updateFarmScreen();
      window.dispatchEvent(new Event("littlefarm-clock-change"));
    };
  
