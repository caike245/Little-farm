// Private RTDB mailboxes for cooperative harvesting. They never access farm saves.
const keyPattern=/^[A-Za-z0-9_-]{12,96}$/;
const cropPattern=/^[a-z][a-z0-9-]{0,31}$/;
const receiptPattern=/^[A-Za-z0-9_-]{20}$/;
export const harvestMailLifetime=7*86400000;
const freshness=harvestMailLifetime,maxPage=30;
const failure=code=>Object.assign(new Error(code),{code});
const safeUid=uid=>typeof uid==="string"&&uid.length>0&&uid.length<=128&&!/[.$#[\]/\x00-\x1f\x7f]/.test(uid);
const toMillis=value=>Number.isSafeInteger(value)?value:0;
const requests=uid=>"farmHarvestHelp/v1/"+uid;
const receipts=uid=>"farmHarvestRewards/v1/"+uid;
const permission=error=>/permission.?denied/i.test((error?.code||"")+" "+(error?.message||""));
export function createFarmHarvestHelp({db,R,auth}){
  const account=()=>{
    const u=auth.currentUser;
    if(!safeUid(u?.uid)||u.emailVerified!==true||!u.email)throw failure("harvest-help/sign-in");
    return u;
  };
  const isCurrent=uid=>auth.currentUser?.uid===uid;
  const ref=path=>R.ref(db,path);
  const pendingQuery=uid=>R.query(ref(requests(uid)),R.orderByChild("status"),R.equalTo("pending"),R.limitToFirst(maxPage));
  const rewardsQuery=uid=>R.query(ref(receipts(uid)),R.orderByKey(),R.limitToFirst(maxPage));
  const unpackPending=snapshot=>{
    const rows=[];snapshot.forEach(child=>{
      const data=child.val(),createdAt=toMillis(data.createdAt);
      rows.push({key:child.key,crop:data.crop,helperUid:data.helperUid,createdAt,expired:createdAt+freshness<=Date.now()});
    });return rows;
  };
  const unpackReward=(id,data)=>({id,crop:data.crop,ownerUid:data.ownerUid,key:data.key,createdAt:toMillis(data.createdAt)});
  const unpackRewards=snapshot=>{
    const rows=[];snapshot.forEach(child=>{
      const data=child.val();
      if(data?.quantity===1&&receiptPattern.test(child.key))rows.push(unpackReward(child.key,data));
    });return rows;
  };
  return Object.freeze({
    async request(ownerUid,key,crop){
      const {uid}=account();
      if(!safeUid(ownerUid)||ownerUid===uid||typeof key!=="string"||!keyPattern.test(key)
        ||typeof crop!=="string"||!cropPattern.test(crop))throw failure("harvest-help/invalid");
      try{
        await R.set(ref(requests(ownerUid)+"/"+key),{helperUid:uid,crop,status:"pending",createdAt:R.serverTimestamp()});
      }catch(error){
        if(permission(error))throw failure("harvest-help/unavailable");
        throw error;
      }
      return {key,crop,helperUid:uid};
    },
    async pending(){
      const {uid}=account(),snapshot=await R.get(pendingQuery(uid));
      if(!isCurrent(uid))throw failure("harvest-help/sign-in");
      return unpackPending(snapshot);
    },
    async finish(job,{reward=true}={}){
      const {uid}=account(),key=job?.key;
      if(typeof key!=="string"||!keyPattern.test(key))throw failure("harvest-help/invalid");
      const path=requests(uid)+"/"+key;
      const snapshot=await R.get(ref(path));
      if(!isCurrent(uid))throw failure("harvest-help/sign-in");
      if(!snapshot.exists())throw failure("harvest-help/unavailable");
      const data=snapshot.val();
      if(job.crop&&job.crop!==data.crop||job.helperUid&&job.helperUid!==data.helperUid)throw failure("harvest-help/invalid");
      if(data.status!=="pending")return {key,rewarded:data.status==="granted"};
      const rewarded=reward===true&&toMillis(data.createdAt)+freshness>Date.now();
      const finishedAt=R.serverTimestamp(),writes={
        [path+"/status"]:rewarded?"granted":"skipped",
        [path+"/finishedAt"]:finishedAt
      };
      if(rewarded){
        const receipt=R.push(ref(receipts(data.helperUid)));
        writes[path+"/receiptId"]=receipt.key;
        writes[receipts(data.helperUid)+"/"+receipt.key]={ownerUid:uid,key,crop:data.crop,quantity:1,createdAt:finishedAt};
      }
      try{await R.update(ref(),writes);}
      catch(error){
        if(permission(error)&&isCurrent(uid)){
          const latest=(await R.get(ref(path))).val();
          if(latest&&latest.status!=="pending")return {key,rewarded:latest.status==="granted"};
        }
        throw error;
      }
      return {key,rewarded};
    },
    async rewards(){
      const {uid}=account(),snapshot=await R.get(rewardsQuery(uid));
      if(!isCurrent(uid))throw failure("harvest-help/sign-in");
      return unpackRewards(snapshot);
    },
    async reward(id){
      const {uid}=account();
      if(typeof id!=="string"||!receiptPattern.test(id))throw failure("expired");
      try{
        const snapshot=await R.get(ref(receipts(uid)+"/"+id)),data=snapshot.val();
        if(!isCurrent(uid))throw failure("harvest-help/sign-in");
        if(data?.quantity!==1||toMillis(data.createdAt)+freshness<=Date.now())throw failure("expired");
        return unpackReward(id,data);
      }catch(error){if(permission(error)&&isCurrent(uid))throw failure("expired");throw error;}
    },
    async consume(ids){
      const {uid}=account();
      if(!Array.isArray(ids)||ids.length>maxPage||ids.some(id=>typeof id!=="string"||!receiptPattern.test(id)))
        throw failure("harvest-help/invalid");
      if(ids.length)await R.update(ref(receipts(uid)),Object.fromEntries([...new Set(ids)].map(id=>[id,null])));
    },
    watch(onChange,onError=()=>{}){
      const {uid}=account(),buffer={},stops=[];
      let active=true;
      const stop=()=>{active=false;for(const off of stops)off();};
      const listen=(key,query,unpack)=>{
        const unsubscribe=R.onValue(query,snapshot=>{
          if(!active||!isCurrent(uid))return;
          buffer[key]=unpack(snapshot);
          if(buffer.pending&&buffer.rewards)onChange({...buffer});
        },error=>{if(active&&isCurrent(uid))onError(error);});
        stops.push(unsubscribe);
      };
      try{
        listen("pending",pendingQuery(uid),unpackPending);
        listen("rewards",rewardsQuery(uid),unpackRewards);
      }catch(error){stop();throw error;}
      return stop;
    }
  });
}
