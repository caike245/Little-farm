const assert=require("node:assert/strict");
const vm=require("node:vm");
const fs=require("node:fs");

class Element extends EventTarget{
  constructor(tag){super();this.tagName=tag;this.children=[];this.attrs={};this.dataset={};this.classList={add(){}};this.hidden=false;this.open=false;this.textContent="";}
  append(child){this.children.push(child);}
  replaceChildren(){this.children=[];}
  setAttribute(key,val){this.attrs[key]=String(val);}
  removeAttribute(key){delete this.attrs[key];}
  click(){if(!this.disabled)this.dispatchEvent(new Event("click"));}
  showModal(){this.open=true;}
  close(){this.open=false;this.dispatchEvent(new Event("close"));}
  focus(){this.focused=true;}
  walk(predicate){return [...(predicate(this)?[this]:[]),...this.children.flatMap(child=>child.walk(predicate))];}
  querySelector(selector){return selector==='.farm-season-tabs [aria-pressed="true"]'
    ?this.walk(el=>el.className==="farm-season-tabs")[0]?.children.find(el=>el.attrs["aria-pressed"]==="true"):null;}
}

const window=new EventTarget(),document=new EventTarget(),more=new Element("button"),menu=new Element("div");
document.body=new Element("body");document.body.append(more);document.body.append(menu);
document.createElement=tag=>new Element(tag);document.readyState="complete";document.hidden=false;
document.getElementById=id=>id==="farmMoreButton"?more:id==="farmMoreMenu"?menu:null;
document.querySelectorAll=()=>[];
let allowSave=true,allowInventory=true,access=true;
const now=Date.UTC(2027,1,5);
class GameDate extends Date{static now(){return now;}}
const pass=require("../src/farm-season-pass.js");
const base=pass.state(null,now);
const farmState={coins:0,friendshipMedals:0,seasonPass:{...base,xp:pass.maxXp},seeds:{},poultry:{},goldenInventory:{}};
const receipts=[],outfit={stage:5},cropNames={};
window.LittleFarmProfileUid="farmer";
window.LittleFarmCanPlay=()=>access;
window.LittleFarmCanPurchaseWithGoogle=()=>true;
window.littleFarmHasVerifiedSeasonPass=()=>true;
window.LittleFarmRewardReceipt={show(receipt){receipts.push(receipt);}};
let painted;
window.paintFarmOutfitPreview=(image,selection)=>{painted={image,selection};};
for(const track of ["free","premium"]){
  const snapshot=pass.claimRewards(farmState.seasonPass,track,true,now);
  for(const seed of snapshot.seeds)cropNames[seed.crop]=seed.crop;
}
const context=vm.createContext({
  window,document,farmState,Event,Date:GameDate,language:"pt-BR",navigator:{onLine:true},queueMicrotask,
  setTimeout:()=>0,clearTimeout:()=>{},persistFarmState:()=>allowSave,updateFarmScreen(){},
  CROP_BY_ID:cropNames,FARM_REWARD_OUTFITS:{"pass-red-gala":outfit},cropName:id=>id,
  seedPacketSprite:id=>"assets/game-sprites/seeds/"+id+".webp",farmGoldKey:(kind,id)=>kind+":"+id,
  farmSeedStock:(id,golden)=>(golden?farmState.goldenInventory[id]:farmState.seeds[id])||0,
  changeFarmSeed:(id,golden,count)=>{farmState.goldenInventory[id]=(farmState.goldenInventory[id]||0)+count;},
  inventoryCanApply:()=>allowInventory,
  farmWardrobeWithRewards:outfits=>outfits,farmOutfitName:()=>"Vestido de festa vermelho"
});
vm.runInContext(fs.readFileSync(require.resolve("../src/farm-season-pass.js"),"utf8"),context);
const byClass=cls=>document.body.walk(el=>el.className?.split(" ").includes(cls))[0];
const claims=()=>byClass("farm-season-claims").children;
menu.children[0].click();

allowInventory=false;claims()[0].click();
assert.equal(receipts.length,0);assert.equal(farmState.seasonPass.free.length,0);
allowInventory=true;allowSave=false;claims()[0].click();
assert.equal(receipts.length,0);assert.equal(farmState.coins,0);assert.equal(farmState.seasonPass.free.length,0);
allowSave=true;claims()[0].click();
assert.equal(receipts.length,1);assert.match(receipts[0].description,/Grátis$/);
assert.equal(receipts[0].title,"Recompensas resgatadas!");
assert.equal(receipts[0].rows[0].art,"assets/puzzle-items/coin.webp");
assert.equal(receipts[0].rows[0].amount,farmState.coins);
assert.equal(receipts[0].rows[1].art,"assets/farm-painted/friendship-medal.svg");
assert.equal(receipts[0].rows[1].amount,farmState.friendshipMedals);
assert.ok(receipts[0].rows.some(row=>row.golden&&row.art.includes("/seeds/")));
assert.ok(receipts[0].rows.some(row=>row.golden===false&&row.art.includes("/seeds/")));
claims()[0].click();assert.equal(receipts.length,1,"already claimed track cannot open a new receipt");
const previousCoins=farmState.coins;
claims()[1].click();
assert.equal(receipts.length,2);assert.match(receipts[1].description,/Premium$/);
assert.equal(receipts[1].rows[0].amount,farmState.coins-previousCoins);
const wardrobe=receipts[1].rows.find(row=>row.name==="Vestido de festa vermelho");
assert.equal(wardrobe.amount,1);
assert.ok(wardrobe.art.endsWith("/ellie-5-front-idle.webp"));
const image={};wardrobe.paint(image);
assert.deepEqual(painted,{image,selection:outfit});
receipts[1].onClose();
assert.equal(byClass("farm-season-tabs").children[3].focused,true);
console.log("Pass receipt: only saved claims, free/premium rows, inventory and save failures, no replay, outfit art and focus.");
