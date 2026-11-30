
(()=>{
 const farm=document.getElementById("farmScreen"),scene=document.getElementById("farmWorld");
 if(!farm||!scene)return;
 const bird=document.createElement("div");bird.className="farm-visitor-bird";bird.setAttribute("aria-hidden","true");bird.hidden=true;scene.appendChild(bird);
 const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
 const spots=[[13,15],[31,18],[77,14],[89,25],[11,34],[91,38],[44,20]];
 let lastSpot=-1,timer=0;
 const safeSpot=()=>{
   let idx=Math.floor(Math.random()*spots.length);
   if(spots.length>1&&idx===lastSpot)idx=(idx+1+Math.floor(Math.random()*(spots.length-1)))%spots.length;
   lastSpot=idx;return spots[idx];
 };
 const schedule=()=>{timer=setTimeout(visit,18000+Math.random()*18000);};
 const visit=()=>{
   if(!farm.isConnected||farm.hidden||farm.classList.contains("screen-hidden")||document.hidden){schedule();return;}
   const [x,y]=safeSpot(),fromRight=Math.random()>.5,sign=fromRight?1:-1;
   bird.hidden=false;bird.classList.remove("is-perched");bird.style.left=x+"%";bird.style.top=y+"%";bird.style.transform="scaleX("+(fromRight?-1:1)+")";
   bird.animate([{translate:(sign*110)+"vw -12px",opacity:0},{translate:"0 0",opacity:1}],{duration:2200,easing:"cubic-bezier(.2,.72,.25,1)",fill:"forwards"}).onfinish=()=>{
     bird.style.translate="0 0";bird.classList.add("is-perched");
     timer=setTimeout(()=>{
       bird.classList.remove("is-perched");
       bird.animate([{translate:"0 0",opacity:1},{translate:(-sign*115)+"vw -20px",opacity:0}],{duration:1900,easing:"ease-in",fill:"forwards"}).onfinish=()=>{bird.hidden=true;schedule();};
     },4200+Math.random()*2600);
   };
 };
 if(reduced){bird.hidden=false;bird.classList.add("is-perched");bird.style.left="13%";bird.style.top="15%";}
 else timer=setTimeout(visit,7000+Math.random()*10000);
 // Eight-minute ambient cycle. The screen remains mounted while switching farm and puzzle views.
 const cycle=480000,started=Date.now();
 const clock=()=>{const phase=((Date.now()-started)%cycle)/cycle;farm.classList.toggle("is-night",phase>=.62&&phase<.92);};
 clock();setInterval(clock,12000);
})();
