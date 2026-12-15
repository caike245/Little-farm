// Private RTDB mailboxes for cooperative harvesting. They never access farm saves.
const keyPattern=/^[A-Za-z0-9_-]{12,96}$/;
const cropPattern=/^[a-z][a-z0-9-]{0,31}$/;
const receiptPattern=/^[A-Za-z0-9_-]{20}$/;
export const harvestMailLifetime=7*86400000;
const freshness=harvestMailLifetime,maxPage=30,dayMs=86400000;
export const dailyHarvestLimit=10;
const dayStart=now=>Math.floor(now/dayMs)*dayMs; // midnight UTC is 21:00 in Brasília
const slots=Array.from({length:dailyHarvestLimit},(_,i)=>"s"+i);
const validSlot=value=>typeof value==="string"&&/^s[0-9]$/.test(value);
const failure=code=>Object.assign(new Error(code),{code});
const safeUid=uid=>typeof uid==="string"&&uid.length>0&&uid.length<=128&&!/[.$#[\]/\x00-\x1f\x7f]/.test(uid);
const toMillis=value=>Number.isSafeInteger(value)?value:0;
const requests=uid=>"farmHarvestHelp/v1/"+uid;
const receipts=uid=>"farmHarvestRewards/v1/"+uid;
const quota=(helper,owner)=>"farmHarvestQuota/v1/"+helper+"/"+owner;
const permission=error=>/permission.?denied/i.test((error?.code||"")+" "+(error?.message||""));
export function createFarmHarvestHelp({db,R,auth}){
  const account=()=>{
    const u=auth.currentUser;
    if(!safeUid(u?.uid)||u.emailVerified!==true||!u.email)throw failure("harvest-help/sign-in");
    return u;
  };
  const isCurrent=uid=>auth.currentUser?.uid===uid;
  const ref=path=>R.ref(db,path);
  const recent=new Map();
  async function usage(owner,force=false){
    const {uid}=account();
    if(!safeUid(owner)||uid===owner)throw failure("harvest-help/invalid");
    const now=Date.now(),start=dayStart(now),path=quota(uid,owner);
    const previous=recent.get(path);
    if(!force&&previous?.start===start&&now-previous.checkedAt<4000)return previous;
    let snapshot;
    try{snapshot=await R.get(ref(path));}
    catch(e){if(permission(e))throw failure("harvest-help/unavailable");throw e;}
    if(!isCurrent(uid))throw failure("harvest-help/sign-in");
    const checkedAt=Date.now(),today=dayStart(checkedAt);
    const values=snapshot.val(),open=slots.filter(slot=>toMillis(values?.[slot]?.createdAt)<today);
    const result={open,start:today,checkedAt,used:dailyHarvestLimit-open.length,limit:dailyHarvestLimit,resetAt:today+dayMs};
    recent.set(path,result);
    if(recent.size>24)recent.delete(recent.keys().next().value);
    return result;
  }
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
      const path=requests(ownerUid)+"/"+key,quotaPath=quota(uid,ownerUid);
      let view=await usage(ownerUid);
      for(let attempt=0;attempt<3;attempt++){
        if(!isCurrent(uid))throw failure("harvest-help/sign-in");
        const slot=view.open[0];
        if(!slot)throw failure("harvest-help/limit");
        try{
          const createdAt=R.serverTimestamp();
          await R.update(ref(),{
            [path]:{helperUid:uid,crop,status:"pending",createdAt,quotaSlot:slot},
            [quotaPath+"/"+slot]:{key,createdAt}
          });
          recent.delete(quotaPath);
          return {key,crop,helperUid:uid};
        }catch(error){
          recent.delete(quotaPath);
          if(!permission(error))throw error;
          // Only the sender can see an existing record; other denials must stay retryable.
          const duplicate=await R.get(ref(path)).then(s=>s.exists(),()=>false);
          if(duplicate)throw failure("harvest-help/duplicate");
          const next=await usage(ownerUid,true);
          // Retry a reserved slot collision, not a duplicate/stale crop or an invalid request.
          if(next.open[0]===slot&&next.start===view.start)break;
          view=next;
        }
      }
      if(!view.open.length)throw failure("harvest-help/limit");
      throw failure("harvest-help/unavailable");
    },
    watchRequest(owner,key,onChange,onError=()=>{}){
      const {uid}=account();
      if(!safeUid(owner)||!keyPattern.test(key))throw failure("harvest-help/invalid");
      return R.onValue(ref(requests(owner)+"/"+key),snap=>{
        const data=snap.val();
        if(isCurrent(uid)&&data?.helperUid===uid)onChange(data.status);
      },onError);
    },
    async usage(owner){
      const {used,limit,resetAt}=await usage(owner);
      return {used,limit,resetAt};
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
      const release=async()=>{
        if(isCurrent(uid)&&validSlot(data.quotaSlot)&&toMillis(data.createdAt)>=dayStart(Date.now()))
          await R.remove(ref(quota(data.helperUid,uid)+"/"+data.quotaSlot)).catch(()=>{});
      };
      if(data.status!=="pending"){
        if(data.status==="skipped")await release();
        return {key,rewarded:data.status==="granted"};
      }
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
          if(latest&&latest.status!=="pending"){
            if(latest.status==="skipped")await release();
            return {key,rewarded:latest.status==="granted"};
          }
        }
        throw error;
      }
      if(!rewarded)await release();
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
