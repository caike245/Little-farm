const assert=require("node:assert/strict"),vm=require("node:vm"),fs=require("node:fs");
class Node{
  constructor(label,action){this.textContent=label||"";this.action=action;this.dataset={};this.children=[];this.classList={toggle(){}};}
  setAttribute(){}
}
const context=vm.createContext({FarmTrainingChapters:{}});
vm.runInContext(fs.readFileSync("training/guide-skills.js","utf8"),context);
function setup(locale){
  const root=new Node(),byId=new Map();
  const run={wallets:[],finished:0};
  const node=(parent,label,action,id)=>{
    const result=new Node(label,action);parent.children.push(result);if(id)byId.set(id,result);return result;
  };
  const api={
    root,locale,
    step(n,total){assert.ok(n>=1&&n<=total);root.children=[];byId.clear();run.n=n;},
    wallet(v){run.wallets.push(v);},
    scene(){return node(root);},
    object(parent,{id,label,action}){return node(parent,label,action,id);},
    sheet(parent,title){return node(parent,title);},
    dock(actions){for(const [key,fn] of Object.entries(actions))node(root,key,fn,key);},
    add(parent,tag,cls,label){return node(parent,label);},
    img(parent){return node(parent);},
    panel(label){return node(root,label);},
    button(parent,cls,label,action,id){return node(parent,label,action,id);},
    action(parent,label,action,id){return node(parent,label,action,id);},
    finish(){run.finished++;}
  };
  const click=id=>{const control=byId.get(id);assert.equal(typeof control?.action,"function",id);control.action();};
  const allows=id=>typeof byId.get(id)?.action==="function";
  return {api,run,click,allows,byId};
}
for(const locale of ["pt-BR","en","zh"]){
  const {api,run,click,allows,byId}=setup(locale);
  context.FarmTrainingChapters.skills(api);
  click("more");click("skill-open-tree");
  assert.equal(byId.has("skill-node-feed"),false);
  assert.equal(allows("skill-confirm"),false);
  click("skill-node-root");click("skill-purchase");click("skill-cancel");
  assert.equal(run.wallets.at(-1).coins,32000);
  const buy=key=>{click("skill-node-"+key);click("skill-purchase");click("skill-confirm");};
  buy("root");assert.equal(run.wallets.at(-1).coins,31800);
  buy("root");assert.equal(run.wallets.at(-1).coins,31580);
  assert.equal(byId.has("skill-node-extra"),false);
  buy("climate");assert.equal(run.wallets.at(-1).coins,31230);
  buy("extra");assert.equal(run.wallets.at(-1).coins,30830);
  assert.equal(byId.has("skill-node-feed"),false);
  buy("plant");buy("feed");assert.equal(run.wallets.at(-1).coins,830);
  click("skill-return-farm");
  assert.equal(allows("skill-practice-coop"),false);
  click("skill-practice-bed");click("skill-sow-direct");
  assert.equal(run.wallets.at(-1).seeds,0);
  click("skill-practice-coop");click("skill-feed-direct");click("skill-practice-done");
  assert.equal(run.finished,1);
}
console.log("Skills practice: localized, wallet charged exactly, cancellation preserves balance, gated branches and real shortcut actions.");
