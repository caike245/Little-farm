const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");

function node(){
  const handlers={},children=new Map();
  return {disabled:false,isConnected:true,open:false,
    setAttribute(){},
    addEventListener(type,fn){handlers[type]=fn;},
    querySelector(id){if(!children.has(id))children.set(id,node());return children.get(id);},
    closest(){return null;},showModal(){this.open=true;},close(){this.open=false;},
    fire(type){handlers[type]?.({preventDefault(){}});}
  };
}
const window=node(),gate=node(),button=node(),shop=node();
let showShop=true,browse=false,online=true,debited=0;
shop.classList={contains:()=>showShop};
window.LittleFarmCanPlay=()=>online;window.LittleFarmProfileUid="user-a";
const env={window,document:{getElementById:id=>id==="seedShop"?shop:gate,createElement:node,body:{append(){}}},
  farmState:{coins:500},language:"pt-BR",shopBrowseOnly:()=>browse,farmQuantity:String,button,commit:()=>debited+=100};
vm.createContext(env);
const run=body=>vm.runInContext(body,env);
run(fs.readFileSync("src/farm-shop-purchase.js","utf8"));
run('bindFarmShopPurchase(button,{item:"Galinha",price:100},commit)');
const dialog=()=>run("farmShopPurchaseDialog");
button.fire("click");
assert.ok(dialog().open);
assert.equal(dialog().querySelector("#farmShopPurchaseItem").textContent,"Galinha");
assert.equal(dialog().querySelector("#farmShopPurchasePrice").textContent,"Total: 100 moedas");
assert.equal(debited,0);
dialog().querySelector("#farmShopPurchaseCancel").fire("click");
dialog().querySelector("#farmShopPurchaseConfirm").fire("click");
assert.equal(debited,0);
function confirm(){dialog().querySelector("#farmShopPurchaseConfirm").fire("click");}
button.fire("click");confirm();confirm();
assert.equal(debited,100, "confirmed purchase runs only once");
for(const [change,restore] of [
  [()=>window.LittleFarmProfileUid="user-b",()=>window.LittleFarmProfileUid="user-a"],
  [()=>env.farmState.coins=0,()=>env.farmState.coins=500],
  [()=>{browse=true},()=>{browse=false}],
  [()=>{showShop=false},()=>{showShop=true}],
  [()=>{online=false;window.fire("offline");},()=>{online=true}],
  [()=>button.isConnected=false,()=>button.isConnected=true]
]){
  button.fire("click");assert.ok(dialog().open);
  change();confirm();assert.equal(debited,100);restore();
}
button.fire("click");dialog().fire("cancel");confirm();assert.equal(debited,100);
console.log("Shop confirmation: no debit before consent or after cancel, stale state, offline, invalid balance or repeat clicks.");
