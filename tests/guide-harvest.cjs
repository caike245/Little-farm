const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const source=fs.readFileSync("training/guide-harvest.js","utf8");
const registry={};vm.runInNewContext(source,{FarmTrainingChapters:registry});
const copy=x=>JSON.parse(JSON.stringify(x));
const make=()=>({children:[],dataset:{},attrs:new Map(),classList:{add(){}},setAttribute(k,v){this.attrs.set(k,v)}});
function run(locale){
 const root=make(),byId=new Map();
 const add=(p,tag,cls,label)=>{const n={...make(),tag,cls,label};p.children.push(n);return n;};
 const button=(p,cls,label,click,id)=>{const n=add(p,"button",cls,label);n.click=click;if(id)byId.set(id,n);return n;};
 const capture={headers:[],balances:[],sameSave:0};
 function click(id){const action=byId.get(id)?.click;assert.equal(typeof action,"function",id+" must be enabled");action();}
 const api={locale,root,add,button,
  step(i,total,title){root.children=[];byId.clear();capture.headers.push([i,total,title]);},
  scene(){return add(root,"div","farm");},
  sheet(scene,title){return add(scene,"div","sheet",title);},
  object(scene,{id,label,action}){return button(scene,"object",label,action,id);},
  img(p,art,cls){return add(p,"img",cls,art);},
  dock(options){if(options.bag)button(root,"dock","bag",options.bag,"fakeBag");},
  action(p,label,click,id){return button(p,"action",label,click,id);},
  wallet(values){capture.balances.push(copy(values));},
  play(quote){capture.puzzle=quote;},
  finish(title,detail){capture.done=[title,detail];}
 };
 registry.harvest(api);
 const labels=(el=root)=>[el.label,...el.children.flatMap(child=>labels(child))].filter(Boolean);
 assert.equal(byId.get("growBerryBed").click,null);
 click("growCarrotBed");click("growWeatherOpen");
 assert.equal(byId.get("growFastForward").click,null);
 click("growWeather-snow");assert.equal(byId.get("growFastForward").click,null);
 assert.ok(labels().some(t=>t.includes("2:00")));
 click("growWeather-rain");assert.ok(labels().some(t=>t.includes("0:50")));
 click("growWeather-wind");assert.ok(labels().some(t=>/1:00.+1$/.test(t)));
 click("growWeather-snow");click("growFastForward");
 click("growHarvestAll");click("growHarvestStart");
 const quote=capture.puzzle;
 assert.deepEqual(copy(quote.targets),["carrot","strawberry"]);
 assert.equal(quote.danger,"bug");assert.equal(quote.total,3);
 quote.onWin();assert.deepEqual(capture.balances.at(-1),{coins:20,seeds:3,crops:6});
 click("fakeBag");click("growSellItems");click("growSellHarvests");
 assert.deepEqual(capture.balances.at(-1),{coins:20,seeds:3,crops:6});
 click("growConfirmSale");assert.deepEqual(capture.balances.at(-1),{coins:32,seeds:3,crops:0});
 click("growFinish");assert.ok(capture.done.every(Boolean));
 assert.deepEqual([...new Set(capture.headers.map(([i])=>i))],[1,2,3,4]);
 return capture.headers[0][2];
}
assert.equal(new Set(["pt-BR","en","zh"].map(run)).size,3);
console.log("Harvest practice: physical bed inspection, weather impacts, two required goals and bug danger, confirm harvest-only sale with seeds preserved, three languages.");
