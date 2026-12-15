const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const src=fs.readFileSync("src/farm-guest-firebase.mjs","utf8").replace(/^import .+;$/gm,"").replaceAll("export async function","async function").replaceAll('import("https://','sdk("https://');
let starts=0,retry=true,initializations=[],queries=[];
const guest={uid:"guest-a",isAnonymous:true};
const auth={currentUser:null,authStateReady:async()=>{}};
const apis={
 app:{initializeApp(config,name){assert.equal(name,"littlefarm-guest-ranking");return {config,name};}},
 auth:{browserLocalPersistence:"local",inMemoryPersistence:"memory",initializeAuth(app,{persistence}){assert.equal(app.name,"littlefarm-guest-ranking");assert.equal([...persistence].join(","),"local,memory");return auth;},async signInAnonymously(a){
  assert.equal(a,auth);starts++;if(retry)throw Object.assign(new Error("disabled"),{code:"auth/operation-not-allowed"});a.currentUser=guest;
 }},
 firestore:{getFirestore:app=>app,query:(...a)=>a,collection:(db,path)=>[db.name,path],orderBy:(...a)=>a,limit:n=>n, getDocsFromServer:async q=>{queries.push(q);return {docs:[]};}}
};
const api=vm.runInNewContext(src+";({connectGuestFarmFirebase,readGuestFarmRanking})",{
 sdk:async url=>apis[url.split("-").at(-1).split(".")[0]],
 createRealtimeFarmStore(opts){initializations.push(opts);return {read:async uid=>uid,write:async uid=>uid,rank:async uid=>({wire:uid,cutoff:1})};},
 rankRows:(...a)=>a,localStorage:{getItem:()=>null,setItem:()=>{}}
});
(async()=>{
 assert.equal(starts,0);
 await assert.rejects(api.readGuestFarmRanking("bad"),/Unknown ranking/);
 assert.equal(starts,0);
 await assert.rejects(api.connectGuestFarmFirebase(),{code:"auth/operation-not-allowed"});
 retry=false;
 const [a,b]=await Promise.all([api.connectGuestFarmFirebase(),api.connectGuestFarmFirebase()]);
 assert.equal(a,b);assert.equal(starts,2);assert.equal(a.user(),guest);
 assert.equal(await a.read("guest-a"),"guest-a");assert.equal(await a.write("guest-a"),"guest-a");
 assert.equal(initializations.length,1);assert.notEqual(initializations[0].rankEnabled,true);assert.equal(await initializations[0].readLegacy(),null);
 assert.equal((await a.visits.rank("missionsCompleted"))[0],"guest-a");assert.equal(queries.length,0);
 assert.equal((await api.readGuestFarmRanking("xp"))[2],"xp");assert.equal(queries[0][0][1],"farmCasualRanks");assert.equal(queries[0][2],50);
 assert.equal(a.logout,undefined);assert.equal(a.visits.publish,undefined);
 console.log("Guest transport: named persisted identity, retry on disabled provider, isolated compact saves and read-only ranking feeds.");
})().catch(e=>{console.error(e);process.exitCode=1;});
