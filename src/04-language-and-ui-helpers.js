const COOK_MATCH_COPY={
      "pt-BR":{title:"Culinária",goal:"Junte peças do prato",warn:"Três gororobas juntas encerram a tentativa.",wood:"Lenha",fire:"Fogo",pan:"Panela",slop:"Gororoba roxa",start:"Junte as peças do prato sem combinar três gororobas roxas.",success:"Preparo iniciado!",successInfo:"Volte à fogueira para acompanhar o preparo e retirar o prato quando estiver pronto.",bad:"Deu gororoba!",badInfo:"Você juntou três gororobas roxas. Nenhum ingrediente ou lenha foi usado.",lost:"Fim das jogadas",lostInfo:"Tente novamente. Nenhum ingrediente ou lenha foi usado.",fail:"Não deu para iniciar o preparo",failInfo:"Confira a fogueira e os materiais antes de tentar novamente. Nenhum ingrediente ou lenha foi usado.",back:"Voltar à fogueira"},
      en:{title:"Cooking",goal:"Match dish pieces",warn:"Matching three slop dishes ends the attempt.",wood:"Firewood",fire:"Fire",pan:"Pot",slop:"Purple slop",start:"Match dish pieces without matching three purple slop pieces.",success:"Cooking started!",successInfo:"Return to the campfire to check the timer and collect the dish when it is ready.",bad:"Purple slop!",badInfo:"You matched three purple slop pieces. No ingredients or firewood were used.",lost:"Out of moves",lostInfo:"Try again. No ingredients or firewood were used.",fail:"Couldn't start cooking",failInfo:"Check the campfire and your supplies before trying again. No ingredients or firewood were used.",back:"Back to the campfire"},
      zh:{title:"烹饪",goal:"消除菜品棋子",warn:"消除三个紫色糊糊会结束本次尝试。",wood:"木柴",fire:"火焰",pan:"锅",slop:"紫色糊糊",start:"消除菜品棋子，但不要让三个紫色糊糊连成一线。",success:"开始烹饪！",successInfo:"回到篝火查看剩余时间，并在完成后领取菜品。",bad:"紫色糊糊！",badInfo:"你消除了三个紫色糊糊。未消耗任何食材或木柴。",lost:"步数用完了",lostInfo:"请再试一次。未消耗任何食材或木柴。",fail:"无法开始烹饪",failInfo:"再次尝试前请检查篝火和食材。未消耗任何食材或木柴。",back:"返回篝火"}
    };
    const STOVE_MATCH_COPY={
      "pt-BR":{title:"Fogão",success:"Quatro pratos no fogo!",successInfo:"Volte ao fogão para acompanhar o preparo e recolher os quatro pratos quando ficarem prontos.",fail:"Não foi possível acender o fogão",failInfo:"Confira o fogão e os materiais antes de tentar novamente. Nenhum ingrediente ou lenha foi usado.",back:"Voltar ao fogão"},
      en:{title:"Stove",success:"Four servings are cooking!",successInfo:"Return to the stove to check the timer and collect all four servings when ready.",fail:"Couldn't start the stove",failInfo:"Check the stove and supplies before trying again. No ingredients or firewood were used.",back:"Back to the stove"},
      zh:{title:"炉灶",success:"四份菜肴开始烹饪！",successInfo:"返回炉灶查看剩余时间，完成后一次收取四份菜肴。",fail:"炉灶未能开始烹饪",failInfo:"请检查炉灶和食材后重试。未消耗任何食材或木柴。",back:"返回炉灶"}
    };
    function cookingMatchText(key){
      const stove=typeof pendingCook!=="undefined"&&pendingCook?.source==="stove";
      return (stove?(STOVE_MATCH_COPY[language]||STOVE_MATCH_COPY["pt-BR"])[key]:null)??(COOK_MATCH_COPY[language]||COOK_MATCH_COPY["pt-BR"])[key];
    }
    const INCUBATION_MATCH_COPY={
      "pt-BR":{title:"Incubação",goal:"Junte ovos",warn:"Juntar três ovos rachados encerra a tentativa.",egg:"Ovo",incubator:"Incubadora",cold:"Temperatura fria",heat:"Temperatura quente",cracked:"Ovo rachado",chick:"Pintinho",start:"Junte os ovos inteiros sem combinar três ovos rachados.",success:"Incubação iniciada!",successInfo:"O ovo vai eclodir em 21 minutos. Acompanhe pela incubadora.",bad:"Ovos rachados!",badInfo:"Você juntou três ovos rachados. Nenhum ovo do inventário foi gasto.",lost:"Fim das jogadas",lostInfo:"Tente novamente. Nenhum ovo do inventário foi gasto.",fail:"Não deu para incubar",failInfo:"Confira se ainda há um ovo e uma vaga para incubar. Nenhum ovo do inventário foi gasto.",back:"Voltar à incubadora"},
      en:{title:"Incubation",goal:"Match eggs",warn:"Matching three cracked eggs ends the attempt.",egg:"Egg",incubator:"Incubator",cold:"Cold temperature",heat:"Hot temperature",cracked:"Cracked egg",chick:"Chick",start:"Match whole eggs without matching three cracked eggs.",success:"Incubation started!",successInfo:"The egg will hatch in 21 minutes. Check the timer at the incubator.",bad:"Cracked eggs!",badInfo:"You matched three cracked eggs. No inventory eggs were used.",lost:"Out of moves",lostInfo:"Try again. No inventory eggs were used.",fail:"Couldn't start incubation",failInfo:"Check that you still have an egg and space to incubate it. No inventory eggs were used.",back:"Back to the incubator"},
      zh:{title:"孵化",goal:"消除鸡蛋",warn:"消除三个裂蛋会结束本次尝试。",egg:"鸡蛋",incubator:"孵化器",cold:"低温",heat:"高温",cracked:"裂蛋",chick:"小鸡",start:"消除完整鸡蛋，但不要让三个裂蛋连成一线。",success:"开始孵化！",successInfo:"鸡蛋将在21分钟后孵化。可在孵化器中查看剩余时间。",bad:"裂蛋！",badInfo:"你消除了三个裂蛋。未消耗背包中的鸡蛋。",lost:"步数用完了",lostInfo:"请再试一次。未消耗背包中的鸡蛋。",fail:"无法开始孵化",failInfo:"请检查背包中是否有鸡蛋，孵化器是否有空位。未消耗背包中的鸡蛋。",back:"返回孵化器"}
    };
    const INCUBATION_BATCH_COPY={
      "pt-BR":{start:"Vença para incubar {n} ovos de uma vez. Não junte três ovos rachados.",successInfo:"Os {n} ovos entraram em incubação juntos. Acompanhe o tempo pelo painel da incubadora.",failInfo:"Confira se ainda há ovos e vagas para o lote. Nenhum ovo do inventário foi gasto."},
      en:{start:"Win to incubate {n} eggs at once. Don't match three cracked eggs.",successInfo:"All {n} eggs started incubating together. Check the timer at the incubator.",failInfo:"Check that there are still enough eggs and slots for the batch. No inventory eggs were used."},
      zh:{start:"获胜可一次孵化 {n} 枚蛋。不要消除三个裂蛋。",successInfo:"{n} 枚蛋已同时开始孵化。可在孵化器中查看剩余时间。",failInfo:"请检查蛋和空位是否足够。未消耗背包中的鸡蛋。"}
    };
    function incubationMatchText(key){
      const n=typeof pendingPoultryPuzzle==="undefined"?0:pendingPoultryPuzzle?.eggs?.length||0;
      const batch=n>1?(INCUBATION_BATCH_COPY[language]||INCUBATION_BATCH_COPY["pt-BR"])[key]:null;
      return batch?.replace("{n}",n)??(INCUBATION_MATCH_COPY[language]||INCUBATION_MATCH_COPY["pt-BR"])[key];
    }
    const EGG_COLLECTION_MATCH_COPY={
      "pt-BR":{title:"Coleta de ovos",goal:"Junte ovos",warn:"Juntar três galinhas encerra a tentativa.",egg:"Ovo",hen:"Galinha",corn:"Milho",worm:"Minhoca",nest:"Ninho",start:"Junte os ovos sem combinar três galinhas.",success:"Ovos recolhidos!",successInfo:"Os ovos recolhidos estão no seu inventário.",bad:"As galinhas se assustaram!",badInfo:"Você juntou três galinhas. Os ovos continuam no galinheiro.",lost:"Fim das jogadas",lostInfo:"Tente novamente. Os ovos continuam no galinheiro.",fail:"Não deu para recolher os ovos",failInfo:"Confira o galinheiro e o espaço no inventário antes de tentar novamente.",back:"Voltar ao galinheiro"},
      en:{title:"Collect eggs",goal:"Match eggs",warn:"Matching three hens ends the attempt.",egg:"Egg",hen:"Hen",corn:"Corn",worm:"Worm",nest:"Nest",start:"Match eggs without matching three hens.",success:"Eggs collected!",successInfo:"All eggs that were ready in the coop are now in your inventory.",bad:"You startled the hens!",badInfo:"You matched three hens. The eggs are still in the coop.",lost:"Out of moves",lostInfo:"Try again. The eggs are still in the coop.",fail:"Couldn't collect eggs",failInfo:"Check the coop and inventory space before trying again.",back:"Back to the coop"},
      zh:{title:"收集鸡蛋",goal:"消除鸡蛋",warn:"消除三只母鸡会结束本次尝试。",egg:"鸡蛋",hen:"母鸡",corn:"玉米",worm:"蚯蚓",nest:"鸡窝",start:"消除鸡蛋，但不要让三只母鸡连成一线。",success:"已收集鸡蛋！",successInfo:"收集的鸡蛋已放入背包。",bad:"母鸡被吓到了！",badInfo:"你消除了三只母鸡。鸡蛋仍在鸡舍里。",lost:"步数用完了",lostInfo:"请再试一次。鸡蛋仍在鸡舍里。",fail:"无法收集鸡蛋",failInfo:"请检查鸡舍和背包空间，然后重试。",back:"返回鸡舍"}
    };
    function eggCollectionMatchText(key){return (EGG_COLLECTION_MATCH_COPY[language]||EGG_COLLECTION_MATCH_COPY["pt-BR"])[key];}
    const LIVESTOCK_MATCH_COPY={
      "pt-BR":{sugarTask:"Fazer açúcar",sugarDone:"Açúcar pronto!",sugarDoneInfo:"O açúcar foi para o inventário.",sugar:"Açúcar",sugarcane:"Cana-de-açúcar",hens:"Alimentar galinhas",cows:"Alimentar vacas",millTask:"Moer milho",flourTask:"Fazer farinha",flourDone:"Farinha pronta!",flourDoneInfo:"Os sacos de farinha foram para o inventário.",wheat:"Trigo",flour:"Farinha",milkTask:"Recolher leite",milkStored:"Leite recolhido!",milkStoredInfo:"Todo o leite que estava pronto no curral foi para o inventário.",milkWarn:"Uma vitória recolhe todo o leite pronto.",milkUncollected:"O leite continua no curral.",goal:"Combine as peças do objetivo",start:"Combine as peças do objetivo para concluir.",warn:"Os materiais só são usados se você vencer.",fed:"Animais alimentados!",fedInfo:"A produção deste ciclo começou.",made:"Ração pronta!",madeInfo:"Os sacos de ração foram para o inventário.",lost:"Acabaram as jogadas",lostInfo:"Nenhum material foi gasto. Tente de novo.",fail:"Não foi possível concluir",failInfo:"Confira os materiais e o espaço no inventário antes de tentar novamente.",back:"Voltar",hen:"Galinha",cow:"Vaca",feed:"Ração",hay:"Feno",egg:"Ovo",milk:"Balde de leite",insect:"Inseto",soil:"Terra",corn:"Milho",mill:"Moinho",gear:"Engrenagem",straw:"Palha"},
      en:{sugarTask:"Make sugar",sugarDone:"Sugar ready!",sugarDoneInfo:"The sugar went into your inventory.",sugar:"Sugar",sugarcane:"Sugarcane",hens:"Feed the hens",cows:"Feed the cows",millTask:"Grind corn",flourTask:"Make flour",flourDone:"Flour ready!",flourDoneInfo:"The flour bags went into your inventory.",wheat:"Wheat",flour:"Flour",milkTask:"Collect milk",milkStored:"Milk collected!",milkStoredInfo:"All milk that was ready in the barn is now in your inventory.",milkWarn:"A win collects all milk that is ready.",milkUncollected:"The milk is still in the barn.",goal:"Match the target pieces",start:"Match the target pieces to finish.",warn:"Supplies are only spent on a win.",fed:"Animals fed!",fedInfo:"This production cycle has started.",made:"Feed ready!",madeInfo:"The feed bags went into your inventory.",lost:"Out of moves",lostInfo:"No supplies were spent. Try again.",fail:"Couldn't complete the task",failInfo:"Check your supplies and inventory room before trying again.",back:"Return",hen:"Hen",cow:"Cow",feed:"Feed",hay:"Hay",egg:"Egg",milk:"Bucket of milk",insect:"Insect",soil:"Soil",corn:"Corn",mill:"Windmill",gear:"Gear",straw:"Straw"},
      zh:{sugarTask:"制作糖",sugarDone:"糖已完成！",sugarDoneInfo:"糖已放入背包。",sugar:"糖",sugarcane:"甘蔗",hens:"喂养母鸡",cows:"喂养奶牛",millTask:"研磨玉米",flourTask:"制作面粉",flourDone:"面粉已完成！",flourDoneInfo:"面粉袋已放入背包。",wheat:"小麦",flour:"面粉",milkTask:"收取牛奶",milkStored:"已收取牛奶！",milkStoredInfo:"牛棚中所有可收取的牛奶都已放入背包。",milkWarn:"获胜可收取所有已产出的牛奶。",milkUncollected:"牛奶仍留在牛棚中。",goal:"消除目标方块",start:"消除目标方块即可完成。",warn:"只有获胜才会消耗材料。",fed:"喂养完成！",fedInfo:"本轮生产已开始。",made:"饲料已完成！",madeInfo:"饲料袋已放入背包。",lost:"步数用尽",lostInfo:"未消耗材料，请再试一次。",fail:"未能完成",failInfo:"请检查材料和背包空间后再试。",back:"返回",hen:"母鸡",cow:"奶牛",feed:"饲料",hay:"干草",egg:"鸡蛋",milk:"牛奶桶",insect:"昆虫",soil:"泥土",corn:"玉米",mill:"风车磨坊",gear:"齿轮",straw:"稻草"}
    };
    function livestockMatchText(mode,key){
      const copy=LIVESTOCK_MATCH_COPY[language]||LIVESTOCK_MATCH_COPY["pt-BR"];
      if(mode==="feed-sheep"&&key==="title")return sheepText("matchTitle");
      if(mode==="feed-sheep"&&(key==="sheep"||key==="wool"))return sheepText(key);
      if(key==="title")return copy[mode==="feed-hens"?"hens":mode==="feed-cows"?"cows":mode==="collect-milk"?"milkTask":mode==="mill-sugar"?"sugarTask":mode==="mill-flour"?"flourTask":"millTask"];
      if(key==="success"||key==="successInfo")return copy[(mode==="mill-sugar"?"sugarDone":mode==="mill-flour"?"flourDone":mode==="mill-feed"?"made":mode==="collect-milk"?"milkStored":"fed")+(key==="successInfo"?"Info":"")];
      if(mode==="collect-milk"&&key==="warn")return copy.milkWarn;
      if(mode==="collect-milk"&&key==="lostInfo")return copy.milkUncollected;
      return copy[key];
    }
    function tileSpriteUri(item){
      if(gameMode==="fish")return fishMatchArt(item.type);
      if(gameMode==="worm-start"||gameMode==="worm-collect")return wormFarmMatchArt(item.type);
      if(gameMode==="loom-spin"||gameMode==="basin-dye")return textileMatchArt(item.type);
      if(livestockMatchRule())return livestockArt(item.type.slice(10));
      if(poultryMatchRule())return poultryArt(item.type.slice(9));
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
      if(gameMode==="fish")return farmFishingText(type.slice(5));
      if(gameMode==="worm-start"||gameMode==="worm-collect")return wormFarmMatchText(gameMode,type.slice(5));
      if(gameMode==="loom-spin"||gameMode==="basin-dye")return textileMatchText(type.slice(8));
      if(livestockMatchRule())return livestockMatchRule().copy(type.slice(10));
      if(poultryMatchRule())return poultryMatchRule().copy(type.slice(9));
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

    function setStatus(key){
      statusKey=key;
      const copy=gameMode==="cook"?cookingMatchText:animalMatchRule()?.copy;
      statusEl.textContent=key==="start"&&copy?copy(key):t(key);
    }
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
      const backTitle=gameMode==="cook"&&pendingCook?.source==="stove"?cookingMatchText("back"):ft("goFarm");
      back.setAttribute("aria-label",backTitle);back.title=backTitle;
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
      const poultry=animalMatchRule();
      if(gameMode==="fish"&&finished)renderFishingResult(pendingFishing?.result);
      if(gameMode!=="fish"&&poultry&&finished&&pendingPoultryPuzzle?.result){
        const key=pendingPoultryPuzzle.result;
        document.getElementById("resultTitle").textContent=poultry.copy(key);
        document.getElementById("resultText").textContent=poultry.copy(key+"Info")+(pendingPoultryPuzzle.golden?" · "+farmGoldText("found"):"");
        document.getElementById("playAgain").textContent=resultWon?poultry.copy("back"):GAME_COPY[language].retry;
      }
      updateFarmScreen();
      if(document.getElementById("seedShop").classList.contains("show"))updateSeedShop();
      updateHud();render();
      if(overlay.classList.contains("show"))syncPostCollectionActions();
    }
    
