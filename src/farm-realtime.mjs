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
    return {version:1,revision:save.revision,snapshot};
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
export function createRealtimeFarmStore({url,user,readLegacy,fetcher=fetch}){
  // Never use another account's credentials. There are no realtime listeners
  // or background writes on this transport and unsuccessful loads don't fall back.
  let baseline;
  async function request(uid,method,body){
    const account=user();
    if(!account||account.uid!==uid)throw new Error("Account changed");
    const token=await account.getIdToken();
    if(user()!==account)throw new Error("Account changed");
    const target=new URL("/farmSavesV1/"+encodeURIComponent(uid)+".json",url);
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
    if((value?.revision||0)!==expected)return {conflict:value};
    const next=packFarmSnapshot(snapshot),revision=expected+1;
    const patch=wire?farmSavePatch(wire,next,revision):{version:1,revision,...next,updatedAt:stamp};
    if(wire&&Object.keys(patch).length===2)return {revision:expected};
    try{await request(uid,"PATCH",patch);}
    catch(error){
      if(denied(error)){
        const remote=await load(uid);
        if((remote?.revision||0)!==expected){
          // A retry after an acknowledged-on-server but lost response is safe.
          if(remote&&Object.keys(farmSavePatch(baseline.wire,next,revision)).length===2)
            return {revision:remote.revision};
          return {conflict:remote};
        }
      }
      throw error;
    }
    baseline={uid,wire:{version:1,revision,...next},value:{version:1,revision,snapshot}};
    return {revision};
  }
  return Object.freeze({read,write,clear:()=>{baseline=undefined;}});
}
