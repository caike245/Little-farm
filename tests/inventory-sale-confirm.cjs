const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const source=fs.readFileSync("src/08-plots-shop-and-inventory.js","utf8");
const between=(a,b)=>source.slice(source.indexOf(a),source.indexOf(b,source.indexOf(a)+a.length));
function node(){
  const children=[],handlers={};
  return {children,open:false,addEventListener(type,listener){handlers[type]=listener;},
    setAttribute(){},append(...items){children.push(...items);},replaceChildren(){children.length=0;},
    showModal(){this.open=true;},close(){this.open=false;},fire(type){handlers[type]?.({preventDefault(){}});}};
}
const nodes=new Map(),element=id=>{if(!nodes.has(id))nodes.set(id,node());return nodes.get(id);};
const window={...node(),LittleFarmProfileUid:"owner"};
const state=vm.createContext({window,language:"pt-BR",document:{body:node(),createElement:node},
  inventoryNode:element,inventorySellAllButton:node(),inventoryQuantityDialog:node(),selectedInventoryUnits:new Map(),
  farmState:{coins:100},farmQuantity:n=>n,cropName:id=>id,inventoryItemName:unit=>unit.id,inventoryItemCategory:()=>"",
  inventorySaleItemId:unit=>unit.id,inventoryText:key=>key,allowed:true,inventorySaleAllowed:()=>state.allowed,
  renderInventory(){},commits:0,commitInventorySale(plan){state.commits++;state.farmState.coins+=plan.coins;}
});
const evalCode=code=>vm.runInContext(code,state);
evalCode(between("    const INVENTORY_CONFIRM_COPY=","    function updateInventorySaleControls(")+
  between("    function sellInventorySelection(","    function inventoryItemName(")+`
  const sale=(count=2)=>({count,coins:33*count,signature:"egg:"+count,quantities:new Map([["egg:egg",{id:"egg",count,price:33}]])});
  let plan=sale(); function inventorySalePlan(){return plan;}
  function allInventorySalePlan(){return sale(4);}
`);
const open=()=>evalCode("inventoryBulkDialog.open");
const confirm=()=>element("inventoryBulkConfirm").fire("click");
evalCode("sellInventorySelection()");
assert.ok(open());assert.equal(state.commits,0);assert.equal(state.farmState.coins,100);
assert.match(element("inventoryBulkDetails").textContent,/66 moedas/);
assert.equal(element("inventorySaleConfirmItems").children[0].children[1].textContent,"66 moedas");
element("inventoryBulkCancel").fire("click");confirm();assert.equal(state.commits,0);
evalCode("sellInventorySelection();plan=sale(1)");confirm();
assert.equal(state.commits,0);assert.match(element("inventorySellSummary").textContent,/estoque mudou/);
evalCode("sellInventorySelection()");window.LittleFarmProfileUid="new";confirm();
assert.equal(state.commits,0);
window.LittleFarmProfileUid="owner";evalCode("sellInventorySelection()");confirm();confirm();
assert.equal(state.commits,1);assert.equal(state.farmState.coins,133);
evalCode("askInventoryBulkSale()");assert.ok(open());window.fire("offline");confirm();
assert.equal(state.commits,1);
console.log("Inventory sale confirmation: preview, cancel, stale quote and owner, one debit, bulk and offline dismissal.");
