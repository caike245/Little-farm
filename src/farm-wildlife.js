/* Small ambient animals, in world coordinates. They don't occupy tiles or alter saves. */
window.installFarmWildlife=({screen,viewport,workspace,scene,owned,obstacles,house})=>{
  const layer=document.createElement('div');
  layer.className='farm-wildlife';layer.setAttribute('aria-hidden','true');workspace.append(layer);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const rand=(lo,hi)=>lo+Math.random()*(hi-lo);
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
  const lerp=(a,b,t)=>a+(b-a)*t;
  const smooth=t=>t*t*(3-2*t);
  const choose=list=>list[Math.floor(Math.random()*list.length)];
  const actors=[];
  const flightSheets=[
    'assets/farm-painted/wildlife-bird.webp','assets/farm-painted/wildlife-owl.webp'
  ];
  // Keep a permanent, viewport-sized transparent surface outside the zoomed
  // workspace. An arriving bird never adds a layer, image or filter to the map.
  const flightCanvas=document.createElement('canvas');
  flightCanvas.className='farm-flight-canvas';flightCanvas.setAttribute('aria-hidden','true');
  viewport.append(flightCanvas);
  const flightContext=flightCanvas.getContext('2d'),preloadedFlights=new Map();
  let projection=null,flightClip=null,dirtyFlight=null,lastFlightKey=null;
  function preloadFlight(isOwl){
    const path=flightSheets[Number(isOwl)];
    if(!preloadedFlights.has(path)){
      const texture=new Image();texture.src=path;preloadedFlights.set(path,texture);
      texture.decode?.().catch(()=>{});
    }
    return preloadedFlights.get(path);
  }
  function updateFlightCamera(frame){
    if(!flightContext||frame.width<=0||frame.height<=0)return;
    const {width,height,x,y,unitX,unitY,polygons,originX,originY}=frame;
    const ratio=Math.min(1.5,window.devicePixelRatio||1,2048/width,2048/height);
    const w=Math.max(1,Math.round(width*ratio)),h=Math.max(1,Math.round(height*ratio));
    if(projection&&projection.polygons===polygons&&
       [width,height,x,y,unitX,unitY,originX,originY].every((v,i)=>v===projection.signature[i])&&
       flightCanvas.width===w&&flightCanvas.height===h)return;
    if(flightCanvas.width!==w||flightCanvas.height!==h){
      flightCanvas.width=w;flightCanvas.height=h;dirtyFlight=null;
    }
    if(!projection||projection.width!==width||projection.height!==height||projection.ratioWidth!==w||projection.ratioHeight!==h){
      flightContext.setTransform(1,0,0,1,0,0);flightContext.clearRect(0,0,w,h);
      flightContext.setTransform(w/width,0,0,h/height,0,0);dirtyFlight=null;
    }
    projection={...frame,ratioWidth:w,ratioHeight:h,signature:[width,height,x,y,unitX,unitY,originX,originY]};
    flightClip=null;lastFlightKey=null;paintFlights();
  }
  function propertyClip(){
    if(flightClip)return flightClip;
    const {polygons,originX,originY,x,y,unitX,unitY}=projection;
    flightClip=new Path2D();
    for(const poly of polygons){
      poly.forEach(([a,b],i)=>{
        const px=x+(a+originX)*unitX,py=y+(b+originY)*unitY;
        if(i)flightClip.lineTo(px,py);else flightClip.moveTo(px,py);
      });
      flightClip.closePath();
    }
    return flightClip;
  }
  function paintFlights(){
    if(!flightContext||!projection)return;
    const {width,height,x,y,unitX,unitY}=projection;
    const drawings=[];
    for(const {flight} of actors){
      if(!flight||!flight.sheet.complete||!flight.sheet.naturalWidth||flight.opacity<=0)continue;
      const size=unitX*(flight.isOwl?.67:.51),cx=x+flight.x*unitX,cy=y+flight.y*unitY;
      const top=cy-(flight.anchor+flight.alt*1.68)*size;
      if(cx+size/2<0||cx-size/2>width||cy+size*.15<0||top>height)continue;
      drawings.push({...flight,cx,cy,top,size});
    }
    const key=drawings.map(d=>[d.cx,d.cy,d.top,d.size,d.opacity,d.frame,d.dir,d.isOwl].join(':')).join(',');
    if(key===lastFlightKey)return;
    if(dirtyFlight){flightContext.clearRect(...dirtyFlight);dirtyFlight=null;}
    lastFlightKey=key;
    if(!drawings.length)return;
    const left=Math.floor(Math.min(...drawings.map(d=>d.cx-d.size/2)))-2;
    const top=Math.floor(Math.min(...drawings.map(d=>d.top)))-2;
    const right=Math.ceil(Math.max(...drawings.map(d=>d.cx+d.size/2)))+2;
    const bottom=Math.ceil(Math.max(...drawings.map(d=>d.cy+d.size*.15)))+2;
    dirtyFlight=[left,top,right-left,bottom-top];
    flightContext.save();flightContext.clip(propertyClip());
    for(const d of drawings){
      const shadow=clamp(.42-d.alt*.46,0,.42);
      if(shadow){
        flightContext.globalAlpha=d.opacity*shadow*.65;flightContext.fillStyle='#1e291b';
        flightContext.beginPath();flightContext.ellipse(d.cx,d.cy,d.size*.28,d.size*.075,0,0,Math.PI*2);flightContext.fill();
      }
      flightContext.save();
      flightContext.globalAlpha=d.opacity;
      flightContext.translate(d.cx,d.top);flightContext.scale(d.dir,1);
      const frameWidth=d.sheet.naturalWidth/4;
      flightContext.drawImage(d.sheet,d.frame*frameWidth,0,frameWidth,d.sheet.naturalHeight,-d.size/2,0,d.size,d.size);
      flightContext.restore();
    }
    flightContext.restore();
  }
  const dayKinds=['fish','bird','dragonfly'],dryDayKinds=['bird'],nightKinds=['owl','firefly'];
  const riverLiquid=()=>screen.dataset.weather!=='snow'&&screen.dataset.weather!=='heat';
  const due={};
  const loginGate=document.getElementById('farmLoginGate');
  let timeout=0,raf=0,lastScene,lastNight,lastLiquid;
  const night=()=>screen.classList.contains('is-night');
  const playing=()=>!document.hidden&&!reduced.matches&&!loginGate?.open&&
    !screen.hidden&&!screen.classList.contains('screen-hidden')&&!screen.classList.contains('is-world-editing');
  if(house){
    const detail=node('farm-house-motion',house);
    detail.setAttribute('aria-hidden','true');
    for(const part of ['web-left','web-right','leaf-left','leaf-right'])node('farm-house-motion-'+part,detail);
  }
  function node(className,parent){
    const el=document.createElement('div');el.className=className;parent.append(el);return el;
  }
  function position(el,x,y,map){
    el.style.left=x*100/map.cols+'%';el.style.top=y*100/map.rows+'%';
  }
  function view(map){
    const world=workspace.getBoundingClientRect(),box=viewport.getBoundingClientRect();
    if(!world.width||!world.height||!box.width||!box.height)return null;
    return {
      left:clamp((box.left-world.left)*map.cols/world.width,0,map.cols),
      right:clamp((box.right-world.left)*map.cols/world.width,0,map.cols),
      top:clamp((box.top+box.height*.10-world.top)*map.rows/world.height,0,map.rows),
      bottom:clamp((box.bottom-box.height*.14-world.top)*map.rows/world.height,0,map.rows)
    };
  }
  function candidates(map,box,test){
    const hits=[];
    for(let y=Math.floor(box.top);y<Math.ceil(box.bottom);y++){
      for(let x=Math.floor(box.left);x<Math.ceil(box.right);x++){
        if(test(map.tiles[y*map.cols+x])&&x+.5>box.left+.16&&x+.5<box.right-.16&&
           y+.5>box.top+.22&&y+.5<box.bottom-.14&&owned(x+.5,y+.5))hits.push({x:x+.5,y:y+.5});
      }
    }
    return hits;
  }
  function spawnFish(map,box,now){
    const water=candidates(map,box,tile=>tile==='water_tile')
      .filter(({x,y})=>owned(x-.28,y)&&owned(x+.28,y)&&owned(x,y-.13));
    if(!water.length)return false;
    const {x,y}=choose(water),dir=Math.random()<.5?-1:1;
    const el=node('farm-wildlife-actor farm-wildlife-fish',layer);
    const art=node('farm-wildlife-fish-art',el);
    const departure=node('farm-wildlife-ripple',layer),landing=node('farm-wildlife-ripple',layer);
    const rise=rand(.39,.57),duration=rand(680,880);
    const start=x-.24*dir,end=x+.24*dir;
    position(departure,start,y,map);position(landing,end,y,map);
    const ripple=(ring,age)=>{
      const p=clamp(age/760,0,1);
      ring.style.opacity=age<0||p===1?'0':String((1-p)*.88);
      ring.style.transform='translate(-50%,-50%) scale('+lerp(.45,1.5,p)+')';
    };
    actors.push({aquatic:true,start:now,end:now+duration+760,elements:[el,departure,landing],step(age){
      const p=clamp(age/duration,0,1);
      position(el,lerp(start,end,p),y-4*p*(1-p)*rise,map);
      art.style.transform='scaleX('+dir+') rotate('+lerp(-51,58,p)+'deg)';
      el.style.opacity=String(clamp(Math.min((p+.035)*10,(1-p)*13),0,1));
      ripple(departure,age);ripple(landing,age-duration);
    }});
    return true;
  }
  function spawnBird(map,box,now,isOwl=false){
    const grass=candidates(map,box,tile=>tile?.startsWith('grass_')||tile==='soil');
    if(!grass.length)return false;
    const busy=obstacles();
    const open=(x,y)=>{
      const tile=map.tiles[Math.floor(y)*map.cols+Math.floor(x)];
      if(!tile?.startsWith('grass_')&&tile!=='soil')return false;
      if(!owned(x-.14,y)||!owned(x+.14,y)||!owned(x,y-.12)||!owned(x,y+.12))return false;
      const left=(x-.17)*100/map.cols,right=(x+.17)*100/map.cols;
      const top=(y-.15)*100/map.rows,bottom=(y+.12)*100/map.rows;
      return !busy.some(b=>b.x<right&&b.x+b.w>left&&b.y<bottom&&b.y+b.h>top);
    };
    let start,end,dir;
    for(let attempt=0;attempt<Math.min(22,grass.length*3);attempt++){
      const seed=choose(grass);
      dir=Math.random()<.5?1:-1;
      start={x:seed.x-.29*dir,y:seed.y+rand(-.16,.16)};
      end={x:seed.x+.32*dir,y:clamp(start.y+rand(-.14,.14),seed.y-.25,seed.y+.25)};
      if([0,.25,.5,.75,1].every(p=>open(lerp(start.x,end.x,p),lerp(start.y,end.y,p))))break;
      start=null;
    }
    if(!start)return false;
    const flight={sheet:preloadFlight(isOwl),isOwl,dir,anchor:isOwl?.92:.945};
    const inTime=isOwl?rand(1550,2100):rand(1100,1700),groundTime=isOwl?rand(5900,7500):rand(4000,5600),outTime=isOwl?1800:rand(1050,1500);
    const approach={x:dir===1?box.left-.5:box.right+.5,y:clamp(start.y-rand(.65,1.15),box.top,box.bottom)};
    const exit={x:dir===1?box.right+.55:box.left-.55,y:clamp(end.y-rand(.55,1.2),box.top,box.bottom)};
    actors.push({start:now,end:now+inTime+groundTime+outTime,elements:[],flight,step(age){
      let frame,x,y,alt,opacity=1;
      if(age<inTime){
        const t=age/inTime,p=1-(1-t)**1.32;
        x=lerp(approach.x,start.x,p);y=lerp(approach.y,start.y,p);
        alt=(1-t)**1.25*.99+Math.sin(t*Math.PI)*.13;
        frame=Math.floor(age/(isOwl?143:96))%2;
        opacity=clamp(t*7,0,1);
      }else if(age<inTime+groundTime){
        const t=(age-inTime)/groundTime,step=clamp((t-.12)/.72,0,1)*5;
        const walk=isOwl?0:(Math.floor(step)+smooth(step%1))/5;
        x=lerp(start.x,end.x,walk);y=lerp(start.y,end.y,walk);
        const peck=t<.12||t>.84||step%1>.73;
        alt=isOwl||peck?0:Math.sin((step%1)*Math.PI)*.032;
        frame=isOwl?(t>.35&&t<.39||t>.73&&t<.77?3:2):(peck?3:2);
      }else{
        const t=clamp((age-inTime-groundTime)/outTime,0,1),p=t**1.16;
        const launch=isOwl?start:end;
        x=lerp(launch.x,exit.x,p);y=lerp(launch.y,exit.y,p);
        alt=(1-(1-t)**1.45)*1.55;
        frame=Math.floor(age/(isOwl?118:84))%2;
        opacity=clamp((1-t)*4,0,1);
      }
      flight.x=x;flight.y=y;flight.alt=alt;flight.frame=frame;flight.opacity=opacity;
    }});
    return true;
  }
  function spawnDragonflies(map,box,now){
    const water=candidates(map,box,tile=>tile==='water_tile');
    if(!water.length)return false;
    const byTile=new Map(water.map(p=>[p.x+','+p.y,p]));
    const spots=[...water];
    // Only adjacent water cells are joined; over a lone tile, hover in a short loop.
    for(let i=0;i<Math.min(3,Math.max(2,water.length));i++){
      const a=choose(spots.length?spots:water);spots.splice(spots.indexOf(a),1);
      const neighbors=[[1,0],[-1,0],[0,1],[0,-1]].map(([x,y])=>byTile.get((a.x+x)+','+(a.y+y))).filter(Boolean);
      const b=neighbors.length?choose(neighbors):a;
      const horizontal=a.y===b.y;
      const el=node('farm-wildlife-actor farm-wildlife-dragonfly',layer);
      const art=node('farm-wildlife-dragonfly-art',el);
      const start=now+i*rand(470,740),duration=rand(7200,10100),period=rand(2200,3100);
      el.style.opacity='0';
      actors.push({aquatic:true,start,end:start+duration,elements:[el],step(age){
        if(age<0)return;
        const angle=age/period*2*Math.PI+i*2.2,wave=Math.sin(angle),p=(wave+1)/2;
        const linked=a!==b;
        const across=Math.cos(angle)*(linked?.10:.13);
        const along=linked?0:wave*.28;
        const x=lerp(a.x,b.x,p)+(horizontal?along:across);
        const y=lerp(a.y,b.y,p)+(horizontal?across:along);
        position(el,x,y,map);
        const dx=horizontal?(b.x-a.x||1)*Math.cos(angle):-Math.sin(angle)*.22;
        const dy=horizontal?-Math.sin(angle)*.22:(b.y-a.y)*Math.cos(angle);
        art.style.transform='translate(-50%,-88%) rotate('+Math.atan2(dy,dx)*180/Math.PI+'deg)';
        el.style.opacity=String(clamp(Math.min(age/380,(duration-age)/520),0,1));
      }});
    }
    return true;
  }
  function spawnFireflies(map,box,now){
    const meadow=tile=>tile?.startsWith('grass_')||tile==='soil'||tile?.startsWith('path_');
    const grass=candidates(map,box,meadow);
    if(!grass.length)return false;
    const available=new Set(grass.map(p=>p.x+','+p.y)),spots=[...grass],busy=obstacles();
    const open=(x,y)=>{
      if(x<=box.left+.08||x>=box.right-.08||y<=box.top+.10||y>=box.bottom-.05||
         !meadow(map.tiles[Math.floor(y)*map.cols+Math.floor(x)])||!owned(x-.06,y)||!owned(x+.06,y)||!owned(x,y-.06))return false;
      const px=x*100/map.cols,py=y*100/map.rows;
      return !busy.some(b=>px>=b.x&&px<=b.x+b.w&&py>=b.y&&py<=b.y+b.h);
    };
    let count=0;
    while(spots.length&&count<6){
      const [a]=spots.splice(Math.floor(Math.random()*spots.length),1);
      const neighbors=[[1,0],[-1,0],[0,1],[0,-1]]
        .map(([dx,dy])=>({x:a.x+dx,y:a.y+dy}))
        .filter(p=>available.has(p.x+','+p.y));
      // Try a short crossing, otherwise meander within the same open tile.
      const ends=neighbors.length?[choose(neighbors)]:[];
      ends.push({x:a.x+rand(-.29,.29),y:a.y+rand(-.26,.26)});
      let flight;
      for(const b of ends){
        const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy)||1;
        const sideX=-dy/len*.10,sideY=dx/len*.10;
        if([0,.2,.4,.6,.8,1].every(t=>{
          const x=lerp(a.x,b.x,t),y=lerp(a.y,b.y,t);
          return open(x+sideX,y+sideY)&&open(x-sideX,y-sideY);
        })){
          flight={b,sideX,sideY};break;
        }
      }
      if(!flight)continue;
      const {b,sideX,sideY}=flight,el=node('farm-wildlife-actor farm-wildlife-firefly',layer);
      const glow=node('farm-wildlife-firefly-glow',el);
      const start=now+count*rand(125,340),duration=rand(10800,14500);
      const travel=rand(4500,6900),flash=rand(1550,3150),phase=rand(0,Math.PI*2);
      el.style.opacity='0';
      actors.push({start,end:start+duration,elements:[el],step(age){
        if(age<0)return;
        const angle=age/travel*Math.PI*2;
        const path=.5-.5*Math.cos(angle),flutter=Math.sin(angle*1.65+phase);
        const x=lerp(a.x,b.x,path)+sideX*flutter,y=lerp(a.y,b.y,path)+sideY*flutter;
        position(el,x,y,map);
        // Long, staggered pulses instead of a strobe. Ease into and out of the scene.
        const glint=(.5+.5*Math.cos(age/flash*Math.PI*2+phase))**4;
        glow.style.opacity=String(.22+.76*glint);
        el.style.opacity=String(clamp(Math.min(age/680,(duration-age)/900),0,1));
      }});
      count++;
    }
    return count>0;
  }
  const breed={
    fish:[spawnFish,8400,17600,2000,4500],
    bird:[spawnBird,14300,24100,3100,6100],
    owl:[(map,box,now)=>spawnBird(map,box,now,true),16300,25400,400,1200],
    dragonfly:[spawnDragonflies,11800,17100,1000,2500],
    firefly:[spawnFireflies,15100,18800,420,1150]
  };
  function clearActors(){
    for(const actor of actors)for(const el of actor.elements)el.remove();
    actors.length=0;
  }
  function wake(now=performance.now()){
    if(!playing())return stop();
    const map=scene(),dark=night(),liquid=riverLiquid(),kinds=dark?nightKinds:liquid?dayKinds:dryDayKinds;
    if(lastLiquid!==liquid){
      lastLiquid=liquid;
      if(!liquid)for(let i=actors.length-1;i>=0;i--){
        if(!actors[i].aquatic)continue;
        for(const el of actors[i].elements)el.remove();
        actors.splice(i,1);
      }
      else if(!dark)for(const kind of ['fish','dragonfly'])due[kind]=now+rand(breed[kind][3],breed[kind][4]);
    }
    if(lastScene!==map||lastNight!==dark){
      clearActors();lastScene=map;lastNight=dark;
      preloadFlight(dark);
      layer.style.setProperty('--wild-cols',String(map.cols));
      for(const kind of kinds)due[kind]=now+rand(breed[kind][3],breed[kind][4]);
    }
    for(let i=actors.length-1;i>=0;i--)if(now>=actors[i].end){
      for(const el of actors[i].elements)el.remove();
      actors.splice(i,1);
    }
    if(kinds.some(kind=>now>=due[kind])){
      const box=view(map);
      for(const kind of kinds)if(now>=due[kind]){
        const [spawn,min,max]=breed[kind];
        due[kind]=now+(box&&spawn(map,box,now)?rand(min,max):rand(3100,5200));
      }
    }
    for(const actor of actors)actor.step(now-actor.start);
    paintFlights();
    if(actors.length)raf=requestAnimationFrame(t=>{raf=0;wake(t);});
    else timeout=setTimeout(()=>{timeout=0;wake();},Math.max(50,Math.min(...kinds.map(kind=>due[kind]))-now));
  }
  function stop(){
    clearTimeout(timeout);cancelAnimationFrame(raf);timeout=raf=0;
    clearActors();paintFlights();lastScene=undefined;
  }
  function sync(){
    const active=playing();
    house?.classList.toggle('is-ambient-active',active);
    if(!active)return stop();
    if(lastNight!==night()){
      // Remove actors from the previous light phase even when no frame is scheduled.
      stop();wake();return;
    }
    if(lastLiquid!==riverLiquid()){
      clearTimeout(timeout);cancelAnimationFrame(raf);timeout=raf=0;
    }
    if(!timeout&&!raf)wake();
  }
  const observer=new MutationObserver(sync);
  observer.observe(screen,{attributes:true,attributeFilter:['class','hidden','data-weather']});
  if(loginGate)observer.observe(loginGate,{attributes:true,attributeFilter:['open']});
  document.addEventListener('visibilitychange',sync);
  reduced.addEventListener('change',sync);
  sync();
  return updateFlightCamera;
};
