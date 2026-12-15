function handlePlotTap(index){
  if(!farmState.clearedPlots[index])return;
  const plot=farmState.plots[index];
  if(!plot){openSeedPicker(index);return;}
  if(typeof openGrowingPlotDetails==="function"&&openGrowingPlotDetails(index))return;
  const crop=CROP_BY_ID[plot.crop]||CROP_BY_ID.carrot;
  if(crop.id==="wood-tree"){
    if(typeof harvestFarmWood==="function")harvestFarmWood(index);
    return;
  }
  startHarvestRun(index,crop.id);
}
const SEED_MENU_COPY={"pt-BR":{picker:"Escolha uma semente",empty:"Você ainda não tem sementes no inventário.",store:"Ir à loja",inventory:"Inventário",inventoryEmpty:"Nenhuma semente no inventário.",total:"Sementes",coins:"Moedas",planted:"Cultivos plantados",close:"Fechar"},en:{picker:"Choose a seed",empty:"You don't have any seeds in your inventory yet.",store:"Open seed shop",inventory:"Inventory",inventoryEmpty:"No seeds in inventory.",total:"Seeds",coins:"Coins",planted:"Planted crops",close:"Close"},zh:{picker:"选择种子",empty:"背包里还没有种子。",store:"前往种子商店",inventory:"背包",inventoryEmpty:"背包里没有种子。",total:"种子",coins:"金币",planted:"已种植作物",close:"关闭"}};
    SEED_MENU_COPY.es={"picker":"Elige una semilla","empty":"Aún no tienes semillas en el inventario.","store":"Ir a la tienda","inventory":"Inventario","inventoryEmpty":"No hay semillas en el inventario.","total":"Semillas","coins":"Monedas","planted":"Cultivos sembrados","close":"Cerrar"};
    SEED_MENU_COPY.ja={"picker":"種を選ぶ","empty":"持ち物に種がありません。","store":"種の店へ","inventory":"持ち物","inventoryEmpty":"種がありません。","total":"種","coins":"コイン","planted":"栽培中の作物","close":"閉じる"};
    const SHOP_COPY={"pt-BR":{buy:"Comprar",sell:"Vender",empty:"Você ainda não tem frutas ou legumes para vender.",unit:"{price} moedas por unidade",one:"Vender 1",all:"Vender tudo",sold:"Venda concluída",quantity:"Disponível",bedTitle:"Novo canteiro",bedInfo:"Libere o próximo canteiro por 100 moedas. Canteiros liberados: {count}.",bedBuy:"Liberar canteiro · 100 🪙",bedsFull:"Todos os canteiros liberados.",landTitle:"Nova área da fazenda",landInfo:"Faixa de grama pintada à direita · {price} moedas · {count} expansão(ões) comprada(s).",landBuy:"Comprar expansão · {price} 🪙",landMax:"Todas as áreas disponíveis foram abertas.",landNotEnough:"Moedas insuficientes para comprar esta área.",landOpened:"Nova área de grama aberta à direita!",landFailed:"Não foi possível expandir o mapa agora."},en:{buy:"Buy",sell:"Sell",empty:"No fruit or vegetables to sell yet.",unit:"{price} coins per item",one:"Sell 1",all:"Sell all",sold:"Sale completed",quantity:"Available",bedTitle:"New garden bed",bedInfo:"Unlock the next bed for 100 coins. Beds unlocked: {count}.",bedBuy:"Unlock bed · 100 🪙",bedsFull:"All beds are unlocked.",landTitle:"New farm area",landInfo:"Painted grassland to the right · {price} coins · {count} expansion(s) purchased.",landBuy:"Buy expansion · {price} 🪙",landMax:"All available areas are open.",landNotEnough:"Not enough coins to buy this area.",landOpened:"New grassy area opened to the right!",landFailed:"The map could not expand right now."},zh:{buy:"购买",sell:"出售",empty:"还没有可出售的水果或蔬菜。",unit:"每个 {price} 金币",one:"出售 1 个",all:"全部出售",sold:"出售完成",quantity:"库存",bedTitle:"新菜床",bedInfo:"花费100金币解锁下一个菜床。已解锁 {count} 个。",bedBuy:"解锁菜床 · 100 🪙",bedsFull:"所有菜床均已解锁。",landTitle:"新的农场区域",landInfo:"右侧的手绘草地区域 · {price} 金币 · 已购买 {count} 次扩建。",landBuy:"购买扩建 · {price} 🪙",landMax:"所有可用区域均已开放。",landNotEnough:"金币不足，无法购买该区域。",landOpened:"右侧的新草地区域已开放！",landFailed:"现在无法扩展地图。"}};
    SHOP_COPY.es={"buy":"Comprar","sell":"Vender","empty":"Aún no tienes frutas ni verduras para vender.","unit":"{price} monedas por unidad","one":"Vender 1","all":"Vender todo","sold":"Venta completada","quantity":"Disponible","bedTitle":"Parcela nueva","bedInfo":"Desbloquea la siguiente parcela por 100 monedas. Parcelas desbloqueadas: {count}.","bedBuy":"Desbloquear parcela · 100 monedas","bedsFull":"Todas las parcelas están desbloqueadas.","landTitle":"Nueva zona de la granja","landInfo":"Terreno a la derecha · {price} monedas · {count} ampliaciones compradas.","landBuy":"Comprar ampliación · {price} monedas","landMax":"Ya abriste todas las zonas disponibles.","landNotEnough":"No tienes suficientes monedas para esta zona.","landOpened":"¡Abriste una zona nueva a la derecha!","landFailed":"No se pudo ampliar el mapa."};
    SHOP_COPY.ja={"buy":"買う","sell":"売る","empty":"売れる果物や野菜がありません。","unit":"1個 {price}コイン","one":"1個売る","all":"すべて売る","sold":"売却完了","quantity":"在庫","bedTitle":"新しい畑","bedInfo":"100コインで次の畑を解放します。解放済み：{count}区画。","bedBuy":"畑を解放 · 100コイン","bedsFull":"すべての畑が解放済みです。","landTitle":"農場の新エリア","landInfo":"右側の草地 · {price}コイン · 拡張済み：{count}回","landBuy":"農場を拡張 · {price}コイン","landMax":"すべてのエリアが解放済みです。","landNotEnough":"このエリアを買うにはコインが足りません。","landOpened":"右側に新しい草地を解放しました！","landFailed":"マップを拡張できませんでした。"};
    const SHOP_TABS=Object.freeze([["buy","shopBuyTab","seedCatalog"],["animals","shopAnimalsTab","animalsCatalog"],["build","shopBuildTab","buildCatalog"]]);
    const SHOP_TAB_COPY={
      "pt-BR":{store:"Loja",seeds:"Sementes",primary:"Menu de comércio",categories:"Categorias da loja"},
      en:{store:"Shop",seeds:"Seeds",primary:"Trade menu",categories:"Shop categories"},
      zh:{store:"商店",seeds:"种子",primary:"交易菜单",categories:"商店分类"}
    };
    SHOP_TAB_COPY.es={"store":"Tienda","seeds":"Semillas","primary":"Menú de comercio","categories":"Categorías de la tienda"};
    SHOP_TAB_COPY.ja={"store":"ショップ","seeds":"種","primary":"取引メニュー","categories":"ショップのカテゴリー"};
    let shopTab="buy";
    function shopBrowseOnly(){return !puzzleScreen.classList.contains("screen-hidden");}
    function setShopTab(tab){
      const next=tab==="medals"||SHOP_TABS.some(([key])=>key===tab)?tab:"buy";
      const changed=shopTab!==next;shopTab=next;
      for(const [key,tabId,catalogId] of SHOP_TABS){
        const selected=shopTab===key,button=document.getElementById(tabId);
        button.classList.toggle("active",selected);button.setAttribute("aria-selected",String(selected));button.tabIndex=selected?0:-1;
        document.getElementById(catalogId).hidden=!selected;
      }
      for(const [id,active] of [["shopStoreTab",shopTab!=="medals"],["shopMedalTab",shopTab==="medals"]]){
        const btn=document.getElementById(id);btn.classList.toggle("active",active);btn.setAttribute("aria-selected",String(active));btn.tabIndex=active?0:-1;
      }
      document.getElementById("shopStorePanel").hidden=shopTab==="medals";
      document.getElementById("medalCatalog").hidden=shopTab!=="medals";
      if(shopTab==="medals")renderFarmMedalShop();
      document.getElementById("seedShopNote").hidden=shopTab!=="buy"&&!shopBrowseOnly();
      if(changed){const card=document.querySelector("#seedShop .seed-shop-card");if(card)card.scrollTop=0;}
    }
    function seedResalePrice(crop){return Math.max(1,Math.floor(crop.price/(SEED_PACKS[crop.id]*2)));}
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
      catalog.replaceChildren();
      renderCookingShopCard(catalog);
      renderPoultryBuildingCards(catalog);
      renderLivestockBuildingCards(catalog);
      if(typeof renderWormFarmShopCard==="function")renderWormFarmShopCard(catalog);
      renderStoveShopCard(catalog);
      if(typeof renderTextileShopCards==="function")renderTextileShopCards(catalog);
      if(typeof renderFarmWardrobeShopCards==="function")renderFarmWardrobeShopCards(catalog);
      if(typeof renderFarmBedShopCard==="function")renderFarmBedShopCard(catalog);
      card.className="house-shop-card";catalog.append(card);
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
      bindFarmShopPurchase(buy,{item:houseText("next")+" · "+houseStageName(level+1),price:cost},()=>buyHouseUpgrade(level));card.append(buy);
      const status=document.createElement("p");status.className="house-shop-status";status.setAttribute("aria-live","polite");
      if(buy.disabled)status.textContent=houseText("insufficient",{missing:cost-farmState.coins});
      card.append(status);
    }
    let selectedSeedCrop=farmState.selectedCrop||"carrot";
    let seedPickerPlotIndex=null;
    function closeOtherMenus(exceptId){
      window.LittleFarmWorld?.exitEditing();
      for(const id of ["seedShop","seedPicker","farmInventory","settingsOverlay"]){
        if(id===exceptId)continue;
        if(id==="farmInventory")closeInventory(false);else if(id==="seedShop")closeSeedShop();else document.getElementById(id)?.classList.remove("show");
      }
      if(exceptId!=="seedPicker")seedPickerPlotIndex=null;
    }
    function openSeedPicker(index){
      seedPickerPlotIndex=index;showSeedPicker();
    }
    function showSeedPicker(){
      const copy=SEED_MENU_COPY[language]||SEED_MENU_COPY["pt-BR"],modal=document.getElementById("seedPicker"),list=document.getElementById("seedPickerList");
      document.getElementById("seedPickerTitle").textContent=copy.picker;list.replaceChildren();
      const owned=CROP_CATALOG.flatMap(crop=>[false,true].filter(golden=>farmSeedStock(crop.id,golden)>0).map(golden=>({crop,golden})));
      if(!owned.length){const empty=document.createElement("p");empty.className="seed-empty-note";empty.textContent=copy.empty;list.appendChild(empty);}
      for(const {crop,golden} of owned){const button=document.createElement("button");button.type="button";button.className="owned-seed-option";const image=document.createElement("img");image.src=seedPacketSprite(crop.id);image.alt="";image.draggable=false;const title=document.createElement("b");title.textContent=golden?farmGoldenSeedName(crop.id):cropName(crop.id);if(golden){decorateFarmGold(image);button.title=farmMedalText("guarantee");}const count=document.createElement("span");count.textContent="× "+farmSeedStock(crop.id,golden);button.append(image,title,count);button.addEventListener("click",()=>{const target=seedPickerPlotIndex;seedPickerPlotIndex=null;modal.classList.remove("show");if(typeof canDirectFarmPlant!=="function"||!canDirectFarmPlant(crop)){selectedSeedCrop=crop.id;farmState.selectedCrop=crop.id;saveFarmState();}startPlantingRun(target,crop.id,golden);});list.appendChild(button);}
      closeOtherMenus("seedPicker");modal.classList.add("show");
    }
    function closeSeedPicker(){document.getElementById("seedPicker").classList.remove("show");seedPickerPlotIndex=null;}
    const INVENTORY_COLUMNS=5,INVENTORY_LOCKED_PREVIEW=10;
    const INVENTORY_COPY={
      "pt-BR":{capacity:"{used} de {capacity} espaços usados",grid:"Espaços do inventário",empty:"Espaço livre",locked:"Espaço bloqueado",hint:"Reforme a casa para abrir mais espaços.",max:"A casa já está no nível máximo.",back:"Voltar para o inventário",sellStart:"Vender itens",sellCancel:"Cancelar",sellConfirm:"Vender selecionados",sellSelect:"Toque nas pilhas que quer vender.",sellEstimate:"Selecionados: {count} · Total: {coins} moedas",sellDone:"Venda concluída: {count} itens por {coins} moedas.",sellUnit:"{price} moedas",sellChanged:"O inventário mudou. Selecione os itens novamente.",seed:"Semente",produce:"Colheita",owned:"{count} no inventário",sow:"Plante esta semente em um canteiro vazio.",tree:"Depois de crescer, a árvore volta a produzir.",grow:"Tempo de crescimento: {time}",sell:"Venda este item na loja por {price} moedas por unidade.",over:"Seus itens antigos foram mantidos, mesmo acima do limite."},
      en:{capacity:"{used} of {capacity} slots used",grid:"Inventory slots",empty:"Free slot",locked:"Locked slot",hint:"Renovate the house to open more slots.",max:"The house is fully upgraded.",back:"Back to inventory",sellStart:"Sell items",sellCancel:"Cancel",sellConfirm:"Sell selected",sellSelect:"Tap the stacks you want to sell.",sellEstimate:"Selected: {count} · Total: {coins} coins",sellDone:"Sold {count} items for {coins} coins.",sellUnit:"{price} coins",sellChanged:"Your inventory changed. Select the items again.",seed:"Seed",produce:"Harvest",owned:"{count} in inventory",sow:"Plant this seed in an empty garden bed.",tree:"Once grown, this tree produces again after harvest.",grow:"Growth time: {time}",sell:"Sell this item at the shop for {price} coins per unit.",over:"Your older items were kept, even above capacity."},
      zh:{capacity:"已用 {used}/{capacity} 格",grid:"背包格子",empty:"空闲格子",locked:"未解锁格子",hint:"翻新农舍可解锁更多格子。",max:"农舍已升至最高等级。",back:"返回背包",sellStart:"出售物品",sellCancel:"取消",sellConfirm:"出售所选物品",sellSelect:"点击要出售的物品堆。",sellEstimate:"已选 {count} 件 · 合计 {coins} 金币",sellDone:"已售出 {count} 件，获得 {coins} 金币。",sellUnit:"{price} 金币",sellChanged:"背包内容已变化，请重新选择要出售的物品。",seed:"种子",produce:"收成",owned:"背包内有 {count} 件",sow:"在空菜床中种下这颗种子。",tree:"果树长成后可重复收获。",grow:"生长时间：{time}",sell:"可在商店出售，每件 {price} 金币。",over:"超出容量的旧物品仍保留在背包中。"}
    };
    INVENTORY_COPY.es={"capacity":"{used} de {capacity} espacios ocupados","grid":"Espacios del inventario","empty":"Espacio libre","locked":"Espacio bloqueado","hint":"Renueva la casa para abrir más espacios.","max":"La casa ya está al máximo.","back":"Volver al inventario","sellStart":"Vender artículos","sellCancel":"Cancelar","sellConfirm":"Vender selección","sellSelect":"Toca los grupos que quieras vender.","sellEstimate":"Seleccionados: {count} · Total: {coins} monedas","sellDone":"Vendiste {count} artículos por {coins} monedas.","sellUnit":"{price} monedas","sellChanged":"El inventario cambió. Selecciona los artículos otra vez.","seed":"Semilla","produce":"Cosecha","owned":"{count} en el inventario","sow":"Siembra esta semilla en una parcela libre.","tree":"Cuando crezca, este árbol volverá a producir tras la cosecha.","grow":"Tiempo de crecimiento: {time}","sell":"Vende este artículo por {price} monedas por unidad.","over":"Conservamos tus artículos anteriores aunque superen el espacio disponible."};
    INVENTORY_COPY.ja={"capacity":"{capacity}枠のうち{used}枠を使用","grid":"持ち物の枠","empty":"空き枠","locked":"未解放の枠","hint":"家を改装すると枠が増えます。","max":"家は最後まで改装済みです。","back":"持ち物に戻る","sellStart":"アイテムを売る","sellCancel":"キャンセル","sellConfirm":"選んだアイテムを売る","sellSelect":"売りたいアイテムをタップしよう。","sellEstimate":"選択：{count}個 · 合計：{coins}コイン","sellDone":"{count}個を{coins}コインで売りました。","sellUnit":"{price}コイン","sellChanged":"持ち物が変わりました。選び直してください。","seed":"種","produce":"収穫物","owned":"所持数：{count}個","sow":"空いている畑にこの種をまこう。","tree":"成長すると、収穫後にまた実をつけます。","grow":"成長時間：{time}","sell":"1個{price}コインで売れます。","over":"容量を超えた分も、以前の持ち物は残っています。"};
    const BULK_SALE_COPY={
      "pt-BR":{sellAll:"Vender todas as colheitas",sellAllQuestion:"Vender todas as colheitas?",sellAllDetails:"Você vai vender {count} itens de colheita por {coins} moedas. Os outros itens serão mantidos.",sellAllChanged:"O inventário mudou. Confira os valores e tente novamente.",sellSaveFailed:"Não foi possível salvar. Nenhum item foi vendido."},
      en:{sellAll:"Sell all harvests",sellAllQuestion:"Sell all harvests?",sellAllDetails:"You will sell {count} harvested items for {coins} coins. Your other items will be kept.",sellAllChanged:"Your inventory changed. Check the amounts and try again.",sellSaveFailed:"Could not save. No items were sold."},
      zh:{sellAll:"出售所有收成",sellAllQuestion:"出售所有收成？",sellAllDetails:"将出售 {count} 件收获物，获得 {coins} 金币。其他物品将保留。",sellAllChanged:"背包内容已变化，请确认各项数量后重试。",sellSaveFailed:"无法保存。未出售任何物品。"}
    };
    BULK_SALE_COPY.es={"sellAll":"Vender toda la cosecha","sellAllQuestion":"¿Vender toda la cosecha?","sellAllDetails":"Venderás {count} productos cosechados por {coins} monedas. Conservarás los demás artículos.","sellAllChanged":"El inventario cambió. Revisa las cantidades y vuelve a intentarlo.","sellSaveFailed":"No se pudo guardar. No se vendió nada."};
    BULK_SALE_COPY.ja={"sellAll":"収穫物をすべて売る","sellAllQuestion":"収穫物をすべて売りますか？","sellAllDetails":"収穫物{count}個を{coins}コインで売ります。他のアイテムは残ります。","sellAllChanged":"持ち物が変わりました。数量を確認してもう一度お試しください。","sellSaveFailed":"保存できませんでした。売却は行われませんでした。"};
    const SALE_QUANTITY_COPY={
      "pt-BR":{auction:"Leilão",soon:"Em breve",quantity:"Quantidade a vender",quantityTotal:"{count} selecionados · {coins} moedas",zero:"0 · Não vender esta pilha",include:"Aplicar quantidade",priceFact:"Venda no inventário: {price} moedas por unidade.",notForSale:"A madeira não pode ser vendida."},
      en:{auction:"Auction",soon:"Coming soon",quantity:"Quantity to sell",quantityTotal:"{count} selected · {coins} coins",zero:"0 · Do not sell this stack",include:"Apply quantity",priceFact:"Inventory sale: {price} coins per unit.",notForSale:"Wood cannot be sold."},
      zh:{auction:"拍卖",soon:"即将推出",quantity:"出售数量",quantityTotal:"已选 {count} 件 · {coins} 金币",zero:"0 · 不出售这堆物品",include:"应用数量",priceFact:"背包出售：每件 {price} 金币。",notForSale:"木材不可出售。"}
    };
    SALE_QUANTITY_COPY.es={"auction":"Subasta","soon":"Próximamente","quantity":"Cantidad para vender","quantityTotal":"{count} seleccionados · {coins} monedas","zero":"0 · No vender este grupo","include":"Aplicar cantidad","priceFact":"Precio de venta: {price} monedas por unidad.","notForSale":"La madera no se puede vender."};
    SALE_QUANTITY_COPY.ja={"auction":"オークション","soon":"近日公開","quantity":"売る数","quantityTotal":"選択：{count}個 · {coins}コイン","zero":"0 · このグループを売らない","include":"数量を確定","priceFact":"売値：1個{price}コイン。","notForSale":"木材は売れません。"};
    function inventoryText(key,values={}){
      const copy=(INVENTORY_COPY[language]||INVENTORY_COPY["pt-BR"])[key]
        ??(BULK_SALE_COPY[language]||BULK_SALE_COPY["pt-BR"])[key]
        ??(SALE_QUANTITY_COPY[language]||SALE_QUANTITY_COPY["pt-BR"])[key];
      return copy.replace(/\{(\w+)\}/g,(_,name)=>values[name]);
    }
    let inventoryDetailSlot=null,inventoryDetailScroll=0,inventorySelling=false,inventorySaleNotice="";
    let inventoryGridModel=null,inventoryGridFrame=0,inventoryPitch=0;
    const inventoryRenderedCells=new Map();
    const selectedInventoryUnits=new Map();
    const inventoryNode=id=>document.getElementById(id);
    function inventoryStorageView(){
      const stacks=[];
      let used=0;
      const addStack=stack=>{
        used+=inventoryStackCount(stack.amount,stack.kind);stacks.push({...stack,end:used});
      };
      for(const kind of ["seed","produce"]){
        for(const crop of CROP_CATALOG){
          if(kind==="produce"&&!isInventoryHarvestCrop(crop))continue;
          const amount=(kind==="seed"?farmState.seeds:farmState.harvestInventory)?.[crop.id]||0;
          if(amount>0)addStack({crop,kind,amount});
        }
      }
      if(typeof farmCookingInventoryItems==="function"){
        for(const item of farmCookingInventoryItems()){
          if(Number.isSafeInteger(item.amount)&&item.amount>0){
            addStack({item,kind:"dish",amount:item.amount});
          }
        }
      }
      if(inventoryStock("egg"))addStack({kind:"egg",amount:inventoryStock("egg"),item:{id:"egg",name:poultryText("egg"),category:poultryText("animalProduct"),art:poultryArt("egg"),description:poultryText("eggInfo")}});
      for(const kind of ["milk","feed","flour","sugar"]){
        const amount=inventoryStock(kind);
        if(amount)addStack({kind,amount,item:{id:kind,name:livestockText(kind),category:livestockText(kind+"Category"),art:livestockArt(kind),description:livestockText(kind+"Info")}});
      }
      for(const id of typeof FARM_FISH_ITEM_IDS==="undefined"?[]:FARM_FISH_ITEM_IDS){
        const kind=id==="worm"?"worm":"fish",amount=inventoryStock(kind,id);
        if(amount)addStack({kind,amount,item:farmFishItem(id)});
      }
      if(typeof farmWoolItem==="function"){
        const wool=inventoryStock("wool");
        if(wool)addStack({kind:"wool",amount:wool,item:farmWoolItem()});
        for(const id of FARM_THREAD_IDS){
          const amount=inventoryStock("thread",id);
          if(amount)addStack({kind:"thread",amount,item:farmThreadItem(id)});
        }
      }
      const wood=inventoryStock("wood");
      if(wood>0)addStack({kind:"wood",amount:wood,item:{
        name:farmCookingText("wood"),category:farmCookingText("material"),
        art:FARM_COOKING_ASSETS.wood,description:farmCookingText("woodHint")
      }});
      if(Object.keys(farmState.goldenInventory||{}).length){
        for(const [kind,id] of [...farmGoldEntries(),...CROP_CATALOG.map(c=>["seed",c.id])]){
          const amount=farmGoldStock(kind,id);
          if(amount)addStack({kind:"gold",amount,item:goldenInventoryItem(kind,id)});
        }
      }
      for(const [id,animal] of Object.entries(farmState.poultry?.stored||{})){
        const hen=animal.kind==="hen",name=animal.golden?farmGoldenAnimalName(animal.kind):hen?poultryText("hen"):livestockText(animal.kind);
        const description=[livestockStorageText("info"),animal.golden&&(hen?farmGoldText("henInfo"):farmMedalText("animal")),
          animal.readyAt&&livestockStorageText("pending")].filter(Boolean).join(" ");
        addStack({kind:"animal",amount:1,item:{id,name,animal,description,category:livestockStorageText("category"),
          art:farmGoldenAnimalArt(animal.kind)}});
      }
      const capacity=inventoryCapacity(),accessible=Math.max(used,capacity);
      // Show available capacity plus a short preview of the next renovation.
      const slots=farmState.houseLevel<FARM_HOUSE_MAX?
        Math.max(accessible,Math.min(inventoryCapacity(farmState.houseLevel+1),accessible+INVENTORY_LOCKED_PREVIEW)):accessible;
      return {stacks,used,capacity,slots};
    }
    function isInventoryHarvestCrop(crop){return crop?.category==="fruit"||crop?.category==="vegetable";}
    function goldenInventoryItem(kind,id){
      if(kind==="seed")return {id:farmGoldKey(kind,id),name:farmGoldenSeedName(id),art:seedPacketSprite(id),category:houseText("seed"),description:farmMedalText("guarantee"),price:seedResalePrice(CROP_BY_ID[id])*10};
      const key=farmGoldKey(kind,id),{name,art,price,description:detail}=farmGoldItemInfo(kind,id);
      const use=farmGoldRecipeDescription(kind,id);
      const description=[kind==="egg"?farmGoldText("egg"):kind==="thread"?detail:farmGoldText("base"),
        farmGoldText(kind==="wood"?"wood":"price"),kind==="wool"?detail:null,use].filter(Boolean).join(" ");
      return {id:key,name,art,category:farmGoldText("category"),description,price};
    }
    function inventorySaleItemId({crop,item,kind}){return ["animal","gold","dish","egg","milk","feed","flour","sugar","fish","worm","wool","thread"].includes(kind)?item?.id:crop?.id;}
    function inventorySalePrice({crop,item,kind}){
      if(kind==="gold"||kind==="wool"||kind==="thread")return item?.price||0;
      if(kind==="fish"||kind==="worm")return farmFishItem(item?.id)?.price||0;
      if(kind==="animal")return storedLivestockSalePrice(item?.animal);
      if(kind==="seed"&&crop)return seedResalePrice(crop);
      if(kind==="egg")return POULTRY_EGG_PRICE;
      if(kind==="milk")return LIVESTOCK_MILK_PRICE;
      if(kind==="feed")return LIVESTOCK_FEED_SALE_PRICE;
      if(kind==="flour")return MILL_FLOUR_SALE_PRICE;
      if(kind==="sugar")return MILL_SUGAR_SALE_PRICE;
      if(kind==="dish")return FARM_RECIPE_MAP.get(item?.id)?.salePrice||0;
      return kind==="produce"&&isInventoryHarvestCrop(crop)?crop.salePrice:0;
    }
    function inventoryHasSellableItems(){
      return inventoryStock("wool")>0||(typeof FARM_THREAD_IDS!=="undefined"&&FARM_THREAD_IDS.some(id=>inventoryStock("thread",id)>0))||
        (typeof FARM_FISH_CATALOG!=="undefined"&&FARM_FISH_ITEM_IDS.some(id=>inventoryStock(id==="worm"?"worm":"fish",id)>0))||
        Object.keys(farmState.poultry?.stored||{}).length>0||Object.keys(farmState.goldenInventory||{}).some(id=>id!=="wood:"&&farmState.goldenInventory[id]>0)||["egg","milk","feed","flour","sugar"].some(kind=>inventoryStock(kind)>0)||CROP_CATALOG.some(crop=>(farmState.seeds[crop.id]||0)>0||
        (isInventoryHarvestCrop(crop)&&(farmState.harvestInventory?.[crop.id]||0)>0))||
        Object.entries(farmState.cookedInventory||{}).some(([id,count])=>count>0&&FARM_RECIPE_MAP.get(id)?.salePrice>0);
    }
    function inventorySalePlan(){
      const quantities=new Map();
      let count=0,coins=0,fishCoins=0;
      for(const unit of selectedInventoryUnits.values()){
        const {kind,offset,price,count:stackAmount}=unit,id=inventorySaleItemId(unit);
        const animal=kind==="animal",size=inventoryStackSize(kind);
        const inventory=animal?farmState.poultry?.stored:kind==="gold"?farmState.goldenInventory:kind==="seed"?farmState.seeds:kind==="dish"?farmState.cookedInventory:kind==="produce"?farmState.harvestInventory:["egg","milk","feed","flour","sugar","fish","worm","wool","thread"].includes(kind)?farmState.poultry?.items:null;
        const held=animal?Number(!!unit.item?.animal&&inventory?.[id]===unit.item.animal):inventory?.[id]||0;
        if(!(price>0)||!id||!Number.isSafeInteger(offset)||offset<0||offset%size
          ||offset>=held||!Number.isSafeInteger(stackAmount)||stackAmount<1||stackAmount>Math.min(size,held-offset)
          ||price!==inventorySalePrice(unit))return null;
        const key=kind+":"+id,entry=quantities.get(key)||{inventory,id,count:0,price,animal};
        entry.count+=stackAmount;
        if(entry.count>held)return null;
        quantities.set(key,entry);
        count+=stackAmount;coins+=price*stackAmount;
        if(kind==="fish"||(kind==="gold"&&id.startsWith("fish:")))fishCoins+=price*stackAmount;
      }
      return skillInventorySalePlan(quantities,count,coins,fishCoins);
    }
    function skillInventorySalePlan(quantities,count,base,fishBase=0){
      if(![count,base,fishBase].every(Number.isSafeInteger))return null;
      const reward=typeof farmSkillReward==="function"?farmSkillReward("sale",BigInt(base)):{amount:BigInt(base),bonus:0n,carry:0};
      const fishReward=fishBase&&typeof farmSkillReward==="function"?farmSkillReward("fishSale",BigInt(fishBase)):null;
      const coins=Number(reward.amount+(fishReward?.bonus??0n));
      if(![coins,farmState.coins+coins].every(Number.isSafeInteger))return null;
      return {quantities,count,coins,bonus:Number(reward.bonus+(fishReward?.bonus??0n)),carry:reward.carry,
        ...(fishReward?{fishCarry:fishReward.carry}:{}),
        signature:inventorySaleSignature(quantities)+"#"+coins+"#"+reward.carry+(fishReward?"#"+fishReward.carry:"")};
    }
    function inventorySaleSignature(quantities){
      return JSON.stringify(Array.from(quantities,([key,entry])=>[key,entry.count,entry.price]).sort(([a],[b])=>a.localeCompare(b)));
    }
    function allInventorySalePlan(){
      const quantities=new Map();
      let count=0,coins=0;
      // Only raw fruit and vegetables, including their rare counterparts.
      for(const crop of CROP_CATALOG){
        if(!isInventoryHarvestCrop(crop))continue;
        const rareKey="produce:"+crop.id;
        for(const [kind,id,inventory,price] of [
          ["produce",crop.id,farmState.harvestInventory,crop.salePrice],
          ["gold",rareKey,farmState.goldenInventory,crop.salePrice*FARM_GOLD_MULTIPLIER]
        ]){
          const amount=inventory?.[id]??0;
          if(!Number.isSafeInteger(amount)||amount<0)return null;
          if(!amount)continue;
          const value=amount*price;
          if(!Number.isSafeInteger(value)||value<=0)return null;
          const name=kind==="gold"?farmGoldText("name",{name:cropName(crop.id)}):undefined;
          quantities.set(kind+":"+id,{inventory,id,count:amount,price,name});
          count+=amount;coins+=value;
        }
      }
      return skillInventorySalePlan(quantities,count,coins);
    }
    function inventorySaleAllowed(){
      return inventorySelling&&!shopBrowseOnly()&&inventoryNode("farmInventory").classList.contains("show")&&
        window.LittleFarmCanPlay?.()===true;
    }
    const inventorySellAllButton=document.createElement("button");
    inventorySellAllButton.id="inventorySellAll";inventorySellAllButton.type="button";
    inventorySellAllButton.style.gridColumn="1 / -1";
    inventoryNode("inventorySellConfirm").parentElement.append(inventorySellAllButton);
    const INVENTORY_CONFIRM_COPY={
      "pt-BR":{title:"Confirmar venda?",total:"Você vai vender {count} itens por {coins} moedas.",rowTotal:"{coins} moedas",one:"Você vai vender 1 item por {coins} moedas.",confirm:"Confirmar venda",changed:"A seleção ou o estoque mudou. Confira os itens e tente novamente."},
      en:{title:"Confirm sale?",total:"You will sell {count} items for {coins} coins.",rowTotal:"{coins} coins",one:"You will sell 1 item for {coins} coins.",confirm:"Confirm sale",changed:"The selection or stock changed. Review the items and try again."},
      zh:{title:"确认出售？",total:"将出售 {count} 件物品，共获得 {coins} 金币。",rowTotal:"{coins} 金币",one:"将出售 1 件物品，共获得 {coins} 金币。",confirm:"确认出售",changed:"所选物品或库存已更改，请检查后重试。"}
    };
    INVENTORY_CONFIRM_COPY.es={"title":"¿Confirmar venta?","total":"Venderás {count} artículos por {coins} monedas.","rowTotal":"{coins} monedas","one":"Venderás 1 artículo por {coins} monedas.","confirm":"Confirmar venta","changed":"La selección o el inventario cambió. Revisa los artículos y vuelve a intentarlo."};
    INVENTORY_CONFIRM_COPY.ja={"title":"売却しますか？","total":"{count}個を{coins}コインで売ります。","rowTotal":"{coins}コイン","one":"1個を{coins}コインで売ります。","confirm":"売却を確定","changed":"選択内容か持ち物が変わりました。確認してもう一度お試しください。"};
    function inventoryConfirmText(key,values={}){
      return (INVENTORY_CONFIRM_COPY[language]||INVENTORY_CONFIRM_COPY["pt-BR"])[key]
        .replace(/\{(\w+)\}/g,(_,name)=>values[name]??"");
    }
    const inventoryBulkDialog=document.createElement("dialog");
    inventoryBulkDialog.id="inventorySaleConfirmation";
    inventoryBulkDialog.className="farm-account-dialog inventory-sale-confirmation";
    inventoryBulkDialog.setAttribute("aria-labelledby","inventoryBulkTitle");
    inventoryBulkDialog.setAttribute("aria-describedby","inventoryBulkDetails");
    inventoryBulkDialog.innerHTML='<h2 id="inventoryBulkTitle"></h2><ul id="inventorySaleConfirmItems"></ul><p id="inventoryBulkDetails"></p><div class="farm-account-buttons"><button id="inventoryBulkCancel" type="button" autofocus></button><button id="inventoryBulkConfirm" type="button"></button></div>';
    document.body.append(inventoryBulkDialog);
    let inventoryBulkPending=null;
    function closeInventoryBulkSale(){
      inventoryBulkPending=null;
      if(inventoryBulkDialog.open)inventoryBulkDialog.close();
    }
    function showInventorySaleConfirmation(mode,plan){
      if(!plan?.count)return;
      const bulk=mode==="all",list=inventoryNode("inventorySaleConfirmItems"),labels=new Map();
      if(!bulk)for(const unit of selectedInventoryUnits.values()){
        labels.set(unit.kind+":"+inventorySaleItemId(unit),inventoryItemName(unit)+" · "+inventoryItemCategory(unit));
      }
      list.replaceChildren();
      for(const [key,{id,count,price,name}] of plan.quantities){
        const row=document.createElement("li"),item=document.createElement("span"),value=document.createElement("strong");
        item.textContent=(labels.get(key)||name||cropName(id))+" ×"+farmQuantity(count);
        value.textContent=inventoryConfirmText("rowTotal",{coins:farmQuantity(price*count)});
        row.append(item,value);list.append(row);
      }
      inventoryBulkPending={mode,state:farmState,uid:window.LittleFarmProfileUid,signature:plan.signature};
      inventoryNode("inventoryBulkTitle").textContent=bulk?inventoryText("sellAllQuestion"):inventoryConfirmText("title");
      const summary={count:farmQuantity(plan.count),coins:farmQuantity(plan.coins)};
      const details=bulk?inventoryText("sellAllDetails",summary):inventoryConfirmText(plan.count===1?"one":"total",summary);
      const bonus=plan.bonus?(" · +"+farmQuantity(plan.bonus)+" "+({en:"skill bonus",zh:"技能加成",es:"de bonificación de habilidad",ja:"スキルボーナス"}[language]||"de bônus da habilidade")):"";
      inventoryNode("inventoryBulkDetails").textContent=details+bonus;
      inventoryNode("inventoryBulkCancel").textContent=inventoryText("sellCancel");
      inventoryNode("inventoryBulkConfirm").textContent=inventoryConfirmText("confirm");
      inventoryBulkDialog.showModal();
    }
    function askInventoryBulkSale(){
      if(!inventorySaleAllowed()||inventoryBulkDialog.open||inventoryQuantityDialog.open)return;
      showInventorySaleConfirmation("all",allInventorySalePlan());
    }
    function confirmInventoryBulkSale(){
      const expected=inventoryBulkPending;
      closeInventoryBulkSale();
      if(!expected||!inventorySaleAllowed()||expected.uid!==window.LittleFarmProfileUid||expected.state!==farmState)return;
      const latest=expected.mode==="all"?allInventorySalePlan():inventorySalePlan();
      if(!latest?.count||latest.signature!==expected.signature){
        if(!latest&&expected.mode==="selected")selectedInventoryUnits.clear();
        renderInventory();
        inventoryNode("inventorySellSummary").textContent=expected.mode==="all"?inventoryText("sellAllChanged"):inventoryConfirmText("changed");
        return;
      }
      commitInventorySale(latest);
    }
    inventorySellAllButton.addEventListener("click",askInventoryBulkSale);
    inventoryNode("inventoryBulkCancel").addEventListener("click",closeInventoryBulkSale);
    inventoryNode("inventoryBulkConfirm").addEventListener("click",confirmInventoryBulkSale);
    inventoryBulkDialog.addEventListener("cancel",event=>{event.preventDefault();closeInventoryBulkSale();});
    window.addEventListener("offline",closeInventoryBulkSale);
    function updateInventorySaleControls(){
      const action=inventoryNode("inventoryShopButton"),panel=inventoryNode("inventorySellPanel");
      action.hidden=inventorySelling;action.disabled=!inventoryHasSellableItems()||shopBrowseOnly();
      action.setAttribute("aria-controls","inventorySellPanel");
      inventoryNode("inventoryShopButtonLabel").textContent=inventoryText("sellStart");
      panel.hidden=!inventorySelling;
      const totals=inventorySalePlan(),confirm=inventoryNode("inventorySellConfirm");
      confirm.textContent=inventoryText("sellConfirm");
      confirm.disabled=!totals?.count||shopBrowseOnly();
      inventorySellAllButton.textContent=inventoryText("sellAll");
      inventorySellAllButton.disabled=!inventorySaleAllowed()||!allInventorySalePlan()?.count;
      inventoryNode("inventorySellCancel").textContent=inventoryText("sellCancel");
      inventoryNode("inventorySellSummary").textContent=totals?
        (totals.count?inventoryText("sellEstimate",{count:farmQuantity(totals.count),coins:farmQuantity(totals.coins)}):inventoryText("sellSelect")):
        inventoryText("sellChanged");
    }
    function markInventoryUnit(button,selected){
      button.setAttribute("aria-pressed",String(selected));
      button.closest(".inventory-slot")?.classList.toggle("inventory-slot--selected",selected);
      button.querySelector(".inventory-selection-mark").hidden=!selected;
    }
    const inventoryQuantityDialog=document.createElement("dialog");
    inventoryQuantityDialog.className="farm-account-dialog inventory-quantity-dialog";
    inventoryQuantityDialog.setAttribute("aria-labelledby","inventorySaleQuantityTitle");
    inventoryQuantityDialog.innerHTML='<h2 id="inventorySaleQuantityTitle"></h2><label for="inventorySaleQuantityValue" id="inventorySaleQuantityLabel"></label><input id="inventorySaleQuantityValue" type="range" min="0" max="1" step="1" value="1"><div class="inventory-quantity-limits" aria-hidden="true"><span>0</span><span id="inventorySaleQuantityMax"></span></div><p id="inventorySaleQuantityTotal" role="status"></p><div class="farm-account-buttons"><button type="button" id="inventorySaleQuantityCancel"></button><button type="button" id="inventorySaleQuantityApply"></button></div>';
    document.body.append(inventoryQuantityDialog);
    let pendingInventoryQuantity=null;
    function closeInventoryQuantity(){
      pendingInventoryQuantity=null;
      if(inventoryQuantityDialog.open)inventoryQuantityDialog.close();
    }
    function updateInventoryQuantityTotal(){
      if(!pendingInventoryQuantity)return;
      const range=inventoryNode("inventorySaleQuantityValue"),count=Number(range.value);
      const total=inventoryText("quantityTotal",{
        count:farmQuantity(count),coins:farmQuantity(count*pendingInventoryQuantity.unit.price)
      });
      range.setAttribute("aria-valuetext",count?total:inventoryText("zero"));
      inventoryNode("inventorySaleQuantityTotal").textContent=total;
    }
    function openInventoryQuantity(button,unit){
      if(!inventorySaleAllowed()||inventoryQuantityDialog.open||inventoryBulkDialog.open)return;
      const key=unit.kind+":"+inventorySaleItemId(unit)+":"+unit.offset;
      const range=inventoryNode("inventorySaleQuantityValue");
      range.max=String(unit.count);
      range.value=String(Math.min(unit.count,selectedInventoryUnits.get(key)?.count||1));
      inventoryNode("inventorySaleQuantityMax").textContent=farmQuantity(unit.count);
      pendingInventoryQuantity={state:farmState,unit,key,button};
      inventoryNode("inventorySaleQuantityTitle").textContent=inventoryItemName(unit)+" · "+inventoryItemCategory(unit);
      inventoryNode("inventorySaleQuantityLabel").textContent=inventoryText("quantity");
      inventoryNode("inventorySaleQuantityCancel").textContent=inventoryText("sellCancel");
      inventoryNode("inventorySaleQuantityApply").textContent=inventoryText("include");
      updateInventoryQuantityTotal();
      inventoryQuantityDialog.showModal();range.focus();
    }
    function applyInventoryQuantity(){
      const pending=pendingInventoryQuantity,count=Number(inventoryNode("inventorySaleQuantityValue").value);
      closeInventoryQuantity();
      if(!pending||!inventorySaleAllowed()||pending.state!==farmState)return;
      const {unit,key,button}=pending,held=inventoryStock(unit.kind,inventorySaleItemId(unit));
      if(!Number.isInteger(count)||count<0||count>unit.count||unit.count!==Math.min(inventoryStackSize(unit.kind),held-unit.offset)||
        (unit.kind==="animal"&&farmState.poultry.stored?.[unit.item.id]!==unit.item.animal)||unit.price!==inventorySalePrice(unit)){
        selectedInventoryUnits.delete(key);renderInventory();
        inventoryNode("inventorySellSummary").textContent=inventoryText("sellChanged");return;
      }
      if(count)selectedInventoryUnits.set(key,{...unit,count});else selectedInventoryUnits.delete(key);
      markInventoryUnit(button,count>0);updateInventorySaleControls();button.focus({preventScroll:true});
    }
    inventoryNode("inventorySaleQuantityValue").addEventListener("input",updateInventoryQuantityTotal);
    inventoryNode("inventorySaleQuantityCancel").addEventListener("click",closeInventoryQuantity);
    inventoryNode("inventorySaleQuantityApply").addEventListener("click",applyInventoryQuantity);
    inventoryQuantityDialog.addEventListener("cancel",event=>{event.preventDefault();closeInventoryQuantity();});
    window.addEventListener("offline",closeInventoryQuantity);
    function finishInventorySelection(notice=""){
      inventorySelling=false;selectedInventoryUnits.clear();inventorySaleNotice=notice;
      renderInventory();inventoryNode("inventoryShopButton").focus();
      if(inventoryNode("inventoryShopButton").disabled)inventoryNode("closeInventory").focus();
    }
    function commitInventorySale(totals){
      const balance=farmState.coins,missions=structuredClone(farmState.missions),beforeCarry=farmState.skillCarry;
      const stacks=Array.from(totals.quantities.values(),({inventory,id,count,animal})=>({inventory,id,count,animal,amount:inventory[id]}));
      const stored=stacks.some(stack=>stack.animal)?farmState.poultry.stored:null;
      for(const {inventory,id,count,animal} of stacks){
        if(animal)delete inventory[id];
        else{
          inventory[id]-=count;
          if(inventory===farmState.goldenInventory&&!inventory[id])delete inventory[id];
        }
      }
      if(stored&&!Object.keys(stored).length)delete farmState.poultry.stored;
      addFarmMissionCoins(totals.coins);
      if(typeof applyFarmSkillCarry==="function"){
        applyFarmSkillCarry("sale",totals.carry);
        if(totals.fishCarry!==undefined)applyFarmSkillCarry("fishSale",totals.fishCarry);
      }
      if(!persistFarmState()){
        for(const {inventory,id,amount} of stacks)inventory[id]=amount;
        if(stored)farmState.poultry.stored=stored;
        farmState.coins=balance;farmState.missions=missions;
        if(beforeCarry===undefined)delete farmState.skillCarry;
        else farmState.skillCarry=beforeCarry;
        inventoryNode("inventorySellSummary").textContent=inventoryText("sellSaveFailed");
        return;
      }
      updateFarmScreen();
      finishInventorySelection(inventoryText("sellDone",{count:farmQuantity(totals.count),coins:farmQuantity(totals.coins)}));
    }
    function sellInventorySelection(){
      if(!inventorySaleAllowed()||inventoryBulkDialog.open||inventoryQuantityDialog.open)return;
      const totals=inventorySalePlan();
      if(!totals){selectedInventoryUnits.clear();renderInventory();return;}
      showInventorySaleConfirmation("selected",totals);
    }
    function inventoryItemName({crop,item}){return item?item.name:cropName(crop.id);}
    function inventoryItemCategory({kind,item}){return item?item.category:inventoryText(kind);}
    function inventoryItemArt({crop,kind,item}){
      const img=document.createElement("img");
      img.alt="";img.draggable=false;
      img.src=item?item.art:kind==="seed"?seedPacketSprite(crop.id):cropRasterSprite(crop.id,"produce");
      return (kind==="gold"&&!["fish:","wool:","thread:"].some(prefix=>item.id.startsWith(prefix)))||(kind==="animal"&&item.animal.golden)?decorateFarmGold(img):img;
    }
    function showInventoryDetail(slot,stack){
      inventoryDetailSlot=slot;inventoryDetailScroll=inventoryNode("inventoryScroll").scrollTop;
      const {crop,kind,amount,item}=stack,seed=kind==="seed";
      inventoryNode("inventoryOverview").hidden=true;inventoryNode("inventoryDetail").hidden=false;
      inventoryNode("inventoryItemArt").replaceChildren(inventoryItemArt(stack));
      inventoryNode("inventoryItemName").textContent=inventoryItemName(stack);
      inventoryNode("inventoryItemCategory").textContent=inventoryItemCategory(stack)+" · "+inventoryText("owned",{count:farmQuantity(amount)});
      inventoryNode("inventoryItemDescription").textContent=item?item.description:seed?inventoryText("sow"):"";
      const facts=inventoryNode("inventoryItemFacts"),price=inventorySalePrice(stack);
      const growth=seed?(crop.category==="wood"?woodSeedInfo(crop):
        inventoryText("grow",{time:formatGrowthTime(crop.growthMs)})+(crop.perennial?" · "+inventoryText("tree"):"")):"";
      facts.hidden=false;
      facts.textContent=[growth,price?inventoryText("priceFact",{price:farmQuantity(price)}):inventoryText("notForSale")].filter(Boolean).join(" · ");
      const actions=inventoryNode("inventoryAnimalActions"),place=inventoryNode("inventoryAnimalPlace"),status=inventoryNode("inventoryAnimalStatus");
      actions.hidden=kind!=="animal";status.textContent="";place.onclick=null;
      if(kind==="animal"){
        const {id,animal}=item,isHen=animal.kind==="hen",uid=window.LittleFarmProfileUid;
        const block=storedLivestockPlacementBlock(id,animal);
        place.textContent=farmAnimalPlacementText(item.animal.kind);
        place.disabled=!!block;
        if(block)status.textContent=storedLivestockActionText(block);
        place.onclick=()=>{
          if(uid!==window.LittleFarmProfileUid||inventorySelling||inventoryDetailSlot!==slot||
             !inventoryNode("farmInventory").classList.contains("show"))return;
          const result=placeStoredLivestock(id,animal);
          if(result==="ok"){
            inventorySaleNotice=livestockStorageText("placed");
            hideInventoryDetail();renderInventory();
            inventoryNode("closeInventory").focus({preventScroll:true});
          }else{
            status.textContent=storedLivestockActionText(result);
            if(result==="save"){
              // The transaction restored a clone; keep the retry bound to that record.
              const restored=farmState.poultry.stored?.[id];
              if(restored)showInventoryDetail(slot,{...stack,item:{...item,animal:restored}});
              status.textContent=storedLivestockActionText(result);
            }
          }
        };
      }
      inventoryNode("inventoryItemBack").focus();
    }
    function hideInventoryDetail(restoreFocus=false){
      const previous=inventoryDetailSlot;
      inventoryNode("inventoryDetail").hidden=true;inventoryNode("inventoryOverview").hidden=false;
      inventoryNode("inventoryAnimalPlace").onclick=null;
      inventoryDetailSlot=null;
      if(restoreFocus){
        inventoryNode("inventoryScroll").scrollTop=inventoryDetailScroll;
        renderInventoryWindow();
        (document.querySelector(`#inventorySeedList [data-slot="${previous}"]`)||inventoryNode("closeInventory")).focus({preventScroll:true});
      }
    }
    function renderInventory(){
      inventoryGridModel=inventoryStorageView();
      const {used,capacity}=inventoryGridModel;
      const list=inventoryNode("inventorySeedList");
      const copy=SEED_MENU_COPY[language]||SEED_MENU_COPY["pt-BR"];
      inventoryNode("inventoryTitle").textContent=copy.inventory;
      inventoryNode("closeInventory").setAttribute("aria-label",copy.close);
      inventoryNode("inventorySummary").textContent=inventoryText("capacity",{used:farmQuantity(used),capacity:farmQuantity(capacity)});
      inventoryNode("inventoryCapacityFill").style.width=(Math.min(used,capacity)/capacity*100)+"%";
      const note=inventoryNode("inventoryNote");
      note.hidden=inventorySelling;
      note.textContent=inventorySaleNotice||inventoryText(used>capacity?"over":farmState.houseLevel<FARM_HOUSE_MAX?"hint":"max");
      note.setAttribute("aria-live","polite");
      updateInventorySaleControls();
      list.classList.toggle("inventory-slots--selling",inventorySelling);
      inventoryNode("inventoryItemBackLabel").textContent=inventoryText("back");
      list.setAttribute("aria-label",inventoryText("grid"));
      inventoryNode("inventoryScroll").setAttribute("aria-label",inventoryText("grid"));
      inventoryRenderedCells.clear();list.replaceChildren();
      renderInventoryWindow();
      inventoryNode("farmInventoryCount").textContent=String(used);
    }
    function inventoryVisibleRange(slots,scrollTop,viewportHeight,pitch,gap){
      const rows=Math.ceil(slots/INVENTORY_COLUMNS),height=Math.max(0,rows*pitch-gap);
      if(!rows||pitch<=0)return {start:0,end:0,top:0,height:0};
      const scroll=Math.min(Math.max(0,scrollTop),Math.max(0,height-viewportHeight));
      const first=Math.max(0,Math.floor(scroll/pitch)-3);
      const last=Math.min(rows,Math.ceil((scroll+viewportHeight)/pitch)+3);
      return {start:first*INVENTORY_COLUMNS,end:Math.min(slots,last*INVENTORY_COLUMNS),top:first*pitch,height};
    }
    function inventoryTile(slot,{stacks,capacity,slots}){
      const stack=stacks.find(entry=>slot<entry.end),state=stack?"item":slot<capacity?"empty":"locked";
      const cell=document.createElement("li");
      cell.className="inventory-slot inventory-slot--"+state;
      if(stack?.kind==="gold"||(stack?.kind==="animal"&&stack.item.animal.golden))cell.classList.add("inventory-slot--gold");
      cell.dataset.inventoryCell=slot;
      cell.setAttribute("aria-posinset",String(slot+1));cell.setAttribute("aria-setsize",String(slots));
      if(stack){
        const button=document.createElement("button");
        button.type="button";button.dataset.slot=slot;
        if(stack.kind==="animal")button.dataset.animalId=stack.item.id;
        const size=inventoryStackSize(stack.kind);
        const offset=(slot-(stack.end-inventoryStackCount(stack.amount,stack.kind)))*size;
        const count=Math.min(size,stack.amount-offset);
        const label=inventoryItemName(stack)+" · "+inventoryItemCategory(stack)+" × "+farmQuantity(count);
        button.setAttribute("aria-label",label);
        button.append(inventoryItemArt(stack));
        const amount=document.createElement("span");
        amount.className="inventory-stack-count";amount.textContent="×"+farmQuantity(count);
        amount.setAttribute("aria-hidden","true");button.append(amount);
        cell.append(button);
        if(inventorySelling&&inventorySalePrice(stack)>0){
          const unit={crop:stack.crop,item:stack.item,kind:stack.kind,offset,count,price:inventorySalePrice(stack)};
          const price=document.createElement("span");price.className="inventory-unit-price";price.setAttribute("aria-hidden","true");
          price.append(farmQuantity(unit.price*unit.count));price.insertAdjacentHTML("beforeend",farmSprite("coin","farm-ui-sprite inventory-unit-coin"));
          button.append(price);
          button.setAttribute("aria-label",label+" · "+inventoryText("sellUnit",{price:farmQuantity(unit.price*unit.count)}));
          button.insertAdjacentHTML("beforeend",farmSprite("check","farm-ui-sprite inventory-selection-mark"));
          markInventoryUnit(button,selectedInventoryUnits.has(unit.kind+":"+inventorySaleItemId(unit)+":"+unit.offset));
          button.addEventListener("click",()=>openInventoryQuantity(button,unit));
        }else if(inventorySelling)button.disabled=true;
        else button.addEventListener("click",()=>showInventoryDetail(slot,stack));
      }else{
        const marker=document.createElement("span");marker.className="sr-only";marker.textContent=inventoryText(state);
        cell.append(marker);
        if(state==="locked")cell.insertAdjacentHTML("beforeend",farmSprite("lock"));
      }
      return cell;
    }
    function renderInventoryWindow(){
      if(!inventoryGridModel||inventoryNode("inventoryOverview").hidden)return;
      const scroller=inventoryNode("inventoryScroll"),space=inventoryNode("inventoryScrollSpace"),list=inventoryNode("inventorySeedList");
      if(!scroller.clientWidth||!scroller.clientHeight)return;
      const width=parseFloat(getComputedStyle(space).width),gap=parseFloat(getComputedStyle(list).rowGap)||0;
      inventoryPitch=(width+gap)/INVENTORY_COLUMNS;
      if(!Number.isFinite(inventoryPitch)||inventoryPitch<=gap)return;
      const range=inventoryVisibleRange(inventoryGridModel.slots,scroller.scrollTop,scroller.clientHeight,inventoryPitch,gap);
      space.style.height=range.height+"px";list.style.top=range.top+"px";
      for(const [slot,cell] of inventoryRenderedCells)
        if(slot<range.start||slot>=range.end){
          if(cell.contains(document.activeElement))scroller.focus({preventScroll:true});
          cell.remove();inventoryRenderedCells.delete(slot);
        }
      let next=list.firstElementChild;
      for(let slot=range.start;slot<range.end;slot++){
        let cell=inventoryRenderedCells.get(slot);
        if(!cell){cell=inventoryTile(slot,inventoryGridModel);inventoryRenderedCells.set(slot,cell);}
        if(cell===next)next=next.nextElementSibling;
        else list.insertBefore(cell,next);
      }
    }
    function scheduleInventoryWindow(){
      if(inventoryGridFrame)return;
      inventoryGridFrame=requestAnimationFrame(()=>{inventoryGridFrame=0;renderInventoryWindow();});
    }
    const inventoryScroller=inventoryNode("inventoryScroll");
    inventoryScroller.addEventListener("scroll",scheduleInventoryWindow,{passive:true});
    if(typeof ResizeObserver==="function")new ResizeObserver(scheduleInventoryWindow).observe(inventoryScroller);
    else window.addEventListener("resize",scheduleInventoryWindow);
    inventoryScroller.addEventListener("keydown",event=>{
      if(!inventoryGridModel?.used||!inventoryPitch)return;
      const current=Number(event.target.dataset.slot);
      const skip={ArrowLeft:-1,ArrowRight:1,ArrowUp:-INVENTORY_COLUMNS,ArrowDown:INVENTORY_COLUMNS}[event.key];
      if(!Number.isInteger(current)||skip===undefined)return;
      event.preventDefault();
      const slot=Math.max(0,Math.min(inventoryGridModel.used-1,current+skip));
      const top=Math.floor(slot/INVENTORY_COLUMNS)*inventoryPitch;
      const bottom=top+inventoryPitch;
      if(top<inventoryScroller.scrollTop)inventoryScroller.scrollTop=top;
      else if(bottom>inventoryScroller.scrollTop+inventoryScroller.clientHeight)
        inventoryScroller.scrollTop=bottom-inventoryScroller.clientHeight;
      renderInventoryWindow();
      inventoryRenderedCells.get(slot)?.querySelector("button:not(:disabled)")?.focus({preventScroll:true});
    });
    function openInventory(){
      closeOtherMenus("farmInventory");
      inventorySelling=false;inventorySaleNotice="";selectedInventoryUnits.clear();
      hideInventoryDetail();
      inventoryNode("farmInventory").classList.add("show");
      inventoryScroller.scrollTop=0;renderInventory();scheduleInventoryWindow();
      inventoryNode("closeInventory").focus();
    }
    function closeInventory(restoreFocus=true){
      const overlay=inventoryNode("farmInventory");
      if(!overlay.classList.contains("show"))return;
      closeInventoryBulkSale();closeInventoryQuantity();
      overlay.classList.remove("show");hideInventoryDetail();
      inventorySelling=false;inventorySaleNotice="";selectedInventoryUnits.clear();
      if(restoreFocus)inventoryNode("farmInventoryButton").focus();
    }
    inventoryNode("inventoryItemBack").addEventListener("click",()=>hideInventoryDetail(true));
    document.addEventListener("keydown",event=>{
      if(event.key!=="Escape"||inventoryBulkDialog.open||inventoryQuantityDialog.open||!inventoryNode("farmInventory").classList.contains("show"))return;
      if(inventoryDetailSlot!==null)hideInventoryDetail(true);else if(inventorySelling)finishInventorySelection();else closeInventory();
    });
    const PLANTING_BED_PRICE=100;
    const BED_SPACE_COPY={
      "pt-BR":"Sem espaço para outro canteiro. Reorganize os canteiros ou compre mais terreno.",
      en:"No room for another garden bed. Move your beds or buy more land.",
      zh:"没有空地放置新菜床。请移动现有菜床或购买更多土地。"
    };
    BED_SPACE_COPY.es="No hay espacio para otra parcela. Mueve las parcelas o compra más terreno.";
    BED_SPACE_COPY.ja="畑を追加できる場所がありません。畑を移動するか、土地を広げよう。";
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
    function woodSeedInfo(crop){
      const minutes=farmQuantity(crop.growthMs/60000),yieldRange=crop.minHarvest+"–"+crop.maxHarvest;
      return ({"pt-BR":`Cresce em ${minutes} min · rende ${yieldRange} madeiras`,
        en:`Grows in ${minutes} min · yields ${yieldRange} wood`,
        es:`Crece en ${minutes} min · produce ${yieldRange} de madera`,
        ja:`成長まで${minutes}分 · 木材${yieldRange}個`,
        zh:`${minutes} 分钟成熟 · 产出 ${yieldRange} 份木材`})[language]||
        `Cresce em ${minutes} min · rende ${yieldRange} madeiras`;
    }
    function updateSeedShop(){
      const catalog=document.getElementById("seedCatalog"),level=levelFromXp(farmState.xp),shopCopy=SHOP_COPY[language]||SHOP_COPY["pt-BR"];
      const tabCopy=SHOP_TAB_COPY[language]||SHOP_TAB_COPY["pt-BR"];
      document.getElementById("shopStoreTabLabel").textContent=tabCopy.store;
      document.getElementById("shopPrimaryTabs").setAttribute("aria-label",tabCopy.primary);
      document.getElementById("shopCategoryTabs").setAttribute("aria-label",tabCopy.categories);
      document.getElementById("shopBuyTabLabel").textContent=tabCopy.seeds;
      document.getElementById("shopMedalTabLabel").textContent=farmMedalText("tab");
      document.getElementById("shopBuildTabLabel").textContent=houseText("tab");
      document.getElementById("seedShopTitle").textContent=houseText("shop");
      document.getElementById("seedInventory").textContent=inventoryCapacityText();
      catalog.replaceChildren();
      const unlockedBeds=farmState.clearedPlots.filter(Boolean).length;
      if(farmState.phase>CLEANUP_PHASES){
        const card=document.createElement('article');card.className='seed-card planting-bed-card';
        const art=document.createElement('span');art.className='seed-art';art.setAttribute('aria-hidden','true');art.style.backgroundImage='url("assets/crops/bed-raised.webp")';art.style.backgroundSize='contain';art.style.backgroundPosition='center';art.style.backgroundRepeat='no-repeat';
        const details=document.createElement('div'),title=document.createElement('h3'),info=document.createElement('p'),actions=document.createElement('div');
        title.textContent=shopCopy.bedTitle;info.textContent=shopCopy.bedInfo.replace('{count}',String(unlockedBeds));
        actions.className='seed-card-actions';
        const buy=document.createElement('button');buy.type='button';buy.className='seed-buy';buy.textContent=shopCopy.bedBuy;buy.disabled=farmState.coins<PLANTING_BED_PRICE;
        bindFarmShopPurchase(buy,{item:shopCopy.bedTitle,price:PLANTING_BED_PRICE},buyNextPlantingBed);actions.append(buy);
        const message=document.createElement("p");message.className="bed-space-message";message.setAttribute("role","status");message.hidden=true;
        details.append(title,info,actions,message);card.append(art,details);catalog.appendChild(card);
      }
      for(const crop of [...CROP_CATALOG].sort((a,b)=>a.unlockLevel-b.unlockLevel)){
        const locked=level<crop.unlockLevel,owned=farmState.seeds[crop.id]||0,selected=selectedSeedCrop===crop.id;
        const card=document.createElement("article");card.className="seed-card"+(locked?" locked":"")+(selected?" selected":"");
        const art=document.createElement("span");art.className="seed-art crop-seed-art";art.setAttribute("aria-hidden","true");art.style.backgroundImage='url("'+seedPacketSprite(crop.id)+'")';
        const details=document.createElement("div"),title=document.createElement("h3"),info=document.createElement("p"),actions=document.createElement("div");
        title.textContent=cropName(crop.id);
        const yieldLabel=({"pt-BR":"por colheita",en:"per harvest",zh:"每次收获",es:"por cosecha",ja:"個／収穫"})[language],unitLabel=({"pt-BR":"cada unidade",en:"each",zh:"每个",es:"unidad",ja:"個"})[language];
        info.textContent=(locked?gameText("lockedAt").replace("{level}",crop.unlockLevel):crop.category==="wood"?woodSeedInfo(crop):(crop.milling?(({"pt-BR":"Grão · uma colheita",en:"Grain · one harvest",zh:"谷物 · 一次收获",es:"Grano · Una cosecha",ja:"穀物 · 収穫は1回"})[language]):crop.category==="fruit"?gameText("perennial"):gameText("vegetable"))+" · "+crop.minHarvest+"–"+crop.maxHarvest+" "+yieldLabel+" · "+crop.salePrice+" "+(SEED_MENU_COPY[language]||SEED_MENU_COPY["pt-BR"]).coins.toLowerCase()+"/"+unitLabel)+(owned?" · "+owned+" "+MOBILE_COPY[language].seeds.toLowerCase():"");
        actions.className="seed-card-actions";
        const select=document.createElement("button");select.type="button";select.className="seed-select";select.textContent=selected?gameText("selected"):gameText("select");if(selected)select.insertAdjacentHTML("beforeend",farmSprite("check","farm-ui-sprite inline-ui-sprite"));select.disabled=owned<1;
        select.addEventListener("click",()=>selectSeedCrop(crop.id));
        const buy=document.createElement("button");buy.type="button";buy.className="seed-buy";const packLabel=language==="es"?`Comprar ${SEED_PACKS[crop.id]} semilla${SEED_PACKS[crop.id]===1?"":"s"}`:language==="ja"?`種を${SEED_PACKS[crop.id]}個買う`:language==="en"?"Buy "+SEED_PACKS[crop.id]+" seed"+(SEED_PACKS[crop.id]===1?"":"s"):language==="zh"?"购买 "+SEED_PACKS[crop.id]+" 颗种子":"Comprar "+SEED_PACKS[crop.id]+" semente"+(SEED_PACKS[crop.id]===1?"":"s");buy.textContent=locked?gameText("lockedAt").replace("{level}",crop.unlockLevel):packLabel+" · "+farmQuantity(crop.price);buy.disabled=locked||farmState.coins<crop.price;
        if(!locked&&inventorySpaceFor("seed",crop.id)<SEED_PACKS[crop.id]){
          buy.disabled=true;buy.textContent=houseText("full");buy.title=houseText("full");
        }else if(!locked){
          buy.insertAdjacentHTML("beforeend",farmSprite("coin","farm-ui-sprite inline-ui-sprite"));
          buy.setAttribute("aria-label",buy.textContent+" "+(SEED_MENU_COPY[language]||SEED_MENU_COPY["pt-BR"]).coins.toLowerCase());
        }
        bindFarmShopPurchase(buy,{item:cropName(crop.id),price:crop.price,quantity:SEED_PACKS[crop.id]},()=>buySeeds(crop.id));
        actions.append(buy);details.append(title,info,actions);card.append(art,details);catalog.appendChild(card);
      }
      const readOnly=shopBrowseOnly();
      document.getElementById("seedShopNote").textContent=readOnly?({
        "pt-BR":"Termine a partida para comprar ou vender.",
        en:"Finish the round to buy or sell.",
                  es:"Termina la partida para comprar o vender.",
          ja:"売買はプレイを終えてから。",
          zh:"请在本局结束后购买或出售。"
      })[language]:gameText("shopNote");
      renderBuildCatalog();
      const animals=document.getElementById("animalsCatalog");
      renderPoultryAnimalsCard(animals);renderLivestockAnimalCards(animals);
      if(Object.keys(farmState.poultry?.stored||{}).length){
        const sell=document.createElement("button");
        sell.type="button";sell.id="shopSellAnimals";sell.className="seed-picker-shop";
        sell.textContent=livestockStorageText("sellAnimals");
        sell.addEventListener("click",()=>{
          if(shopBrowseOnly())return;
          openInventory();inventoryNode("inventoryShopButton").click();
          const first=inventoryGridModel.stacks.find(stack=>stack.kind==="animal");
          if(first&&inventoryPitch){
            inventoryScroller.scrollTop=Math.floor((first.end-1)/INVENTORY_COLUMNS)*inventoryPitch;
            renderInventoryWindow();
            inventoryNode("inventorySeedList").querySelector("[data-animal-id]")?.focus({preventScroll:true});
          }
        });
        animals.append(sell);
      }
      document.getElementById("shopAnimalsTabLabel").textContent=poultryText("animals");
      setShopTab(shopTab);
      if(readOnly)document.querySelectorAll("#seedCatalog button,#buildCatalog button,#animalsCatalog button").forEach(button=>button.disabled=true);
    }
    function openSeedShop(tab="buy"){closeOtherMenus("seedShop");selectedSeedCrop=farmState.selectedCrop||"carrot";setShopTab(tab);updateSeedShop();document.getElementById("seedShop").classList.add("show");}
    function closeSeedShop(){closeFarmShopPurchase();document.getElementById("seedShop").classList.remove("show");}
    function buySeeds(cropId){
      if(shopBrowseOnly())return;
      const crop=CROP_BY_ID[cropId];if(!crop||levelFromXp(farmState.xp)<crop.unlockLevel||farmState.coins<crop.price)return;
      if(inventorySpaceFor("seed",cropId)<SEED_PACKS[cropId]){showFarmToast(houseText("full"));return;}
      farmState.coins-=crop.price;farmState.seeds[cropId]=(farmState.seeds[cropId]||0)+SEED_PACKS[cropId];FarmMissionState.record("seed");
      selectedSeedCrop=cropId;farmState.selectedCrop=cropId;saveFarmState();updateSeedShop();playTone(587.33,.14,.06,"triangle");
    }
    function selectSeedCrop(cropId){
      if(shopBrowseOnly())return;
      const crop=CROP_BY_ID[cropId];if(!crop||!farmState.seeds[cropId])return;
      selectedSeedCrop=cropId;farmState.selectedCrop=cropId;saveFarmState();closeSeedShop();showFarmToast(MOBILE_COPY[language].plant+" · "+cropName(cropId));
    }
    document.getElementById("shopStoreTab").addEventListener("click",()=>setShopTab("buy"));
    document.getElementById("shopMedalTab").addEventListener("click",()=>setShopTab("medals"));
    document.getElementById("shopPrimaryTabs").addEventListener("keydown",event=>{
      if(!["ArrowLeft","ArrowRight","Home","End"].includes(event.key))return;
      event.preventDefault();const medal=event.key==="End"||event.key!=="Home"&&shopTab!=="medals";
      setShopTab(medal?"medals":"buy");document.getElementById(medal?"shopMedalTab":"shopStoreTab").focus();
    });
    for(const [key,tabId] of SHOP_TABS)document.getElementById(tabId).addEventListener("click",()=>setShopTab(key));
    document.getElementById("shopCategoryTabs").addEventListener("keydown",event=>{
      const index=SHOP_TABS.findIndex(([key])=>key===shopTab),n=SHOP_TABS.length;
      const target=event.key==="Home"?0:event.key==="End"?n-1:event.key==="ArrowRight"?(index+1)%n:event.key==="ArrowLeft"?(index+n-1)%n:-1;
      if(target<0)return;event.preventDefault();
      const [key,id]=SHOP_TABS[target];setShopTab(key);document.getElementById(id).focus({preventScroll:true});
    });
    document.getElementById("farmInventoryButton").addEventListener("click",()=>{if(document.getElementById("farmInventory").classList.contains("show"))closeInventory();else openInventory();});
    document.getElementById("farmShopButton").addEventListener("click",()=>{if(document.getElementById("seedShop").classList.contains("show"))closeSeedShop();else openSeedShop();});
    document.getElementById("shopInventoryButton").addEventListener("click",openInventory);
    document.getElementById("closeInventory").addEventListener("click",()=>closeInventory());
    inventoryNode("inventoryShopButton").addEventListener("click",()=>{
      if(shopBrowseOnly()||!inventoryHasSellableItems())return;
      inventorySelling=true;inventorySaleNotice="";renderInventory();
      (inventoryNode("inventorySeedList").querySelector("button:not(:disabled)")||inventoryNode("inventorySellCancel")).focus({preventScroll:true});
    });
    inventoryNode("inventorySellCancel").addEventListener("click",()=>finishInventorySelection());
    inventoryNode("inventorySellConfirm").addEventListener("click",sellInventorySelection);
    document.getElementById("closeSeedPicker").addEventListener("click",closeSeedPicker);
    document.getElementById("seedPickerShopButton").addEventListener("click",()=>{closeSeedPicker();openSeedShop();});
    for(const id of ["seedPicker","farmInventory"]){document.getElementById(id).addEventListener("click",event=>{if(event.target===event.currentTarget){if(id==="seedPicker")closeSeedPicker();else closeInventory();}});}
    document.getElementById("closeSeedShop").addEventListener("click",closeSeedShop);
    document.getElementById("seedShop").addEventListener("click",event=>{if(event.target===event.currentTarget)closeSeedShop();});
    updateFreeFieldCrops();
    setInterval(()=>{if(farmScreen.classList.contains("screen-hidden"))return;if(farmState.phase>CLEANUP_PHASES)updatePlantingPlots();updateFreeFieldCrops();refreshHarvestAll();},1000);

    document.getElementById("phaseTrailSign").addEventListener("click",startCurrentPhase);
    document.getElementById("henHotspot").addEventListener("click",()=>{});
    function returnToFarm(stoveMenu=false){
      if(finishFarmFriendHarvestMatch())return;
      if(gameMode==="fish")leaveFishAttempt();
      if(gameMode==="worm-start"||gameMode==="worm-collect")cancelPoultryPuzzle(gameMode);
      const returnToTextile=gameMode==="loom-spin"||gameMode==="basin-dye";
      const returnToStove=gameMode==="cook"&&pendingCook?.source==="stove";
      if(returnToTextile)cancelPoultryPuzzle(gameMode);
      if(gameMode==="cook")cancelFarmCookingPuzzle();
      cancelPoultryIncubationPuzzle();cancelPoultryEggCollectionPuzzle();cancelLivestockPuzzle();document.body.classList.add("farm-view");overlay.classList.remove("show");puzzleScreen.classList.add("screen-hidden");farmScreen.classList.remove("screen-hidden");updateFarmScreen();
      if(returnToStove||returnToTextile)restoreFarmInteriorAfterPuzzle(stoveMenu===true);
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
    document.getElementById("restartButton").addEventListener("click",()=>{if(!busy&&confirm(({en:"Restart this level?",zh:"重新开始本关？",es:"¿Reiniciar este nivel?",ja:"このステージをやり直しますか？","pt-BR":"Reiniciar esta fase?"})[language])){if(gameMode==="fish")retryFishAttempt();else createBoard();}});
    document.getElementById("giveUpButton").addEventListener("click",()=>{if(finished)return;quitRun=true;busy=false;finished=true;overlay.classList.remove("show");returnToFarm();});
    document.getElementById("playAgain").addEventListener("click",()=>{
      if(gameMode==="fish"){if(resultWon)returnToFarm();else retryFishAttempt();return;}
      if(gameMode==="worm-start"||gameMode==="worm-collect"){
        if(resultWon){returnToFarm();openWormFarm();}
        else{overlay.classList.remove("show");createBoard();}
        return;
      }
      if(gameMode==="loom-spin"||gameMode==="basin-dye"){
        if(resultWon)returnToFarm(true);
        else{overlay.classList.remove("show");createBoard();}
        return;
      }
      const feeding=postCollectionFeedingMode();
      if(feeding&&overlay.classList.contains("show")){
        if(!livestockPuzzleCanStart(feeding)){syncPostCollectionActions();return;}
        returnToFarm();startLivestockPuzzle(feeding);return;
      }
      if(!resultWon){overlay.classList.remove("show");createBoard();}else if(gameMode==="cook"){if(pendingCook?.source==="stove")returnToFarm(true);else{ returnToFarm();openFarmCooking(); }}else if(livestockMatchRule()){const mode=gameMode;returnToFarm();if(mode==="feed-hens")openPoultryDialog("coop");else if(mode==="feed-sheep")openLivestockDialog("sheepfold");else openLivestockDialog(livestockMillRecipe(mode)?"mill":"barn");}else if(poultryMatchRule()){const kind=gameMode==="incubate"?"incubator":"coop";returnToFarm();openPoultryDialog(kind);}else if(gameMode==="cleanup"){overlay.classList.remove("show");if(pendingCleanupDebris){returnToFarm();return;}if(pendingPlotClean!==null){pendingPlotClean=null;returnToFarm();}else startCurrentPhase();}else{overlay.classList.remove("show");returnToFarm();}});
    document.getElementById("closeResult").addEventListener("click",()=>overlay.classList.remove("show"));
    const musicToggle=document.getElementById("musicToggle"),soundToggle=document.getElementById("soundToggle");
    const volumeDown=document.getElementById("volumeDown"),volumeUp=document.getElementById("volumeUp"),volumeValue=document.getElementById("volumeValue"),languageSelect=document.getElementById("languageSelect");
    const settingsButton=document.getElementById("settingsButton"),farmSettingsButton=document.getElementById("farmProfileSettingsButton"),settingsOverlay=document.getElementById("settingsOverlay"),closeSettings=document.getElementById("closeSettings");
    function syncAudioSettingsControls(){
      musicToggle.setAttribute("aria-pressed",String(musicEnabled));
      soundToggle.setAttribute("aria-pressed",String(soundEnabled));
      volumeValue.textContent=Math.round(musicVolume*100)+"%";
      updateAudioLabels();
    }
    musicToggle.addEventListener("click",()=>{
      musicEnabled=!musicEnabled;
      persistAudioPreferences();syncAudioSettingsControls();syncAudioBuses();
      syncFarmTheme();
    });
    soundToggle.addEventListener("click",()=>{
      soundEnabled=!soundEnabled;
      persistAudioPreferences();syncAudioSettingsControls();syncAudioBuses();
    });
    
