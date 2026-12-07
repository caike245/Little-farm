const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const registry={};
vm.runInNewContext(fs.readFileSync("training/guide-animals.js","utf8"),{FarmTrainingChapters:registry});
for(const locale of ["pt-BR","en","zh"]){
  let nodes=[],round=null,pending=null,wallet,result,progress;
  const root=()=>({dataset:{},classList:{add(){}},setAttribute(){}});
  const add=(...args)=>{const n=root();n.text=args[3];nodes.push(n);return n;};
  const node=(id,callback)=>{const n=root();n.id=id;n.callback=callback;nodes.push(n);return n;};
  registry.animals({
    locale,step(n,total,title,detail){nodes=[];progress=n;assert.equal(total,11);assert.ok(title&&detail);},
    scene:root,add,img(){return root();},
    button:(_parent,_cls,_label,fn,id)=>node(id,fn),action:(_parent,_label,fn,id)=>node(id,fn),
    object:(_parent,{id,action})=>node(id,action),dock(handlers){if(handlers.bag)node("practiceAnimals-bag",handlers.bag);},
    sheet:root,wallet(v){wallet=v;},play(spec){round=spec;},later(fn){pending=fn;},finish(...data){result=data;}
  });
  const find=id=>nodes.find(n=>n.id==="practiceAnimals-"+id);
  const tap=(...ids)=>ids.forEach(id=>{const n=find(id);assert.equal(typeof n?.callback,"function",id);n.callback();});
  const stock=key=>nodes.find(n=>n.dataset.animalStock===key);
  const wins=(mode,target,danger)=>{assert.equal(round.mode,mode);assert.equal(round.target,target);assert.equal(round.danger,danger);round.onWin();};
  assert.equal(progress,1);tap("mill");assert.equal(progress,2);tap("grind");round.onLose();tap("retry");
  wins("mill","feed");assert.ok(stock("feed"));tap("store-feed","coop","feed-hens");wins("feed","feed");pending();
  tap("coop","collect-eggs");wins("eggs","egg","hen");tap("barn","feed-cow");wins("feed","hay");pending();
  tap("barn","collect-milk");wins("milk","milk");tap("incubator");assert.equal(find("incubate").callback,null);
  tap(locale==="en"?"egg-common":"egg-gold","incubate");wins("incubate","egg","cracked");pending();
  tap("incubator","hatch","coop","choose-hen","remove-hen","confirm-removal");assert.equal(wallet.coins,150);
  tap("bag","bag-chick","place-chick","finish");assert.equal(progress,11);assert.ok(result[0]&&result[1]);
}
console.log("Animals practice: all six wins, retry, eggs and milk, both egg choices, 50-coin transfer, and all three locales.");
