const assert=require("node:assert/strict"),{createMockUserToken}=require("@firebase/util");
(async()=>{
 const host=process.env.FIREBASE_DATABASE_EMULATOR_HOST;if(!host)throw new Error("Use the Firebase emulator.");
 const project="demo-little-farm",url="http://"+host;
 const {createRealtimeFarmStore}=await import("../src/farm-realtime.mjs");
 const {rankingCutoff,DAY_MS}=await import("../src/farm-daily-ranking.mjs");
 const token=(uid,provider="google.com")=>createMockUserToken({sub:uid,firebase:{sign_in_provider:provider}},project);
 const authFor=uid=>({uid,getIdToken:async()=>token(uid)});
 const namespace=target=>{target.searchParams.set("ns",project+"-default-rtdb");return target;};
 const cutoff=rankingCutoff(),upcoming=cutoff+DAY_MS;
 const alice=authFor("alice"),bob=authFor("bob"),methods=[];
 const game=createRealtimeFarmStore({url,rankEnabled:true,user:()=>alice,
   fetcher:(target,init)=>{methods.push([init.method,target.pathname]);return fetch(namespace(target),init);},
   readLegacy:async()=>null});
 const request=(uid,p,query,body,provider)=>{
  const target=namespace(new URL(p+".json",url));if(uid)target.searchParams.set("auth",token(uid,provider));
  for(const [key,value] of Object.entries(query||{}))target.searchParams.set(key,JSON.stringify(value));
  return fetch(target,{method:body?"PATCH":"GET",signal:AbortSignal.timeout(4000),
    ...(body?{headers:{"Content-Type":"application/json"},body:JSON.stringify(body)}:{})});
 };
 const fail=async req=>{const r=await req;assert.ok([401,403].includes(r.status),r.status+" "+await r.text());};
 const good=async req=>{const r=await req;if(!r.ok)throw Error(r.status+" "+await r.text());return r.json();};
 const save={progress:{schemaVersion:1,playerName:"Carlos",coins:300,xp:5,bestCombo:2,missions:{completedCount:7}},world:null};
 assert.equal(await game.read("alice"),null);
 assert.deepEqual(await game.write("alice",0,JSON.stringify(save)),{revision:1});
 assert.deepEqual(methods.at(-1),["PATCH","/.json"]);
 const saved=await good(request("alice","/farmSavesV1/alice"));
 assert.equal(JSON.parse(saved.rankStage).visibleAt,upcoming,"rank stage and progress committed atomically");
 const after={...save,progress:{...save.progress,plots:[]}};
 assert.deepEqual(await game.write("alice",1,JSON.stringify(after)),{revision:2});
 assert.deepEqual(methods.at(-1),["PATCH","/farmSavesV1/alice.json"],"unchanged rank is not re-published");
 const staged=JSON.parse(saved.rankStage);
 assert.equal(JSON.parse(staged.signature).missionsCompleted,7);
 const invalid={uid:"bob",slot:0,visibleAt:upcoming,name:"Bob",xp:5,coins:15,bestCombo:2};
 for(const missionsCompleted of [-1,1.2,"7",1000000001])
   await fail(request("bob","/dailyRankSlots/bob_0",null,{...invalid,missionsCompleted}));
 const query={orderBy:"visibleAt",endAt:cutoff},visiblePath="/dailyRankSlots";
 assert.deepEqual(Object.keys((await game.rank("alice")).wire||{}),[]);
 await fail(request("bob",visiblePath));
 await fail(request(null,visiblePath,query));
 await fail(request("bob",visiblePath,{...query,endAt:upcoming}));
 await fail(request("bob",visiblePath,{...query,endAt:String(cutoff)}));
 await fail(request("bob",visiblePath+"/alice_0"));
 await fail(request("bob",visiblePath+"/alice_0",null,{uid:"bob",slot:0,visibleAt:upcoming,name:"Bob",xp:5,coins:15,bestCombo:2}));
 // Emulator-only admin fixture for a previously released row; no real server writes.
 const previousRow={uid:"bob",slot:0,visibleAt:cutoff,name:"Bob",xp:10,coins:90,bestCombo:8};
 const root=namespace(new URL(visiblePath+"/bob_0.json",url));
 const seeded=await fetch(root,{method:"PUT",headers:{authorization:"Bearer owner","Content-Type":"application/json"},body:JSON.stringify(previousRow)});
 assert.equal(seeded.ok,true,await seeded.text());
 assert.deepEqual(await good(request("alice",visiblePath,query)),{bob_0:previousRow});
 const anon=(path,params,body)=>request("bob",path,params,body,"anonymous");
 assert.deepEqual(await good(anon(visiblePath,query)),{bob_0:previousRow});
 await fail(anon(visiblePath));await fail(anon(visiblePath,{...query,endAt:upcoming}));
 await fail(anon(visiblePath+"/bob_0"));
 await fail(anon(visiblePath+"/bob_1",null,{...previousRow,visibleAt:upcoming,slot:1}));
 await fail(anon("/farmSavesV1/alice"));await fail(anon("/farmSavesV1/alice",null,{version:1}));
 const guest={uid:"bob",getIdToken:async()=>token("bob","anonymous")};
 const guestFarm=createRealtimeFarmStore({url,user:()=>guest,readLegacy:async()=>null,
  fetcher:(target,init)=>fetch(namespace(target),init)});
 assert.equal(await guestFarm.read("bob"),null);
 assert.deepEqual(await guestFarm.write("bob",0,JSON.stringify(save)),{revision:1});
 assert.equal((await good(anon("/farmSavesV1/bob"))).progress.coins,300);
 assert.equal((await good(anon("/farmSavesV1/bob"))).rankStage,undefined);
 await fail(request("alice","/farmSavesV1/bob")); await fail(request(null,"/farmSavesV1/bob"));
 // An account can stage the second slot but cannot remove town's latest released score.
 await fail(request("bob",visiblePath+"/bob_0",null,{visibleAt:upcoming,coins:20}));
 await good(request("bob",visiblePath+"/bob_1",null,{...previousRow,slot:1,visibleAt:upcoming,coins:20}));
 assert.deepEqual(await good(request("alice",visiblePath,query)),{bob_0:previousRow});
 console.log("Realtime rules: atomic same-request staging, isolated ownership, delayed visibility, retained published score.");
})().catch(error=>{console.error(error);process.exitCode=1;});
