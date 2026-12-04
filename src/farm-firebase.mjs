/* Firebase Web app config is public by design. This is not a server credential.
   Firestore access is enforced by Firebase Authentication and firestore.rules. */
export const cloudConfigured=true;
// Enable only after the three new collections have their rules live.
export const visitsConfigured=true;
// The Meta app, OAuth redirect and Firebase Facebook provider must be verified first.
export const facebookConfigured=false;
const config={
  apiKey:"AIzaSyDEpb_IVLrRmSb89qSeAQQ8vW3o6yBO61U",
  authDomain:"little-farm-26e7d.firebaseapp.com",
  projectId:"little-farm-26e7d",
  storageBucket:"little-farm-26e7d.firebasestorage.app",
  messagingSenderId:"385685859099",
  appId:"1:385685859099:web:359cf86a232956030381be"
};
export async function connectFarmFirebase(){
  if(!config.apiKey)throw new Error("Firebase Web configuration is missing.");
  const [appSdk,authSdk,dbSdk]=await Promise.all([
    import("https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js"),
    import("https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js"),
    import("https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js")
  ]);
  const app=appSdk.initializeApp(config),auth=authSdk.getAuth(app),db=dbSdk.getFirestore(app);
  const google=new authSdk.GoogleAuthProvider();
  google.setCustomParameters({prompt:"select_account"});
  const facebook=facebookConfigured?new authSdk.FacebookAuthProvider():null;
  const providers={google,facebook};
  const ref=uid=>dbSdk.doc(db,"farmSaves",uid);
  const saveData=doc=>doc.exists()?doc.data():null;
  const visitCard=uid=>dbSdk.doc(db,"farmVisitDirectory",uid);
  const visitMap=uid=>dbSdk.doc(db,"farmVisitScenes",uid);
  const currentUid=()=>{
    const uid=auth.currentUser?.uid;if(!uid)throw new Error("Sign in to visit farms");
    return uid;
  };
  return {
    user:()=>auth.currentUser,
    visits:Object.freeze({
      async list(){
        currentUid();
        const query=dbSdk.query(dbSdk.collection(db,"farmVisitDirectory"),dbSdk.orderBy("updatedAt","desc"),dbSdk.limit(12));
        return (await dbSdk.getDocsFromServer(query)).docs.map(doc=>({id:doc.id,name:doc.data().name}));
      },
      async read(uid){currentUid();return saveData(await dbSdk.getDocFromServer(visitMap(uid)))?.scene||null;},
      async rank(field){
        currentUid();
        if(field!=="xp"&&field!=="coins"&&field!=="bestCombo")throw new Error("Unknown ranking");
        const query=dbSdk.query(dbSdk.collection(db,"farmCasualRanks"),dbSdk.orderBy(field,"desc"),dbSdk.limit(50));
        return (await dbSdk.getDocsFromServer(query)).docs.map(doc=>({id:doc.id,name:doc.data().name,score:doc.data()[field]}));
      },
      async publish(uid,{name,scene,rank}){
        if(uid!==currentUid())throw new Error("Account changed");
        const batch=dbSdk.writeBatch(db),updatedAt=dbSdk.serverTimestamp();
        if(scene){
          batch.set(visitCard(uid),{name,updatedAt});
          batch.set(visitMap(uid),{scene});
        }
        if(rank)batch.set(dbSdk.doc(db,"farmCasualRanks",uid),{name,...rank,updatedAt});
        await batch.commit();
      }
    }),
    watch:(next,error)=>authSdk.onAuthStateChanged(auth,next,error),
    login:(id="google")=>{
      if(!Object.hasOwn(providers,id)||!providers[id])return Promise.reject(Object.assign(new Error("Provider unavailable"),{code:"auth/operation-not-allowed"}));
      return authSdk.signInWithPopup(auth,providers[id]);
    },
    linkFacebook:user=>{
      if(!facebook||!user||auth.currentUser?.uid!==user.uid)return Promise.reject(Object.assign(new Error("Facebook linking unavailable"),{code:"auth/operation-not-allowed"}));
      return authSdk.linkWithPopup(user,facebook);
    },
    logout:()=>authSdk.signOut(auth),
    read:async uid=>saveData(await dbSdk.getDocFromServer(ref(uid))),
    write:(uid,expected,snapshot)=>dbSdk.runTransaction(db,async tx=>{
      const dest=ref(uid),remote=saveData(await tx.get(dest));
      if(remote&&remote.version!==1)return {conflict:remote};
      if(remote?.snapshot===snapshot)return {revision:remote.revision};
      if((remote?.revision||0)!==expected)return {conflict:remote};
      const revision=expected+1;
      tx.set(dest,{version:1,revision,snapshot,updatedAt:dbSdk.serverTimestamp()});
      return {revision};
    })
  };
}
