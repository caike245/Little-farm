import {visitSceneIdentity} from "./farm-visit-sync.mjs?v=1";
import {createRealtimeFarmStore} from "./farm-realtime.mjs?v=mission-ranking-1";
import {rankRows} from "./farm-daily-ranking.mjs?v=mission-ranking-1";
/* Firebase Web app config is public by design. This is not a server credential.
   Firestore access is enforced by Firebase Authentication and firestore.rules. */
export const cloudConfigured=true;
// Enable only after the three new collections have their rules live.
export const visitsConfigured=true;
// The Meta app, OAuth redirect and Firebase Facebook provider must be verified first.
export const facebookConfigured=false;
const config={
  apiKey:"AIzaSyDEpb_IVLrRmSb89qSeAQQ8vW3o6yBO61U",
  databaseURL:"https://little-farm-26e7d-default-rtdb.firebaseio.com",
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
  const saves=createRealtimeFarmStore({url:config.databaseURL,user:()=>auth.currentUser,rankEnabled:true,
    readLegacy:async uid=>saveData(await dbSdk.getDocFromServer(ref(uid)))});
  const visitCard=uid=>dbSdk.doc(db,"farmVisitDirectory",uid);
  const visitMap=uid=>dbSdk.doc(db,"farmVisitScenes",uid);
  const currentUid=()=>{
    const uid=auth.currentUser?.uid;if(!uid)throw new Error("Sign in to visit farms");
    return uid;
  };
  const legacyRanks=new Map();
  async function legacyRank(field){
    if(legacyRanks.has(field))return legacyRanks.get(field);
    const key="littleFarm.frozenRanking.1."+field;
    try{
      const rows=JSON.parse(localStorage.getItem(key));
      if(Array.isArray(rows))return rows;
    }catch(_){}
    const job=(async()=>{
      const query=dbSdk.query(dbSdk.collection(db,"farmCasualRanks"),dbSdk.orderBy(field,"desc"),dbSdk.limit(50));
      const rows=(await dbSdk.getDocsFromServer(query)).docs.map(doc=>({id:doc.id,name:doc.data().name,score:doc.data()[field]}));
      try{localStorage.setItem(key,JSON.stringify(rows));}catch(_){}
      return rows;
    })();
    legacyRanks.set(field,job);
    try{return await job;}catch(error){legacyRanks.delete(field);throw error;}
  }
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
        const uid=currentUid();
        if(!["xp","coins","bestCombo","missionsCompleted"].includes(field))throw new Error("Unknown ranking");
        const [{wire,cutoff},legacy]=await Promise.all([saves.rank(uid),field==="missionsCompleted"?[]:legacyRank(field)]);
        if(uid!==currentUid())throw new Error("Account changed");
        return rankRows(wire,legacy,field,cutoff);
      },
      async publish(uid,{name,directory,scene}){
        if(uid!==currentUid())throw new Error("Account changed");
        if(!directory&&!scene)return;
        const sceneKey=scene?visitSceneIdentity(scene):null;
        // A reload or a second device must not rewrite identical public records.
        await dbSdk.runTransaction(db,async tx=>{
          const card=visitCard(uid),map=visitMap(uid);
          const [savedCard,savedMap]=await Promise.all([directory?tx.get(card):null,scene?tx.get(map):null]);
          if(uid!==currentUid())throw new Error("Account changed");
          if(directory&&saveData(savedCard)?.name!==name)tx.set(card,{name,updatedAt:dbSdk.serverTimestamp()});
          if(sceneKey!==null&&visitSceneIdentity(saveData(savedMap)?.scene)!==sceneKey)tx.set(map,{scene});
        });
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
    logout:()=>{saves.clear();return authSdk.signOut(auth);},
    read:saves.read,
    write:saves.write
  };
}
