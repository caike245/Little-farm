function tileSpriteUri(item){
      if(gameMode==="cleanup")return DEBRIS_SPRITES[item.type]||GAME_RASTER_SPRITES.cleanup.stone;
      if(gameMode==="plant")return item.type==="seed"?seedPacketSprite(activeCropId):farmRasterSprite(item.type);
      if(EXTRA_SPRITES[item.type])return EXTRA_SPRITES[item.type];
      if(item.type==="goldenCrop")return cropRasterSprite(item.cropId||activeCropId,"produce",true);
      if(item.type===activeCropId)return cropRasterSprite(activeCropId,"produce",item.golden);
      return farmRasterSprite(item.type);
    }
    function tileLabel(itemOrType){
      const item=typeof itemOrType==="object"?itemOrType:{type:itemOrType},type=item.type;
      if(gameMode==="cleanup")return cleanupText("pieces")[type]||type;
      if(gameMode==="plant")return type==="seed"?gameText("seed")+" de "+cropName(activeCropId):GAME_COPY[language].typeNames[type]||type;
      if(type==="goldenCrop")return cropName(item.cropId||activeCropId)+" · "+gameText("goldReward");
      if(type==="gloves")return language==="en"?"Gardening gloves":language==="zh"?"园艺手套":"Luvas";
      if(type==="package")return language==="en"?"Clear produce bag":language==="zh"?"透明包装袋":"Embalagem";
      if(type==="coin")return language==="en"?"Coin":language==="zh"?"金币":"Moeda";
      return type===activeCropId?cropName(activeCropId):GAME_COPY[language].typeNames[type]||type;
    }

    function setStatus(key){ statusKey=key;statusEl.textContent = t(key); }
    function updateAudioLabels(){
      musicToggle.setAttribute("aria-label",musicEnabled?t("musicOn"):t("musicOff"));musicToggle.setAttribute("title",musicEnabled?t("musicOn"):t("musicOff"));
      soundToggle.setAttribute("aria-label",soundEnabled?t("effectsOn"):t("effectsOff"));soundToggle.setAttribute("title",soundEnabled?t("effectsOn"):t("effectsOff"));
      document.getElementById("musicToggleLabel").textContent=t(musicEnabled?"musicStateOn":"musicStateOff");document.getElementById("soundToggleLabel").textContent=t(soundEnabled?"effectsStateOn":"effectsStateOff");
      volumeDown.setAttribute("aria-label",t("volumeDown"));volumeUp.setAttribute("aria-label",t("volumeUp"));
      document.querySelector(".volume-controls").setAttribute("aria-label",t("musicVolume"));languageSelect.setAttribute("aria-label",t("language"));
      settingsButton.setAttribute("aria-label",t("settingsButton"));settingsButton.setAttribute("title",t("settingsButton"));closeSettings.setAttribute("aria-label",t("closeSettings"));
      farmSettingsButton.setAttribute("aria-label",t("settingsButton"));farmSettingsButton.setAttribute("title",t("settingsButton"));
    }
    function updateFarmPlayerLabel(fallback=({"pt-BR":"Jogador",en:"Player",zh:"玩家"})[language]){
      const label=document.getElementById("farmPlayerName");
      label.textContent=farmPublicName(window.LittleFarmProfileUid)||fallback;label.title=label.textContent;
    }
    function applyLanguage(){
      const chrome={
        "pt-BR":{player:"Jogador",level:"Nv.",farm:"Fazenda",store:"Loja",rank:"Ranking",settings:"Configurações",close:"Fechar",home:"Ir para a casa",later:"Ranking indisponível"},
        en:{player:"Player",level:"Lv.",farm:"Farm",store:"Shop",rank:"Rank",settings:"Settings",close:"Close",home:"Go to the house",later:"Ranking unavailable"},
        zh:{player:"玩家",level:"等级",farm:"农场",store:"商店",rank:"排行",settings:"设置",close:"关闭",home:"回到农舍",later:"排行榜暂未开放"}
      }[language];
      updateFarmPlayerLabel(chrome.player);
      for(const [id,key] of [["farmLevelCaption","level"],["farmNavLabel","farm"],["farmPanelTitle","farm"],["farmShopButtonLabel","store"],["farmRankingLabel","rank"],["focusFarmHouseButtonLabel","home"]]){
        document.getElementById(id).textContent=chrome[key];
      }
      document.getElementById("farmRankingButton").title=document.getElementById("farmRankingButton").disabled?chrome.later:chrome.rank;
      const copy={".board-shell":"board","#board":"grid","#closeResult":"viewBoard","#comboWord":"combo","#settingsTitle":"settingsTitle","#languageLabel":"language","#musicLabel":"musicLabel","#effectsLabel":"effectsLabel"};
      for(const [selector,key] of Object.entries(copy)){const el=document.querySelector(selector);if(el){if(selector===".board-shell"||selector==="#board")el.setAttribute("aria-label",t(key));else el.textContent=t(key);}}
      document.querySelector(".goal-label").textContent=({"pt-BR":"Objetivo",en:"Goal",zh:"目标"})[language];
      const mobileCopy = MOBILE_COPY[language];
      document.getElementById("hintLabel").textContent = mobileCopy.hint;
      document.getElementById("restartLabel").textContent = mobileCopy.restart;
      document.getElementById("giveUpLabel").textContent=language==="en"?"Quit":language==="zh"?"退出":"Desistir";
      document.getElementById("movesCaption").textContent = mobileCopy.moves;
      const back = document.getElementById("backToFarm");
      back.setAttribute("aria-label", ft("goFarm"));
      back.title = ft("goFarm");
      if(!finished)statusEl.textContent=t(statusKey);
      const select=document.getElementById("languageSelect");select.value=language;
      document.documentElement.lang=language;document.title=t("pageTitle");updateAudioLabels();const menuCopy=SEED_MENU_COPY[language]||SEED_MENU_COPY["pt-BR"];document.getElementById("farmInventoryButtonLabel").textContent=menuCopy.inventory;const shopInventory=document.getElementById("shopInventoryButton");if(shopInventory){const shopInventoryLabel=shopInventory.querySelector(".shop-inventory-label");if(shopInventoryLabel)shopInventoryLabel.textContent=menuCopy.inventory;}document.getElementById("seedPickerShopButtonLabel").textContent=menuCopy.store;if(document.getElementById("seedShop").classList.contains("show"))updateSeedShop();
      document.getElementById("hintButton").setAttribute("aria-label",t("hint"));document.getElementById("hintButton").setAttribute("title",t("hint"));
      document.getElementById("restartButton").setAttribute("aria-label",t("restart"));document.getElementById("restartButton").setAttribute("title",t("restart"));
      document.getElementById("farmTitle").textContent=farmState.phase>CLEANUP_PHASES?MOBILE_COPY[language].soilTitle:cleanupText("farmTitle");
      const clearedTitle=document.getElementById("clearedFarmTitle");clearedTitle.hidden=farmState.phase<=CLEANUP_PHASES;clearedTitle.textContent=MOBILE_COPY[language].soilTitle;document.getElementById("farmTitle").setAttribute("aria-label",ft("farmTitle"));document.getElementById("farmWorld").setAttribute("aria-label",ft("farmDescription"));
      document.getElementById("farmCoinPill").setAttribute("aria-label",ft("farmCoins")+": "+farmState.coins);
      document.getElementById("henCountPill").hidden=true;
      const cleanup=farmState.phase<=CLEANUP_PHASES,hasPlanting=farmState.clearedPlots.some((cleared,index)=>cleared&&!farmState.plots[index])&&(farmState.seeds[farmState.selectedCrop||"carrot"]||0)>0;document.getElementById("startGameLabel").textContent=cleanup?cleanupText("start"):hasPlanting?({"pt-BR":"Jogar plantio",en:"Play planting",zh:"开始种植"}[language]||"Jogar plantio"):MOBILE_COPY[language].shop;document.getElementById("startGameLabel").dataset.label=document.getElementById("startGameLabel").textContent;document.getElementById("goFarmLabel").textContent=ft("goFarm");
      if(finished){document.getElementById("resultTitle").textContent=cleanupText(resultWon?"winTitle":"loseTitle");document.getElementById("resultText").textContent=resultWon?(farmState.phase>CLEANUP_PHASES?cleanupText("finalText"):cleanupText("winText")):cleanupText("loseText");document.getElementById("playAgain").textContent=resultWon?(farmState.phase>CLEANUP_PHASES?MOBILE_COPY[language].shop:MOBILE_COPY[language].nextPhase):t("retry");}
      updateFarmScreen();
      if(document.getElementById("seedShop").classList.contains("show"))updateSeedShop();
      updateHud();render();
    }
    
