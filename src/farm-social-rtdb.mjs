const directory="/farmSocialDirectory/v1";
const requests="/farmSocialRequests/v1";
const friends="/farmSocialFriends/v1";
const directoryLimit=32,listLimit=60;
const legacyMailCreated=Date.UTC(2026,11,15,20),inviteLifetime=7*86400000;
const uidOk=uid=>typeof uid==="string"&&/^[A-Za-z0-9_-]{1,128}$/.test(uid);
const recordName=name=>typeof name==="string"&&name.length>0&&name.length<=28&&!/[@\p{Cc}\p{Cf}]/u.test(name);
export function normalizeFarmSocialName(value){
  return String(value??"").trim().normalize("NFKD").replace(/\p{M}/gu,"").toLowerCase().replace(/\s+/g," ");
}
function playerRows(value){
  return Object.entries(value||{}).filter(([uid,row])=>uidOk(uid)&&row?.uid===uid&&recordName(row.name))
    .map(([uid,row])=>({uid,name:row.name}));
}
function bounded(value,max,fallback){
  return Number.isFinite(value)?Math.max(1,Math.min(max,Math.floor(value))):fallback;
}
function randomIndex(uid){
  let hash=2166136261;
  for(const c of uid)hash=Math.imul(hash^c.charCodeAt(0),16777619);
  return (hash>>>0)/4294967296;
}
export function createFarmSocialRtdb({url,user,expectedUid=user()?.uid,fetcher=fetch,random=Math.random}){
  if(!uidOk(expectedUid)||user()?.uid!==expectedUid)throw new Error("Account changed");
  const self=expectedUid;
  let published=null,publishing=null;
  const query=(field,startAt,endAt,limitToFirst=directoryLimit)=>({orderBy:JSON.stringify(field),
    ...(startAt!==undefined?{startAt:JSON.stringify(startAt)}:{}),
    ...(endAt!==undefined?{endAt:JSON.stringify(endAt)}:{}),limitToFirst});
  async function request(path,{method="GET",body,params={}}={}){
    const current=user();
    if(current?.uid!==self)throw new Error("Account changed");
    const token=await current.getIdToken();
    if(user()!==current)throw new Error("Account changed");
    const target=new URL(path+".json",url);
    for(const [key,value] of Object.entries(params))target.searchParams.set(key,value);
    target.searchParams.set("auth",token);
    if(method!=="GET")target.searchParams.set("print","silent");
    const response=await fetcher(target,{method,cache:"no-store",referrerPolicy:"no-referrer",
      signal:AbortSignal.timeout(7500),...(body!==undefined?{headers:{"Content-Type":"application/json"},body:JSON.stringify(body)}:{})});
    if(user()!==current)throw new Error("Account changed");
    if(!response.ok)throw Object.assign(new Error("Farm social request failed"),{code:"rtdb/"+response.status});
    if(method!=="GET")return null;
    const result=await response.json();
    if(user()!==current)throw new Error("Account changed");
    return result;
  }
  const validPeer=uid=>{
    if(!uidOk(uid)||uid===self)throw new TypeError("Invalid friend");
    return uid;
  };
  const profile=uid=>request(directory+"/"+uid);
  async function playerName(uid){
    const row=await profile(validPeer(uid));
    return row?.uid===uid&&recordName(row.name)?row.name:null;
  }
  const ownPath=path=>path+"/"+self;
  async function publishPlayer(name){
    name=String(name??"").trim().normalize("NFC");
    const key=normalizeFarmSocialName(name);
    if(!recordName(name)||!key||key.length>80)throw new TypeError("Invalid player name");
    if(published===name)return;
    if(publishing){
      if(publishing.name===name)return publishing.done;
      try{await publishing.done;}catch(_){}
      return publishPlayer(name);
    }
    const done=(async()=>{
      const existing=await profile(self),random=randomIndex(self);
      if(existing?.name!==name||existing?.key!==key||existing?.random!==random)
        await request(ownPath(directory),{method:"PUT",body:{uid:self,name,key,random}});
      published=name;
    })();
    publishing={name,done};
    try{return await done;}finally{if(publishing?.done===done)publishing=null;}
  }
  async function searchPlayers(name,{limit}={}){
    const key=normalizeFarmSocialName(name);
    if(key.length<2||key.length>80||/[@\p{Cc}\p{Cf}]/u.test(key))return [];
    return playerRows(await request(directory,{params:query("key",key,key+"\uffff")}))
      .filter(row=>row.uid!==self).sort((a,b)=>(normalizeFarmSocialName(a.name)!==key)-(normalizeFarmSocialName(b.name)!==key)||
        a.name.localeCompare(b.name)||a.uid.localeCompare(b.uid)).slice(0,bounded(limit,24,12));
  }
  async function suggestPlayers({limit,exclude=[]}={}){
    const max=bounded(limit,24,8),start=random();
    const blocked=new Set([self,...exclude]);
    const sample=async(low,high)=>playerRows(await request(directory,{params:query("random",low,high)}));
    const results=await sample(start,1);
    if(results.filter(row=>!blocked.has(row.uid)).length<max)results.push(...await sample(0,start));
    const unique=[...new Map(results.filter(row=>!blocked.has(row.uid)).map(row=>[row.uid,row])).values()];
    for(let i=unique.length-1;i>0;i--){
      const j=Math.floor(random()*(i+1));[unique[i],unique[j]]=[unique[j],unique[i]];
    }
    return unique.slice(0,max);
  }
  async function listFriends(){
    return playerRows(await request(ownPath(friends),{params:query("$key",undefined,undefined,listLimit)}));
  }
  async function listIncoming(){
    const rows=await request(ownPath(requests),{params:query("$key",undefined,undefined,listLimit)});
    return playerRows(rows).filter(row=>Number(rows[row.uid]?.createdAt??legacyMailCreated)+inviteLifetime>Date.now());
  }
  async function sendRequest(uid){
    validPeer(uid);
    const name=published??(await profile(self))?.name;
    if(!recordName(name))throw new Error("Player profile unavailable");
    return request(requests+"/"+uid+"/"+self,{method:"PUT",body:{uid:self,name,createdAt:{".sv":"timestamp"}}});
  }
  async function acceptRequest(uid){
    validPeer(uid);
    const [mine,peer]=await Promise.all([profile(self),profile(uid)]);
    if(!recordName(mine?.name)||!recordName(peer?.name))throw new Error("Player profile unavailable");
    await request("/",{method:"PATCH",body:{
      [ownPath(requests)+"/"+uid]:null,
      [ownPath(friends)+"/"+uid]:{uid,name:peer.name},
      [friends+"/"+uid+"/"+self]:{uid:self,name:mine.name}
    }});
  }
  function declineRequest(uid){
    return request(ownPath(requests)+"/"+validPeer(uid),{method:"DELETE"});
  }
  function removeFriend(uid){
    validPeer(uid);
    return request("/",{method:"PATCH",body:{[ownPath(friends)+"/"+uid]:null,[friends+"/"+uid+"/"+self]:null}});
  }
  return Object.freeze({publishPlayer,playerName,searchPlayers,suggestPlayers,listFriends,listIncoming,sendRequest,acceptRequest,declineRequest,removeFriend});
}
const connections=new WeakMap();
export async function connectFarmSocialRtdb(expectedUid){
  const [appSdk,authSdk]=await Promise.all([
    import("https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js"),
    import("https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js")
  ]);
  const app=appSdk.getApps().find(candidate=>candidate.options.projectId==="little-farm-26e7d"&&authSdk.getAuth(candidate).currentUser?.uid===expectedUid);
  if(!app?.options.databaseURL)throw new Error("Firebase Realtime Database unavailable");
  const auth=authSdk.getAuth(app);
  const user=auth.currentUser;
  if(!user||user.uid!==expectedUid)throw new Error("Account changed");
  if(!connections.has(user))connections.set(user,createFarmSocialRtdb({url:app.options.databaseURL,user:()=>auth.currentUser,expectedUid}));
  return connections.get(user);
}
