const assert=require("node:assert/strict"),vm=require("node:vm"),fs=require("node:fs");
const source=fs.readFileSync("training/guide-cooking.js","utf8");
for(const locale of ["pt-BR","en","zh"]){
  const steps=[],registry=new Map(),slots=[];
  let activeRound=null,timer=null,wallet=null,finished=null;
  const chapter={};
  function node({id,text,action}={}){
    const el={id,text,action,children:[],style:{},attrs:{},
      classList:{add(){}},setAttribute(k,v){this.attrs[k]=v;},
      querySelector(selector){return registry.get(selector.substring(1));}};
    return el;
  }
  const make=(parent,opts)=>{
    const e=node(opts);if(parent)parent.children.push(e);slots.push(e);registry.set(opts?.id,e);
    return e;
  };
  const api={locale,root:node(),step(n,total,title,detail){registry.clear();steps.push(n);assert.ok(title&&detail);assert.equal(total,8);},
    scene:()=>node(),wallet(next){wallet=next;},
    dock(handlers){for(const [id,action] of Object.entries(handlers))if(action)make(null,{id,action});},
    img(parent){return make(parent,{});},object(parent,{id,label,action}){return make(parent,{id,text:label,action});},
    add(parent,tag,cls,text){return make(parent,{text});},sheet(parent,title){return make(parent,{text:title});},
    action(parent,text,action,id){return make(parent,{id,text,action});},button(parent,cls,text,action,id){return make(parent,{id,text,action});},
    play(opts){activeRound=opts;},later(fn,ms){assert.equal(ms,2100);timer=fn;},finish(title,detail){finished=[title,detail];}};
  vm.runInNewContext(source,{FarmTrainingChapters:chapter});
  chapter.cooking(api);
  const click=id=>{
    const el=registry.get(id);assert.ok(el?.action,"enabled action: "+id);el.action();
  };
  assert.equal(wallet.coins,650);
  click("practiceCookTree");click("practiceChopWood");
  click("shop");click("practiceCookBuildings");click("practiceBuyCampfire");
  assert.ok(slots.some(e=>typeof e.text==="string"&&e.text.includes(": 9")));
  assert.equal(wallet.coins,650,"opening confirmation does not spend coins");
  click("practiceConfirmCampfire");assert.equal(wallet.coins,150);
  click("practiceBackCampfire");click("practiceCampfire");click("practiceCookingRecipe");
  assert.ok(!registry.get("practiceCookMatch").action,"learn the fuel choice before opening the puzzle");
  click("practiceGoldenFuel");assert.equal(registry.get("practiceGoldenFuel").attrs["aria-pressed"],"true");
  click("practiceCookMatch");assert.equal(activeRound.mode,"cook");assert.equal(activeRound.danger,"slop");assert.equal(activeRound.total,3);
  activeRound.onLose();assert.equal(wallet.crops,4,"loss did not use carrots");assert.equal(registry.get("practiceGoldenFuel").attrs["aria-pressed"],"true");
  click("practiceCookMatch");activeRound.onWin();assert.equal(wallet.crops,2);
  assert.ok(!registry.has("practiceCollectDish"),"must wait for cooking");
  timer();click("practiceCampfire");click("practiceCollectDish");click("practiceCampfire");click("practiceRareRecipeTab");
  click("practiceCookingRecipe");click("practiceCookMatch");activeRound.onWin();
  timer();click("practiceCampfire");click("practiceCollectDish");click("bag");
  assert.ok(registry.get("practiceGoldenSoup").attrs["aria-label"].endsWith("×1"));
  click("practiceGoldenSoup");click("practiceCookingDone");assert.ok(finished&&finished.every(Boolean));
  assert.deepEqual(Array.from(new Set(steps)),[1,2,3,4,5,6,7,8]);
}
console.log("Cooking practice: three locales; confirm purchase, golden fuel, loss/good Match-3, wait and collect, special recipe and inspect finished dish.");
