function handlePlotTap(index){if(!farmState.clearedPlots[index])return;const plot=farmState.plots[index];if(!plot){openSeedPicker(index);return;}const crop=CROP_BY_ID[plot.crop]||CROP_BY_ID.carrot,now=Date.now(),elapsed=now-plot.plantedAt;if(elapsed<crop.growthMs){showFarmToast(gameText("growing")+" · "+formatGrowthTime(crop.growthMs-elapsed));return;}if(crop.perennial&&now<Number(plot.fruitReadyAt||plot.plantedAt+crop.growthMs)){showFarmToast((language==="en"?"Fruit in":language==="zh"?"结果中":"Frutificando")+" · "+formatGrowthTime(Number(plot.fruitReadyAt||plot.plantedAt+crop.growthMs)-now));return;}startHarvestRun(index,crop.id);}
const SEED_MENU_COPY={"pt-BR":{picker:"Escolha uma semente",empty:"Você ainda não tem sementes no inventário.",store:"Ir à loja",inventory:"Inventário",inventoryEmpty:"Nenhuma semente no inventário.",total:"Sementes",coins:"Moedas",planted:"Cultivos plantados",close:"Fechar"},en:{picker:"Choose a seed",empty:"You don't have any seeds in your inventory yet.",store:"Open seed shop",inventory:"Inventory",inventoryEmpty:"No seeds in inventory.",total:"Seeds",coins:"Coins",planted:"Planted crops",close:"Close"},zh:{picker:"选择种子",empty:"背包里还没有种子。",store:"前往种子商店",inventory:"背包",inventoryEmpty:"背包里没有种子。",total:"种子",coins:"金币",planted:"已种植作物",close:"关闭"}};
    const SHOP_COPY={"pt-BR":{buy:"Comprar",sell:"Vender",empty:"Você ainda não tem frutas ou legumes para vender.",unit:"{price} moedas por unidade",one:"Vender 1",all:"Vender tudo",sold:"Venda concluída",quantity:"Disponível",bedTitle:"Novo canteiro",bedInfo:"Libere o próximo canteiro por 100 moedas. {count}/12 liberados.",bedBuy:"Liberar canteiro · 100 🪙",bedsFull:"Todos os canteiros liberados.",landTitle:"Nova área da fazenda",landInfo:"Faixa de grama pintada à direita · {price} moedas · {count} expansão(ões) comprada(s).",landBuy:"Comprar expansão · {price} 🪙",landMax:"Todas as áreas disponíveis foram abertas.",landNotEnough:"Moedas insuficientes para comprar esta área.",landOpened:"Nova área de grama aberta à direita!",landFailed:"Não foi possível expandir o mapa agora."},en:{buy:"Buy",sell:"Sell",empty:"No fruit or vegetables to sell yet.",unit:"{price} coins per item",one:"Sell 1",all:"Sell all",sold:"Sale completed",quantity:"Available",bedTitle:"New garden bed",bedInfo:"Unlock the next bed for 100 coins. {count}/12 unlocked.",bedBuy:"Unlock bed · 100 🪙",bedsFull:"All beds are unlocked.",landTitle:"New farm area",landInfo:"Painted grassland to the right · {price} coins · {count} expansion(s) purchased.",landBuy:"Buy expansion · {price} 🪙",landMax:"All available areas are open.",landNotEnough:"Not enough coins to buy this area.",landOpened:"New grassy area opened to the right!",landFailed:"The map could not expand right now."},zh:{buy:"购买",sell:"出售",empty:"还没有可出售的水果或蔬菜。",unit:"每个 {price} 金币",one:"出售 1 个",all:"全部出售",sold:"出售完成",quantity:"库存",bedTitle:"新菜床",bedInfo:"花费100金币解锁下一个菜床。已解锁 {count}/12。",bedBuy:"解锁菜床 · 100 🪙",bedsFull:"所有菜床均已解锁。",landTitle:"新的农场区域",landInfo:"右侧的手绘草地区域 · {price} 金币 · 已购买 {count} 次扩建。",landBuy:"购买扩建 · {price} 🪙",landMax:"所有可用区域均已开放。",landNotEnough:"金币不足，无法购买该区域。",landOpened:"右侧的新草地区域已开放！",landFailed:"现在无法扩展地图。"}};
    let shopTab="buy";
    function setShopTab(tab){shopTab=tab==="sell"?"sell":"buy";const buy=shopTab==="buy";document.getElementById("shopBuyTab").classList.toggle("active",buy);document.getElementById("shopSellTab").classList.toggle("active",!buy);document.getElementById("shopBuyTab").setAttribute("aria-selected",String(buy));document.getElementById("shopSellTab").setAttribute("aria-selected",String(!buy));document.getElementById("seedCatalog").hidden=!buy;document.getElementById("sellCatalog").hidden=buy;document.getElementById("seedInventory").hidden=!buy;document.getElementById("seedShopNote").hidden=!buy;if(!buy)renderSellCatalog();}
    function renderSellCatalog(){
      const catalog=document.getElementById("sellCatalog"),copy=SHOP_COPY[language]||SHOP_COPY["pt-BR"];catalog.replaceChildren();
      const available=CROP_CATALOG.filter(crop=>(farmState.harvestInventory?.[crop.id]||0)>0);
      if(!available.length){const empty=document.createElement("div");empty.className="sell-empty";empty.textContent=copy.empty;catalog.appendChild(empty);return;}
      for(const crop of available){const amount=farmState.harvestInventory[crop.id],card=document.createElement("article");card.className="sell-card";const art=document.createElement("span");art.className="sell-art";art.style.backgroundImage='url("'+cropRasterSprite(crop.id,"produce")+'")';const details=document.createElement("div");details.className="sell-details";const title=document.createElement("h3");title.textContent=cropName(crop.id);const info=document.createElement("p");info.textContent=copy.quantity+": "+amount+" · "+copy.unit.replace("{price}",crop.salePrice);const actions=document.createElement("div");actions.className="sell-actions";const one=document.createElement("button");one.type="button";one.textContent=copy.one;const all=document.createElement("button");all.type="button";all.textContent=copy.all;one.addEventListener("click",()=>sellProduce(crop.id,1));all.addEventListener("click",()=>sellProduce(crop.id,amount));actions.append(one,all);details.append(title,info,actions);card.append(art,details);catalog.appendChild(card);}
    }
    function sellProduce(cropId,requested){const crop=CROP_BY_ID[cropId],count=Math.min(Math.max(0,Math.floor(Number(requested)||0)),farmState.harvestInventory?.[cropId]||0);if(!crop||!count)return;const earned=count*crop.salePrice;farmState.harvestInventory[cropId]-=count;farmState.coins+=earned;saveFarmState();updateSeedShop();document.getElementById("farmCoinCount").textContent=farmState.coins;document.getElementById("gameCoinCount").textContent=farmState.coins;showFarmToast((SHOP_COPY[language]||SHOP_COPY["pt-BR"]).sold+" · +"+earned+" 🪙");}
    let selectedSeedCrop=farmState.selectedCrop||"carrot";
    let seedPickerPlotIndex=null;
    let seedPickerFieldPoint=null;
    function closeOtherMenus(exceptId){
      for(const id of ["seedShop","seedPicker","farmInventory","settingsOverlay"]){
        if(id!==exceptId)document.getElementById(id)?.classList.remove("show");
      }
      if(exceptId!=="seedPicker"){seedPickerPlotIndex=null;seedPickerFieldPoint=null;}
    }
    function openSeedPicker(index){
      seedPickerPlotIndex=index;seedPickerFieldPoint=null;showSeedPicker();
    }
    function openFieldSeedPicker(point){seedPickerPlotIndex=null;seedPickerFieldPoint={x:point.x,y:point.y};showSeedPicker();}
    function showSeedPicker(){
      const copy=SEED_MENU_COPY[language]||SEED_MENU_COPY["pt-BR"],modal=document.getElementById("seedPicker"),list=document.getElementById("seedPickerList");
      document.getElementById("seedPickerTitle").textContent=copy.picker;list.replaceChildren();
      const owned=CROP_CATALOG.filter(crop=>(farmState.seeds[crop.id]||0)>0);
      if(!owned.length){const empty=document.createElement("p");empty.className="seed-empty-note";empty.textContent=copy.empty;list.appendChild(empty);}
      for(const crop of owned){const button=document.createElement("button");button.type="button";button.className="owned-seed-option";const image=document.createElement("img");image.src=seedPacketSprite(crop.id);image.alt="";image.draggable=false;const title=document.createElement("b");title.textContent=cropName(crop.id);const count=document.createElement("span");count.textContent="× "+farmState.seeds[crop.id];button.append(image,title,count);button.addEventListener("click",()=>{const target=seedPickerFieldPoint?{...seedPickerFieldPoint}:seedPickerPlotIndex;seedPickerPlotIndex=null;seedPickerFieldPoint=null;modal.classList.remove("show");selectedSeedCrop=crop.id;farmState.selectedCrop=crop.id;saveFarmState();startPlantingRun(target,crop.id);});list.appendChild(button);}
      closeOtherMenus("seedPicker");modal.classList.add("show");
    }
    function closeSeedPicker(){document.getElementById("seedPicker").classList.remove("show");seedPickerPlotIndex=null;seedPickerFieldPoint=null;}
    function renderInventory(){
      const copy=SEED_MENU_COPY[language]||SEED_MENU_COPY["pt-BR"],list=document.getElementById("inventorySeedList"),owned=CROP_CATALOG.filter(crop=>(farmState.seeds[crop.id]||0)>0),total=Object.values(farmState.seeds).reduce((a,b)=>a+(Number(b)||0),0),planted=farmState.plots.filter(Boolean).length+(farmState.fieldCrops||[]).length;
      document.getElementById("inventoryTitle").textContent=copy.inventory;document.getElementById("inventorySummary").textContent=copy.total+": "+total+"  ·  "+copy.coins+": "+farmState.coins+"  ·  "+copy.planted+": "+planted;list.replaceChildren();
      if(!owned.length){const empty=document.createElement("p");empty.className="seed-empty-note";empty.textContent=copy.inventoryEmpty;list.appendChild(empty);}
      for(const crop of owned){const row=document.createElement("div");row.className="inventory-seed-row";const image=document.createElement("img");image.src=seedPacketSprite(crop.id);image.alt="";const name=document.createElement("b");name.textContent=cropName(crop.id);const count=document.createElement("span");count.textContent="× "+farmState.seeds[crop.id];row.append(image,name,count);list.appendChild(row);}
      const products=CROP_CATALOG.filter(crop=>(farmState.harvestInventory?.[crop.id]||0)>0);
      for(const crop of products){const row=document.createElement("div");row.className="inventory-seed-row harvest-inventory-row";const image=document.createElement("img");image.src=cropRasterSprite(crop.id,"produce");image.alt="";const name=document.createElement("b");name.textContent=cropName(crop.id);const count=document.createElement("span");count.textContent="× "+farmState.harvestInventory[crop.id];row.append(image,name,count);list.appendChild(row);}
      document.getElementById("farmInventoryCount").textContent=String(total+products.reduce((sum,c)=>sum+(farmState.harvestInventory[c.id]||0),0));
    }
    function openInventory(){closeOtherMenus("farmInventory");renderInventory();document.getElementById("farmInventory").classList.add("show");}
    function closeInventory(){document.getElementById("farmInventory").classList.remove("show");}
    const PLANTING_BED_PRICE=100;
    const LAND_AREA_BASE_PRICE=300;
    function nextLandAreaPrice(){return LAND_AREA_BASE_PRICE*Math.pow(2,Math.max(0,Math.floor(Number(farmState.landExpansionCount)||0)));}
    function buyNextLandArea(){
      const copy=SHOP_COPY[language]||SHOP_COPY["pt-BR"],count=Math.max(0,Math.floor(Number(farmState.landExpansionCount)||0));
      if(farmState.phase<=CLEANUP_PHASES)return;
      if(count>=FARM_MAX_LAND_EXPANSIONS){updateSeedShop();return;}
      const price=nextLandAreaPrice();if(!Number.isSafeInteger(price)||farmState.coins<price){showFarmToast(copy.landNotEnough);return;}
      farmState.coins-=price;farmState.landExpansionCount=count+1;saveFarmState();
      if(window.LittleFarmWorld?.expandRight?.()!==true){farmState.coins+=price;farmState.landExpansionCount=count;saveFarmState();showFarmToast(copy.landFailed);return;}
      updateSeedShop();showFarmToast(copy.landOpened);
    }
    function buyNextPlantingBed(){
      if(farmState.phase<=CLEANUP_PHASES||farmState.coins<PLANTING_BED_PRICE)return;
      const index=farmState.clearedPlots.findIndex(cleared=>!cleared);
      if(index<0||index>=12)return;
      farmState.coins-=PLANTING_BED_PRICE;
      farmState.clearedPlots[index]=true;
      saveFarmState();
      updateSeedShop();
    }
    function updateSeedShop(){
      const catalog=document.getElementById("seedCatalog"),level=levelFromXp(farmState.xp),shopCopy=SHOP_COPY[language]||SHOP_COPY["pt-BR"];
      document.getElementById("shopBuyTab").textContent=shopCopy.buy;document.getElementById("shopSellTab").textContent=shopCopy.sell;
      const totalSeeds=Object.values(farmState.seeds).reduce((sum,count)=>sum+(Number(count)||0),0);
      document.getElementById("seedShopTitle").textContent=MOBILE_COPY[language].shop;
      document.getElementById("seedInventory").textContent=MOBILE_COPY[language].seeds+": "+totalSeeds+" · "+cropName(selectedSeedCrop)+" "+(farmState.seeds[selectedSeedCrop]||0);
      catalog.replaceChildren();
      const unlockedBeds=farmState.clearedPlots.filter(Boolean).length;
      if(farmState.phase>CLEANUP_PHASES){
        const expansionCount=Math.max(0,Math.floor(Number(farmState.landExpansionCount)||0)),landCard=document.createElement("article");landCard.className="seed-card land-expansion-card";
        const landArt=document.createElement("span");landArt.className="seed-art";landArt.setAttribute("aria-hidden","true");landArt.style.backgroundImage='url("assets/farm-painted/grass-tile.png")';landArt.style.backgroundSize="cover";landArt.style.backgroundPosition="center";
        const landDetails=document.createElement("div"),landTitle=document.createElement("h3"),landInfo=document.createElement("p"),landActions=document.createElement("div");
        landTitle.textContent=shopCopy.landTitle;landActions.className="seed-card-actions";
        if(expansionCount>=FARM_MAX_LAND_EXPANSIONS)landInfo.textContent=shopCopy.landMax;
        else{
          const price=nextLandAreaPrice(),locale=language==="pt-BR"?"pt-BR":language==="zh"?"zh-CN":"en-US";
          landInfo.textContent=shopCopy.landInfo.replace("{price}",price.toLocaleString(locale)).replace("{count}",String(expansionCount));
          const landBuy=document.createElement("button");landBuy.type="button";landBuy.className="seed-buy";landBuy.textContent=shopCopy.landBuy.replace("{price}",price.toLocaleString(locale));landBuy.disabled=farmState.coins<price;landBuy.addEventListener("click",buyNextLandArea);landActions.append(landBuy);
        }
        landDetails.append(landTitle,landInfo,landActions);landCard.append(landArt,landDetails);catalog.appendChild(landCard);
        const card=document.createElement('article');card.className='seed-card planting-bed-card';
        const art=document.createElement('span');art.className='seed-art';art.setAttribute('aria-hidden','true');art.style.backgroundImage='url("assets/sprites/orchard-art/soil.webp")';art.style.backgroundSize='contain';art.style.backgroundPosition='center';art.style.backgroundRepeat='no-repeat';
        const details=document.createElement('div'),title=document.createElement('h3'),info=document.createElement('p'),actions=document.createElement('div');
        title.textContent=shopCopy.bedTitle;info.textContent=(unlockedBeds<12?shopCopy.bedInfo:shopCopy.bedsFull).replace('{count}',String(unlockedBeds));
        actions.className='seed-card-actions';
        if(unlockedBeds<12){
          const buy=document.createElement('button');buy.type='button';buy.className='seed-buy';buy.textContent=shopCopy.bedBuy;buy.disabled=farmState.coins<PLANTING_BED_PRICE;buy.addEventListener('click',buyNextPlantingBed);actions.append(buy);
        }
        details.append(title,info,actions);card.append(art,details);catalog.appendChild(card);
      }
      for(const crop of CROP_CATALOG.slice().sort((a,b)=>a.unlockLevel-b.unlockLevel||a.category.localeCompare(b.category))){
        const locked=level<crop.unlockLevel,owned=farmState.seeds[crop.id]||0,selected=selectedSeedCrop===crop.id;
        const card=document.createElement("article");card.className="seed-card"+(locked?" locked":"")+(selected?" selected":"");
        const art=document.createElement("span");art.className="seed-art crop-seed-art";art.setAttribute("aria-hidden","true");art.style.backgroundImage='url("'+seedPacketSprite(crop.id)+'")';
        const details=document.createElement("div"),title=document.createElement("h3"),info=document.createElement("p"),actions=document.createElement("div");
        title.textContent=cropName(crop.id);
        const yieldLabel=language==="en"?"per harvest":language==="zh"?"每次收获":"por colheita",unitLabel=language==="en"?"each":language==="zh"?"每个":"cada unidade";
        info.textContent=locked?gameText("lockedAt").replace("{level}",crop.unlockLevel):(crop.category==="fruit"?gameText("perennial"):gameText("vegetable"))+" · "+crop.minHarvest+"–"+crop.maxHarvest+" "+yieldLabel+" · "+crop.salePrice+" 🪙/"+unitLabel+(owned?" · "+owned+" "+MOBILE_COPY[language].seeds.toLowerCase():"");
        actions.className="seed-card-actions";
        const select=document.createElement("button");select.type="button";select.className="seed-select";select.textContent=selected?gameText("selected")+" ✓":gameText("select");select.disabled=locked||owned<1;
        select.addEventListener("click",()=>selectSeedCrop(crop.id));
        const buy=document.createElement("button");buy.type="button";buy.className="seed-buy";const packLabel=language==="en"?"Buy "+SEED_PACKS[crop.id]+" seed"+(SEED_PACKS[crop.id]===1?"":"s"):language==="zh"?"购买 "+SEED_PACKS[crop.id]+" 颗种子":"Comprar "+SEED_PACKS[crop.id]+" semente"+(SEED_PACKS[crop.id]===1?"":"s");buy.textContent=locked?gameText("lockedAt").replace("{level}",crop.unlockLevel):packLabel+" · "+crop.price+" 🪙";buy.disabled=locked||farmState.coins<crop.price;
        buy.addEventListener("click",()=>buySeeds(crop.id));
        actions.append(buy);details.append(title,info,actions);card.append(art,details);catalog.appendChild(card);
      }
      document.getElementById("seedShopNote").textContent=gameText("shopNote");renderSellCatalog();setShopTab(shopTab);
    }
    function openSeedShop(){closeOtherMenus("seedShop");selectedSeedCrop=farmState.selectedCrop||"carrot";updateSeedShop();setShopTab("buy");document.getElementById("seedShop").classList.add("show");}
    function closeSeedShop(){document.getElementById("seedShop").classList.remove("show");}
    function buySeeds(cropId){
      const crop=CROP_BY_ID[cropId];if(!crop||levelFromXp(farmState.xp)<crop.unlockLevel||farmState.coins<crop.price)return;
      farmState.coins-=crop.price;farmState.seeds[cropId]=(farmState.seeds[cropId]||0)+SEED_PACKS[cropId];
      selectedSeedCrop=cropId;farmState.selectedCrop=cropId;saveFarmState();updateSeedShop();playTone(587.33,.14,.06,"triangle");
    }
    function selectSeedCrop(cropId){
      const crop=CROP_BY_ID[cropId];if(!crop||levelFromXp(farmState.xp)<crop.unlockLevel||!farmState.seeds[cropId])return;
      selectedSeedCrop=cropId;farmState.selectedCrop=cropId;saveFarmState();closeSeedShop();showFarmToast(MOBILE_COPY[language].plant+" · "+cropName(cropId));
    }
    document.getElementById("shopBuyTab").addEventListener("click",()=>setShopTab("buy"));
    document.getElementById("shopSellTab").addEventListener("click",()=>setShopTab("sell"));
    document.getElementById("farmInventoryButton").addEventListener("click",openInventory);
    document.getElementById("farmShopButton").addEventListener("click",openSeedShop);
    document.getElementById("shopInventoryButton").addEventListener("click",openInventory);
    document.getElementById("closeInventory").addEventListener("click",closeInventory);
    document.getElementById("inventoryShopButton").addEventListener("click",()=>{closeInventory();openSeedShop();});
    document.getElementById("closeSeedPicker").addEventListener("click",closeSeedPicker);
    document.getElementById("seedPickerShopButton").addEventListener("click",()=>{closeSeedPicker();openSeedShop();});
    for(const id of ["seedPicker","farmInventory"]){document.getElementById(id).addEventListener("click",event=>{if(event.target===event.currentTarget){if(id==="seedPicker")closeSeedPicker();else closeInventory();}});}
    document.getElementById("closeSeedShop").addEventListener("click",closeSeedShop);
    document.getElementById("seedShop").addEventListener("click",event=>{if(event.target===event.currentTarget)closeSeedShop();});
    updateFreeFieldCrops();
    setInterval(()=>{if(farmScreen.classList.contains("screen-hidden"))return;if(farmState.phase>CLEANUP_PHASES)updatePlantingPlots();updateFreeFieldCrops();},1000);

    document.getElementById("startGameButton").addEventListener("click",startCurrentPhase);
    document.getElementById("phaseTrailSign").addEventListener("click",startCurrentPhase);
    document.getElementById("henHotspot").addEventListener("click",()=>{});
    document.getElementById("regionPrev").addEventListener("click",()=>chooseFarmRegion(-1));
    document.getElementById("regionNext").addEventListener("click",()=>chooseFarmRegion(1));
    document.getElementById("regionAction").addEventListener("click",()=>{
      const region=farmRegions[selectedRegionIndex];
      if(!farmState.unlockedRegions.includes(region.id)){
        if(farmState.coins<region.cost){showFarmToast(ft("regionNotEnough"));return;}
        farmState.coins-=region.cost;farmState.unlockedRegions.push(region.id);farmState.regionId=region.id;saveFarmState();
        showFarmToast(ft("regionOpened"));return;
      }
      if(farmState.regionId!==region.id){farmState.regionId=region.id;saveFarmState();showFarmToast(ft("regionTraveled"));}
    });

    function returnToFarm(){document.body.classList.add("farm-view");overlay.classList.remove("show");puzzleScreen.classList.add("screen-hidden");farmScreen.classList.remove("screen-hidden");updateFarmScreen();
      if(farmReward){
        const reward=farmReward;farmReward=null;
        const plot=reward.fieldId?document.querySelector('.farm-field-crop[data-field-crop-id="'+CSS.escape(reward.fieldId)+'"]'):document.querySelector('.plant-plot[data-index="'+reward.index+'"]');
        if(plot){
          const plant=plot.querySelector(".crop-sprout,.farm-field-crop-art");
          if(reward.mode==="plant"&&plant)plant.animate([{transform:"scale(.15)",opacity:0},{transform:"scale(1.1)",opacity:1},{transform:"scale(1)"}],650);
          if(reward.mode==="cleanup"){
            const pile=document.createElement("img");pile.src=EXTRA_SPRITES["trash-pile"];pile.alt="";
            pile.style.cssText="position:absolute;left:17%;top:25%;width:66%;height:45%;object-fit:contain;pointer-events:none";
            plot.append(pile);pile.animate([{opacity:1},{opacity:0,transform:"scale(.6)"}],550).onfinish=()=>pile.remove();
          }
          plot.animate([{outline:"3px solid gold"},{outline:"0 solid transparent"}],1000);
          for(let i=0;i<reward.count;i++)flySprite(plot,document.getElementById("farmInventoryButton"),cropRasterSprite(reward.crop,"produce"),i*45);
        }
      }
    }
    document.getElementById("goFarmButton").addEventListener("click", returnToFarm);
    document.getElementById("backToFarm").addEventListener("click", () => {
      if (!busy) returnToFarm();
    });
    document.getElementById("restartButton").addEventListener("click",()=>{if(!busy&&confirm(({en:"Restart this level?",zh:"重新开始本关？","pt-BR":"Reiniciar esta fase?"})[language]))createBoard();});
    document.getElementById("giveUpButton").addEventListener("click",()=>{if(finished)return;quitRun=true;busy=false;finished=true;overlay.classList.remove("show");returnToFarm();});
    document.getElementById("playAgain").addEventListener("click",()=>{if(!resultWon){overlay.classList.remove("show");createBoard();}else if(gameMode==="cleanup"){overlay.classList.remove("show");if(pendingPlotClean!==null){pendingPlotClean=null;returnToFarm();}else startCurrentPhase();}else{overlay.classList.remove("show");returnToFarm();}});
    document.getElementById("closeResult").addEventListener("click",()=>overlay.classList.remove("show"));
    const musicToggle=document.getElementById("musicToggle"),soundToggle=document.getElementById("soundToggle");
    const volumeDown=document.getElementById("volumeDown"),volumeUp=document.getElementById("volumeUp"),volumeValue=document.getElementById("volumeValue"),languageSelect=document.getElementById("languageSelect");
    const settingsButton=document.getElementById("settingsButton"),farmSettingsButton=document.getElementById("farmSettingsButton"),settingsOverlay=document.getElementById("settingsOverlay"),closeSettings=document.getElementById("closeSettings");
    musicToggle.addEventListener("click",()=>{
      musicEnabled=!musicEnabled;
      musicToggle.setAttribute("aria-pressed",String(musicEnabled));
      updateAudioLabels();syncAudioBuses();
      if(musicEnabled)startMusic();else stopMusic();
    });
    soundToggle.addEventListener("click",()=>{
      soundEnabled=!soundEnabled;
      soundToggle.setAttribute("aria-pressed",String(soundEnabled));
      updateAudioLabels();syncAudioBuses();
    });
    
