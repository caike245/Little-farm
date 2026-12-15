const assert=require("node:assert/strict");
const {createMockUserToken}=require("@firebase/util");
(async()=>{
 const host=process.env.FIREBASE_DATABASE_EMULATOR_HOST;
 if(!host)throw new Error("Run against the Realtime Database emulator.");
 const project="demo-little-farm",url="http://"+host;
 const auth=(uid,provider="google.com")=>createMockUserToken({sub:uid,firebase:{sign_in_provider:provider}},project);
 const owner=auth("legacyAlice"),other=auth("bob"),facebook=auth("legacyAlice","facebook.com"),wrongProvider=auth("legacyAlice","password");
 const namespace=target=>{target.searchParams.set("ns",project+"-default-rtdb");return target;};
 const location="/farmSavesV1/legacyAlice";
 const request=(token,method,path,body)=>{
  const target=namespace(new URL((path==="/" ? "/.json" : path+".json"),url));
  if(token)target.searchParams.set("auth",token);
  return fetch(target,{method,signal:AbortSignal.timeout(4000),...(body?{headers:{"Content-Type":"application/json"},body:JSON.stringify(body)}:{})});
 };
 const succeed=async req=>{const response=await req;assert.ok(response.ok,response.status+" "+await response.text());};
 const fail=async req=>{const response=await req;assert.ok([401,403].includes(response.status),response.status+" "+await response.text());};
 const entry={progress:{schemaVersion:1,coins:300,xp:5,plots:[]},world:{tiles:[],objects:[]}};
 const {createRealtimeFarmStore}=await import("../src/farm-realtime.mjs");
 const gameAccount={uid:"legacyAlice",getIdToken:async()=>owner};
 const options={url,user:()=>gameAccount,fetcher:(target,init)=>fetch(namespace(target),init),readLegacy:async()=>({version:1,revision:42,snapshot:JSON.stringify(entry)})};
 const game=createRealtimeFarmStore(options);
 assert.deepEqual(JSON.parse((await game.read("legacyAlice")).snapshot),entry);
 const peer=createRealtimeFarmStore(options);assert.equal((await peer.read("legacyAlice")).revision,42);
 const after={...entry,progress:{...entry.progress,coins:301}};
 assert.deepEqual(await game.write("legacyAlice",42,JSON.stringify(after)),{revision:43});
 assert.equal((await peer.write("legacyAlice",42,JSON.stringify({...entry,progress:{...entry.progress,coins:400}}))).conflict.revision,43);
 const restored=await (await request(facebook,"GET",location)).json();
 assert.equal(restored.progress.coins,301);assert.equal(restored.progress.plots,"[]");assert.equal(restored.revision,43);
 for(const token of [other,null,wrongProvider]){
  await fail(request(token,"GET",location));
  await fail(request(token,"PATCH",location,{"progress/coins":200,revision:44}));
 }
 for(const patch of [
  {"progress/coins":333,revision:43},{"progress/coins":333,revision:45},
  {"progress/coins":-1,revision:44},{revision:44,version:2},
  {revision:44,privateExtra:"oops"},{revision:44,progress:null}
 ])await fail(request(owner,"PATCH",location,{...patch,updatedAt:{".sv":"timestamp"}}));
 await fail(request(owner,"DELETE",location));
 await fail(request(owner,"GET","/farmSavesV1"));
 await fail(request(owner,"PUT","/wallets/legacyAlice",{coins:200}));
 await succeed(request(owner,"GET",location));
 const skillTrail={v:1,base:Array(12).fill(0),steps:[0]},skillNodeLevels={m0:18};
 const ellieCooking={unlocked:true,enabled:true,afk:true,afkAt:Date.now()};
 const cookingJob={id:"carrot-soup",readyAt:Date.now()+60000,ellie:true};
 const ranked={...after,progress:{...after.progress,coins:1,skills:{bag:1},skillTrail,skillNodeLevels,ellieCooking,cookingJob}};
 assert.deepEqual(await game.write("legacyAlice",43,JSON.stringify(ranked)),{revision:44});
 const reloaded=await (await request(owner,"GET",location)).json();
 assert.equal(reloaded.progress.coins,1);
 assert.deepEqual(JSON.parse(reloaded.progress.skillTrail),skillTrail);
 assert.deepEqual(JSON.parse(reloaded.progress.skillNodeLevels),skillNodeLevels);
 assert.deepEqual(JSON.parse(reloaded.progress.ellieCooking),ellieCooking);
 assert.deepEqual(JSON.parse(reloaded.progress.cookingJob),cookingJob);
 await fail(request(other,"GET",location+"/progress/skillNodeLevels"));

 const resetId="12345678-1234-4234-a123-123456789abc";
 const resetPatch={"farmSavesV1/legacyAlice":{version:1,revision:45,resetId,resetPending:1,progress:{schemaVersion:1,coins:0,xp:0},updatedAt:{".sv":"timestamp"}},"dailyRankSlots/legacyAlice_0":null,"dailyRankSlots/legacyAlice_1":null};
 await fail(request(other,"PATCH","/",resetPatch));
 await fail(request(owner,"PATCH","/",{...resetPatch,"dailyRankSlots/bob_0":null}));
 await succeed(request(owner,"PATCH","/",resetPatch));
 const reset=await game.read("legacyAlice");assert.equal(reset.resetId,resetId);assert.equal(reset.resetPending,true);assert.equal(JSON.parse(reset.snapshot).world,null);
 await fail(request(owner,"PATCH",location,{revision:46,"progress/coins":999}));
 const completed=await game.completeReset("legacyAlice",reset);assert.equal(completed.revision,46);assert.equal(completed.resetId,resetId);assert.equal(completed.resetPending,undefined);
 assert.equal((await peer.write("legacyAlice",43,JSON.stringify(ranked))).conflict.resetId,resetId);
 assert.deepEqual(await game.write("legacyAlice",46,JSON.stringify({progress:{schemaVersion:1,coins:1,xp:0},world:null})),{revision:47});
 console.log("Realtime Database emulator: migrated through REST, partial save, conflicts, ownership, no invalid writes/list/delete.");
})().catch(error=>{console.error(error);process.exitCode=1;});
