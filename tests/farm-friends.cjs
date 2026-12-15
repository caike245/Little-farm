const fs=require("node:fs"),assert=require("node:assert/strict");
const {initializeTestEnvironment,assertSucceeds,assertFails}=require("@firebase/rules-unit-testing");
const F=require("firebase/firestore");
(async()=>{
 if(!process.env.FIRESTORE_EMULATOR_HOST)throw Error("Use the local Firestore emulator.");
 const {createFarmFriends}=await import("../src/farm-friends.mjs");
 const env=await initializeTestEnvironment({projectId:"demo-little-farm-friends",firestore:{rules:fs.readFileSync("firestore.rules","utf8")}});
 try{
  const seed=Date.now().toString(36);
  const player=(tag,{verified=true,provider="google.com",accountEmail=tag+"@example.invalid"}={})=>{
   const uid=tag+seed,email=accountEmail;
   const db=env.authenticatedContext(uid,{email,email_verified:verified,firebase:{sign_in_provider:provider}}).firestore();
   return {uid,db,email,api:createFarmFriends({db,F,auth:{currentUser:{uid,email,emailVerified:verified}}})};
  };
  const alice=player("alice"),bob=player("bob",{accountEmail:"BoB@example.invalid"}),stranger=player("stranger");
  const guest=player("guest",{provider:"anonymous"}),unverified=player("unverified",{verified:false,accountEmail:"bob@example.invalid"});
  const invite=(player,id)=>F.doc(player.db,"farmFriendInvites",id);
  const entry=(player,owner,friend)=>F.doc(player.db,"farmFriends",owner,"entries",friend);
  await assert.rejects(alice.api.createInvite(" ALICE@EXAMPLE.INVALID ","Alice"),{code:"friends/self"});
  await assert.rejects(alice.api.createInvite("bad","Alice"),{code:"friends/email"});
  await assert.rejects(unverified.api.createInvite(alice.email,"Unverified"),{code:"friends/sign-in"});
  const id=await alice.api.createInvite(" BOB@Example.Invalid ","Alice");
  assert.match(id,/^[A-Za-z0-9]{20}$/);
  const snapshot=await bob.api.readInvite(id);
  assert.deepEqual(Object.keys(snapshot).sort(),["expiresAt","fromName","fromUid","id","status"]);
  assert.equal(snapshot.fromName,"Alice");
  assert.equal(snapshot.fromUid,alice.uid);
  assert.equal(snapshot.status,"pending");
  await assert.rejects(stranger.api.readInvite(id),{code:"friends/invite"});
  await assert.rejects(unverified.api.readInvite(id),{code:"friends/sign-in"});
  await assertFails(F.getDoc(invite(guest,id)));
  await assertFails(F.getDocs(F.collection(bob.db,"farmFriendInvites")));
  await assertFails(F.updateDoc(invite(alice,id),{toEmail:stranger.email}));
  assert.deepEqual(await alice.api.list(),[]);
  await assertFails(F.setDoc(entry(bob,bob.uid,alice.uid),{name:"Alice",createdAt:F.serverTimestamp(),inviteId:id}));
  const partial=F.writeBatch(bob.db);
  partial.update(invite(bob,id),{status:"accepted",toName:"Bob",toUid:bob.uid,acceptedAt:F.serverTimestamp(),toEmail:F.deleteField()});
  partial.set(entry(bob,bob.uid,alice.uid),{name:"Alice",createdAt:F.serverTimestamp(),inviteId:id});
  await assertFails(partial.commit());
  const accepted=await bob.api.acceptInvite(id,"Bob");
  assert.deepEqual(accepted,{uid:alice.uid,name:"Alice"});
  assert.deepEqual((await bob.api.list()).map(({uid,name})=>[uid,name]),[[alice.uid,"Alice"]]);
  assert.deepEqual((await alice.api.list()).map(({uid,name})=>[uid,name]),[[bob.uid,"Bob"]]);
  assert.deepEqual((await bob.api.acceptInvite(id,"Bob")),accepted);
  await assert.rejects(bob.api.readInvite(id),{code:"friends/used"});
  assert.equal((await assertSucceeds(F.getDoc(invite(bob,id)))).data().toEmail,undefined,"consumed invite no longer stores the address");
  const duplicate=await alice.api.createInvite("BOB@EXAMPLE.INVALID","Alice");
  assert.deepEqual(await bob.api.acceptInvite(duplicate,"Bob"),accepted);
  await assert.rejects(bob.api.readInvite(duplicate),{code:"friends/used"});
  await assertFails(F.getDoc(entry(stranger,alice.uid,bob.uid)));
  await assertFails(F.getDocs(F.query(F.collection(bob.db,"farmFriends",alice.uid,"entries"),F.limit(100))));
  await assertFails(F.deleteDoc(entry(alice,alice.uid,bob.uid)));
  await assertFails(F.updateDoc(entry(alice,alice.uid,bob.uid),{name:"Forged"}));
  await bob.api.remove(alice.uid);
  assert.deepEqual(await alice.api.list(),[]);
  assert.deepEqual(await bob.api.list(),[]);
  await assert.rejects(bob.api.acceptInvite(id,"Bob"),{code:"friends/used"});
  await assert.rejects(bob.api.acceptInvite(duplicate,"Bob"),{code:"friends/used"});
  const expired="ExpiredInvite"+seed.slice(-7).padEnd(7,"A");
  await env.withSecurityRulesDisabled(async admin=>F.setDoc(F.doc(admin.firestore(),"farmFriendInvites",expired),{
   fromUid:alice.uid,fromName:"Alice",toEmail:bob.email.toLowerCase(),status:"pending",
   createdAt:F.Timestamp.fromMillis(Date.now()-8*86400000)
  }));
  await assert.rejects(bob.api.readInvite(expired),{code:"friends/expired"});
  await assert.rejects(bob.api.acceptInvite(expired,"Bob"),{code:"friends/expired"});
  await assertSucceeds(F.getDoc(invite(alice,expired)));
  await assertSucceeds(F.deleteDoc(invite(alice,expired)));
  console.log("Friendship emulator: recipient binding, privacy, expiry, reciprocal atomic acceptance/removal, replay blocked.");
 }finally{await env.cleanup();}
})().catch(error=>{console.error(error);process.exitCode=1;});
