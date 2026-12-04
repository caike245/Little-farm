/* Enable only after authorized domains and the production rules have been verified.
   This is a public web application configuration, not a service account. */
export const cloudConfigured=false;
// The Meta app, OAuth redirect and Firebase Facebook provider must be verified first.
export const facebookConfigured=false;
const config={
  apiKey:"", // To be filled with the restricted Web key for the new Firebase project.
  authDomain:"little-farm-a6160.firebaseapp.com",
  projectId:"little-farm-a6160",
  storageBucket:"little-farm-a6160.firebasestorage.app",
  messagingSenderId:"1072332644092",
  appId:"1:1072332644092:web:21db70700be73a11158179"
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
  return {
    user:()=>auth.currentUser,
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
