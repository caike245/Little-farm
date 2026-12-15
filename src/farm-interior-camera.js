/* Local camera: dragging follows the finger, and zoom stays anchored under the gesture. */
function mountHouseCamera(viewport,world,camera,events){
  const points=new Map(),clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  const minimumScale=matchMedia("(pointer:coarse)").matches ? .36*1.12 : .36;
  let base=null,mode="",hold=null,dragged=false,suppressUntil=0,panOnly=false;
  const rect=()=>viewport.getBoundingClientRect();
  const clearHold=()=>{clearTimeout(hold);hold=null;};
  function layout(){
    const view=rect(),wide=world.offsetWidth*camera.scale,tall=world.offsetHeight*camera.scale;
    const bound=(v,visible,total)=>total<=visible?(visible-total)/2:clamp(v,visible-total,0);
    camera.x=bound(camera.x,view.width,wide);camera.y=bound(camera.y,view.height,tall);
    const px=Math.min(3,window.devicePixelRatio||1); const transform="matrix("+camera.scale+",0,0,"+camera.scale+","+Math.round(camera.x*px)/px+","+Math.round(camera.y*px)/px+")"; if(world.style.transform!==transform)world.style.transform=transform;
  }
  function center(){
    const view=rect();
    camera.scale=clamp(Math.min((view.width-24)/world.offsetWidth,(view.height-24)/world.offsetHeight),minimumScale,1);
    camera.x=(view.width-world.offsetWidth*camera.scale)/2;
    camera.y=(view.height-world.offsetHeight*camera.scale)/2;camera.initialized=true;layout();
  }
  function zoom(scale,cx,cy,oldX=cx,oldY=cy,x=camera.x,y=camera.y,oldScale=camera.scale){
    camera.scale=clamp(scale,minimumScale,1.8);
    camera.x=cx-(oldX-x)*camera.scale/oldScale;camera.y=cy-(oldY-y)*camera.scale/oldScale;layout();
  }
  function step(factor){
    const view=rect();zoom(camera.scale*factor,view.width/2,view.height/2);
  }
  const xy=event=>({x:event.clientX,y:event.clientY});
  const gap=(a,b)=>Math.max(1,Math.hypot(a.x-b.x,a.y-b.y));
  const middle=(a,b)=>{const r=rect();return {x:(a.x+b.x)/2-r.left,y:(a.y+b.y)/2-r.top};};
  viewport.addEventListener("pointerdown",event=>{
    if(event.button!==0&&event.pointerType!=="touch")return;
    points.set(event.pointerId,xy(event));
    if(points.size===1){
      const stove=panOnly?null:event.target.closest("[data-drag-stove]");
      dragged=false;mode=stove?"object":"camera";
      base={...xy(event),pointer:event.pointerId,
        grip:stove?events.grabStove?.(stove,event.clientX,event.clientY):null};
      const piece=event.target.closest(".interior-stove");
      if(piece&&!panOnly&&mode==="camera")hold=setTimeout(()=>{
        suppressUntil=performance.now()+600;events.holdStove?.(piece.dataset.houseFurniture);
      },520);
    }else if(points.size===2){
      clearHold();if(mode==="object"&&dragged)events.cancelStove?.(base?.grip);
      const [a,b]=points.values();
      mode="pinch";dragged=true;for(const id of points.keys())viewport.setPointerCapture(id);
      base={gap:gap(a,b),center:middle(a,b),scale:camera.scale,x:camera.x,y:camera.y};
    }
  });
  viewport.addEventListener("pointermove",event=>{
    if(!points.has(event.pointerId))return;
    points.set(event.pointerId,xy(event));
    if(!base)return;
    if(mode==="pinch"&&points.size>=2){
      const [a,b]=points.values(),p=middle(a,b);
      zoom(base.scale*gap(a,b)/base.gap,p.x,p.y,base.center.x,base.center.y,base.x,base.y,base.scale);return;
    }
    if(event.pointerId!==base.pointer||mode==="pinch")return;
    const dx=event.clientX-base.x,dy=event.clientY-base.y;
    if(!dragged&&Math.hypot(dx,dy)<7)return;
    if(!dragged){dragged=true;clearHold();viewport.setPointerCapture(event.pointerId);}
    if(mode==="object"){events.dragStove?.(event.clientX,event.clientY,base?.grip);return;}
    camera.x+=dx;camera.y+=dy;base.x=event.clientX;base.y=event.clientY;layout();
  });
  function release(event){
    if(!points.delete(event.pointerId))return;
    clearHold();
    const objectDrag=dragged&&mode==="object",grip=base?.grip;
    if(dragged)suppressUntil=performance.now()+320;
    if(!points.size){mode="";base=null;dragged=false;}
    else if(mode==="pinch"&&points.size===1){
      const [pointer,point]=points.entries().next().value;
      mode="camera";base={...point,pointer};
    }
    if(objectDrag){
      if(event.type==="pointerup"){
        events.dragStove?.(event.clientX,event.clientY,grip);
        events.dropStove?.(grip);
      }else events.cancelStove?.(grip);
    }
  }
  viewport.addEventListener("pointerup",release);
  viewport.addEventListener("pointercancel",release);
  viewport.addEventListener("lostpointercapture",event=>{
    // Touch starts with implicit capture on the pressed object. Its capture
    // loss bubbles during transfer to the viewport; the drag is still active.
    if(event.target===viewport)release(event);
  });
  viewport.addEventListener("pointerout",event=>{
    if(!viewport.contains(event.relatedTarget)&&!viewport.hasPointerCapture(event.pointerId))release(event);
  });
  viewport.addEventListener("click",event=>{
    if((panOnly&&event.target.closest?.("[data-drag-stove], .interior-cell, .interior-door"))||(event.detail!==0&&performance.now()<suppressUntil)){event.preventDefault();event.stopImmediatePropagation();}
  },true);
  viewport.addEventListener("contextmenu",event=>event.preventDefault());
  viewport.addEventListener("dragstart",event=>event.preventDefault());
  viewport.addEventListener("wheel",event=>{
    event.preventDefault();const view=rect();zoom(camera.scale*(event.deltaY>0?.89:1.12),event.clientX-view.left,event.clientY-view.top);
  },{passive:false});
  if(!camera.initialized)center();else layout();
  return {center,step,layout,setPan:value=>{panOnly=!!value;clearHold();},stop:clearHold};
}
