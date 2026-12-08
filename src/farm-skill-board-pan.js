/* Shared pointer panning for the player and Ellie skill boards. */
function mountFarmSkillBoardPan(viewport,{host=viewport,active=()=>true,centerBoard,stepSize=70}={}){
  let pan=null,suppressClickUntil=0,panFrame=0,coastFrame=0;
  const reducedMotion=matchMedia("(prefers-reduced-motion: reduce)");
  function stopCoast(){
    if(coastFrame)cancelAnimationFrame(coastFrame);
    coastFrame=0;
  }
  function stopMapMotion(){
    stopCoast();
    if(panFrame)cancelAnimationFrame(panFrame);
    panFrame=0;
    const drag=pan;pan=null;viewport.classList.remove("is-panning");
    if(drag?.capture?.hasPointerCapture(drag.id))drag.capture.releasePointerCapture(drag.id);
  }
  function flushPan(){
    panFrame=0;
    if(!pan||(!pan.dx&&!pan.dy))return;
    // Move by frame deltas, not the original drag anchor. At an edge, turning
    // back immediately moves the map instead of consuming earlier overshoot.
    viewport.scrollBy(pan.dx,pan.dy);pan.dx=0;pan.dy=0;
  }
  function recordMove(event,drag){
    drag.dx+=drag.x-event.clientX;drag.dy+=drag.y-event.clientY;
    drag.x=event.clientX;drag.y=event.clientY;
    const stamp=event.timeStamp,last=drag.samples.at(-1);
    if(stamp===last.t)drag.samples[drag.samples.length-1]={x:drag.x,y:drag.y,t:stamp};
    else drag.samples.push({x:drag.x,y:drag.y,t:stamp});
    while(drag.samples.length>2&&stamp-drag.samples[0].t>100)drag.samples.shift();
  }
  function startCoast(drag,stamp){
    if(reducedMotion.matches)return;
    const tail=drag.samples.at(-1);
    const head=drag.samples.find(s=>stamp-s.t<=120&&tail.t-s.t>=8);
    if(!head||stamp-tail.t>65)return;
    const cap=n=>Math.max(-1.45,Math.min(1.45,n));
    let vx=cap((head.x-tail.x)/(tail.t-head.t)),vy=cap((head.y-tail.y)/(tail.t-head.t));
    if(Math.hypot(vx,vy)<.13)return;
    let x=viewport.scrollLeft,y=viewport.scrollTop,prev=performance.now(),elapsed=0;
    const drift=now=>{
      coastFrame=0;
      if(!active()||pan||reducedMotion.matches)return;
      const dt=Math.min(32,Math.max(0,now-prev));prev=now;elapsed+=dt;
      const retention=Math.exp(-dt/124),distance=124*(1-retention);
      const xmax=viewport.scrollWidth-viewport.clientWidth,ymax=viewport.scrollHeight-viewport.clientHeight;
      x+=vx*distance;y+=vy*distance;vx*=retention;vy*=retention;
      if(x<=0||x>=xmax){x=Math.max(0,Math.min(xmax,x));vx=0;}
      if(y<=0||y>=ymax){y=Math.max(0,Math.min(ymax,y));vy=0;}
      viewport.scrollTo(x,y);
      if(elapsed<420&&Math.hypot(vx,vy)>.028)coastFrame=requestAnimationFrame(drift);
    };
    coastFrame=requestAnimationFrame(drift);
  }
  host.addEventListener("pointerdown",stopCoast,{capture:true});
  viewport.addEventListener("pointerdown",event=>{
    if(!event.isPrimary||event.button!==0||pan)return;
    suppressClickUntil=0;
    const rect=viewport.getBoundingClientRect();
    const x=event.clientX-rect.left-viewport.clientLeft,y=event.clientY-rect.top-viewport.clientTop;
    if(x<0||y<0||x>=viewport.clientWidth||y>=viewport.clientHeight)return;
    // Capture on the pressed button when there is one: a simple tap retains
    // that target. A real drag suppresses its resulting click.
    const capture=event.target.closest("button")||viewport;
    pan={id:event.pointerId,x:event.clientX,y:event.clientY,dx:0,dy:0,moved:false,capture,
      samples:[{x:event.clientX,y:event.clientY,t:event.timeStamp}]};
    try{capture.setPointerCapture(event.pointerId);}catch(_){pan.capture=null;}
  });
  viewport.addEventListener("pointermove",event=>{
    if(pan?.id!==event.pointerId)return;
    if(!pan.moved){
      if(Math.hypot(event.clientX-pan.x,event.clientY-pan.y)<5)return;
      pan.moved=true;viewport.classList.add("is-panning");
    }
    event.preventDefault();recordMove(event,pan);
    if(!panFrame)panFrame=requestAnimationFrame(flushPan);
  });
  function releasePan(event){
    if(pan?.id!==event.pointerId)return;
    const drag=pan;
    if(drag.moved){
      suppressClickUntil=performance.now()+300;
      if(event.type==="pointerup"&&(drag.x!==event.clientX||drag.y!==event.clientY))recordMove(event,drag);
      if(panFrame)cancelAnimationFrame(panFrame);
      flushPan();
    }
    pan=null;viewport.classList.remove("is-panning");
    if(drag.moved&&event.type==="pointerup")startCoast(drag,event.timeStamp);
  }
  for(const event of ["pointerup","pointercancel","lostpointercapture"])viewport.addEventListener(event,releasePan);
  viewport.addEventListener("pointerleave",event=>{if(!pan?.capture)releasePan(event);});
  viewport.addEventListener("wheel",stopCoast,{passive:true});
  viewport.addEventListener("click",event=>{
    if(event.detail&&performance.now()<suppressClickUntil){event.preventDefault();event.stopPropagation();}
  },true);
  viewport.addEventListener("keydown",event=>{
    if(event.target!==viewport)return;
    if(event.key==="Home"){centerBoard();event.preventDefault();return;}
    const step=({ArrowLeft:[-stepSize,0],ArrowRight:[stepSize,0],ArrowUp:[0,-stepSize],ArrowDown:[0,stepSize]})[event.key];
    if(step){stopMapMotion();viewport.scrollBy(...step);event.preventDefault();}
  });
  return stopMapMotion;
}
