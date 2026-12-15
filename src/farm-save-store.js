/* Gameplay saves are scoped; settings and legacy saves stay put. */
window.FarmSaveStore=(()=>{
  let scope=null;
  const guestScope=Symbol("local guest");
  const observers=new Set();
  const key=(name,uid)=>uid===guestScope?'littleFarm.guest.v1.'+name:uid?'littleFarm.account.'+encodeURIComponent(uid)+'.'+name:name;
  return Object.freeze({
    guestScope,
    use(uid){scope=uid||null;},
    get(name,uid=scope){return localStorage.getItem(key(name,uid));},
    set(name,raw,{quiet=false,uid=scope}={}){
      const k=key(name,uid);
      if(localStorage.getItem(k)===raw)return;
      try{localStorage.setItem(k,raw);}
      catch(error){
        if(uid===scope&&!quiet)window.dispatchEvent(new Event("littlefarm-local-save-failed"));
        throw error;
      }
      if(uid===scope&&!quiet)for(const notify of observers)notify();
    },
    remove(name,uid=scope){localStorage.removeItem(key(name,uid));},
    onWrite(notify){observers.add(notify);}
  });
})();
