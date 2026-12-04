const fs=require('node:fs'),a=require('node:assert/strict');
const {initializeTestEnvironment,assertSucceeds,assertFails}=require('@firebase/rules-unit-testing');
const {doc,collection,getDoc,getDocs,setDoc,deleteDoc,serverTimestamp,Timestamp}=require('firebase/firestore');
(async()=>{
if(!process.env.FIRESTORE_EMULATOR_HOST) throw new Error('Run this test against the Firestore emulator.');
const env=await initializeTestEnvironment({projectId:'demo-little-farm',firestore:{rules:fs.readFileSync('firestore.rules','utf8')}});
try{
 const own=env.authenticatedContext('alice',{firebase:{sign_in_provider:'google.com'}}).firestore();
 const other=env.authenticatedContext('bob',{firebase:{sign_in_provider:'google.com'}}).firestore();
 const password=env.authenticatedContext('alice',{firebase:{sign_in_provider:'password'}}).firestore();
 const guest=env.unauthenticatedContext().firestore();
 const ref=(db,uid='alice')=>doc(db,'farmSaves',uid);
 const entry=(revision,snapshot='{"farm":"test"}')=>({revision,snapshot,version:1,updatedAt:serverTimestamp()});
 a.equal((await assertSucceeds(getDoc(ref(own)))).exists(),false);
 await assertFails(setDoc(ref(own),entry(2)));
 await assertSucceeds(setDoc(ref(own),entry(1)));
 await assertSucceeds(setDoc(ref(own),entry(2)));
 a.equal((await assertSucceeds(getDoc(ref(own)))).data().revision,2);
 for(const db of [other,password,guest]){
  await assertFails(getDoc(ref(db)));await assertFails(setDoc(ref(db),entry(3)));
 }
 await assertFails(getDocs(collection(own,'farmSaves')));
 await assertFails(deleteDoc(ref(own)));
 await assertFails(setDoc(ref(own),{...entry(3),extra:true}));
 await assertFails(setDoc(ref(own),{...entry(3),updatedAt:Timestamp.fromMillis(1)}));
 await assertFails(setDoc(ref(own),entry(2)));
 await assertFails(setDoc(ref(own),entry(4)));
 await assertFails(setDoc(ref(own),entry(3,'é'.repeat(450001))));
 await assertSucceeds(setDoc(ref(other,'bob'),entry(1)));
 await assertFails(getDoc(ref(own,'bob')));
 console.log('Firestore emulator: ownership, Google-only, timestamps, revisions, UTF-8 size, no list/delete, authenticated isolation OK');
}finally{await env.cleanup()}
})().catch(e=>{console.error(e);process.exit(1)});
