/* Worm farm: one unit of harvested produce yields ten worms in one save. */
const FARM_WORM_BATCH=10;
const FARM_WORM_FARM_ART="assets/farm-fishing/worm-farm.webp";
const FARM_WORM_FARM_COPY={
  "pt-BR":{name:"Criadouro de minhocas",help:"Coloque 1 fruta ou legume comum para produzir 10 minhocas na hora.",stock:"Minhocas no inventário: {n}",owned:"{n} no inventário",make:"Produzir 10 minhocas",empty:"Colha uma fruta ou legume para servir de alimento.",missing:"Esse item não está mais no inventário.",full:"Não há espaço para guardar as 10 minhocas.",done:"Você ganhou 10 minhocas para pescar!",close:"Fechar"},
  en:{name:"Worm farm",help:"Add 1 regular fruit or vegetable to make 10 worms instantly.",stock:"Worms in inventory: {n}",owned:"{n} in inventory",make:"Make 10 worms",empty:"Harvest a fruit or vegetable to use as food.",missing:"That item is no longer in the inventory.",full:"There isn't room to store all 10 worms.",done:"You got 10 worms to fish with!",close:"Close"},
  zh:{name:"蚯蚓养殖箱",help:"投入 1 个普通水果或蔬菜，立即获得 10 条蚯蚓。",stock:"背包中的蚯蚓：{n} 条",owned:"背包：{n} 个",make:"制作 10 条蚯蚓",empty:"请收获水果或蔬菜作为饲料。",missing:"背包中已没有该物品。",full:"背包没有空间存放 10 条蚯蚓。",done:"已获得 10 条蚯蚓，可用来钓鱼！",close:"关闭"}
};
function wormFarmText(key,values={}){
  return (FARM_WORM_FARM_COPY[language]||FARM_WORM_FARM_COPY["pt-BR"])[key].replace(/\{(\w+)\}/g,(_,name)=>values[name]??"");
}
function renderWormFarmShopCard(parent){
  const kind="wormFarm",{level,price}=POULTRY_BUILDINGS[kind],name=wormFarmText("name");
  const card=farmCookNode(parent,"article","house-shop-card farm-cooking-shop");
  farmCookArt(card,FARM_WORM_FARM_ART,"farm-cooking-shop-art");
  const info=farmCookNode(card,"div","farm-cooking-shop-info");
  farmCookNode(info,"h3","",name);farmCookNode(info,"p","",wormFarmText("help"));
  if(poultryOwned(kind)){farmCookNode(info,"strong","farm-cooking-built",poultryText("built"));return;}
  const block=poultryBuildBlock(kind);
  const button=farmCookButton(info,poultryText("build",{price:farmQuantity(price)}),null);
  button.id="wormFarmBuy";button.disabled=!!block;
  const status=farmCookNode(info,"p","farm-cooking-shop-status",block?poultryText(block,{level}):"");
  status.setAttribute("role","status");
  bindFarmShopPurchase(button,{item:name,price},()=>{
    const result=purchasePoultryBuilding(kind);
    if(result==="ok"){
      updateSeedShop();document.getElementById("shopBuildTab")?.focus({preventScroll:true});
      showFarmToast(poultryText("built"));
    }else status.textContent=poultryText(result,{level});
  });
}
function wormFarmAvailable(){
  return poultryCanPlay()&&poultryOwned("wormFarm")&&poultryUnlocked("wormFarm")&&!shopBrowseOnly()&&
    !document.querySelector(".farm-interior-view,#farmLoginGate[open],.farm-visits-dialog[open]");
}
function wormFarmFood(crop){
  return crop?.category==="fruit"||crop?.category==="vegetable";
}
function wormFarmBatchBlock(id){
  if(typeof id!=="string"||!Object.hasOwn(CROP_BY_ID,id)||!wormFarmFood(CROP_BY_ID[id])||
    !(farmState.harvestInventory?.[id]>0))return "missing";
  const worms=farmState.poultry.items.worm||0;
  if(!Number.isSafeInteger(worms+FARM_WORM_BATCH)||
    !inventoryCanApply([["produce",id,-1],["worm","worm",FARM_WORM_BATCH]]))return "full";
  return null;
}
function makeWormFarmBatch(id){
  if(!wormFarmAvailable())return "unavailable";
  const block=wormFarmBatchBlock(id);if(block)return block;
  return poultryTransaction(poultry=>{
    farmState.harvestInventory[id]--;
    poultry.items.worm=(poultry.items.worm||0)+FARM_WORM_BATCH;
  });
}
let wormFarmDialog=null,wormFarmMessage="";
function closeWormFarm(){if(wormFarmDialog?.open)wormFarmDialog.close();}
function openWormFarm(){
  if(!wormFarmAvailable())return false;
  if(wormFarmDialog?.open)return true;
  closeOtherMenus();
  if(!wormFarmDialog){
    wormFarmDialog=farmCookNode(document.body,"dialog","farm-account-dialog farm-cooking-dialog");
    wormFarmDialog.id="wormFarmDialog";wormFarmDialog.setAttribute("aria-labelledby","wormFarmTitle");
    wormFarmDialog.addEventListener("close",()=>{
      document.querySelector('[data-worm-farm="true"]')?.focus({preventScroll:true});
    });
  }
  wormFarmMessage="";renderWormFarm();wormFarmDialog.showModal();return true;
}
function renderWormFarm(focusId){
  const dialog=wormFarmDialog,scroll=dialog.querySelector(".farm-cooking-list")?.scrollTop||0;
  dialog.replaceChildren();
  const head=farmCookNode(dialog,"header","farm-cooking-heading");
  farmCookArt(head,FARM_WORM_FARM_ART,"farm-cooking-heading-art");
  const text=farmCookNode(head,"div","farm-cooking-title-wrap");
  farmCookNode(text,"h2","",wormFarmText("name")).id="wormFarmTitle";
  farmCookNode(text,"p","",wormFarmText("help"));
  const close=farmCookButton(head,"×",closeWormFarm);
  close.classList.add("farm-cooking-close");close.setAttribute("aria-label",wormFarmText("close"));close.autofocus=true;
  const stock=farmCookNode(dialog,"p","farm-cooking-fuel");
  farmCookArt(stock,"assets/farm-fishing/worm.webp");
  farmCookNode(stock,"strong","",wormFarmText("stock",{n:farmQuantity(inventoryStock("worm","worm"))}));
  const status=farmCookNode(dialog,"p","farm-cooking-status",wormFarmMessage);
  status.setAttribute("role","status");
  const list=farmCookNode(dialog,"section","farm-cooking-list");
  const foods=CROP_CATALOG.filter(crop=>wormFarmFood(crop)&&inventoryStock("produce",crop.id)>0);
  if(!foods.length)farmCookNode(list,"p","farm-cooking-empty",wormFarmText("empty"));
  let focusButton;
  for(const crop of foods){
    const block=wormFarmBatchBlock(crop.id);
    const row=farmCookNode(list,"article","farm-cooking-recipe "+(block?"is-unavailable":"is-cookable"));
    farmCookArt(row,cropRasterSprite(crop.id),"farm-cooking-dish");
    const info=farmCookNode(row,"div","farm-cooking-recipe-info");
    const name=cropName(crop.id);
    farmCookNode(info,"h3","",name);
    farmCookNode(info,"p","farm-cooking-reason",block?wormFarmText(block):wormFarmText("owned",{n:farmQuantity(inventoryStock("produce",crop.id))}));
    const button=farmCookButton(row,wormFarmText("make"),()=>{
      const result=makeWormFarmBatch(crop.id);
      wormFarmMessage=result==="ok"?wormFarmText("done"):
        result==="full"||result==="missing"?wormFarmText(result):poultryText(result);
      renderWormFarm(crop.id);
    });
    button.dataset.wormFood=crop.id;
    button.setAttribute("aria-label",name+" · "+wormFarmText("make"));button.disabled=!!block;
    if(focusId===crop.id&&!button.disabled)focusButton=button;
  }
  list.scrollTop=scroll;
  if(focusId)(focusButton||close).focus({preventScroll:true});
}
window.addEventListener("offline",closeWormFarm);
