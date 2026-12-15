import {createRealtimeFarmStore} from "./farm-realtime.mjs?v=mission-ranking-1";
import {rankRows} from "./farm-daily-ranking.mjs?v=mission-ranking-1";
// Public Firebase configuration; the named app keeps guest credentials separate.
const config={
  apiKey:"AIzaSyDEpb_IVLrRmSb89qSeAQQ8vW3o6yBO61U",
  databaseURL:"https://little-farm-26e7d-default-rtdb.firebaseio.com",
  authDomain:"little-farm-26e7d.firebaseapp.com",
  projectId:"little-farm-26e7d",
  storageBucket:"little-farm-26e7d.firebasestorage.app",
  messagingSenderId:"385685859099",
  appId:"1:385685859099:web:359cf86a232956030381be"
};
const RANK_FIELDS=["xp","coins","bestCombo","missionsCompleted"];
function createLegacyRankReader(dbSdk,db){
  const legacyRanks=new Map();
  return async function legacyRank(field){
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
  };
}
let guestRankConnection;
async function initializeGuestFarmFirebase(){
  const [appSdk,authSdk,dbSdk]=await Promise.all([
    import("https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js"),
    import("https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js"),
    import("https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js")
  ]);
  // Separate Auth namespace from the ordinary account. Its save belongs only to the device-linked guest UID.
  const app=appSdk.initializeApp(config,"littlefarm-guest-ranking");
  const auth=authSdk.initializeAuth(app,{persistence:[authSdk.browserLocalPersistence,authSdk.inMemoryPersistence]});
  await auth.authStateReady();
  if(!auth.currentUser)await authSdk.signInAnonymously(auth);
  if(!auth.currentUser?.isAnonymous)throw new Error("Guest ranking identity is not anonymous");
  const saves=createRealtimeFarmStore({url:config.databaseURL,user:()=>auth.currentUser,rankEnabled:true,readLegacy:async()=>null});
  const db=dbSdk.getFirestore(app),legacyRank=createLegacyRankReader(dbSdk,db);
  async function read(uid){
    const user=auth.currentUser;
    if(!user?.isAnonymous)throw new Error("Guest visit session has ended");
    if(typeof uid!=="string"||uid.length<1||uid.length>128||uid.includes("/"))return null;
    // Read only the already-published display scene on an explicit visit.
    const published=await dbSdk.getDocFromServer(dbSdk.doc(db,"farmVisitScenes",uid));
    if(user!==auth.currentUser)throw new Error("Guest visit session changed");
    return published.exists()?published.data()?.scene||null:null;
  }
  async function rank(field){
    if(!RANK_FIELDS.includes(field))throw new Error("Unknown ranking");
    const user=auth.currentUser;
    if(!user?.isAnonymous)throw new Error("Guest ranking session has ended");
    const [{wire,cutoff},legacy]=await Promise.all([saves.rank(user.uid),field==="missionsCompleted"?[]:legacyRank(field)]);
    if(user!==auth.currentUser)throw new Error("Guest ranking session changed");
    return rankRows(wire,legacy,field,cutoff);
  }
  return Object.freeze({user:()=>auth.currentUser,read:saves.read,write:saves.write,visits:Object.freeze({rank,read})});
}
export async function connectGuestFarmFirebase(){
  if(!guestRankConnection)guestRankConnection=initializeGuestFarmFirebase().catch(error=>{
    guestRankConnection=undefined;
    throw error;
  });
  return guestRankConnection;
}
export async function readGuestFarmRanking(field){
  if(!RANK_FIELDS.includes(field))throw new Error("Unknown ranking");
  return (await connectGuestFarmFirebase()).visits.rank(field);
}
