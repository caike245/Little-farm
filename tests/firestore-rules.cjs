const fs=require('node:fs'),a=require('node:assert/strict');
const {initializeTestEnvironment,assertSucceeds,assertFails}=require('@firebase/rules-unit-testing');
const {doc,collection,getDoc,getDocs,setDoc,deleteDoc,serverTimestamp,query,limit,orderBy}=require('firebase/firestore');
(async()=>{
if(!process.env.FIRESTORE_EMULATOR_HOST) throw new Error('Run this test against the Firestore emulator.');
const env=await initializeTestEnvironment({projectId:'demo-little-farm',firestore:{rules:fs.readFileSync('firestore.rules','utf8')}});
try{
 const own=env.authenticatedContext('alice',{firebase:{sign_in_provider:'google.com'}}).firestore();
 const other=env.authenticatedContext('bob',{firebase:{sign_in_provider:'google.com'}}).firestore();
 const sameFacebook=env.authenticatedContext('alice',{firebase:{sign_in_provider:'facebook.com'}}).firestore();
 const otherFacebook=env.authenticatedContext('carol',{firebase:{sign_in_provider:'facebook.com'}}).firestore();
 const password=env.authenticatedContext('alice',{firebase:{sign_in_provider:'password'}}).firestore();
 const guest=env.unauthenticatedContext().firestore();
 const anonymous=env.authenticatedContext("alice",{firebase:{sign_in_provider:"anonymous"}}).firestore();
 const ref=(db,uid='alice')=>doc(db,'farmSaves',uid);
 const entry=(revision,snapshot='{"farm":"test"}')=>({revision,snapshot,version:1,updatedAt:serverTimestamp()});
 a.equal((await assertSucceeds(getDoc(ref(own)))).exists(),false);
 await assertFails(setDoc(ref(own),entry(1)));
 await env.withSecurityRulesDisabled(async context=>{
   await setDoc(ref(context.firestore()),entry(2));
 });
 a.equal((await assertSucceeds(getDoc(ref(own)))).data().revision,2);
 a.equal((await assertSucceeds(getDoc(ref(sameFacebook)))).data().revision,2);
 for(const db of [other,otherFacebook,password,guest,anonymous]){
  await assertFails(getDoc(ref(db)));await assertFails(setDoc(ref(db),entry(3)));
 }
 await assertFails(getDocs(collection(own,'farmSaves')));
 await assertFails(deleteDoc(ref(other)));
 await assertFails(setDoc(ref(own),entry(3)));
 await assertFails(setDoc(ref(other,'bob'),entry(1)));
 // The personal backup can never populate server-owned economy records.
 for(const [collection,id] of [['rankedFarms','alice'],['rankedProfiles','alice'],['wallets','alice']]){
  for(const db of [own,sameFacebook,other,guest]){
   await assertFails(setDoc(doc(db,collection,id),{coins:100,xp:100,items:[]}));
  }
 }
 const visit=(db,uid='alice')=>doc(db,'farmVisitDirectory',uid);
 const scene=(db,uid='alice')=>doc(db,'farmVisitScenes',uid);
 const ranking=(db,uid='alice')=>doc(db,'farmCasualRanks',uid);
 const card={name:"Farm 0001",updatedAt:serverTimestamp()};
 const map={scene:'{"v":1,"objects":[]}'};
 const score={...card,coins:17,xp:50};
 await assertSucceeds(setDoc(scene(own),map));
 await assertFails(getDoc(scene(other)));
 await assertFails(getDoc(scene(anonymous)));
 await assertSucceeds(setDoc(visit(own),card));
 await assertFails(setDoc(ranking(own),score));
 await env.withSecurityRulesDisabled(async ctx=>setDoc(ranking(ctx.firestore()),score));
 await assertSucceeds(getDoc(scene(other)));
 await assertSucceeds(getDocs(query(collection(other,'farmVisitDirectory'),limit(12))));
 await assertSucceeds(getDocs(query(collection(other,'farmCasualRanks'),limit(50))));
 await assertFails(getDocs(collection(other,'farmVisitDirectory')));
 await assertFails(getDocs(query(collection(other,'farmCasualRanks'),limit(51))));
 for(const target of [visit,scene,ranking]){
  await assertFails(getDoc(target(guest)));
  await assertFails(setDoc(target(other),target===visit?card:target===scene?map:score));
 }
 await assertFails(setDoc(visit(own),{...card,email:'private@example.invalid'}));
 await assertFails(setDoc(scene(own),{...map,coins:2}));
 await assertFails(setDoc(ranking(own),{...score,items:[]}));
 await assertFails(setDoc(ranking(own),{...score,xp:-1}));
 // Rank new records numerically, exclude older accounts without a record and preserve owner-only writes.
 const combos=query(collection(other,'farmCasualRanks'),orderBy('bestCombo','desc'),limit(50));
 a.equal((await assertSucceeds(getDocs(combos))).size,0);
 await env.withSecurityRulesDisabled(async ctx=>{
  const admin=ctx.firestore();
  await setDoc(ranking(admin),{...score,bestCombo:31});
  await setDoc(ranking(admin,'bob'),{...score,bestCombo:9});
  await setDoc(ranking(admin,'carol'),score);
 });
 a.deepEqual((await assertSucceeds(getDocs(combos))).docs.map(d=>[d.id,d.data().bestCombo]),[['alice',31],['bob',9]]);
 for(const bestCombo of [0,1,-2,2.5,'32',9007199254740992]){
  await assertFails(setDoc(ranking(own),{...score,bestCombo}));
 }
 await assertFails(setDoc(ranking(other),{...score,bestCombo:33}));
 await assertFails(getDocs(query(collection(guest,'farmCasualRanks'),orderBy('bestCombo','desc'),limit(50))));
 const guestRanks=query(collection(anonymous,'farmCasualRanks'),orderBy('bestCombo','desc'),limit(50));
 a.equal((await assertSucceeds(getDocs(guestRanks))).size,2);
 await assertFails(getDocs(collection(anonymous,'farmCasualRanks')));
 await assertFails(getDocs(query(collection(anonymous,'farmCasualRanks'),limit(51))));
 a.equal((await assertSucceeds(getDoc(scene(anonymous)))).data().scene,map.scene);
 await assertFails(getDocs(collection(anonymous,'farmVisitScenes')));
 await assertFails(setDoc(scene(anonymous),map));await assertFails(deleteDoc(scene(anonymous)));
 for(const target of [visit,ranking,ref]){
  await assertFails(getDoc(target(anonymous)));await assertFails(setDoc(target(anonymous),score));await assertFails(deleteDoc(target(anonymous)));
 }
 const mark=db=>doc(db,"farmResetReceipts","alice");
 await assertFails(setDoc(mark(other),{resetId:"12345678-1234-4234-a123-123456789abc",at:serverTimestamp()}));
 await assertSucceeds(setDoc(mark(own),{resetId:"12345678-1234-4234-a123-123456789abc",at:serverTimestamp()}));
 await assertFails(getDoc(mark(other)));
 for(const target of [visit,scene,ranking,ref]){await assertFails(deleteDoc(target(other)));await assertSucceeds(deleteDoc(target(own)));}
 a.equal((await getDoc(ref(own))).exists(),false);
 a.equal((await getDoc(visit(own))).exists(),false);
 await assertFails(getDoc(ref(other)));
 await assertFails(getDoc(scene(anonymous)));
 console.log('Firestore emulator: Google and Facebook same-UID access, isolation, legacy saves read-only, no list/delete OK');
}finally{await env.cleanup()}
})().catch(e=>{console.error(e);process.exit(1)});
