const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const source=fs.readFileSync("src/farm-firebase.mjs","utf8");
const method=source.slice(source.indexOf("      async publish(uid,"),source.indexOf("\n    }),",source.indexOf("      async publish(uid,")));
let current="alice";const docs=new Map(),writes=[];
const ctx={currentUid:()=>current,db:{},visitCard:id=>"dir/"+id,visitMap:id=>"map/"+id,saveData:s=>s,
 dbSdk:{serverTimestamp:()=>0,runTransaction:async(_,callback)=>callback({
  get:async id=>docs.get(id)??null,set:(id,value)=>{docs.set(id,value);writes.push(id);}
 })}};
const api=vm.runInNewContext("({"+method+"})",ctx);
(async()=>{
 const first={name:"Jogador",directory:true,scene:'{"tiles":[],"objects":[]}'};
 await api.publish("alice",first);assert.deepEqual(writes.splice(0),["dir/alice","map/alice"]);
 await api.publish("alice",first);assert.deepEqual(writes.splice(0),[]);
 await api.publish("alice",{...first,name:"Carlos"});assert.deepEqual(writes.splice(0),["dir/alice"]);
 await api.publish("alice",{...first,name:"Carlos",scene:'{"tiles":[1],"objects":[]}'});assert.deepEqual(writes.splice(0),["map/alice"]);
 current="bob";await assert.rejects(api.publish("alice",first),/Account changed/);
 console.log("Public farm: reopening unchanged saves writes zero documents; only name or scene actually changed is written.");
})().catch(e=>{console.error(e);process.exitCode=1;});
