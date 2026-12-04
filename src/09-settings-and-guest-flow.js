function changeMusicVolume(amount){musicVolume=Math.max(.05,Math.min(1,musicVolume+amount));volumeValue.textContent=Math.round(musicVolume*100)+"%";syncAudioBuses();}
    volumeDown.addEventListener("click",()=>changeMusicVolume(-.1));volumeUp.addEventListener("click",()=>changeMusicVolume(.1));
    languageSelect.addEventListener("change",()=>{language=translations[languageSelect.value]?languageSelect.value:"pt-BR";localStorage.setItem("littleFarmLanguage",language);applyLanguage();});
    document.getElementById("menuFarm").addEventListener("click", () => {closeSettingsMenu(); returnToFarm();});
    function openSettings(event){
      const inGame = !puzzleScreen.classList.contains("screen-hidden");
      document.querySelector(".settings-card nav").hidden = inGame;
      document.getElementById("farmAccountSettings").hidden=inGame;
      document.getElementById("farmSettingsActions").hidden = inGame;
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
          swapInGrid(i,j);const valid=findMatches().size>0;swapInGrid(i,j);
          if(valid){
            const cells=[boardEl.children[i],boardEl.children[j]];cells.forEach(cell=>{cell.classList.add("hint");setTimeout(()=>cell.classList.remove("hint"),1600);});
            setStatus("hintTry");return;
          }
        }
      }
      shuffleBoard();
    });
    document.body.classList.add("farm-view");
    // Close the farm settings before the existing start handler switches scenes.
    document.getElementById("startGameButton").addEventListener("click",()=>settingsOverlay.classList.remove("show"),true);
    document.getElementById("goFarmButton").addEventListener("click",()=>document.body.classList.add("farm-view"));
    const dock=document.getElementById("farmDock"),dockFarm=document.getElementById("farmActionsButton");
    const inventoryPanel=document.getElementById("farmInventory"),shopPanel=document.getElementById("seedShop");
    const panels=[["settings",settingsOverlay,farmSettingsButton],["inventory",inventoryPanel,document.getElementById("farmInventoryButton")],["shop",shopPanel,document.getElementById("farmShopButton")]];
    let previousBrowse;
    function updateDockSelection(){
      const selected=panels.find(([,panel])=>panel.classList.contains("show"));
      const active=document.querySelector("#farmMissionsDialog[open]")?document.getElementById("farmMissionsButton"):selected?.[2]||dockFarm;
      farmSettingsButton.setAttribute("aria-pressed",String(active===farmSettingsButton));
      for(const item of dock.querySelectorAll("button")){
        item.classList.toggle("is-current",item===active);
        item.setAttribute("aria-pressed",String(item===active));
      }
      for(const [,panel,item] of panels)item.setAttribute("aria-expanded",String(panel.classList.contains("show")));
      const browse=shopBrowseOnly();
      if(previousBrowse!==browse&&shopPanel.classList.contains("show"))updateSeedShop();
      previousBrowse=browse;
    }
    const dockObserver=new MutationObserver(updateDockSelection);
    for(const panel of [puzzleScreen,...panels.map(([,panel])=>panel)])
      dockObserver.observe(panel,{attributes:true,attributeFilter:["class"]});
    window.addEventListener("littlefarm-missions-visibility",updateDockSelection);
    updateDockSelection();
    dockFarm.addEventListener("click",()=>{
      if(!puzzleScreen.classList.contains("screen-hidden"))return;
      closeOtherMenus();dockFarm.focus();
    });
    document.getElementById("focusFarmHouseButton").addEventListener("click",()=>{
      closeSettingsMenu();window.LittleFarmWorld?.focusHouse();dockFarm.focus();
    });
    applyLanguage();
    createBoard();updateFarmScreen();
    window.applyFarmAccountSave=(snapshot)=>{
      farmState=normalizeFarmSave(snapshot.progress);
      selectedSeedCrop=farmState.selectedCrop;
      gameMode="cleanup";pendingPlant=null;pendingHarvest=null;pendingPlotClean=null;pendingCleanupDebris=null;farmReward=null;
      window.LittleFarmWorld.loadAccountWorld(snapshot.world?JSON.stringify(snapshot.world):null);
      returnToFarm();
      createBoard();updateFarmScreen();
    };
  
