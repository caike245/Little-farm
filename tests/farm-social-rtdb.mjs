import assert from "node:assert/strict";
import {createFarmSocialRtdb,normalizeFarmSocialName} from "../src/farm-social-rtdb.mjs";

assert.equal(normalizeFarmSocialName("  Vó  LÚCIA  "),"vo lucia");
assert.equal(normalizeFarmSocialName("Ａｋｉ"),"aki");

const url=process.env.FARM_TEST_RTDB;
if(!url){
  let current={uid:"one",getIdToken:async()=>"test"};
  let calls=[];
  const adapter=createFarmSocialRtdb({url:"https://example.test",user:()=>current,random:()=>0.9,
    fetcher:async(target,opts)=>{
      calls.push([target,opts]);
      return new Response(JSON.stringify(target.pathname.endsWith("/v1.json")?{
        one:{uid:"one",name:"Self"},two:{uid:"two",name:"Vó Lúcia"}
      }:null));
    }});
  assert.deepEqual(await adapter.searchPlayers(" Vó L ",{limit:1}),[{uid:"two",name:"Vó Lúcia"}]);
  assert.equal(calls[0][0].searchParams.get("startAt"),'"vo l"');
  assert.equal(calls[0][0].searchParams.get("limitToFirst"),"32");
  assert.deepEqual(await adapter.suggestPlayers({limit:1}),[{uid:"two",name:"Vó Lúcia"}]);
  const beforePublish=calls.length;
  await Promise.all([adapter.publishPlayer("First"),adapter.publishPlayer("First")]);
  assert.equal(calls.length-beforePublish,2,"menu and login share one publication");
  const count=calls.length;
  await adapter.publishPlayer("First");
  assert.equal(calls.length,count);
  await assert.rejects(adapter.publishPlayer("a@b.com"),/Invalid player name/);
  current={uid:"other"};
  await assert.rejects(adapter.listFriends(),/Account changed/);
  console.log("Farm social transport: normalization, indexed bounds, self exclusion, deduplicated publish and account isolation passed.");
}else{
  assert.match(url,/^http:\/\/(?:localhost|127\.0\.0\.1):\d+$/);
  const project=process.env.FARM_TEST_PROJECT||"demo-little-farm-social";
  const ns=project+"-default-rtdb";
  const b=obj=>Buffer.from(JSON.stringify(obj)).toString("base64url");
  const nonce=Date.now().toString(36);
  function account(suffix,provider="anonymous"){
    const uid="social-"+nonce+"-"+suffix;
    const now=Math.floor(Date.now()/1000);
    const token=b({alg:"none",typ:"JWT"})+"."+b({aud:project,iss:"https://securetoken.google.com/"+project,sub:uid,user_id:uid,iat:now,exp:now+3600,firebase:{sign_in_provider:provider}})+".";
    return {uid,getIdToken:async()=>token};
  }
  const alice=account("a","google.com"),bob=account("b"),clara=account("c");
  const dbFetch=(u,options)=>{u.searchParams.set("ns",ns);return fetch(u,options);};
  const connect=user=>createFarmSocialRtdb({url,user:()=>user,fetcher:dbFetch,random:()=>0.95});
  const A=connect(alice),B=connect(bob),C=connect(clara);
  async function raw(user,path,method="GET",body){
    const target=new URL(path+".json",url);
    if(user)target.searchParams.set("auth",await user.getIdToken());
    return dbFetch(target,{method,...(body===undefined?{}:{headers:{"Content-Type":"application/json"},body:JSON.stringify(body)})});
  }
  const directory="/farmSocialDirectory/v1",friends="/farmSocialFriends/v1",reqs="/farmSocialRequests/v1";
  await A.publishPlayer("Álícia "+nonce);
  await B.publishPlayer("Bôb "+nonce);
  await C.publishPlayer("Clara "+nonce);
  assert.deepEqual(await A.searchPlayers("bob "+nonce),[{uid:bob.uid,name:"Bôb "+nonce}]);
  assert.deepEqual((await B.suggestPlayers()).map(row=>row.uid).sort(),[alice.uid,clara.uid].sort());
  assert.equal((await raw(alice,directory)).ok,false,"no unbounded directory listing");
  assert.equal((await raw(null,directory+"/"+bob.uid)).ok,false,"no unauthenticated profiles");
  assert.equal((await raw(alice,directory+"/"+bob.uid,"PATCH",{name:"hijack"})).ok,false,"no foreign directory writes");
  assert.equal((await raw(alice,directory+"/"+alice.uid,"PATCH",{email:"private@example.test"})).ok,false,"no extra directory fields");
  await A.sendRequest(bob.uid);
  assert.deepEqual(await B.listIncoming(),[{uid:alice.uid,name:"Álícia "+nonce}]);
  const invitePath=reqs+"/"+bob.uid+"/"+alice.uid;
  const recorded=await raw(bob,invitePath);
  assert.ok(recorded.ok);
  assert.ok(Math.abs((await recorded.json()).createdAt-Date.now())<30000);
  assert.equal((await raw(clara,invitePath)).ok,false);
  const expiredPath=reqs+"/"+alice.uid+"/"+clara.uid;
  assert.ok((await fetch(url+expiredPath+".json?ns="+ns,{method:"PUT",headers:{authorization:"Bearer owner","content-type":"application/json"},body:JSON.stringify({uid:clara.uid,name:"Clara "+nonce,createdAt:Date.now()-8*86400000})})).ok);
  assert.equal((await A.listIncoming()).some(row=>row.uid===clara.uid),false);
  await assert.rejects(A.acceptRequest(clara.uid),/Farm social request failed/);
  await A.declineRequest(clara.uid);
  assert.equal((await raw(clara,reqs+"/"+bob.uid+"/"+alice.uid,"DELETE")).ok,false,"no third party request changes");
  await assert.rejects(C.acceptRequest(alice.uid),/Farm social request failed/);
  assert.equal((await raw(bob,friends+"/"+bob.uid+"/"+alice.uid,"PUT",{uid:alice.uid,name:"Álícia "+nonce})).ok,false,"no unilateral acceptance");
  await B.acceptRequest(alice.uid);
  assert.deepEqual(await A.listFriends(),[{uid:bob.uid,name:"Bôb "+nonce}]);
  assert.deepEqual(await B.listFriends(),[{uid:alice.uid,name:"Álícia "+nonce}]);
  assert.deepEqual(await B.listIncoming(),[]);
  assert.equal((await raw(clara,friends+"/"+bob.uid+"/"+alice.uid)).ok,false,"no third party relationship read");
  assert.equal((await raw(alice,friends+"/"+bob.uid+"/"+alice.uid,"DELETE")).ok,false,"no unilateral removal");
  await A.removeFriend(bob.uid);
  assert.deepEqual(await A.listFriends(),[]);
  assert.deepEqual(await B.listFriends(),[]);
  await B.sendRequest(alice.uid);await A.declineRequest(bob.uid);
  assert.deepEqual(await A.listIncoming(),[]);
  for(const actor of [alice,bob,clara])assert.ok((await raw(actor,directory+"/"+actor.uid,"DELETE")).ok);
  console.log("RTDB emulator: artist-name search, guest suggestions, private invites, reciprocal accept/delete, actor isolation and public field validation passed.");
}
