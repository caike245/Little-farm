// Friendship invites are sent by the player and can only be accepted by their intended account.
const invitePattern=/^[A-Za-z0-9]{20}$/;
const emailPattern=/^[a-z0-9._%+-]+@(?:[a-z0-9-]+\.)+[a-z0-9-]+$/;
const week=7*24*60*60*1000;
const failure=code=>Object.assign(new Error(code),{code});
const emailKey=value=>typeof value==="string"?value.trim().toLowerCase():"";
function playerName(value){
  const name=typeof value==="string"?value.replace(/[\p{Cc}\p{Cf}]/gu,"").trim():"";
  return Array.from(name).slice(0,28).join("")||"Little Farm";
}
export function createFarmFriends({db,F,auth}){
  const account=()=>{
    const u=auth.currentUser;
    if(!u?.uid||u.emailVerified!==true||!u.email)throw failure("friends/sign-in");
    return u;
  };
  const entries=uid=>F.collection(db,"farmFriends",uid,"entries");
  const friend=(owner,uid)=>F.doc(entries(owner),uid);
  const inviteRef=id=>{
    if(typeof id!=="string"||!invitePattern.test(id))throw failure("friends/invite");
    return F.doc(db,"farmFriendInvites",id);
  };
  const denyUnknown=error=>{
    if(error?.code==="permission-denied")throw failure("friends/invite");
    throw error;
  };
  const readData=(snapshot,u,{used=false}={})=>{
    if(!snapshot.exists())throw failure("friends/invite");
    const invite=snapshot.data();
    const pending=invite.status==="pending",recipient=pending?invite.toEmail===emailKey(u.email):invite.toUid===u.uid;
    if(!recipient||invite.fromUid===u.uid)throw failure("friends/invite");
    if(!pending&&!(used&&invite.status==="accepted"))throw failure("friends/used");
    const expiresAt=(invite.createdAt?.toMillis()||0)+week;
    if(invite.status==="pending"&&expiresAt<=Date.now())throw failure("friends/expired");
    return {id:snapshot.id,fromUid:invite.fromUid,fromName:invite.fromName,expiresAt,status:invite.status};
  };
  return Object.freeze({
    async list(){
      const {uid}=account(),out=[];
      let cursor=null;
      do{
        const constraints=[F.orderBy(F.documentId()),F.limit(100)];
        if(cursor)constraints.push(F.startAfter(cursor));
        const batch=await F.getDocsFromServer(F.query(entries(uid),...constraints));
        if(auth.currentUser?.uid!==uid)throw failure("friends/sign-in");
        for(const entry of batch.docs){
          const saved=entry.data();
          out.push({uid:entry.id,name:saved.name,createdAt:saved.createdAt?.toMillis()||0});
        }
        cursor=batch.size===100?batch.docs.at(-1):null;
      }while(cursor);
      return out.sort((a,b)=>a.name.localeCompare(b.name)||a.uid.localeCompare(b.uid));
    },
    async createInvite(value,name){
      const u=account(),toEmail=emailKey(value);
      if(toEmail.length>254||!emailPattern.test(toEmail))throw failure("friends/email");
      if(toEmail===emailKey(u.email))throw failure("friends/self");
      const ref=F.doc(F.collection(db,"farmFriendInvites"));
      await F.setDoc(ref,{fromUid:u.uid,fromName:playerName(name),toEmail,status:"pending",createdAt:F.serverTimestamp()});
      return ref.id;
    },
    async readInvite(id){
      const u=account(),ref=inviteRef(id);
      try{
        const snap=await F.getDocFromServer(ref);
        if(auth.currentUser?.uid!==u.uid)throw failure("friends/sign-in");
        return readData(snap,u);
      }catch(error){denyUnknown(error);}
    },
    async acceptInvite(id,name){
      const u=account(),ref=inviteRef(id),toName=playerName(name);
      try{
        return await F.runTransaction(db,async tx=>{
          if(auth.currentUser?.uid!==u.uid)throw failure("friends/sign-in");
          const data=readData(await tx.get(ref),u,{used:true});
          const own=friend(u.uid,data.fromUid),other=friend(data.fromUid,u.uid);
          const prior=await tx.get(own);
          if(data.status!=="pending"){
            if(prior.exists())return {uid:data.fromUid,name:prior.data().name};
            throw failure("friends/used");
          }
          const createdAt=F.serverTimestamp();
          tx.update(ref,{status:"accepted",toUid:u.uid,toName,acceptedAt:createdAt,toEmail:F.deleteField()});
          if(!prior.exists()){
            tx.set(own,{name:data.fromName,createdAt,inviteId:id});
            tx.set(other,{name:toName,createdAt,inviteId:id});
          }
          return {uid:data.fromUid,name:prior.exists()?prior.data().name:data.fromName};
        });
      }catch(error){denyUnknown(error);}
    },
    async remove(uid){
      const u=account();
      if(typeof uid!=="string"||!uid||uid===u.uid||uid.includes("/"))throw failure("friends/invite");
      const batch=F.writeBatch(db);
      batch.delete(friend(u.uid,uid));
      batch.delete(friend(uid,u.uid));
      await batch.commit();
    }
  });
}
