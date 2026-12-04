function changeMusicVolume(amount){musicVolume=Math.max(.05,Math.min(1,musicVolume+amount));volumeValue.textContent=Math.round(musicVolume*100)+"%";syncAudioBuses();}
    volumeDown.addEventListener("click",()=>changeMusicVolume(-.1));volumeUp.addEventListener("click",()=>changeMusicVolume(.1));
    languageSelect.addEventListener("change",()=>{language=translations[languageSelect.value]?languageSelect.value:"pt-BR";localStorage.setItem("littleFarmLanguage",language);applyLanguage();});
    document.getElementById("menuFarm").addEventListener("click", () => {closeSettingsMenu(); returnToFarm();});
    function openSettings(event){
      window.closeFarmActions?.();window.LittleFarmWorld?.exitEditing();
      const inGame = !puzzleScreen.classList.contains("screen-hidden");
      document.querySelector(".settings-card nav").hidden = inGame;
      document.getElementById("menuFarm").hidden = !inGame;
      document.getElementById("menuFarm").textContent = ft("goFarm");
      settingsReturnFocus=event.currentTarget;
      document.querySelectorAll(".seed-shop-overlay.show").forEach(menu=>menu.classList.remove("show"));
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
    document.getElementById("startGameButton").addEventListener("click",()=>{window.closeFarmActions?.();if(!puzzleScreen.classList.contains("screen-hidden"))document.body.classList.remove("farm-view");});
    document.getElementById("goFarmButton").addEventListener("click",()=>document.body.classList.add("farm-view"));
    const dock=document.getElementById("farmDock"),dockFarm=document.getElementById("farmActionsButton"),farmActions=document.getElementById("farmActionPanel");
    const inventoryPanel=document.getElementById("farmInventory"),shopPanel=document.getElementById("seedShop");
    const panels=[["settings",settingsOverlay,farmSettingsButton],["inventory",inventoryPanel,document.getElementById("farmInventoryButton")],["shop",shopPanel,document.getElementById("farmShopButton")]];
    let previousBrowse;
    function updateDockSelection(){
      const selected=panels.find(([,panel])=>panel.classList.contains("show"));
      const active=selected?.[2]||dockFarm;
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
    updateDockSelection();
    window.closeFarmActions=()=>{farmActions.hidden=true;dockFarm.setAttribute("aria-expanded","false");};
    dockFarm.addEventListener("click",()=>{
      if(!puzzleScreen.classList.contains("screen-hidden")){
        if(busy)return;
        closeOtherMenus();returnToFarm();return;
      }
      window.LittleFarmWorld?.exitEditing();
      if(farmActions.hidden){closeOtherMenus();farmActions.hidden=false;dockFarm.setAttribute("aria-expanded","true");}
      else window.closeFarmActions();
    });
    document.getElementById("farmActionsClose").addEventListener("click",()=>{window.closeFarmActions();dockFarm.focus();});
    document.getElementById("focusFarmHouseButton").addEventListener("click",()=>{window.closeFarmActions();window.LittleFarmWorld?.focusHouse();dockFarm.focus();});
    document.addEventListener("keydown",event=>{if(event.key==="Escape"&&!farmActions.hidden){window.closeFarmActions();dockFarm.focus();}});
    farmScreen.addEventListener("pointerdown",event=>{if(!farmActions.hidden&&!event.target.closest("#farmActionPanel,#farmDock"))window.closeFarmActions();});
    applyLanguage();
    const guestHasSave=!!(localStorage.getItem(FARM_SAVE_KEY)||localStorage.getItem(FARM_BACKUP_KEY));
    if(!guestHasSave){farmState=normalizeFarmSave({});saveFarmState();}
    createBoard();updateFarmScreen();
    function showGuestGate(){
      const copy={"pt-BR":{title:"Sua fazenda",text:"Seu progresso fica salvo neste aparelho como convidado.",continue:"Continuar de onde parei",fresh:"Começar do zero"},en:{title:"Your farm",text:"Your progress is saved on this device as a guest.",continue:"Continue where I left off",fresh:"Start from zero"},zh:{title:"你的农场",text:"进度将以访客身份保存在此设备上。",continue:"继续上次进度",fresh:"从头开始"}}[language]||{};
      const gate=document.createElement("div");gate.className="guest-gate";gate.innerHTML='<section class="guest-card" role="dialog" aria-modal="true"><div class="guest-mark">🌱</div><h2></h2><p></p><button class="guest-continue" type="button"></button><button class="guest-new" type="button"></button></section>';
      gate.querySelector("h2").textContent=copy.title;gate.querySelector("p").textContent=copy.text;gate.querySelector(".guest-continue").textContent=copy.continue;gate.querySelector(".guest-new").textContent=copy.fresh;
      dock.inert=true;
      const closeGate=()=>{gate.remove();dock.inert=false;};
      gate.querySelector(".guest-continue").addEventListener("click",closeGate);
      gate.querySelector(".guest-new").addEventListener("click",()=>{localStorage.removeItem(FARM_SAVE_KEY);localStorage.removeItem(FARM_BACKUP_KEY);farmState=normalizeFarmSave({});selectedSeedCrop="carrot";window.LittleFarmWorld?.resetNewGame();saveFarmState();closeGate();});
      document.body.appendChild(gate);
    }
    showGuestGate();
  
