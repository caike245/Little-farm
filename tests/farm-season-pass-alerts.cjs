const assert=require("node:assert/strict");
const vm=require("node:vm");
const fs=require("node:fs");

class Element extends EventTarget{
  constructor(tag){super();this.tagName=tag;this.children=[];this.attrs={};this.dataset={};this.hidden=false;this.open=false;this.textContent="";}
  append(child){this.children.push(child);}
  replaceChildren(){this.children=[];}
  setAttribute(key,val){this.attrs[key]=String(val);}
  removeAttribute(key){delete this.attrs[key];}
  click(){if(!this.disabled)this.dispatchEvent(new Event("click"));}
  showModal(){this.open=true;}
  close(){this.open=false;this.dispatchEvent(new Event("close"));}
  focus(){}
  walk(predicate){return [...(predicate(this)?[this]:[]),...this.children.flatMap(child=>child.walk(predicate))];}
}
(async()=>{
  const window=new EventTarget(),document=new EventTarget(),more=new Element("button"),menu=new Element("div");
  document.body=new Element("body");document.body.append(more);document.body.append(menu);
  document.readyState="complete";document.hidden=false;document.createElement=tag=>new Element(tag);
  document.getElementById=id=>id==="farmMoreButton"?more:id==="farmMoreMenu"?menu:null;
  document.querySelectorAll=()=>[];
  let onWrite,allowSave=true,canPlay=true,lastTimer=null;
  window.LittleFarmProfileUid="test-account";
  window.LittleFarmCanPlay=()=>canPlay;
  window.FarmSaveStore={onWrite(fn){onWrite=fn;}};
  more.addEventListener("click",()=>{menu.hidden=!menu.hidden;});
  const farmState={coins:0,seeds:{},poultry:{}};
  class GameDate extends Date{static now(){return clock;}}
  let clock=Date.parse("2027-02-07T23:59:00Z");
  const context=vm.createContext({
    window,document,farmState,Event,Date:GameDate,language:"pt-BR",navigator:{onLine:true},
    setTimeout:(callback,ms)=>{lastTimer={callback,ms};return lastTimer;},clearTimeout(){},
    queueMicrotask,
    persistFarmState:()=>{if(allowSave)onWrite();return allowSave;}
  });
  vm.runInContext(fs.readFileSync(require.resolve("../src/farm-season-pass.js"),"utf8"),context);
  const byClass=(cls,root=document.body)=>root.walk(el=>el.className?.split(" ").includes(cls));
  const entry=menu.children[0],entryBadge=byClass("farm-season-entry-badge")[0],moreBadge=byClass("farm-season-more-badge")[0];
  assert.ok(entryBadge.hidden&&moreBadge.hidden);
  window.LittleFarmSeasonPass.record("plant",12);
  window.LittleFarmSeasonPass.record("harvest",4);
  await Promise.resolve();
  assert.equal(moreBadge.textContent,"3");
  assert.equal(entryBadge.textContent,"3");
  assert.ok(!moreBadge.hidden&&!entryBadge.hidden);
  more.click();entry.click();
  const dialog=byClass("farm-season-pass")[0];
  assert.ok(dialog.open,"entry opens the pass");
  const tabs=()=>byClass("farm-season-tabs",dialog)[0].children;
  assert.equal(tabs()[0].attrs["aria-pressed"],"true","open on a period with ready tasks");
  assert.equal(tabs()[0].children[1].textContent,"2");
  assert.equal(tabs()[1].children[1].textContent,"1");
  const tasks=()=>byClass("farm-season-missions",dialog)[0].children;
  assert.equal(tasks()[0].dataset.ready,"true");
  assert.equal(tasks()[0].children[0].children[2].textContent,"Pronta para resgatar");
  assert.equal(tasks()[2].dataset.ready,undefined);
  assert.equal(tasks()[2].children[1].disabled,true);
  allowSave=false;tasks()[0].children[1].click();await Promise.resolve();
  assert.equal(moreBadge.textContent,"3","failed saves do not clear alerts");
  allowSave=true;tasks()[0].children[1].click();await Promise.resolve();
  assert.equal(moreBadge.textContent,"2");
  assert.equal(entryBadge.textContent,"2");
  assert.deepEqual(tasks().map(row=>row.children[0].children[0].textContent),[
    "Colha 4 itens","Vença 2 partidas de Match-3","Plante 2 vezes"
  ],"ready first, in progress second, claimed last");
  assert.deepEqual(tasks().map(row=>row.children[1].disabled),[false,true,true]);
  assert.equal(tasks()[2].children[1].textContent,"Resgatado");
  const switchToWeek=tabs()[1];switchToWeek.click();
  assert.equal(tasks()[0].dataset.ready,"true");
  clock=Date.parse("2027-02-08T00:00:00Z");
  lastTimer.callback();
  assert.ok(entryBadge.hidden&&moreBadge.hidden,"timer clears expired day and week alerts");
  canPlay=false;window.dispatchEvent(new Event("littlefarm-login-reward-account"));
  assert.ok(!dialog.open&&entryBadge.hidden&&moreBadge.hidden,"sign-out clears alerts");
  console.log("Pass mission alert UI: badges in the dock, menu and period tabs, ready rows, claim/rollback, reset and sign-out.");
})().catch(error=>{console.error(error);process.exitCode=1;});
