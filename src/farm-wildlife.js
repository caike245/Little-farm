/* Small ambient animals, in world coordinates. They don't occupy tiles or alter saves. */
window.installFarmWildlife=({screen,viewport,scene,owned,obstacles,house})=>{
  const reduced=matchMedia('(prefers-reduced-motion: reduce)'),handheld=matchMedia('(pointer: coarse)').matches;
  const rand=(lo,hi)=>lo+Math.random()*(hi-lo);
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
  const lerp=(a,b,t)=>a+(b-a)*t;
  const smooth=t=>t*t*(3-2*t);
  const choose=list=>list[Math.floor(Math.random()*list.length)];
  const actors=[];
  // Every nearby critter uses one small software canvas, mounted from startup.
  // Preparing a visit does not add DOM nodes, promote a new layer or load a sprite.
  const flightCanvas=document.createElement('canvas');
  flightCanvas.className='farm-flight-canvas';flightCanvas.setAttribute('aria-hidden','true');
  (handheld?screen:viewport).append(flightCanvas);
  const flightContext=flightCanvas.getContext('2d',{willReadFrequently:true});
  const sheets={},decoded=new WeakSet();
  let projection=null,flightClip=null,dirtyFlight=null,lastFlightKey=null,landRects=null,fireflyArt=null;
  function prepareArt(){
    if(!flightContext||Object.keys(sheets).length)return;
    for(const kind of ['bird','owl','fish','dragonfly']){
      const image=new Image();image.src='assets/farm-painted/wildlife-'+kind+'.webp';
      sheets[kind]=image;
      if(typeof image.decode==='function')image.decode().then(()=>decoded.add(image),()=>{});
      else decoded.add(image);
    }
    fireflyArt=document.createElement('canvas');
    fireflyArt.width=fireflyArt.height=40;
    const ctx=fireflyArt.getContext('2d');
    if(!ctx){fireflyArt=null;return;}
    const glow=ctx.createRadialGradient(20,20,0,20,20,20);
    for(const [offset,color] of [[0,'#fffff3'],[.14,'#fffac1'],[.22,'#e5f18ebd'],[.49,'#d5e66d3c'],[1,'#b3d27300']])
      glow.addColorStop(offset,color);
    ctx.fillStyle=glow;ctx.fillRect(0,0,40,40);
  }
  const readySheet=kind=>{const sheet=sheets[kind];return sheet&&decoded.has(sheet)&&sheet.complete&&sheet.naturalWidth?sheet:null;};
  function updateFlightCamera(frame){
    if(!flightContext||frame.width<=0||frame.height<=0)return;
    const {width,height,x,y,unitX,unitY,polygons,originX,originY}=frame;
    const ratio=Math.min(handheld?1:1.5,window.devicePixelRatio||1,2048/width,2048/height);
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
    flightClip=null;landRects=null;lastFlightKey=null;
    // If a flight frame is already queued, it will use the updated camera.
    // Avoid uploading the same critter canvas twice during touch gestures.
    if((actors.length||dirtyFlight)&&(!handheld||!raf))paintFlights();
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
  function overlapsOwned(rect){
    if(!landRects){
      const {polygons,originX,originY,x,y,unitX,unitY}=projection;
      landRects=polygons.map(poly=>{
        const xs=poly.map(p=>x+(p[0]+originX)*unitX),ys=poly.map(p=>y+(p[1]+originY)*unitY);
        return [Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)];
      });
    }
    return landRects.some(b=>b[0]<rect[2]&&b[2]>rect[0]&&b[1]<rect[3]&&b[3]>rect[1]);
  }
  function paintFlights(){
    if(!flightContext||!projection)return;
    const {width,height,x,y,unitX,unitY}=projection;
    const drawings=[];
    for(const {visuals} of actors)for(const v of visuals){
      if(!(v.opacity>.015)||v.sheet&&(!v.sheet.complete||!v.sheet.naturalWidth))continue;
      const size=unitX*v.size,cx=x+v.x*unitX,cy=y+v.y*unitY;
      const top=v.kind==='bird'?cy-(v.anchor+v.alt*1.68)*size:cy-size*.72;
      const rect=v.kind==='bird'?
        [cx-size/2,top,cx+size/2,Math.max(top+size,cy+(v.alt<.91?size*.08:0))]:
        [cx-size*.73,top,cx+size*.73,cy+size*.73];
      // Do not submit any transparent/off-property approach frames to the canvas.
      if(rect[2]<=0||rect[0]>=width||rect[3]<=0||rect[1]>=height||!overlapsOwned(rect))continue;
      drawings.push({...v,cx,cy,top,size,rect});
    }
    const key=drawings.map(d=>[d.kind,d.cx,d.cy,d.top,d.size,d.opacity,d.frame,d.dir,d.angle,d.brightness].join(':')).join(',');
    if(key===lastFlightKey)return;
    if(dirtyFlight){for(const rect of dirtyFlight)flightContext.clearRect(...rect);dirtyFlight=null;}
    lastFlightKey=key;
    if(!drawings.length)return;
    // Clear each previous sprite footprint, not the large space between distant actors.
    dirtyFlight=drawings.map(({rect})=>{
      const left=Math.floor(rect[0])-2,top=Math.floor(rect[1])-2;
      return [left,top,Math.ceil(rect[2])+2-left,Math.ceil(rect[3])+2-top];
    });
    const ctx=flightContext;
    ctx.save();ctx.clip(propertyClip());
    for(const d of drawings){
      ctx.save();ctx.globalAlpha=d.opacity;
      if(d.kind==='ripple'){
        ctx.strokeStyle='#e4fcda';ctx.lineWidth=1;
        ctx.beginPath();ctx.ellipse(d.cx,d.cy,d.size*.5,d.size*.175,0,0,Math.PI*2);ctx.stroke();
      }else if(d.kind==='firefly'){
        ctx.globalAlpha*=d.brightness;
        if(fireflyArt)ctx.drawImage(fireflyArt,d.cx-d.size/2,d.cy-d.size/2,d.size,d.size);
      }else if(d.kind==='bird'){
        const shadow=clamp(.42-d.alt*.46,0,.42);
        if(shadow){
          ctx.globalAlpha=d.opacity*shadow*.65;ctx.fillStyle='#1e291b';
          ctx.beginPath();ctx.ellipse(d.cx,d.cy,d.size*.28,d.size*.075,0,0,Math.PI*2);ctx.fill();
        }
        ctx.globalAlpha=d.opacity;ctx.translate(d.cx,d.top);ctx.scale(d.dir,1);
        const frameWidth=d.sheet.naturalWidth/4;
        ctx.drawImage(d.sheet,d.frame*frameWidth,0,frameWidth,d.sheet.naturalHeight,-d.size/2,0,d.size,d.size);
      }else{
        ctx.translate(d.cx,d.cy);ctx.rotate(d.angle);ctx.scale(d.dir||1,1);
        const frameWidth=d.sheet.naturalWidth/(d.kind==='fish'?1:2);
        const tall=d.kind==='fish'?d.size:d.size*8/9;
        ctx.drawImage(d.sheet,d.frame*frameWidth,0,frameWidth,d.sheet.naturalHeight,-d.size/2,-tall/2,d.size,tall);
      }
      ctx.restore();
    }
    ctx.restore();
  }
  const dayKinds=['fish','bird','dragonfly'],dryDayKinds=['bird'],nightKinds=['owl','firefly'];
  const riverLiquid=()=>screen.dataset.weather!=='snow'&&screen.dataset.weather!=='heat';
  const due={};
  const loginGate=document.getElementById('farmLoginGate');
  let timeout=0,raf=0,lastScene,lastNight,lastLiquid;
  const night=()=>screen.classList.contains('is-night');
  const ambient=()=>!document.hidden&&!reduced.matches&&!loginGate?.open&&
    !screen.hidden&&!screen.inert&&!screen.classList.contains('screen-hidden')&&!screen.classList.contains('is-world-editing');
  const playing=()=>ambient()&&!(handheld&&screen.classList.contains('is-mobile-farm-overview'));
  if(house){
    const detail=node('farm-house-motion',house);
    detail.setAttribute('aria-hidden','true');
    for(const part of ['web-left','web-right','leaf-left','leaf-right'])node('farm-house-motion-'+part,detail);
  }
  function node(className,parent){
    const el=document.createElement('div');el.className=className;parent.append(el);return el;
  }
  function view(map){
    if(!projection)return null;
    const {width,height,x,y,unitX,unitY}=projection;
    return {
      left:clamp(-x/unitX,0,map.cols),right:clamp((width-x)/unitX,0,map.cols),
      top:clamp((height*.10-y)/unitY,0,map.rows),bottom:clamp((height*.86-y)/unitY,0,map.rows)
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
    const sheet=readySheet('fish');if(!sheet)return false;
    const water=candidates(map,box,tile=>tile==='water_tile')
      .filter(({x,y})=>owned(x-.28,y)&&owned(x+.28,y)&&owned(x,y-.13));
    if(!water.length)return false;
    const {x,y}=choose(water),dir=Math.random()<.5?-1:1;
    const fish={kind:'fish',sheet,dir,size:.5,frame:0};
    const rise=rand(.39,.57),duration=rand(680,880);
    const start=x-.24*dir,end=x+.24*dir;
    const departure={kind:'ripple',x:start,y},landing={kind:'ripple',x:end,y};
    const ripple=(ring,age)=>{
      const p=clamp(age/760,0,1);
      ring.opacity=age<0||p===1?0:(1-p)*.88;
      ring.size=.4*lerp(.45,1.5,p);
    };
    actors.push({aquatic:true,start:now,end:now+duration+760,visuals:[departure,landing,fish],step(age){
      const p=clamp(age/duration,0,1);
      fish.x=lerp(start,end,p);fish.y=y-4*p*(1-p)*rise;
      fish.angle=dir*lerp(-51,58,p)*Math.PI/180;
      fish.opacity=clamp(Math.min((p+.035)*10,(1-p)*13),0,1);
      ripple(departure,age);ripple(landing,age-duration);
    }});
    return true;
  }
  function spawnBird(map,box,now,isOwl=false){
    const sheet=readySheet(isOwl?'owl':'bird');if(!sheet)return false;
    const grass=candidates(map,box,tile=>tile?.startsWith('grass_')||tile==='soil');
    if(!grass.length)return false;
    const busy=obstacles(projection);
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
    const flight={kind:'bird',sheet,size:isOwl?.67:.51,dir,anchor:isOwl?.92:.945};
    const inTime=isOwl?rand(1550,2100):rand(1100,1700),groundTime=isOwl?rand(5900,7500):rand(4000,5600),outTime=isOwl?1800:rand(1050,1500);
    const approach={x:dir===1?box.left-.5:box.right+.5,y:clamp(start.y-rand(.65,1.15),box.top,box.bottom)};
    const exit={x:dir===1?box.right+.55:box.left-.55,y:clamp(end.y-rand(.55,1.2),box.top,box.bottom)};
    actors.push({start:now,end:now+inTime+groundTime+outTime,visuals:[flight],step(age){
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
    const sheet=readySheet('dragonfly');if(!sheet)return false;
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
      const dart={kind:'dragonfly',size:.38,sheet,opacity:0};
      const start=now+i*rand(470,740),duration=rand(7200,10100),period=rand(2200,3100);
      actors.push({aquatic:true,start,end:start+duration,visuals:[dart],step(age){
        if(age<0)return;
        const angle=age/period*2*Math.PI+i*2.2,wave=Math.sin(angle),p=(wave+1)/2;
        const linked=a!==b;
        const across=Math.cos(angle)*(linked?.10:.13);
        const along=linked?0:wave*.28;
        const x=lerp(a.x,b.x,p)+(horizontal?along:across);
        const y=lerp(a.y,b.y,p)+(horizontal?across:along);
        const dx=horizontal?(b.x-a.x||1)*Math.cos(angle):-Math.sin(angle)*.22;
        const dy=horizontal?-Math.sin(angle)*.22:(b.y-a.y)*Math.cos(angle);
        dart.x=x;dart.y=y-.105;dart.angle=Math.atan2(dy,dx);dart.frame=Math.floor(age/70)%2;
        dart.opacity=clamp(Math.min(age/380,(duration-age)/520),0,1);
      }});
    }
    return true;
  }
  function spawnFireflies(map,box,now){
    const meadow=tile=>tile?.startsWith('grass_')||tile==='soil'||tile?.startsWith('path_');
    const grass=candidates(map,box,meadow);
    if(!grass.length)return false;
    const available=new Set(grass.map(p=>p.x+','+p.y)),spots=[...grass],busy=obstacles(projection);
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
      const {b,sideX,sideY}=flight,spark={kind:'firefly',size:.28,opacity:0};
      const start=now+count*rand(125,340),duration=rand(10800,14500);
      const travel=rand(4500,6900),flash=rand(1550,3150),phase=rand(0,Math.PI*2);
      actors.push({start,end:start+duration,visuals:[spark],step(age){
        if(age<0)return;
        const angle=age/travel*Math.PI*2;
        const path=.5-.5*Math.cos(angle),flutter=Math.sin(angle*1.65+phase);
        const x=lerp(a.x,b.x,path)+sideX*flutter,y=lerp(a.y,b.y,path)+sideY*flutter;
        // Long, staggered pulses instead of a strobe. Ease into and out of the scene.
        const glint=(.5+.5*Math.cos(age/flash*Math.PI*2+phase))**4;
        spark.x=x;spark.y=y-.024;spark.brightness=.22+.76*glint;
        spark.opacity=clamp(Math.min(age/680,(duration-age)/900),0,1);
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
  function clearActors(){actors.length=0;}
  function wake(now=performance.now()){
    if(!playing())return stop();
    const map=scene(),dark=night(),liquid=riverLiquid(),kinds=dark?nightKinds:liquid?dayKinds:dryDayKinds;
    if(lastLiquid!==liquid){
      lastLiquid=liquid;
      if(!liquid)for(let i=actors.length-1;i>=0;i--){
        if(!actors[i].aquatic)continue;
        actors.splice(i,1);
      }
      else if(!dark)for(const kind of ['fish','dragonfly'])due[kind]=now+rand(breed[kind][3],breed[kind][4]);
    }
    if(lastScene!==map||lastNight!==dark){
      clearActors();lastScene=map;lastNight=dark;
      for(const kind of kinds)due[kind]=now+rand(breed[kind][3],breed[kind][4]);
    }
    for(let i=actors.length-1;i>=0;i--)if(now>=actors[i].end){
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
    if(active)prepareArt();
    house?.classList.toggle('is-ambient-active',ambient());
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
  observer.observe(screen,{attributes:true,attributeFilter:['class','hidden','inert','data-weather']});
  if(loginGate)observer.observe(loginGate,{attributes:true,attributeFilter:['open']});
  document.addEventListener('visibilitychange',sync);
  reduced.addEventListener('change',sync);
  if(!reduced.matches)prepareArt();
  sync();
  return updateFlightCamera;
};
