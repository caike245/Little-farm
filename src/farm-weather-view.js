/* View-local atmosphere. Nothing in this file writes game data. */
const FARM_WEATHER_COPY={
  "pt-BR":{snow:["Neve","Crescimento −{growth}% · produção −{yield}%"],wind:["Ventania","Produção −{yield}%"],heat:["Calor intenso","Produção −{yield}%"],rain:["Chuva","Crescimento +20%"],sun:["Sol","Crescimento e produção normais"],yieldImpact:"Produção −{n}% pelo clima na maturação",noYield:"O clima estragou esta colheita."},
  en:{snow:["Snow","Growth −{growth}% · yield −{yield}%"],wind:["Gale","Yield −{yield}%"],heat:["Extreme heat","Yield −{yield}%"],rain:["Rain","Growth +20%"],sun:["Clear","Normal growth and yield"],yieldImpact:"Yield −{n}% due to weather at maturity",noYield:"The weather ruined this harvest."},
  zh:{snow:["下雪","生长 −{growth}% · 产量 −{yield}%"],wind:["大风","产量 −{yield}%"],heat:["酷热","产量 −{yield}%"],rain:["下雨","生长 +20%"],sun:["晴朗","生长和产量正常"],yieldImpact:"成熟时的天气导致减产 {n}%",noYield:"这次收成因天气受损。"}
};
FARM_WEATHER_COPY.es={snow:["Nieve","Crecimiento −{growth}% · producción −{yield}%"],wind:["Viento fuerte","Producción −{yield}%"],heat:["Calor extremo","Producción −{yield}%"],rain:["Lluvia","Crecimiento +20%"],sun:["Soleado","Crecimiento y producción normales"],yieldImpact:"Producción −{n}% por el clima al madurar",noYield:"El clima arruinó esta cosecha."};
FARM_WEATHER_COPY.ja={snow:["雪","成長 −{growth}%・収穫量 −{yield}%"],wind:["強風","収穫量 −{yield}%"],heat:["猛暑","収穫量 −{yield}%"],rain:["雨","成長 +20%"],sun:["晴れ","成長と収穫量は通常どおり"],yieldImpact:"成熟時の天候で収穫量が −{n}%",noYield:"天候の影響で収穫できませんでした。"};
const farmWeatherText=key=>(FARM_WEATHER_COPY[language]||FARM_WEATHER_COPY["pt-BR"])[key];
(()=>{
  const screen=document.getElementById("farmScreen"),view=document.getElementById("farmEditViewport");
  if(!screen||!view)return;
  const element=(tag,cls)=>Object.assign(document.createElement(tag),{className:cls});
  const atmosphere=element("div","farm-weather-atmosphere");
  atmosphere.setAttribute("aria-hidden","true");
  const handheld=matchMedia("(pointer: coarse)").matches;
  const light=element("div","farm-weather-light"),canvas=handheld?null:element("canvas","farm-weather-particles");
  atmosphere.append(light);if(canvas)atmosphere.append(canvas);
  const rainDrops=handheld?element("div","farm-mobile-rain-drops"):null;
  if(rainDrops){
    for(let i=0;i<20;i++){
      const drop=element("i","farm-mobile-rain-drop");
      drop.style.cssText=`left:${(i*31.73)%110}%;--drop-speed:${.89+((i*19)%37)/100}s;--drop-delay:${-((i*41)%103)/100}s;--drop-length:${8+(i*7)%12}px;--drop-alpha:${.23+(i*13)%30/100}`;
      rainDrops.append(drop);
    }
    atmosphere.append(rainDrops);
  }
  (handheld?screen:view).append(atmosphere);
  const badge=element("div","farm-weather-badge");
  const icon=element("span","farm-weather-icon"),copy=element("span","farm-weather-copy");
  icon.setAttribute("aria-hidden","true");
  copy.setAttribute("role","status");
  const label=element("strong","farm-weather-label"),effect=element("small","farm-weather-effect");
  copy.append(label,effect);badge.append(icon,copy);
  screen.append(badge);
  const symbols={
    snow:'<path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M9 4l3 3 3-3M9 20l3-3 3 3M3.7 10.5l4-.9-.7-4M20.3 13.5l-4 .9.7 4M3.7 13.5l4 .9-.7 4M20.3 10.5l-4-.9.7-4"/>',
    wind:'<path d="M3 9h12a2.8 2.8 0 1 0-2.8-2.8M2 13h17a2.4 2.4 0 0 1 0 4.8h-2M6 17h4a2 2 0 1 1 0 4H8"/>',
    heat:'<path d="M9 14.7V5a3 3 0 0 1 6 0v9.7a5 5 0 1 1-6 0Z"/><path d="M12 8v9m5-10h2m-2 4h2"/><circle cx="12" cy="18.5" r="1.2" fill="currentColor"/>',
    rain:'<path d="M5 13.5a3.2 3.2 0 0 1-.6-6.3 5 5 0 0 1 9.6-1.3 3.9 3.9 0 1 1 3 7.6H5Z"/><path d="m7 16-2 3m7-3-2 4m7-4-2 3"/>',
    sun:'<circle cx="12" cy="12" r="4.6" fill="currentColor" fill-opacity=".38"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.5 1.5m11.2 11.2 1.5 1.5M4.9 19.1l1.5-1.5M17.6 6.4l1.5-1.5"/>'
  };
  const gate=document.getElementById("farmLoginGate"),motion=matchMedia("(prefers-reduced-motion: reduce)");
  const ctx=canvas?.getContext("2d");
  const random=(min,max)=>min+(max-min)*Math.random();
  let nowKind,seenLanguage,seenMitigation,frame=0,timer=0,last=0,w=0,h=0,particles=[],visible=false,painted=false;
  function clearParticles(){if(painted&&ctx)ctx.clearRect(0,0,w,h);painted=false;}
  const shouldShow=()=>!document.hidden&&!gate?.open&&!screen.hidden&&!screen.classList.contains("screen-hidden")&&!screen.classList.contains("is-world-editing");
  function size(){
    w=view.clientWidth;h=view.clientHeight;
    const dpr=Math.min(handheld ? .85 : 1.5,devicePixelRatio||1);
    const rw=Math.max(1,Math.round(w*dpr)),rh=Math.max(1,Math.round(h*dpr));
    if(!canvas||canvas.width===rw&&canvas.height===rh)return;
    canvas.width=rw;canvas.height=rh;painted=false;
    ctx?.setTransform(rw/Math.max(1,w),0,0,rh/Math.max(1,h),0,0);
    resetParticles();
  }
  function particle(inside=true){
    return {x:inside?random(0,w):-random(15,80),y:inside?random(0,h):random(-35,0),speed:random(.6,1.35),r:random(.5,1.7),phase:random(0,6.28),alpha:random(.34,.86)};
  }
  function resetParticles(){
    const area=w*h;
    const count=Math.floor(Math.max(handheld?12:16,Math.min(handheld?34:64,area/(nowKind==="rain"?(handheld?8200:4800):(handheld?12000:8200)))));
    particles=Array.from({length:count},()=>particle());
  }
  function draw(time){
    frame=0;if(!visible||motion.matches||!ctx)return;
    if(handheld&&last&&time-last<31){frame=requestAnimationFrame(draw);return;}
    const dt=last?Math.min(60,time-last):16;last=time;
    ctx.clearRect(0,0,w,h);painted=true;
    for(const p of particles){
      ctx.globalAlpha=p.alpha;
      if(nowKind==="snow"){
        p.phase+=dt*.0018;p.y+=dt*.023*p.speed;p.x+=dt*(.011+Math.sin(p.phase)*.017);
        ctx.fillStyle="#f3fcff";ctx.beginPath();ctx.arc(p.x,p.y,p.r*1.12,0,Math.PI*2);ctx.fill();
      }else if(nowKind==="rain"){
        p.y+=dt*.56*p.speed;p.x-=dt*.137*p.speed;
        ctx.strokeStyle="#c9efff";ctx.lineWidth=.55+p.r*.32;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x+4.5*p.speed,p.y-19*p.speed);ctx.stroke();
      }else if(nowKind==="wind"){
        p.phase+=dt*.006;p.x+=dt*.28*p.speed;p.y+=dt*(.042+Math.sin(p.phase)*.067);
        if(p.r>1.09){
          ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.phase);
          ctx.fillStyle=p.r>1.45?"#e3bc65":"#9cb263";
          ctx.beginPath();ctx.ellipse(0,0,4*p.r,p.r*1.32,0,0,2*Math.PI);ctx.fill();ctx.restore();
        }else{
          ctx.strokeStyle="#faf1c4";ctx.lineWidth=1;
          ctx.beginPath();ctx.moveTo(p.x-31*p.speed,p.y+4);ctx.quadraticCurveTo(p.x-11,p.y-4,p.x,p.y);ctx.stroke();
        }
      }
      if(p.y>h+24||p.x>w+30||p.x<-32){
        Object.assign(p,particle(false));
        if(nowKind==="rain")p.x=random(0,w+45);
        if(nowKind==="snow")p.x=random(0,w);
        if(nowKind==="wind")p.y=random(0,h*.92);
      }
    }
    ctx.globalAlpha=1;
    frame=requestAnimationFrame(draw);
  }
  function sync(){
    const kind=FarmWeather.kindAt(Date.now());
    const mitigation=typeof farmSkillLevel==="function"?farmSkillLevel("climate"):0;
    if(kind!==nowKind||seenLanguage!==language||seenMitigation!==mitigation){
      if(kind!==nowKind){nowKind=kind;resetParticles();clearParticles();}
      seenLanguage=language;seenMitigation=mitigation;screen.dataset.weather=kind;
      const [title,message]=farmWeatherText(kind),rates=FarmWeather.effects(kind,mitigation);
      const percent=new Intl.NumberFormat(language,{maximumFractionDigits:1});
      label.textContent=title;
      effect.textContent=message.replace("{growth}",percent.format((1-rates.growth)*100))
        .replace("{yield}",percent.format((1-rates.production)*100));
      icon.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'+symbols[kind]+'</svg>';
    }
    visible=shouldShow();
    screen.classList.toggle("has-farm-weather",visible);
    if(visible&&!motion.matches&&ctx&&["snow","rain","wind"].includes(kind)){
      if(!frame){last=0;frame=requestAnimationFrame(draw);}
    }else{
      if(frame)cancelAnimationFrame(frame);
      frame=0;clearParticles();
    }
    clearTimeout(timer);
    if(visible)timer=setTimeout(sync,Math.max(10,FarmWeather.nextBoundary(Date.now())-Date.now()+5));
  }
  const observer=new MutationObserver(sync);
  // Camera panning and night class changes do not alter weather visibility.
  new MutationObserver(()=>{if(visible!==shouldShow())sync();}).observe(screen,{attributes:true,attributeFilter:["class","hidden"]});
  observer.observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
  if(gate)observer.observe(gate,{attributes:true,attributeFilter:["open"]});
  if(canvas)new ResizeObserver(size).observe(view);
  document.addEventListener("visibilitychange",sync);
  window.addEventListener("littlefarm-skills-change",sync);
  window.addEventListener("littlefarm-weather-change",sync);
  motion.addEventListener("change",sync);
  size();sync();
})();
