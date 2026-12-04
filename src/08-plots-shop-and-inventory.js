function handlePlotTap(index){if(!farmState.clearedPlots[index])return;const plot=farmState.plots[index];if(!plot){openSeedPicker(index);return;}const crop=CROP_BY_ID[plot.crop]||CROP_BY_ID.carrot,now=Date.now(),elapsed=now-plot.plantedAt;if(elapsed<crop.growthMs){showFarmToast(gameText("growing")+" · "+formatGrowthTime(crop.growthMs-elapsed));return;}if(crop.perennial&&now<Number(plot.fruitReadyAt||plot.plantedAt+crop.growthMs)){showFarmToast((language==="en"?"Fruit in":language==="zh"?"结果中":"Frutificando")+" · "+formatGrowthTime(Number(plot.fruitReadyAt||plot.plantedAt+crop.growthMs)-now));return;}startHarvestRun(index,crop.id);}
const SEED_MENU_COPY={"pt-BR":{picker:"Escolha uma semente",empty:"Você ainda não tem sementes no inventário.",store:"Ir à loja",inventory:"Inventário",inventoryEmpty:"Nenhuma semente no inventário.",total:"Sementes",coins:"Moedas",planted:"Cultivos plantados",close:"Fechar"},en:{picker:"Choose a seed",empty:"You don't have any seeds in your inventory yet.",store:"Open seed shop",inventory:"Inventory",inventoryEmpty:"No seeds in inventory.",total:"Seeds",coins:"Coins",planted:"Planted crops",close:"Close"},zh:{picker:"选择种子",empty:"背包里还没有种子。",store:"前往种子商店",inventory:"背包",inventoryEmpty:"背包里没有种子。",total:"种子",coins:"金币",planted:"已种植作物",close:"关闭"}};
    const SHOP_COPY={"pt-BR":{buy:"Comprar",sell:"Vender",empty:"Você ainda não tem frutas ou legumes para vender.",unit:"{price} moedas por unidade",one:"Vender 1",all:"Vender tudo",sold:"Venda concluída",quantity:"Disponível",bedTitle:"Novo canteiro",bedInfo:"Libere o próximo canteiro por 100 moedas. Canteiros liberados: {count}.",bedBuy:"Liberar canteiro · 100 🪙",bedsFull:"Todos os canteiros liberados.",landTitle:"Nova área da fazenda",landInfo:"Faixa de grama pintada à direita · {price} moedas · {count} expansão(ões) comprada(s).",landBuy:"Comprar expansão · {price} 🪙",landMax:"Todas as áreas disponíveis foram abertas.",landNotEnough:"Moedas insuficientes para comprar esta área.",landOpened:"Nova área de grama aberta à direita!",landFailed:"Não foi possível expandir o mapa agora."},en:{buy:"Buy",sell:"Sell",empty:"No fruit or vegetables to sell yet.",unit:"{price} coins per item",one:"Sell 1",all:"Sell all",sold:"Sale completed",quantity:"Available",bedTitle:"New garden bed",bedInfo:"Unlock the next bed for 100 coins. Beds unlocked: {count}.",bedBuy:"Unlock bed · 100 🪙",bedsFull:"All beds are unlocked.",landTitle:"New farm area",landInfo:"Painted grassland to the right · {price} coins · {count} expansion(s) purchased.",landBuy:"Buy expansion · {price} 🪙",landMax:"All available areas are open.",landNotEnough:"Not enough coins to buy this area.",landOpened:"New grassy area opened to the right!",landFailed:"The map could not expand right now."},zh:{buy:"购买",sell:"出售",empty:"还没有可出售的水果或蔬菜。",unit:"每个 {price} 金币",one:"出售 1 个",all:"全部出售",sold:"出售完成",quantity:"库存",bedTitle:"新菜床",bedInfo:"花费100金币解锁下一个菜床。已解锁 {count} 个。",bedBuy:"解锁菜床 · 100 🪙",bedsFull:"所有菜床均已解锁。",landTitle:"新的农场区域",landInfo:"右侧的手绘草地区域 · {price} 金币 · 已购买 {count} 次扩建。",landBuy:"购买扩建 · {price} 🪙",landMax:"所有可用区域均已开放。",landNotEnough:"金币不足，无法购买该区域。",landOpened:"右侧的新草地区域已开放！",landFailed:"现在无法扩展地图。"}};
    let shopTab="buy";
    function shopBrowseOnly(){return !puzzleScreen.classList.contains("screen-hidden");}
    function setShopTab(tab){
      shopTab=["buy","sell","build"].includes(tab)?tab:"buy";
      for(const [key,tabId,catalogId] of [["buy","shopBuyTab","seedCatalog"],["sell","shopSellTab","sellCatalog"],["build","shopBuildTab","buildCatalog"]]){
        const selected=shopTab===key,button=document.getElementById(tabId);
        button.classList.toggle("active",selected);button.setAttribute("aria-selected",String(selected));button.tabIndex=selected?0:-1;
        document.getElementById(catalogId).hidden=!selected;
      }
      document.getElementById("seedShopNote").hidden=shopTab!=="buy"&&!shopBrowseOnly();
    }
    function sellSeeds(cropId,requested){
      if(shopBrowseOnly())return;
      const crop=CROP_BY_ID[cropId],count=Math.min(requested,farmState.seeds[cropId]||0);
      if(!crop||!Number.isInteger(count)||count<=0)return;
      farmState.seeds[cropId]-=count;
      farmState.coins+=count*seedResalePrice(crop);saveFarmState();updateSeedShop();
    }
    function seedResalePrice(crop){return Math.max(1,Math.floor(crop.price/(SEED_PACKS[crop.id]*2)));}
    function renderSeedResale(catalog,copy){
      const held=CROP_CATALOG.filter(crop=>(farmState.seeds[crop.id]||0)>0);
      if(!held.length)return;
      const heading=document.createElement("h3");heading.className="seed-resale-title";heading.textContent=houseText("seed");catalog.append(heading);
      for(const crop of held){
        const amount=farmState.seeds[crop.id],row=document.createElement("article");row.className="sell-card seed-resale-row";row.dataset.seed=crop.id;
        const art=document.createElement("span");art.className="sell-art";art.style.backgroundImage='url("'+seedPacketSprite(crop.id)+'")';
        const details=document.createElement("div");details.className="sell-details";
        const title=document.createElement("b"),rate=document.createElement("small"),button=document.createElement("button");
        title.textContent=cropName(crop.id)+" × "+amount;rate.textContent=houseText("seedRate",{price:seedResalePrice(crop)});
        button.type="button";button.className="seed-buy";button.textContent=copy.one;button.addEventListener("click",()=>sellSeeds(crop.id,1));
        details.append(title,rate);row.append(art,details,button);catalog.append(row);
      }
    }
    function buyHouseUpgrade(level){
      if(shopBrowseOnly())return;
      if(level!==farmState.houseLevel||level>=FARM_HOUSE_MAX||farmState.coins<nextHouseCost())return;
      farmState.coins-=nextHouseCost();farmState.houseLevel++;
      saveFarmState();updateSeedShop();playTone(587.33,.14,.06,"triangle");
      const status=document.querySelector("#buildCatalog .house-shop-status");
      if(status&&!status.textContent)status.textContent=houseText("reformed",{capacity:inventoryCapacity()});
      (document.querySelector("#buildCatalog #buyHouseUpgrade:not(:disabled)")||document.getElementById("shopBuildTab")).focus();
    }
    function renderBuildCatalog(){
      const catalog=document.getElementById("buildCatalog"),level=farmState.houseLevel,card=document.createElement("article");
      card.className="house-shop-card";catalog.replaceChildren(card);
      const heading=document.createElement("h3");heading.textContent=houseText("house");card.append(heading);
      const gallery=document.createElement("div");gallery.className="house-shop-gallery";card.append(gallery);
      const addStage=(stage,caption)=>{
        const figure=document.createElement("figure"),image=document.createElement("img"),text=document.createElement("figcaption");
        image.src=houseStageSprite(stage);image.alt=houseStageName(stage);text.textContent=caption;
        figure.append(image,text);gallery.append(figure);
      };
      addStage(level,houseText("current",{level})+" · "+houseStageName(level));
      const note=document.createElement("p");note.className="house-upgrade-capacity";card.append(note);
      if(level===FARM_HOUSE_MAX){note.textContent=houseText("max")+" · "+inventoryCapacityText();return;}
      addStage(level+1,houseText("next")+" · "+houseStageName(level+1));
      note.textContent=houseText("upgradeCapacity",{current:inventoryCapacity(),next:inventoryCapacity(level+1)});
      const buy=document.createElement("button");buy.type="button";buy.id="buyHouseUpgrade";buy.className="seed-buy";
      const cost=nextHouseCost();buy.textContent=houseText("action",{price:cost});buy.disabled=farmState.coins<cost;
      buy.addEventListener("click",()=>buyHouseUpgrade(level));card.append(buy);
      const status=document.createElement("p");status.className="house-shop-status";status.setAttribute("aria-live","polite");
      if(buy.disabled)status.textContent=houseText("insufficient",{missing:cost-farmState.coins});
      card.append(status);
    }
    function renderSellCatalog(){
      const catalog=document.getElementById("sellCatalog"),copy=SHOP_COPY[language]||SHOP_COPY["pt-BR"];catalog.replaceChildren();
      const available=CROP_CATALOG.filter(crop=>(farmState.harvestInventory?.[crop.id]||0)>0);
      if(!available.length){const empty=document.createElement("div");empty.className="sell-empty";empty.textContent=copy.empty;catalog.appendChild(empty);}
      for(const crop of available){const amount=farmState.harvestInventory[crop.id],card=document.createElement("article");card.className="sell-card";const art=document.createElement("span");art.className="sell-art";art.style.backgroundImage='url("'+cropRasterSprite(crop.id,"produce")+'")';const details=document.createElement("div");details.className="sell-details";const title=document.createElement("h3");title.textContent=cropName(crop.id);const info=document.createElement("p");info.textContent=copy.quantity+": "+amount+" · "+copy.unit.replace("{price}",crop.salePrice);const actions=document.createElement("div");actions.className="sell-actions";const one=document.createElement("button");one.type="button";one.textContent=copy.one;const all=document.createElement("button");all.type="button";all.textContent=copy.all;one.addEventListener("click",()=>sellProduce(crop.id,1));all.addEventListener("click",()=>sellProduce(crop.id,amount));actions.append(one,all);details.append(title,info,actions);card.append(art,details);catalog.appendChild(card);}
      renderSeedResale(catalog,copy);
    }
    function sellProduce(cropId,requested){
      if(shopBrowseOnly())return;const crop=CROP_BY_ID[cropId],count=Math.min(Math.max(0,Math.floor(Number(requested)||0)),farmState.harvestInventory?.[cropId]||0);if(!crop||!count)return;const earned=count*crop.salePrice;farmState.harvestInventory[cropId]-=count;farmState.coins+=earned;saveFarmState();updateSeedShop();document.getElementById("farmCoinCount").textContent=farmState.coins;document.getElementById("gameCoinCount").textContent=farmState.coins;showFarmToast((SHOP_COPY[language]||SHOP_COPY["pt-BR"]).sold+" · +"+earned+" 🪙");}
    let selectedSeedCrop=farmState.selectedCrop||"carrot";
    let seedPickerPlotIndex=null;
    function closeOtherMenus(exceptId){
      window.closeFarmActions?.();window.LittleFarmWorld?.exitEditing();
      for(const id of ["seedShop","seedPicker","farmInventory","settingsOverlay"]){
        if(id!==exceptId)document.getElementById(id)?.classList.remove("show");
      }
      if(exceptId!=="seedPicker")seedPickerPlotIndex=null;
    }
    function openSeedPicker(index){
      seedPickerPlotIndex=index;showSeedPicker();
    }
    function showSeedPicker(){
      const copy=SEED_MENU_COPY[language]||SEED_MENU_COPY["pt-BR"],modal=document.getElementById("seedPicker"),list=document.getElementById("seedPickerList");
      document.getElementById("seedPickerTitle").textContent=copy.picker;list.replaceChildren();
      const owned=CROP_CATALOG.filter(crop=>(farmState.seeds[crop.id]||0)>0);
      if(!owned.length){const empty=document.createElement("p");empty.className="seed-empty-note";empty.textContent=copy.empty;list.appendChild(empty);}
      for(const crop of owned){const button=document.createElement("button");button.type="button";button.className="owned-seed-option";const image=document.createElement("img");image.src=seedPacketSprite(crop.id);image.alt="";image.draggable=false;const title=document.createElement("b");title.textContent=cropName(crop.id);const count=document.createElement("span");count.textContent="× "+farmState.seeds[crop.id];button.append(image,title,count);button.addEventListener("click",()=>{const target=seedPickerPlotIndex;seedPickerPlotIndex=null;modal.classList.remove("show");selectedSeedCrop=crop.id;farmState.selectedCrop=crop.id;saveFarmState();startPlantingRun(target,crop.id);});list.appendChild(button);}
      closeOtherMenus("seedPicker");modal.classList.add("show");
    }
    function closeSeedPicker(){document.getElementById("seedPicker").classList.remove("show");seedPickerPlotIndex=null;}
    function renderInventory(){
      const copy=SEED_MENU_COPY[language]||SEED_MENU_COPY["pt-BR"],list=document.getElementById("inventorySeedList"),owned=CROP_CATALOG.filter(crop=>(farmState.seeds[crop.id]||0)>0),planted=farmState.plots.filter(Boolean).length+(farmState.fieldCrops||[]).length;
      document.getElementById("inventoryTitle").textContent=copy.inventory;document.getElementById("inventorySummary").textContent=inventoryCapacityText()+"  ·  "+copy.coins+": "+farmQuantity(farmState.coins)+"  ·  "+copy.planted+": "+planted;list.replaceChildren();
      if(!owned.length){const empty=document.createElement("p");empty.className="seed-empty-note";empty.textContent=copy.inventoryEmpty;list.appendChild(empty);}
      for(const crop of owned){const row=document.createElement("div");row.className="inventory-seed-row";const image=document.createElement("img");image.src=seedPacketSprite(crop.id);image.alt="";const name=document.createElement("b");name.textContent=cropName(crop.id);const count=document.createElement("span");count.textContent="× "+farmState.seeds[crop.id];row.append(image,name,count);list.appendChild(row);}
      const products=CROP_CATALOG.filter(crop=>(farmState.harvestInventory?.[crop.id]||0)>0);
      for(const crop of products){const row=document.createElement("div");row.className="inventory-seed-row harvest-inventory-row";const image=document.createElement("img");image.src=cropRasterSprite(crop.id,"produce");image.alt="";const name=document.createElement("b");name.textContent=cropName(crop.id);const count=document.createElement("span");count.textContent="× "+farmState.harvestInventory[crop.id];row.append(image,name,count);list.appendChild(row);}
      document.getElementById("farmInventoryCount").textContent=String(inventoryQuantity());
    }
    function openInventory(){closeOtherMenus("farmInventory");renderInventory();document.getElementById("farmInventory").classList.add("show");}
    function closeInventory(){document.getElementById("farmInventory").classList.remove("show");}
    const PLANTING_BED_PRICE=100;
    const BED_SPACE_COPY={
      "pt-BR":"Sem espaço para outro canteiro. Reorganize os canteiros ou compre mais terreno.",
      en:"No room for another garden bed. Move your beds or buy more land.",
      zh:"没有空地放置新菜床。请移动现有菜床或购买更多土地。"
    };
    function buyNextPlantingBed(){
      if(shopBrowseOnly())return;
      if(farmState.phase<=CLEANUP_PHASES||farmState.coins<PLANTING_BED_PRICE)return;
      const gap=farmState.clearedPlots.findIndex((cleared,i)=>!cleared&&!farmState.plots[i]);
      const index=gap<0?farmState.plots.length:gap;
      if(!window.LittleFarmWorld?.reserveBed(index)){
        const message=document.querySelector(".bed-space-message");
        if(message){message.textContent=BED_SPACE_COPY[language]||BED_SPACE_COPY["pt-BR"];message.hidden=false;}
        return;
      }
      farmState.coins-=PLANTING_BED_PRICE;
      farmState.plots[index]=null;farmState.clearedPlots[index]=true;
      saveFarmState();updateSeedShop();
    }
    function updateSeedShop(){
      const catalog=document.getElementById("seedCatalog"),level=levelFromXp(farmState.xp),shopCopy=SHOP_COPY[language]||SHOP_COPY["pt-BR"];
      document.getElementById("shopBuyTab").textContent=shopCopy.buy;document.getElementById("shopSellTab").textContent=shopCopy.sell;document.getElementById("shopBuildTab").textContent=houseText("tab");
      document.getElementById("seedShopTitle").textContent=houseText("shop");
      document.getElementById("seedInventory").textContent=inventoryCapacityText();
      catalog.replaceChildren();
      const unlockedBeds=farmState.clearedPlots.filter(Boolean).length;
      if(farmState.phase>CLEANUP_PHASES){
        const card=document.createElement('article');card.className='seed-card planting-bed-card';
        const art=document.createElement('span');art.className='seed-art';art.setAttribute('aria-hidden','true');art.style.backgroundImage='url("assets/sprites/orchard-art/soil.webp")';art.style.backgroundSize='contain';art.style.backgroundPosition='center';art.style.backgroundRepeat='no-repeat';
        const details=document.createElement('div'),title=document.createElement('h3'),info=document.createElement('p'),actions=document.createElement('div');
        title.textContent=shopCopy.bedTitle;info.textContent=shopCopy.bedInfo.replace('{count}',String(unlockedBeds));
        actions.className='seed-card-actions';
        const buy=document.createElement('button');buy.type='button';buy.className='seed-buy';buy.textContent=shopCopy.bedBuy;buy.disabled=farmState.coins<PLANTING_BED_PRICE;
        buy.addEventListener('click',buyNextPlantingBed);actions.append(buy);
        const message=document.createElement("p");message.className="bed-space-message";message.setAttribute("role","status");message.hidden=true;
        details.append(title,info,actions,message);card.append(art,details);catalog.appendChild(card);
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
        if(!locked&&inventoryFree()<SEED_PACKS[crop.id]){
          buy.disabled=true;buy.textContent=houseText("full");buy.title=houseText("full");
        }
        buy.addEventListener("click",()=>buySeeds(crop.id));
        actions.append(buy);details.append(title,info,actions);card.append(art,details);catalog.appendChild(card);
      }
      const readOnly=shopBrowseOnly();
      document.getElementById("seedShopNote").textContent=readOnly?({
        "pt-BR":"Termine a partida para comprar ou vender.",
        en:"Finish the round to buy or sell.",
        zh:"请在本局结束后购买或出售。"
      })[language]:gameText("shopNote");
      renderSellCatalog();renderBuildCatalog();setShopTab(shopTab);
      if(readOnly)document.querySelectorAll("#seedCatalog button,#sellCatalog button,#buildCatalog button").forEach(button=>button.disabled=true);
    }
    function openSeedShop(tab="buy"){closeOtherMenus("seedShop");selectedSeedCrop=farmState.selectedCrop||"carrot";setShopTab(tab);updateSeedShop();document.getElementById("seedShop").classList.add("show");}
    function closeSeedShop(){document.getElementById("seedShop").classList.remove("show");}
    function buySeeds(cropId){
      if(shopBrowseOnly())return;
      const crop=CROP_BY_ID[cropId];if(!crop||levelFromXp(farmState.xp)<crop.unlockLevel||farmState.coins<crop.price)return;
      if(inventoryFree()<SEED_PACKS[cropId]){showFarmToast(houseText("full"));return;}
      farmState.coins-=crop.price;farmState.seeds[cropId]=(farmState.seeds[cropId]||0)+SEED_PACKS[cropId];
      selectedSeedCrop=cropId;farmState.selectedCrop=cropId;saveFarmState();updateSeedShop();playTone(587.33,.14,.06,"triangle");
    }
    function selectSeedCrop(cropId){
      if(shopBrowseOnly())return;
      const crop=CROP_BY_ID[cropId];if(!crop||levelFromXp(farmState.xp)<crop.unlockLevel||!farmState.seeds[cropId])return;
      selectedSeedCrop=cropId;farmState.selectedCrop=cropId;saveFarmState();closeSeedShop();showFarmToast(MOBILE_COPY[language].plant+" · "+cropName(cropId));
    }
    document.getElementById("shopBuyTab").addEventListener("click",()=>setShopTab("buy"));
    document.getElementById("shopSellTab").addEventListener("click",()=>setShopTab("sell"));
    document.getElementById("shopBuildTab").addEventListener("click",()=>setShopTab("build"));
    document.querySelector("#seedShop .shop-tabs").addEventListener("keydown",event=>{
      const keys=["buy","sell","build"],ids=["shopBuyTab","shopSellTab","shopBuildTab"],index=keys.indexOf(shopTab);
      const target=event.key==="Home"?0:event.key==="End"?2:event.key==="ArrowRight"?(index+1)%3:event.key==="ArrowLeft"?(index+2)%3:-1;
      if(target<0)return;event.preventDefault();setShopTab(keys[target]);document.getElementById(ids[target]).focus();
    });
    document.getElementById("farmInventoryButton").addEventListener("click",()=>{if(document.getElementById("farmInventory").classList.contains("show"))closeInventory();else openInventory();});
    document.getElementById("farmShopButton").addEventListener("click",()=>{if(document.getElementById("seedShop").classList.contains("show"))closeSeedShop();else openSeedShop();});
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
          const plant=plot.querySelector(".plot-crop-art:not([hidden]),.farm-field-crop-art");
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
    
