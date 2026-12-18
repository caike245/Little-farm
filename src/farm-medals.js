/* Account-bound Friendship Medals and the golden seed catalogue. */
const FARM_MEDAL_COPY={
 "pt-BR":{tab:"Medalhas",title:"Dourados",balance:"{n} Medalhas da Amizade",price:"{n} medalhas",seed:"Semente dourada: {crop}",guarantee:"Dá uma única colheita, com pelo menos 1 item dourado.",animals:"Animais dourados",animal:"Chance de 10% de produzir itens dourados.",space:"Sem espaço para receber este item.",funds:"Medalhas insuficientes.",success:"Compra com medalhas concluída!",save:"Não foi possível salvar. Nenhuma medalha foi gasta."},
 en:{tab:"Medals",title:"Golden goods",balance:"{n} Friendship Medals",price:"{n} medals",seed:"Golden seed: {crop}",guarantee:"Gives one harvest with at least 1 golden item.",animals:"Golden animals",animal:"10% chance to produce golden items.",space:"Not enough space for this item.",funds:"Not enough medals.",success:"Medal purchase complete!",save:"Could not save. No medals were spent."},
 es:{tab:"Medallas",title:"Artículos dorados",balance:"{n} Medallas de la Amistad",price:"{n} medallas",seed:"Semilla dorada: {crop}",guarantee:"Da una sola cosecha con al menos 1 artículo dorado.",animals:"Animales dorados",animal:"10 % de probabilidad de producir artículos dorados.",space:"No hay espacio para este artículo.",funds:"No tienes suficientes medallas.",success:"¡Compra con medallas completada!",save:"No se pudo guardar. No se gastaron medallas."},
 ja:{tab:"メダル",title:"黄金の品",balance:"友情メダル {n}枚",price:"メダル {n}枚",seed:"黄金の種：{crop}",guarantee:"収穫は1回だけで、黄金のアイテムが必ず1個以上手に入ります。",animals:"黄金の動物",animal:"10%の確率で黄金のアイテムを生産します。",space:"このアイテムを受け取る空きがありません。",funds:"メダルが足りません。",success:"メダルで購入しました！",save:"保存できませんでした。メダルは消費されていません。"},
 zh:{tab:"奖章",title:"黄金商品",balance:"{n} 枚友谊奖章",price:"{n} 枚奖章",seed:"黄金种子：{crop}",guarantee:"只能收获一次，且至少获得 1 件黄金物品。",animals:"黄金动物",animal:"有 10% 的概率产出黄金物品。",space:"没有足够的空间领取这件物品。",funds:"奖章不足。",success:"已使用奖章购买！",save:"保存失败，未扣除奖章。"}
};
const FARM_MEDAL_ART="assets/farm-painted/friendship-medal.svg";
function farmMedalText(key,args={}){
 return (FARM_MEDAL_COPY[language]||FARM_MEDAL_COPY["pt-BR"])[key].replace(/\{(\w+)\}/g,(_,name)=>args[name]??"");
}
function normalizeFarmMedals(n){return Number.isSafeInteger(n)&&n>0?n:0;}
function farmGoldenSeedPrice(unlockLevel){
 return Math.max(5,Math.min(50,5+Math.floor((Math.max(1,unlockLevel)-1)*45/99)));
}
function farmGoldenSeedLevel(crop){return crop.id==="watermelon"?100:crop.unlockLevel;}
function farmGoldenSeedName(id){return farmMedalText("seed",{crop:cropName(id)});}
function farmSeedStock(id,golden=false){return golden?farmGoldStock("seed",id):(farmState.seeds[id]||0);}
function changeFarmSeed(id,golden,delta){if(golden)changeFarmGold("seed",id,delta);else farmState.seeds[id]+=delta;}
function farmSeedFirstYield(plant,amount,roll=rollFarmGold){
 if(plant.pendingYield)return {quantity:plant.pendingYield,gold:plant.pendingGold||0};
 if(plant.guaranteedGold){const quantity=Math.max(1,amount);return {quantity,gold:1+roll(quantity-1)};}
 return {quantity:amount,gold:roll(amount)};
}
const FARM_MEDAL_OUTFITS=Object.freeze({"medal-bunny":100});
const FARM_MEDAL_ANIMALS=Object.freeze({hen:50,cow:100,sheep:200});
function buyFarmMedalItem(kind,id){
 if(!window.LittleFarmCanPlay?.()||shopBrowseOnly()||shopTab!=="medals"||!document.getElementById("seedShop").classList.contains("show"))return false;
 const crop=kind==="seed"?CROP_BY_ID[id]:null;
 const outfit=kind==="outfit"&&Object.hasOwn(FARM_MEDAL_OUTFITS,id);
 if(!crop&&!outfit&&(kind!=="animal"||!Object.hasOwn(FARM_MEDAL_ANIMALS,id)))return false;
 if(outfit&&ownsFarmRewardOutfit(id))return false;
 const price=crop?farmGoldenSeedPrice(farmGoldenSeedLevel(crop)):outfit?FARM_MEDAL_OUTFITS[id]:FARM_MEDAL_ANIMALS[id],balance=normalizeFarmMedals(farmState.friendshipMedals);
 if(balance<price){showFarmToast(farmMedalText("funds"));return false;}
 if(crop&&levelFromXp(farmState.xp)<farmGoldenSeedLevel(crop))return false;
 const oldGold=farmState.goldenInventory,oldPoultry=farmState.poultry;
 if(crop){
   if(inventorySpaceFor("gold",farmGoldKey("seed",id))<1){showFarmToast(farmMedalText("space"));return false;}
   farmState.goldenInventory={...oldGold};changeFarmGold("seed",id,1);
 }else if(outfit){
   farmState.poultry={...oldPoultry,wardrobe:farmWardrobeWithRewards([id])};
 }else{
   if(typeof canBuyFarmGoldenAnimal!=="function"||!canBuyFarmGoldenAnimal(id)){showFarmToast(farmMedalText("space"));return false;}
   farmState.poultry=structuredClone(oldPoultry);
   if(!addFarmGoldenAnimal(id)){farmState.poultry=oldPoultry;return false;}
 }
 farmState.friendshipMedals=balance-price;
 if(!persistFarmState()){
   farmState.friendshipMedals=balance;farmState.goldenInventory=oldGold;farmState.poultry=oldPoultry;
   showFarmToast(farmMedalText("save"));return false;
 }
 const scroll=document.querySelector("#seedShop .seed-shop-card"),top=scroll?.scrollTop;
 updateFarmScreen();renderFarmMedalShop();
 if(scroll)scroll.scrollTop=top;
 showFarmToast(farmMedalText("success"));return true;
}
function renderFarmMedalShop(){
 const panel=document.getElementById("medalCatalog"),balance=normalizeFarmMedals(farmState.friendshipMedals);
 const node=(tag,cls,label)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(label)el.textContent=label;return el;};
 const icon=(url,cls)=>{const img=node("img",cls);img.src=url;img.alt="";img.decoding="async";return img;};
 const bar=node("div","medal-shop-bar"),status=node("strong","",farmMedalText("balance",{n:farmQuantity(balance)}));
 bar.append(icon(FARM_MEDAL_ART,"medal-shop-icon"),status);
 const list=node("div","medal-shop-list");
 const add=(kind,id,name,art,info,price,locked,full,owned=false)=>{
  const card=node("article","seed-card medal-goods-card"+(locked?" locked":"")),body=node("div","medal-goods-info"),actions=node("div","seed-card-actions medal-goods-actions");
  const image=icon(art,kind==="outfit"?"seed-art farm-medal-outfit-art":"seed-art farm-golden-art");image.loading="lazy";
  if(kind==="outfit")window.paintFarmOutfitPreview?.(image,FARM_REWARD_OUTFITS[id]);
  const button=node("button","seed-buy",owned?wardrobeText("crafted"):locked?gameText("lockedAt").replace("{level}",locked):full?farmMedalText("space"):farmMedalText("price",{n:farmQuantity(price)}));
  button.type="button";button.disabled=owned||!!locked||full||balance<price||shopBrowseOnly();
  if(!owned&&!locked&&!full)button.prepend(icon(FARM_MEDAL_ART,"medal-shop-icon"));
  button.setAttribute("aria-label",name+" · "+button.textContent);
  bindFarmShopPurchase(button,{item:name,price,currency:"medal"},()=>buyFarmMedalItem(kind,id));
  if(locked||full){
   const cost=node("span","medal-goods-price",farmMedalText("price",{n:farmQuantity(price)}));
   cost.prepend(icon(FARM_MEDAL_ART,"medal-shop-icon"));actions.append(cost);
  }
  actions.append(button);body.append(node("h3","",name),node("p","",info));card.append(image,body,actions);list.append(card);
 };
 list.append(node("h3","medal-shop-heading",rewardOutfitText("medals")));
 for(const [id,price] of Object.entries(FARM_MEDAL_OUTFITS)){
  const outfit=FARM_REWARD_OUTFITS[id];
  add("outfit",id,farmOutfitName(outfit),"assets/farm-ellie/ellie-"+outfit.stage+"-front-idle.webp",rewardOutfitText("about"),price,0,false,ownsFarmRewardOutfit(id));
 }
 list.append(node("h3","medal-shop-heading",farmMedalText("title")));
 const level=levelFromXp(farmState.xp);
 for(const crop of [...CROP_CATALOG].sort((a,b)=>a.unlockLevel-b.unlockLevel))
  add("seed",crop.id,farmGoldenSeedName(crop.id),seedPacketSprite(crop.id),farmMedalText("guarantee"),farmGoldenSeedPrice(farmGoldenSeedLevel(crop)),level<farmGoldenSeedLevel(crop)?farmGoldenSeedLevel(crop):0,inventorySpaceFor("gold",farmGoldKey("seed",crop.id))<1);
 if(typeof farmGoldenAnimalName==="function"){
  list.append(node("h3","medal-shop-heading",farmMedalText("animals")));
  for(const [kind,price] of Object.entries(FARM_MEDAL_ANIMALS))add("animal",kind,farmGoldenAnimalName(kind),farmGoldenAnimalArt(kind),farmMedalText("animal"),price,level<farmGoldenAnimalUnlockLevel(kind)?farmGoldenAnimalUnlockLevel(kind):0,!canBuyFarmGoldenAnimal(kind));
 }
 panel.replaceChildren(bar,list);
}
