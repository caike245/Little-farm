/* Small ambient animals, in world coordinates. They don't occupy tiles or alter saves. */
window.installFarmWildlife=({screen,viewport,workspace,scene,owned,obstacles})=>{
  const layer=document.createElement('div');
  layer.className='farm-wildlife';layer.setAttribute('aria-hidden','true');workspace.append(layer);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const rand=(lo,hi)=>lo+Math.random()*(hi-lo);
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
  const lerp=(a,b,t)=>a+(b-a)*t;
  const smooth=t=>t*t*(3-2*t);
  const choose=list=>list[Math.floor(Math.random()*list.length)];
  const actors=[];
  const due={fish:0,bird:0};
  let timeout=0,raf=0,lastScene;
  const playing=()=>!document.hidden&&!reduced.matches&&
    !screen.classList.contains('screen-hidden')&&!screen.classList.contains('is-world-editing');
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
    actors.push({kind:'fish',start:now,end:now+duration+760,elements:[el,departure,landing],step(age){
      const p=clamp(age/duration,0,1);
      position(el,lerp(start,end,p),y-4*p*(1-p)*rise,map);
      art.style.transform='scaleX('+dir+') rotate('+lerp(-51,58,p)+'deg)';
      el.style.opacity=String(clamp(Math.min((p+.035)*10,(1-p)*13),0,1));
      ripple(departure,age);ripple(landing,age-duration);
    }});
    return true;
  }
  function spawnBird(map,box,now){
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
    const el=node('farm-wildlife-actor farm-wildlife-bird',layer);
    const shadow=node('farm-wildlife-shadow',el),art=node('farm-wildlife-bird-art',el);
    const inTime=rand(1100,1700),groundTime=rand(4000,5600),outTime=rand(1050,1500);
    const approach={x:dir===1?box.left-.5:box.right+.5,y:clamp(start.y-rand(.65,1.15),box.top,box.bottom)};
    const exit={x:dir===1?box.right+.55:box.left-.55,y:clamp(end.y-rand(.55,1.2),box.top,box.bottom)};
    let previousFrame=-1;
    actors.push({kind:'bird',start:now,end:now+inTime+groundTime+outTime,elements:[el],step(age){
      let frame,x,y,alt,opacity=1;
      if(age<inTime){
        const t=age/inTime,p=1-(1-t)**1.32;
        x=lerp(approach.x,start.x,p);y=lerp(approach.y,start.y,p);
        alt=(1-t)**1.25*.99+Math.sin(t*Math.PI)*.13;
        frame=Math.floor(age/96)%2;
        opacity=clamp(t*7,0,1);
      }else if(age<inTime+groundTime){
        const t=(age-inTime)/groundTime,step=clamp((t-.12)/.72,0,1)*5;
        const walk=(Math.floor(step)+smooth(step%1))/5;
        x=lerp(start.x,end.x,walk);y=lerp(start.y,end.y,walk);
        const peck=t<.12||t>.84||step%1>.73;
        alt=peck?0:Math.sin((step%1)*Math.PI)*.032;
        frame=peck?3:2;
      }else{
        const t=clamp((age-inTime-groundTime)/outTime,0,1),p=t**1.16;
        x=lerp(end.x,exit.x,p);y=lerp(end.y,exit.y,p);
        alt=(1-(1-t)**1.45)*1.55;
        frame=Math.floor(age/84)%2;
        opacity=clamp((1-t)*4,0,1);
      }
      position(el,x,y,map);
      // Height in fractions of a sprite, so the lift scales along with the world.
      art.style.transform='translate(-50%,calc(-1 * var(--bird-anchor) - '+alt*168+'%)) scaleX('+dir+')';
      shadow.style.opacity=String(clamp(.42-alt*.46,0,.42));
      el.style.opacity=String(opacity);
      if(frame!==previousFrame){art.style.backgroundPosition=(frame*100/3)+'% 0';previousFrame=frame;}
    }});
    return true;
  }
  function remove(actor){
    for(const el of actor.elements)el.remove();
  }
  function wake(now=performance.now()){
    if(!playing())return stop();
    const map=scene();
    if(lastScene!==map){
      for(const actor of actors)remove(actor);
      actors.length=0;lastScene=map;layer.style.setProperty('--wild-cols',String(map.cols));
    }
    for(let i=actors.length-1;i>=0;i--)if(now>=actors[i].end){remove(actors[i]);actors.splice(i,1);}
    if(now>=due.fish||now>=due.bird){
      const box=view(map),allowed=box&&!document.querySelector('#farmLoginGate[open]');
      if(now>=due.fish)due.fish=now+(allowed&&spawnFish(map,box,now)?rand(8400,17600):rand(3100,5200));
      if(now>=due.bird)due.bird=now+(allowed&&spawnBird(map,box,now)?rand(14300,24100):rand(3600,5500));
    }
    for(const actor of actors)actor.step(now-actor.start);
    if(actors.length)raf=requestAnimationFrame(t=>{raf=0;wake(t);});
    else timeout=setTimeout(()=>{timeout=0;wake();},Math.max(50,Math.min(due.fish,due.bird)-now));
  }
  function stop(){
    clearTimeout(timeout);cancelAnimationFrame(raf);timeout=raf=0;
    for(const actor of actors)remove(actor);
    actors.length=0;
  }
  function sync(){
    if(!playing())return stop();
    if(timeout||raf)return;
    const now=performance.now();
    due.fish=now+rand(2000,4500);due.bird=now+rand(3100,6100);
    wake(now);
  }
  new MutationObserver(sync).observe(screen,{attributes:true,attributeFilter:['class']});
  document.addEventListener('visibilitychange',sync);
  reduced.addEventListener('change',sync);
  sync();
};
