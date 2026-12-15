const assert=require("node:assert/strict");
const {initializeApp,deleteApp}=require("firebase/app");
const R=require("firebase/database");
const {createMockUserToken}=require("@firebase/util");
const {initializeTestEnvironment}=require("@firebase/rules-unit-testing");
const project="demo-little-farm",ns=project+"-default-rtdb";
(async()=>{
 const emulator=process.env.FIREBASE_DATABASE_EMULATOR_HOST;
 if(!/^127\.0\.0\.1:\d+$|^localhost:\d+$/.test(emulator||""))throw Error("Use the local Realtime Database emulator.");
 const [host,port]=emulator.split(":");
 const {createFarmHarvestHelp}=await import("../src/farm-harvest-help-store.mjs");
 const environment=await initializeTestEnvironment({projectId:project,database:{host,port:Number(port)}});
 const admin=(path,value)=>environment.withSecurityRulesDisabled(ctx=>ctx.database("https://"+ns+".firebaseio.com").ref(path).set(value));
 const apps=[],stops=[];
 const seed=Date.now().toString(36);
 const auth=(uid,provider,verified)=>({sub:uid,email:uid+"@example.invalid",email_verified:verified,firebase:{sign_in_provider:provider}});
 const player=(tag,provider="google.com",verified=true)=>{
  const uid=tag+seed,claims=auth(uid,provider,verified);
  const app=initializeApp({projectId:project,databaseURL:"https://"+ns+".firebaseio.com"},uid);
  apps.push(app);
  const db=R.getDatabase(app);
  R.connectDatabaseEmulator(db,host,Number(port),{mockUserToken:claims});
  return {uid,db,token:createMockUserToken(claims,project),api:createFarmHarvestHelp({db,R,auth:{currentUser:{uid,email:claims.email,emailVerified:verified}}})};
 };
 const alice=player("owner"),bob=player("helper","facebook.com"),stranger=player("stranger"),guest=player("guest","anonymous");
 const job=(key)=>"farmHarvestHelp/v1/"+alice.uid+"/"+key;
 const reward=(uid,id)=>"farmHarvestRewards/v1/"+uid+(id?"/"+id:"");
 const rest=(path,method,token,body,query={})=>{
  const url=new URL("http://"+emulator+"/"+path+".json");
  url.searchParams.set("ns",ns);if(token)url.searchParams.set("auth",token);
  for(const [name,value] of Object.entries(query))url.searchParams.set(name,JSON.stringify(value));
  return fetch(url,{method,signal:AbortSignal.timeout(4000),...(body==null?{}:{headers:{"Content-Type":"application/json"},body:JSON.stringify(body)})});
 };
 const ok=async result=>{const result2=await result;assert.ok(result2.ok,result2.status+" "+await result2.clone().text());return result2.json();};
 const denied=async result=>{const result2=await result;assert.ok([401,403].includes(result2.status),result2.status+" "+await result2.text());};
 const clock={".sv":"timestamp"};
 try{
  await admin("farmSocialFriends/v1",{[alice.uid]:{[bob.uid]:true},[bob.uid]:{[alice.uid]:true}});
  const key="soil_cycle_"+seed;
  const callbacks={owner:null,helper:null},errors=[];
  stops.push(alice.api.watch(value=>{callbacks.owner=value;},e=>errors.push(e)),bob.api.watch(value=>{callbacks.helper=value;},e=>errors.push(e)));
  const until=async(check,message)=>{
   for(let i=0;i<200;i++){if(check())return;await new Promise(resolve=>setTimeout(resolve,25));}
   throw Error(message+" "+JSON.stringify(errors.map(e=>e.message)));
  };
  await until(()=>callbacks.owner&&callbacks.helper,"Initial listeners did not resolve");
  assert.deepEqual(callbacks.owner.pending,[]);
  await assert.rejects(stranger.api.request(alice.uid,key,"carrot"),{code:"harvest-help/unavailable"});
  await assert.rejects(guest.api.request(alice.uid,key,"carrot"),{code:"harvest-help/unavailable"});
  await assert.rejects(bob.api.request(alice.uid,"bad","carrot"),{code:"harvest-help/invalid"});
  const newJob=await bob.api.request(alice.uid,key,"carrot");
  assert.deepEqual(newJob,{key,crop:"carrot",helperUid:bob.uid});
  await until(()=>callbacks.owner.pending[0]?.key===key,"Owner did not observe request");
  await assert.rejects(bob.api.request(alice.uid,key,"carrot"),{code:"harvest-help/unavailable"});
  await denied(rest(job(key),"GET",stranger.token));
  await denied(rest(job(key),"PATCH",bob.token,{crop:"turnip"}));
  await denied(rest("farmHarvestHelp/v1/"+alice.uid,"GET",bob.token,null,{orderBy:"status",equalTo:"pending",limitToFirst:30}));
  await denied(rest("farmHarvestHelp/v1/"+alice.uid,"GET",alice.token,null,{orderBy:"status",equalTo:"pending",limitToFirst:31}));
  await denied(rest("farmHarvestHelp/v1/"+alice.uid,"GET",alice.token));
  assert.equal((await ok(rest(job(key),"GET",bob.token))).status,"pending");
  const fakeReceipt="notARealReceiptId123";
  await denied(rest(job(key),"PATCH",alice.token,{status:"granted",finishedAt:clock,receiptId:fakeReceipt}));
  await denied(rest(reward(bob.uid,fakeReceipt),"PUT",alice.token,{ownerUid:alice.uid,key,crop:"carrot",quantity:1,createdAt:clock}));
  const pathBad={
   [job(key)+"/status"]:"granted",[job(key)+"/finishedAt"]:clock,[job(key)+"/receiptId"]:fakeReceipt,
   [reward(bob.uid,fakeReceipt)]:{ownerUid:alice.uid,key,crop:"carrot",quantity:2,createdAt:clock}
  };
  await denied(rest("","PATCH",alice.token,pathBad));
  const parallel=await Promise.all([alice.api.finish(newJob,{reward:true}),alice.api.finish(newJob,{reward:true})]);
  assert.deepEqual(parallel,[{key,rewarded:true},{key,rewarded:true}]);
  await until(()=>callbacks.helper.rewards[0]?.key===key,"Helper did not receive a receipt");
  let rewards=await bob.api.rewards();
  assert.equal(rewards.length,1);
  assert.deepEqual(await bob.api.reward(rewards[0].id),rewards[0]);
  const expiredReceipt="expiredReceipt_12345";
  const expiredData={ownerUid:alice.uid,key,crop:"carrot",quantity:1,createdAt:Date.now()-8*86400000};
  await admin(reward(bob.uid,expiredReceipt),expiredData);
  await assert.rejects(bob.api.reward(expiredReceipt),{code:"expired"});
  assert.ok((await bob.api.rewards()).some(x=>x.id===expiredReceipt),"expired rows remain visible only for private cleanup");
  await bob.api.consume([expiredReceipt]);
  assert.deepEqual(rewards.map(({ownerUid,key,crop})=>({ownerUid,key,crop})),[{ownerUid:alice.uid,key,crop:"carrot"}]);
  await denied(rest(reward(bob.uid,rewards[0].id),"DELETE",alice.token));
  await denied(rest(reward(bob.uid,rewards[0].id),"GET",stranger.token));
  await bob.api.consume([rewards[0].id,rewards[0].id]);
  await until(()=>callbacks.helper.rewards.length===0,"Receipt watcher did not observe consume");
  await bob.api.consume([rewards[0].id]);
  assert.deepEqual(await bob.api.rewards(),[]);
  assert.deepEqual(await alice.api.pending(),[]);
  await denied(rest(job(key),"DELETE",alice.token));
  assert.deepEqual(await alice.api.finish(newJob,{reward:true}),{key,rewarded:true});
  assert.deepEqual(await bob.api.rewards(),[]);
  const skippedKey=key+"_skipped";
  await bob.api.request(alice.uid,skippedKey,"carrot");
  assert.deepEqual(await alice.api.finish({key:skippedKey},{reward:false}),{key:skippedKey,rewarded:false});
  assert.deepEqual(await bob.api.rewards(),[]);
  const expiredKey=key+"_expired";
  await admin(job(expiredKey),{helperUid:bob.uid,crop:"carrot",createdAt:Date.now()-8*86400000,status:"pending"});
  await until(()=>callbacks.owner.pending.some(x=>x.key===expiredKey&&x.expired),"Expired request not observed");
  assert.equal((await alice.api.pending()).find(x=>x.key===expiredKey)?.expired,true);
  assert.deepEqual(await alice.api.finish({key:expiredKey},{reward:true}),{key:expiredKey,rewarded:false});
  assert.deepEqual(await bob.api.rewards(),[]);
  assert.deepEqual(errors,[]);
  await until(()=>callbacks.owner.pending.length===0,"Skip not observed");
  stops.forEach(stop=>stop());
  await bob.api.request(alice.uid,key+"_after_cancel","carrot");
  assert.deepEqual(callbacks.owner.pending,[]);
  console.log("Realtime harvest help: friend gate, bounded private queries, two listeners, atomic one-unit receipt, concurrent/idempotent owner reconciliation, expiry, and private consumption.");
 }finally{
  stops.forEach(stop=>stop());
  await Promise.all(apps.map(app=>deleteApp(app)));
  await environment.cleanup();
 }
})().catch(error=>{console.error(error);process.exitCode=1;});
