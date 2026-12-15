import {rankCandidate,rankingCutoff} from "./farm-daily-ranking.mjs?v=mission-ranking-1";
/* Compact per-account save. The server enforces identity and the revision
   transition on every PATCH. Encoded fields preserve nulls, arrays and keys. */
const record=value=>value!==null&&typeof value==="object"&&!Array.isArray(value);
const keyOk=key=>/^[A-Za-z][A-Za-z0-9_]{0,47}$/.test(key);
const stamp={".sv":"timestamp"};
const malformed=()=>Object.assign(new Error("Invalid realtime farm save"),{code:"bad-save"});
const positiveRevision=n=>Number.isSafeInteger(n)&&n>0;
function fields(value){
  if(!record(value))throw malformed();
  return Object.fromEntries(Object.entries(value).map(([key,field])=>{
    if(!keyOk(key))throw malformed();
    return [key,typeof field==="number"&&Number.isFinite(field)?field:JSON.stringify(field)];
  }));
}
function decodeFields(value){
  if(!record(value))throw malformed();
  return Object.fromEntries(Object.entries(value).map(([key,field])=>{
    if(!keyOk(key)||!["string","number"].includes(typeof field))throw malformed();
    return [key,typeof field==="number"?field:JSON.parse(field)];
  }));
}
export function packFarmSnapshot(snapshot){
  try{
    const value=JSON.parse(snapshot);
    return {progress:fields(value.progress),...(value.world===null?{}:{world:fields(value.world)})};
  }catch(_){throw malformed();}
}
export function unpackFarmSave(save){
  if(save===null)return null;
  if(!record(save)||save.version!==1||!positiveRevision(save.revision))throw malformed();
  try{
    const snapshot=JSON.stringify({progress:decodeFields(save.progress),world:save.world?decodeFields(save.world):null});
    return {version:1,revision:save.revision,snapshot,...(save.resetId?{resetId:save.resetId}:{}),...(save.resetPending===1?{resetPending:true}:{})};
  }catch(_){throw malformed();}
}
export function farmSavePatch(previous,next,revision){
  const patch={revision,updatedAt:stamp};
  for(const group of ["progress","world"]){
    const before=previous[group],after=next[group];
    if(!before&&!after)continue;
    if(!before||!after){patch[group]=after??null;continue;}
    for(const key of new Set([...Object.keys(before),...Object.keys(after)])){
      if(before[key]!==after[key])patch[group+"/"+key]=after[key]??null;
    }
  }
  return patch;
}
function denied(error){return error?.code==="rtdb/401"||error?.code==="rtdb/403";}
export function createRealtimeFarmStore({url,user,readLegacy,rankEnabled=false,fetcher=fetch,clock=Date.now}){
  // Never use another account's credentials. There are no realtime listeners
  // or background writes on this transport and unsuccessful loads don't fall back.
  let baseline,rankCache;
  async function request(uid,method,body,path="/farmSavesV1/"+encodeURIComponent(uid)+".json",params={}){
    const account=user();
    if(!account||account.uid!==uid)throw new Error("Account changed");
    const token=await account.getIdToken();
    if(user()!==account)throw new Error("Account changed");
    const target=new URL(path,url);
    for(const [key,value] of Object.entries(params))target.searchParams.set(key,value);
    target.searchParams.set("auth",token);
    if(method==="PATCH")target.searchParams.set("print","silent");
    const response=await fetcher(target,{method,cache:"no-store",referrerPolicy:"no-referrer",
      signal:AbortSignal.timeout(7500),...(body?{headers:{"Content-Type":"application/json"},body:JSON.stringify(body)}:{})});
    if(user()!==account)throw new Error("Account changed");
    if(!response.ok)throw Object.assign(new Error("Realtime Database request failed"),{code:"rtdb/"+response.status});
    return method==="GET"?response.json():null;
  }
  async function load(uid){
    const wire=await request(uid,"GET");
    const value=unpackFarmSave(wire);
    baseline={uid,wire,value};
    return value;
  }
  async function read(uid){
    const current=await load(uid);
    if(current)return current;
    const legacy=await readLegacy(uid);
    if(!legacy)return null;
    if(legacy.version!==1||!positiveRevision(legacy.revision))throw malformed();
    const wire={version:1,revision:legacy.revision,...packFarmSnapshot(legacy.snapshot),updatedAt:stamp};
    try{await request(uid,"PATCH",wire);}
    catch(error){
      if(denied(error)){const winner=await load(uid);if(winner)return winner;}
      throw error;
    }
    // Firestore remains untouched. Confirm the server value so a second
    // device starting at the same time always gets the winning revision.
    return load(uid);
  }
  async function write(uid,expected,snapshot){
    if(baseline?.uid!==uid)await read(uid);
    const {wire,value}=baseline;
    if(value?.resetPending||(value?.revision||0)!==expected)return {conflict:value};
    const next=packFarmSnapshot(snapshot),revision=expected+1;
    const patch=wire?farmSavePatch(wire,next,revision):{version:1,revision,...next,updatedAt:stamp};
    if(wire&&Object.keys(patch).length===2)return {revision:expected};
    const decodeStage=()=>{try{
      const stage=JSON.parse(wire?.rankStage);
      return (stage?.slot===0||stage?.slot===1)&&Number.isSafeInteger(stage.visibleAt)&&typeof stage.signature==="string"?stage:null;
    }catch(_){return null;}};
    const previous=decodeStage();
    // Same atomic request as gameplay, with no extra write for unchanged scores.
    let candidate=rankEnabled?rankCandidate(uid,JSON.parse(snapshot).progress,previous,clock()):null;
    const save=()=>{
      if(!candidate)return request(uid,"PATCH",patch);
      const relative=Object.fromEntries(Object.entries({...patch,rankStage:JSON.stringify(candidate.stage)})
        .map(([key,field])=>["farmSavesV1/"+uid+"/"+key,field]));
      relative["dailyRankSlots/"+uid+"_"+candidate.stage.slot]=candidate.row;
      return request(uid,"PATCH",relative,"/.json");
    };
    try{await save();}
    catch(error){
      if(!denied(error))throw error;
      const remote=await load(uid);
      if((remote?.revision||0)!==expected){
        if(remote&&remote.resetId===value?.resetId&&!remote.resetPending&&Object.keys(farmSavePatch(baseline.wire,next,revision)).length===2)return {revision:remote.revision};
        return {conflict:remote};
      }
      // Never block a private save because of a ranking rule or a clock
      // discrepancy precisely at the cutoff. The next action can try again.
      if(!candidate)throw error;
      candidate=null;
      try{await save();}catch(second){
        if(!denied(second))throw second;
        const latest=await load(uid);
        if((latest?.revision||0)!==expected)return {conflict:latest};
        throw second;
      }
    }
    baseline={uid,wire:{version:1,revision,...next,...(value?.resetId?{resetId:value.resetId}:{}),...(candidate||previous?{rankStage:JSON.stringify(candidate?.stage??previous)}:{})},
      value:{version:1,revision,snapshot,...(value?.resetId?{resetId:value.resetId}:{})}};
    return {revision};
  }
  async function reset(uid,expected,snapshot,resetId){
    const path="farmSavesV1/"+uid;
    const patch={
      [path]:{version:1,revision:expected+1,...packFarmSnapshot(snapshot),updatedAt:stamp,resetId,resetPending:1},
      ["dailyRankSlots/"+uid+"_0"]:null,["dailyRankSlots/"+uid+"_1"]:null
    };
    rankCache=undefined;
    try{await request(uid,"PATCH",patch,"/.json");}
    catch(error){
      const remote=await load(uid).catch(()=>null);
      if(remote?.resetId===resetId)return remote;
      throw error;
    }
    return load(uid);
  }
  async function completeReset(uid,value){
    if(!value?.resetPending)return value;
    try{await request(uid,"PATCH",{revision:value.revision+1,updatedAt:stamp,resetPending:null});}
    catch(error){
      const remote=await load(uid).catch(()=>null);
      if(remote?.resetId===value.resetId&&!remote.resetPending)return remote;
      throw error;
    }
    return load(uid);
  }
  async function rank(uid){
    const cutoff=rankingCutoff(clock());
    if(rankCache?.uid===uid&&rankCache.cutoff===cutoff)return rankCache.job;
    const job=request(uid,"GET",undefined,"/dailyRankSlots.json",{orderBy:'"visibleAt"',endAt:String(cutoff)})
      .then(wire=>({wire,cutoff}));
    const pending={uid,cutoff,job};rankCache=pending;
    try{return await job;}catch(error){if(rankCache===pending)rankCache=undefined;throw error;}
  }
  return Object.freeze({read,write,reset,completeReset,rank,clear:()=>{baseline=undefined;rankCache=undefined;}});
}
