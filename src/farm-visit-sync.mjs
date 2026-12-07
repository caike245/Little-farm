/* The scene shown by a visitor is a snapshot. The growth stage is visual
   only: time passing must not count as a new public layout. */
export function visitSceneIdentity(raw){
  if(typeof raw!=="string")return null;
  try{
    const scene=JSON.parse(raw);
    if(!scene||typeof scene!=="object"||Array.isArray(scene))return null;
    for(const key of ["beds","fields"]){
      if(Array.isArray(scene[key]))scene[key]=scene[key].map(row=>{
        if(!Array.isArray(row))return row;
        const stable=row.slice(0,3);
        // A perennial harvest is an action, even though the crop stays in place.
        if(Number.isSafeInteger(row[4])&&row[4]>0)stable.push(row[4]);
        return stable;
      });
    }
    return JSON.stringify(scene);
  }catch(_){return null;}
}
const hasRevision=revision=>Number.isSafeInteger(revision)&&revision>0;
const storageKey=uid=>"littleFarm.account."+encodeURIComponent(uid)+".visit-checkpoint-v1";
async function sceneHash(identity){
  const bytes=await globalThis.crypto.subtle.digest("SHA-256",new TextEncoder().encode(identity));
  return Array.from(new Uint8Array(bytes),byte=>byte.toString(16).padStart(2,"0")).join("");
}
export function createVisitCheckpoint({storage=()=>globalThis.localStorage,digest=sceneHash}={}){
  const session=new Map();
  function restore(uid,revision){
    if(!hasRevision(revision))return null;
    try{
      const saved=JSON.parse(storage().getItem(storageKey(uid)));
      return saved?.revision===revision&&typeof saved.name==="string"&&
        typeof saved.hash==="string"&&/^[a-f0-9]{64}$/.test(saved.hash)?saved:null;
    }catch(_){return null;}
  }
  async function compare(uid,revision,name,scene){
    const identity=visitSceneIdentity(scene);
    if(identity===null)return null;
    const cached=session.get(uid);
    let hash=cached?.identity===identity?cached.hash:null;
    if(!hash)try{hash=await digest(identity);}catch(_){}
    const previous=cached??restore(uid,revision);
    const changed=!previous||(previous.identity!==undefined?previous.identity!==identity:!hash||previous.hash!==hash);
    return {
      patch:{name,directory:!previous||previous.name!==name,scene:changed?scene:null},
      accept(){
        // Keep successful comparisons only. A new browser or a newer save
        // from another device still verifies the public copy as needed.
        const record={revision,name,hash,identity};
        if((session.get(uid)?.revision||0)>revision)return;
        session.set(uid,record);
        if(hash&&hasRevision(revision))try{
          storage().setItem(storageKey(uid),JSON.stringify({revision,name,hash}));
        }catch(_){}
      }
    };
  }
  return {compare,isWarm:uid=>session.has(uid),clear:()=>session.clear()};
}
