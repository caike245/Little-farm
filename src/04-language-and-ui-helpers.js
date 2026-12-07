const COOK_MATCH_COPY={
      "pt-BR":{title:"Culinária",goal:"Junte peças do prato",warn:"Três gororobas juntas encerram a tentativa.",wood:"Lenha",fire:"Fogo",pan:"Panela",slop:"Gororoba roxa",start:"Junte as peças do prato sem combinar três gororobas roxas.",success:"Preparo iniciado!",successInfo:"Volte à fogueira para acompanhar o preparo e retirar o prato quando estiver pronto.",bad:"Deu gororoba!",badInfo:"Você juntou três gororobas roxas. Nenhum ingrediente ou lenha foi usado.",lost:"Fim das jogadas",lostInfo:"Tente novamente. Nenhum ingrediente ou lenha foi usado.",fail:"Não deu para iniciar o preparo",failInfo:"Confira a fogueira e os materiais antes de tentar novamente. Nenhum ingrediente ou lenha foi usado.",back:"Voltar à fogueira"},
      en:{title:"Cooking",goal:"Match dish pieces",warn:"Matching three slop dishes ends the attempt.",wood:"Firewood",fire:"Fire",pan:"Pot",slop:"Purple slop",start:"Match dish pieces without matching three purple slop pieces.",success:"Cooking started!",successInfo:"Return to the campfire to check the timer and collect the dish when it is ready.",bad:"Purple slop!",badInfo:"You matched three purple slop pieces. No ingredients or firewood were used.",lost:"Out of moves",lostInfo:"Try again. No ingredients or firewood were used.",fail:"Couldn't start cooking",failInfo:"Check the campfire and your supplies before trying again. No ingredients or firewood were used.",back:"Back to the campfire"},
      zh:{title:"烹饪",goal:"消除菜品棋子",warn:"消除三个紫色糊糊会结束本次尝试。",wood:"木柴",fire:"火焰",pan:"锅",slop:"紫色糊糊",start:"消除菜品棋子，但不要让三个紫色糊糊连成一线。",success:"开始烹饪！",successInfo:"回到篝火查看剩余时间，并在完成后领取菜品。",bad:"紫色糊糊！",badInfo:"你消除了三个紫色糊糊。未消耗任何食材或木柴。",lost:"步数用完了",lostInfo:"请再试一次。未消耗任何食材或木柴。",fail:"无法开始烹饪",failInfo:"再次尝试前请检查篝火和食材。未消耗任何食材或木柴。",back:"返回篝火"}
    };
    function cookingMatchText(key){return (COOK_MATCH_COPY[language]||COOK_MATCH_COPY["pt-BR"])[key];}
    function tileSpriteUri(item){
      if(gameMode==="cook"){
        if(item.type==="cook-dish")return farmCookingArt(pendingCook?.recipeId);
        if(item.type==="cook-wood")return FARM_COOKING_ASSETS.wood;
        return "assets/farm-painted/cook-"+({"cook-fire":"flame","cook-pan":"pan","cook-slop":"slop"})[item.type]+".webp";
      }
      if(gameMode==="cleanup")return DEBRIS_SPRITES[item.type]||GAME_RASTER_SPRITES.cleanup.stone;
      if(gameMode==="plant")return item.type==="seed"?seedPacketSprite(activeCropId):farmRasterSprite(item.type);
      const weatherArt=FarmMatchWeather.sprite(item.type);if(weatherArt)return weatherArt;
      if(EXTRA_SPRITES[item.type])return EXTRA_SPRITES[item.type];
      if(item.type==="goldenCrop")return cropRasterSprite(item.cropId||activeCropId,"produce",true);
      if(Object.hasOwn(CROP_BY_ID,item.type))return cropRasterSprite(item.type,"produce",item.golden);
      return farmRasterSprite(item.type);
    }
    function tileLabel(itemOrType){
      const item=typeof itemOrType==="object"?itemOrType:{type:itemOrType},type=item.type;
      if(gameMode==="cook")return type==="cook-dish"?farmCookingName(pendingCook?.recipeId):cookingMatchText(type.slice(5));
      if(gameMode==="cleanup")return cleanupText("pieces")[type]||type;
      if(gameMode==="plant")return type==="seed"?gameText("seed")+" de "+cropName(activeCropId):GAME_COPY[language].typeNames[type]||type;
      const weatherLabel=FarmMatchWeather.label(type,language);if(weatherLabel)return weatherLabel;
      if(type==="goldenCrop")return cropName(item.cropId||activeCropId)+" · "+gameText("goldReward");
      if(type==="gloves")return language==="en"?"Gardening gloves":language==="zh"?"园艺手套":"Luvas";
      if(type==="package")return language==="en"?"Clear produce bag":language==="zh"?"透明包装袋":"Embalagem";
      if(type==="coin")return language==="en"?"Coin":language==="zh"?"金币":"Moeda";
      return Object.hasOwn(CROP_BY_ID,type)?cropName(type):GAME_COPY[language].typeNames[type]||type;
    }

    function setStatus(key){ statusKey=key;statusEl.textContent = gameMode==="cook"&&key==="start"?cookingMatchText("start"):t(key); }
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
      for(const [id,key] of [["farmLevelCaption","level"],["farmNavLabel","farm"],["farmShopButtonLabel","store"],["farmRankingLabel","rank"]]){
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
      if(!finished)setStatus(statusKey);
      const select=document.getElementById("languageSelect");select.value=language;
      document.documentElement.lang=language;document.title=t("pageTitle");updateAudioLabels();const menuCopy=SEED_MENU_COPY[language]||SEED_MENU_COPY["pt-BR"];document.getElementById("farmInventoryButtonLabel").textContent=menuCopy.inventory;const shopInventory=document.getElementById("shopInventoryButton");if(shopInventory){const shopInventoryLabel=shopInventory.querySelector(".shop-inventory-label");if(shopInventoryLabel)shopInventoryLabel.textContent=menuCopy.inventory;}document.getElementById("seedPickerShopButtonLabel").textContent=menuCopy.store;if(document.getElementById("seedShop").classList.contains("show"))updateSeedShop();
      document.getElementById("hintButton").setAttribute("aria-label",t("hint"));document.getElementById("hintButton").setAttribute("title",t("hint"));
      document.getElementById("restartButton").setAttribute("aria-label",t("restart"));document.getElementById("restartButton").setAttribute("title",t("restart"));
      const clearedTitle=document.getElementById("clearedFarmTitle");clearedTitle.hidden=farmState.phase<=CLEANUP_PHASES;clearedTitle.textContent=MOBILE_COPY[language].soilTitle;document.getElementById("farmWorld").setAttribute("aria-label",ft("farmDescription"));
      document.getElementById("farmCoinPill").setAttribute("aria-label",ft("farmCoins")+": "+farmState.coins);
      document.getElementById("henCountPill").hidden=true;
      if(gameMode==="cleanup"&&finished&&!pendingCleanupDebris){document.getElementById("resultTitle").textContent=cleanupText(resultWon?"winTitle":"loseTitle");document.getElementById("resultText").textContent=resultWon?(farmState.phase>CLEANUP_PHASES?cleanupText("finalText"):cleanupText("winText")):cleanupText("loseText");document.getElementById("playAgain").textContent=resultWon?(farmState.phase>CLEANUP_PHASES?MOBILE_COPY[language].shop:MOBILE_COPY[language].nextPhase):t("retry");}
      if(gameMode==="cook"&&finished&&pendingCook?.result){
        const key=pendingCook.result;
        document.getElementById("resultTitle").textContent=cookingMatchText(key);
        document.getElementById("resultText").textContent=cookingMatchText(key+"Info");
        document.getElementById("playAgain").textContent=resultWon?cookingMatchText("back"):GAME_COPY[language].retry;
      }
      updateFarmScreen();
      if(document.getElementById("seedShop").classList.contains("show"))updateSeedShop();
      updateHud();render();
    }
    
