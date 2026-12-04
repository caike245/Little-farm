/* Shared by the real map and the safe tutorial practice. Never prevent an ordinary tap or drag. */
const FarmLongPress=(()=>{
  const duration=520,slop=6;
  function bind(root,{pick,hold,press=()=>{},signal}){
    let candidate=null,consumed=null,until=0;
    const listen=(target,type,fn)=>target.addEventListener(type,fn,{capture:true,signal});
    function cancel(){
      if(!candidate)return;
      clearTimeout(candidate.timer);candidate=null;press(false);
    }
    listen(root,"pointerdown",event=>{
      if(candidate||consumed!==null){cancel();return;}
      until=0;
      if(event.button!==0||event.isPrimary===false)return;
      const value=pick(event);
      if(!value)return;
      const intent={id:event.pointerId,x:event.clientX,y:event.clientY,type:event.pointerType};
      candidate={...intent,timer:setTimeout(()=>{
        if(!candidate||candidate.id!==intent.id)return;
        candidate=null;press(false);
        // Recheck geometry and UI before switching mode.
        if(!hold(value,event))return;
        consumed=intent.id;until=Infinity;
      },duration)};
      press(true);
    });
    // A second finger can land on different map UI; it still cancels the pending hold.
    listen(window,"pointerdown",event=>{if(candidate&&candidate.id!==event.pointerId)cancel();});
    listen(window,"pointermove",event=>{
      if(candidate?.id===event.pointerId&&Math.hypot(event.clientX-candidate.x,event.clientY-candidate.y)>=slop)cancel();
    });
    function release(event){
      if(candidate?.id===event.pointerId)cancel();
      if(consumed!==event.pointerId)return;
      consumed=null;until=performance.now()+650;
    }
    for(const type of ["pointerup","pointercancel"])listen(window,type,release);
    listen(window,"lostpointercapture",event=>{if(candidate?.id===event.pointerId&&!root.hasPointerCapture?.(event.pointerId))cancel();});
    listen(window,"blur",()=>{cancel();consumed=null;until=0;});
    listen(root,"click",event=>{
      if(performance.now()>until||event.detail===0&&!event.pointerType)return;
      event.preventDefault();event.stopImmediatePropagation();until=0;
    });
    listen(root,"contextmenu",event=>{
      if(candidate?.type==="touch"||candidate?.type==="pen"||performance.now()<until)event.preventDefault();
    });
    signal?.addEventListener("abort",cancel,{once:true});
    return cancel;
  }
  return Object.freeze({bind,duration});
})();
