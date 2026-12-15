/* Shop actions are deferred until an explicit, still-valid confirmation. */
const FARM_SHOP_CONFIRM_COPY={
  "pt-BR":{title:"Confirmar compra",price:"Total: {price} moedas",pack:"{item} · {count} sementes",cancel:"Cancelar",confirm:"Confirmar compra"},
  en:{title:"Confirm purchase",price:"Total: {price} coins",pack:"{item} · {count} seeds",cancel:"Cancel",confirm:"Confirm purchase"},
  zh:{title:"确认购买",price:"合计：{price} 金币",pack:"{item} · {count} 颗种子",cancel:"取消",confirm:"确认购买"}
};
    FARM_SHOP_CONFIRM_COPY.es={"title":"Confirmar compra","price":"Total: {price} monedas","pack":"{item} · {count} semillas","cancel":"Cancelar","confirm":"Confirmar compra"};
    FARM_SHOP_CONFIRM_COPY.ja={"title":"購入の確認","price":"合計：{price}コイン","pack":"{item} · 種{count}個","cancel":"キャンセル","confirm":"購入する"};
let farmShopPurchaseDialog=null,farmShopPurchasePending=null;
function farmShopConfirmCopy(key,values={}){
  return (FARM_SHOP_CONFIRM_COPY[language]||FARM_SHOP_CONFIRM_COPY["pt-BR"])[key]
    .replace(/\{(\w+)\}/g,(_,name)=>values[name]??"");
}
function closeFarmShopPurchase(){
  farmShopPurchasePending=null;
  if(farmShopPurchaseDialog?.open)farmShopPurchaseDialog.close();
}
function farmShopPurchaseAllowed(anchor,price,materials,currency){
  return Number.isSafeInteger(price)&&(price>0||price===0&&!!materials)&&(currency==="medal"?normalizeFarmMedals(farmState.friendshipMedals):farmState.coins)>=price&&
    window.LittleFarmCanPlay?.()===true&&!shopBrowseOnly()&&
    (document.getElementById("seedShop").classList.contains("show")||
      !!anchor.closest("#farmHouseCard[open]")||
      (["farmEllieCookBuy","farmEllieAfkBuy","farmEllieFishBuy","farmEllieWormBuy","farmEllieWormAfkBuy","farmEllieFishAfkBuy","farmEllieMillBuy","farmEllieMillAfkBuy","farmEllieSewBuy"].includes(anchor.id)&&!!anchor.closest("#farmEllieDialog[open]")))&&
    !document.getElementById("farmLoginGate").open&&
    anchor.isConnected&&!anchor.disabled&&!anchor.closest("[hidden]");
}
function bindFarmShopPurchase(anchor,{item,price,quantity,materials,currency},commit){
  anchor.addEventListener("click",()=>{
    if(farmShopPurchaseDialog?.open||!farmShopPurchaseAllowed(anchor,price,materials,currency))return;
    if(!farmShopPurchaseDialog){
      const dialog=document.createElement("dialog");
      dialog.id="farmShopPurchase";dialog.className="farm-account-dialog";
      dialog.setAttribute("aria-labelledby","farmShopPurchaseTitle");
      dialog.setAttribute("aria-describedby","farmShopPurchaseItem farmShopPurchasePrice");
      dialog.innerHTML='<h2 id="farmShopPurchaseTitle"></h2><p id="farmShopPurchaseItem"></p><p id="farmShopPurchasePrice"></p><div class="farm-account-buttons"><button type="button" id="farmShopPurchaseCancel" autofocus></button><button type="button" id="farmShopPurchaseConfirm"></button></div>';
      document.body.append(dialog);farmShopPurchaseDialog=dialog;
      dialog.querySelector("#farmShopPurchaseCancel").addEventListener("click",closeFarmShopPurchase);
      dialog.addEventListener("cancel",event=>{event.preventDefault();closeFarmShopPurchase();});
      dialog.querySelector("#farmShopPurchaseConfirm").addEventListener("click",()=>{
        const pending=farmShopPurchasePending;
        closeFarmShopPurchase();
        if(!pending||pending.state!==farmState||pending.uid!==window.LittleFarmProfileUid||
           !farmShopPurchaseAllowed(pending.anchor,pending.price,pending.materials,pending.currency))return;
        pending.commit();
      });
    }
    const dialog=farmShopPurchaseDialog;
    farmShopPurchasePending={anchor,price,materials,currency,commit,state:farmState,uid:window.LittleFarmProfileUid};
    dialog.querySelector("#farmShopPurchaseTitle").textContent=farmShopConfirmCopy("title");
    dialog.querySelector("#farmShopPurchaseItem").textContent=quantity?
      farmShopConfirmCopy("pack",{item,count:farmQuantity(quantity)}):item;
    dialog.querySelector("#farmShopPurchasePrice").textContent=(currency==="medal"?farmMedalText("price",{n:farmQuantity(price)}):farmShopConfirmCopy("price",{price:farmQuantity(price)}))+(materials?" · "+materials:"");
    dialog.querySelector("#farmShopPurchaseCancel").textContent=farmShopConfirmCopy("cancel");
    dialog.querySelector("#farmShopPurchaseConfirm").textContent=farmShopConfirmCopy("confirm");
    dialog.showModal();
  });
}
window.addEventListener("offline",closeFarmShopPurchase);
