/* Presentation only. The actor is not an edit-mode object or part of a save. */
(function(){
  "use strict";
  const story=FarmEllieStory;
  const words=()=>story.languageCopy(language);
  const art=stage=>"assets/farm-ellie/ellie-"+stage+".webp";
  const sewingFrameSource=(stage,pose)=>"assets/farm-ellie/ellie-"+stage+"-sewing-rear-"+pose+".webp";
  const currentOutfit=()=>typeof activeFarmOutfit==="function"?activeFarmOutfit():null;
  const wardrobeStage=(outfit,fallback)=>Number.isInteger(outfit?.stage)&&outfit.stage>=0&&outfit.stage<=3?outfit.stage:fallback;
  const rgbOf=color=>/^#[0-9a-f]{6}$/i.test(color||"")?[1,3,5].map(i=>parseInt(color.slice(i,i+2),16)):null;
  const makeup=outfit=>rgbOf(outfit?.color)?[outfit.color,outfit.trim||"",outfit.buttons||"",outfit.tailoring||""].join(":"):"";
  const clamp01=n=>Math.max(0,Math.min(1,n));
  const luma=(r,g,b)=>.30*r+.59*g+.11*b;
  const tintedFrames=new Map();
  // Fit the accessory to the opaque head silhouette. A hat is a layer, not a new sprite family.
  function paintSantaHat(ctx,px,w,h,front,rear){
    let top=-1,left=w,right=-1;
    for(let y=0;y<h*.40;y++){
      let count=0;
      for(let x=0;x<w;x++)if(px[(y*w+x)*4+3]>185)count++;
      if(count>=13){top=y;break;}
    }
    if(top<0)return;
    const measure=top+11;
    for(let x=0;x<w;x++)if(px[(measure*w+x)*4+3]>180){left=Math.min(left,x);right=Math.max(right,x);}
    if(right-left<13)return;
    const size=Math.min(1.12,(right-left)/54),center=(left+right)/2;
    const brimY=Math.max(22.5*size,top+(rear?19:front?13:14)*size);
    // Clean away the old red kerchief, but leave her blonde fringe, braids and face.
    // On the rear-facing view, the central exposed nape is hair rather than a hole.
    const clear=ctx.getImageData(0,0,w,h),data=clear.data;
    for(let y=Math.max(0,top-2);y<Math.min(h,top+57*size);y++){
      for(let x=Math.max(0,left-13);x<Math.min(w,right+15);x++){
        const i=(y*w+x)*4,r=px[i],g=px[i+1],b=px[i+2],dx=(x-center)/size;
        const scarf=clamp01((r-g-15)/17)*clamp01((44-g+b)/14)*clamp01((137-g)/24);
        if(px[i+3]<16||scarf<.18||y<brimY-2*size)continue;
        if(rear){
          const outer=clamp01((Math.abs(dx)-17)/6);
          data[i+3]*=1-outer*scarf;
          data[i]=r*(1-scarf*.36)+62*scarf*.36;
          data[i+1]=g+scarf*13;
          data[i+2]=b+scarf*8;
        }else{
          // The profile scarf trails behind her. Never edit pixels over eyes, fringe, or cheek.
          const outer=front?clamp01((Math.abs(dx)-24)/7):clamp01((dx-17)/7);
          data[i+3]*=1-outer*scarf;
        }
      }
    }
    ctx.putImageData(clear,0,0);
    ctx.save();
    ctx.translate(center+(front||rear?0:-1)*size,brimY);
    ctx.scale(size,size);
    ctx.rotate(rear?-.03:front ? .025 : .115);
    // Long crown folding away from her face. The folds and fleece use warm painted shadows.
    const crown=new Path2D("M-31 1 C-24 -4 -21 -15 -12 -18 C-2 -23 11 -23 21 -18 C31 -14 37 -4 40 7 Q42 10 39 13 Q34 14 31 12 C30 5 26 0 22 -4 C21 3 17 6 13 7 C0 7 -17 7 -31 1Z");
    const velvet=ctx.createLinearGradient(-13,-22,13,12);
    velvet.addColorStop(0,"#ec7362");velvet.addColorStop(.22,"#d54643");velvet.addColorStop(.69,"#ac2936");velvet.addColorStop(1,"#702333");
    ctx.lineJoin="round";ctx.lineCap="round";ctx.lineWidth=1.1;ctx.strokeStyle="#6b2830";ctx.fillStyle=velvet;
    ctx.fill(crown);ctx.stroke(crown);
    const fold=new Path2D("M-18 -10 Q-7 -23 8 -18 Q19 -17 24 -11 M14 -16 C27 -14 34 -4 36 5");
    ctx.lineWidth=1.75;ctx.strokeStyle="#f9ad7e78";ctx.stroke(fold);
    ctx.strokeStyle="#792433a6";ctx.lineWidth=2;
    ctx.stroke(new Path2D("M20 -13 C25 -11 27 -6 28 -1 M7 0 Q15 -7 20 -5"));
    const brim=new Path2D(rear
      ?"M-30 0 Q-20 2 -13 2 Q1 6 17 3 Q25 1 28 0 Q32 1 31 5 Q29 10 24 10 Q8 14 -9 12 Q-24 12 -31 7 Q-34 3 -30 0Z"
      :"M-32 1 Q-29 -2 -24 -2 Q-15 -6 -4 -5 Q7 -6 17 -2 Q25 0 29 3 Q31 6 27 9 Q24 12 19 9 Q10 6 0 5 Q-16 4 -27 9 Q-32 9 -34 5 Q-35 2 -32 1Z");
    const wool=ctx.createLinearGradient(0,-6,0,13);
    wool.addColorStop(0,"#fff9e8");wool.addColorStop(.48,"#fff1d6");wool.addColorStop(1,"#c19a75");
    ctx.fillStyle=wool;ctx.strokeStyle="#a17b59";ctx.lineWidth=.8;ctx.fill(brim);ctx.stroke(brim);
    ctx.save();ctx.clip(brim);
    for(let j=0;j<46;j++){
      const x=-34+(j*23%65),y=-5+(j*19%17),r=1+(j%6)*.20;
      ctx.fillStyle=j%4===1?"#c09c735e":"#fff9e99b";
      ctx.beginPath();ctx.ellipse(x,y,r,r*.75,(j%7)*.23,0,Math.PI*2);ctx.fill();
    }
    ctx.restore();
    const pom=ctx.createRadialGradient(36,10,0,39,13,7.7);
    pom.addColorStop(0,"#fffbea");pom.addColorStop(.64,"#f3e0bf");pom.addColorStop(1,"#b58b67");
    ctx.fillStyle=pom;ctx.strokeStyle="#a27c5e";ctx.lineWidth=.68;ctx.beginPath();
    for(let j=0;j<32;j++){
      const a=j*Math.PI/16,r=6.5+Math.cos(j*2.7)*.75;
      const x=39+Math.cos(a)*r,y=13+Math.sin(a)*r;
      if(j===0)ctx.moveTo(x,y);else ctx.lineTo(x,y);
    }
    ctx.closePath();ctx.fill();ctx.stroke();
    ctx.restore();
  }
  // A recipe uses shared poses with an optional clothing color, hem trim and buttons.
  // Recompose just the painted fabric (not a filter on Ellie), keeping hair, skin and boots intact.
  function tintEllieFrame(node,palette,source){
    const parts=palette.split(":");
    const [body,edge,dot]=parts.map(rgbOf),santa=parts[3]==="santa";
    if(!body)return null;
    const tailoring=parts[3],bunny=tailoring==="bunny",gala=tailoring==="gala";
    const fullDress=santa||tailoring==="dress"||bunny||gala;
    const key=source+"|"+palette;
    if(tintedFrames.has(key))return tintedFrames.get(key);
    const canvas=document.createElement("canvas");
    const w=canvas.width=node.naturalWidth,h=canvas.height=node.naturalHeight;
    const ctx=canvas.getContext("2d",{willReadFrequently:true});
    if(!ctx)return null;
    const seated=/-sewing-|-seated/.test(source),back=/-back-|-sewing-rear-/.test(source),front=source.includes("-front-");
    ctx.drawImage(node,0,0);
    const image=ctx.getImageData(0,0,w,h),px=image.data,mask=new Float32Array(w*h);
    const rowMin=new Int32Array(h).fill(w),rowMax=new Int32Array(h).fill(-1);
    for(let y=Math.round(h*(seated ? .25 : .255));y<Math.round(h*.92);y++){
      for(let x=0;x<w;x++){
        const j=(y*w+x)*4;
        if(px[j+3]<24)continue;
        const r=px[j],g=px[j+1],b=px[j+2],chroma=Math.max(r,g,b)-Math.min(r,g,b);
        const cool=Math.max(b-r,g-r+(g-b)*.09);
        const green=g-b-(r-g)*2.8;
        const charcoal=fullDress&&y>h*(seated ? .48 : .31)&&y<h*(seated ? .835 : .766)&&
          r-b<25&&g-b<22&&r-g<19&&g<182;
        const amount=charcoal?1:clamp01(Math.max(cool/8,(green-9)/19))*clamp01(chroma/14);
        if(amount<.01)continue;
        mask[y*w+x]=amount;
        if(amount>.45){rowMin[y]=Math.min(rowMin[y],x);rowMax[y]=Math.max(rowMax[y],x);}
      }
    }
    let hem=0;
    for(let y=Math.round(h*.52);y<h;y++)if(rowMax[y]-rowMin[y]>=w*.10)hem=y;
    const waist=Math.round(h*(seated ? .60 : .445));
    const buckleX=rowMin[waist]+(rowMax[waist]-rowMin[waist])*(front ? .5 : .31);
    const buttons=[];
    if(dot&&!santa&&!bunny&&!gala&&!back&&!seated)for(const height of [.433,.493,.55]){
      const y=Math.round(h*height);
      if(rowMax[y]-rowMin[y]>=w*.11)buttons.push([rowMin[y]+(rowMax[y]-rowMin[y])*(front ? .5 : .27),y]);
    }
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const k=y*w+x,i=k*4,r=px[i],g=px[i+1],b=px[i+2];
      const inner=y>h*.34&&x>rowMin[y]&&x<rowMax[y]&&luma(r,g,b)<155&&r-g<15;
      const sleeve=santa&&px[i+3]>64&&y>h*(seated ? .471 : .294)&&y<h*(seated ? .59 : .444)&&
        r>=g&&g>=b&&r-g<53&&g-b<57&&g>69&&
        (seated&&!back ? x>Math.max(w*.36,rowMax[y]-1) : x<w*.365||x>w*.638);
      const boots=santa&&px[i+3]>64&&y>h*.861&&r>g+5&&g>b+5;
      const fabricWidth=rowMax[y]-rowMin[y],within=fullDress&&fabricWidth>w*.14&&x>=rowMin[y]&&x<=rowMax[y]&&
        y>h*(seated ? .49 : .316)&&y<h*(seated ? .826 : .772)&&px[i+3]>100&&r-g<30;
      const rabbitLeg=bunny&&px[i+3]>32&&y>h*(seated?.74:.715);
      const amount=Math.max(mask[k],within ? .94 : inner&&px[i+3]>64 ? .70 : 0,sleeve ? .93 : 0,boots ? .83 : 0,rabbitLeg?.98:0);
      if(!amount)continue;
      const trim=edge&&hem&&y>hem-h*(santa ? .051 : .035)&&y<=hem+2;
      const cuff=edge&&sleeve&&y>h*(seated ? .575 : .403);
      const belt=santa&&y>=waist-4&&y<=waist+6&&x>rowMin[y]-1&&x<rowMax[y]+1&&!sleeve;
      const buckle=belt&&dot&&!back&&Math.abs(x-buckleX)<=5&&
        (Math.abs(x-buckleX)>2.9||Math.abs(y-waist-1)>2.7);
      const lapel=santa&&edge&&!back&&!seated&&y>h*.29&&y<waist-4&&rowMax[y]-rowMin[y]>w*.10&&
        Math.abs(x-(rowMin[y]+(rowMax[y]-rowMin[y])*(front ? .5 : .32)))<2.15;
      const button=buttons.some(([bx,by])=>Math.pow(x-bx,2)+Math.pow(y-by,2)<w*w*.00023);
      const rgb=button||buckle?dot:belt||boots?[35,29,35]:trim||lapel||cuff?edge:body;
      const shade=clamp01((luma(r,g,b)+31)/(luma(...rgb)*.26+119))*1.11;
      for(let c=0;c<3;c++)px[i+c]=px[i+c]*(1-amount)+Math.min(255,rgb[c]*shade)*amount;
    }
    ctx.putImageData(image,0,0);
    if(santa)paintSantaHat(ctx,px,w,h,front,back);
    if(bunny||gala)FarmEllieCostumeArt.paint(ctx,px,w,h,{tailoring,front,back,seated,rowMin,rowMax});
    const result=canvas.toDataURL("image/png");
    tintedFrames.set(key,result);
    // A few recently-used outfit palettes only. The catalog can grow without accumulating generations.
    if(tintedFrames.size>50)tintedFrames.delete(tintedFrames.keys().next().value);
    return result;
  }
  window.paintFarmOutfitPreview=(image,selected)=>{
    const stage=wardrobeStage(selected,story.stage(farmState.houseLevel));
    const facing=["bunny","gala"].includes(selected?.tailoring)?"-front-idle.webp":"-idle.webp";
    const path="assets/farm-ellie/ellie-"+stage+facing,palette=makeup(selected);
    const token=path+"|"+palette;
    if(image.dataset.elliePaint===token)return;
    image.dataset.elliePaint=token;image.src=tintedFrames.get(token)||path;
    if(!palette||tintedFrames.has(token))return;
    const original=new Image();
    original.addEventListener("load",()=>{
      if(image.dataset.elliePaint!==token)return;
      try{const dyed=tintEllieFrame(original,palette,path);if(dyed)image.src=dyed;}catch{/* Original preview remains visible. */}
    },{once:true});
    original.src=path;
  };
  const reduce=window.matchMedia("(prefers-reduced-motion: reduce)");
  const add=(parent,tag,cls,text)=>{
    const el=document.createElement(tag);if(cls)el.className=cls;if(text)el.textContent=text;parent.append(el);return el;
  };
  const button=(parent,cls,label,act)=>{
    const b=add(parent,"button",cls,label);b.type="button";b.addEventListener("click",act);return b;
  };
  const format=(s,values)=>s.replace(/\{(\w+)\}/g,(_,k)=>values[k]??"");
  const isClean=()=>farmState.phase>CLEANUP_PHASES;
  const live=()=>window.LittleFarmCanPlay?.()===true;
  function currentTips(now){
    const clean=isClean(),level=farmState.houseLevel;
    if(!clean)return story.tips({clean});
    const has=kind=>LittleFarmWorld.hasPoultryBuilding(kind);
    const poultry=farmState.poultry;
    const beds=farmState.clearedPlots.filter(Boolean).length;
    const freeBeds=farmState.clearedPlots.some((clear,i)=>clear&&!farmState.plots[i]);
    const wood=[...farmState.plots,...(farmState.fieldCrops||[])].some(plot=>{
      const crop=plot&&CROP_BY_ID[plot.crop];
      return crop?.category==="wood"&&(plot.pendingYield||now>=FarmWeather.growth(plot,crop,now).readyAt);
    });
    return story.tips({
      clean,level,beds,freeBeds,wood,harvest:readyHarvestEntries(now).length,
      seeds:Object.values(farmState.seeds).some(n=>n>0),
      eggs:has("coop")&&poultryReadyEggs(now)>0,hungryHens:has("coop")&&poultry.flock.some(t=>!t),
      feed:inventoryStock("feed")>0,milk:has("barn")&&livestockReadyMilk(now)>0,
      hungryCows:has("barn")&&poultry.cows.some(cow=>!cow.readyAt),
      chicks:has("incubator")&&poultryReadyChicks(now)>0,
      canUpgrade:level<FARM_HOUSE_MAX&&farmState.coins>=nextHouseCost(),
      moreUpgrades:level<FARM_HOUSE_MAX
    });
  }
  window.installFarmEllie=function({screen,workspace,geometry,camera,suppressClick}){
    const actor=add(workspace,"div","farm-ellie");actor.id="farmEllie";actor.hidden=true;
    add(actor,"span","farm-ellie-shadow").setAttribute("aria-hidden","true");
    const sprite=button(actor,"farm-ellie-hit","",()=>openStory("sprite"));
    sprite.setAttribute("aria-haspopup","dialog");sprite.setAttribute("aria-controls","farmEllieDialog");
    const frames=new Map();
    let shownFrame=null,lastSideIdle=null;
    let sewingNode=null,sewingShown=null,sewingKey="",sewingRaf=0,sewingOutfit=null;
    const sewingFrames=new Map();
    const strides=["stride","step","opposite","step"];
    const side=direction=>direction==="left"||direction==="right";
    function frameSource(stage,direction,pose){
      const base="assets/farm-ellie/ellie-"+stage;
      if(pose==="seated")return base+"-seated.webp";
      if(side(direction))return pose==="stride"?art(stage):base+"-"+pose+".webp";
      return base+"-"+direction+"-"+pose+".webp";
    }
    const outfitColor=makeup;
    const frameKey=(source,color)=>source+"|"+color;
    function requestFrame(source,color="",host=sprite,cache=frames){
      const key=frameKey(source,color);
      if(cache.has(key))return cache.get(key);
      const ready={node:add(host,"img",host===sprite?"farm-ellie-sprite":"farm-ellie-sewing-frame"),ready:false};
      const {node}=ready;
      node.alt="";node.draggable=false;node.decoding="async";
      cache.set(key,ready);
      let tinting=false;
      const publish=()=>{
        if(ready.ready||!node.naturalWidth)return;
        if(!tinting&&color){
          tinting=true;
          try {
            const dyed=tintEllieFrame(node,color,source);
            if(dyed){
              node.addEventListener("load",publish,{once:true});
              node.src=dyed;
              return;
            }
          } catch{ /* Keep the original decoded artwork if processing is unavailable. */ }
        }
        ready.ready=true;if(host===sprite)paintActorFrame();
      };
      if(typeof node.decode==="function"){
        node.src=source;
        node.decode().then(publish,()=>{
          // Some browsers reject decode after a suspended page. Only use it if loaded.
          if(node.complete)publish();
        });
      }else{
        node.addEventListener("load",publish,{once:true});
        node.src=source;
        if(node.complete!==false)publish();
      }
      return ready;
    }
    function hasFrame(stage,direction,pose){
      const source=frameSource(stage,direction,pose);
      const entry=frames.get(frameKey(source,outfitColor(outfit)))||null;
      if(entry?.ready)return entry.node;
      const original=frames.get(frameKey(source,""));
      return original?.ready?original.node:null;
    }
    function chooseFrame(direction,pose){
      let frame=hasFrame(skin,direction,pose);
      if(!frame&&pose!=="idle")frame=hasFrame(skin,direction,"idle");
      if(frame)return {frame,direction};
      const fallback=direction==="right"?"right":"left";
      frame=hasFrame(skin,fallback,pose)||hasFrame(skin,fallback,"idle");
      return frame?{frame,direction:fallback}:null;
    }
    function paintActorFrame(){
      if(skin<0)return;
      const direction=seated?"left":walkHeading;
      const pose=seated?"seated":walk&&!reduce.matches?strides[walk.gait]:"idle";
      const next=chooseFrame(direction,pose);
      if(!next)return; // Keep the last loaded image if the next outfit is still decoding.
      if(actor.dataset.facing!==next.direction){
        actor.classList.toggle("facing-right",next.direction==="right");
        actor.dataset.facing=next.direction;
      }
      if(next.frame===shownFrame)return;
      // Show the new decoded node and retire the old one within the same paint.
      next.frame.classList.add("is-ellie-frame");
      shownFrame?.classList.remove("is-ellie-frame");
      shownFrame=next.frame;
    }
    function motionHeading(dx,dy,prior){
      const horizontal=Math.abs(dx),vertical=Math.abs(dy);
      if(horizontal+vertical<.35)return prior;
      const priorSide=side(prior);
      const newSide=priorSide?horizontal*1.22>=vertical:horizontal>vertical*1.22;
      return newSide?(dx>0?"right":"left"):(dy>0?"front":"back");
    }
    function pathHeading(from,to){return motionHeading((to.x-from.x)*width/zoomGeometry.cols,
      (to.y-from.y)*height/zoomGeometry.rows,walkHeading);}
    function faceWork(direction){walkHeading=direction;paintActorFrame();}
    const rig=add(sprite,"canvas","ellie-work-pose");rig.width=224;rig.height=270;
    rig.setAttribute("aria-hidden","true");
    const rigContext=rig.getContext?.("2d");
    const sourceBody=document.createElement("canvas");sourceBody.width=148;sourceBody.height=224;
    const sourceContext=sourceBody.getContext?.("2d");
    let workBodySource="";
    // Props stay in world coordinates, independent of the walking sprite's mirror.
    const props=add(actor,"div","farm-ellie-work");props.hidden=true;props.setAttribute("aria-hidden","true");
    const svgElement=(parent,tag,cls)=>{
      const el=document.createElementNS("http://www.w3.org/2000/svg",tag);el.setAttribute("class",cls);
      parent.append(el);return el;
    };
    const tackle=svgElement(props,"svg","farm-ellie-tackle");
    const rod=svgElement(tackle,"path","farm-ellie-rod");
    const line=svgElement(tackle,"path","farm-ellie-line");
    const bobber=svgElement(tackle,"circle","farm-ellie-bobber");bobber.setAttribute("r","2.8");
    const ripple=svgElement(tackle,"ellipse","farm-ellie-ripple");
    const propArt=add(props,"img","farm-ellie-work-item");propArt.alt="";propArt.draggable=false;
    const steam=add(props,"span","farm-ellie-steam");
    const dismissed=new Set();
    // Keep speech in a separate stacking layer from the character and scenery.
    const speechLayer=add(workspace,"div","farm-ellie-speech-layer");
    const bubble=button(speechLayer,"farm-ellie-bubble","",event=>{
      event.stopPropagation();
      if(bubble.hidden)return;
      dismissed.add(currentKey);bubble.hidden=true;sprite.focus({preventScroll:true});
    });bubble.hidden=true;bubble.id="farmEllieSpeech";
    add(bubble,"span","farm-ellie-dismiss","×").setAttribute("aria-hidden","true");
    add(bubble,"strong","","Ellie");
    const speech=add(bubble,"span","");sprite.setAttribute("aria-describedby",bubble.id);
    // Let drags and pinch gestures that start on the world work normally; only an actual tap opens the diary.
    sprite.addEventListener("click",e=>e.stopPropagation());
    const settings=button(document.getElementById("farmEditorSetting"),"action farm-ellie-setting",words().open,()=>{
      if(!canReadDiary())return;
      closeOtherMenus();openStory("settings");
    });settings.id="farmEllieSettings";settings.hidden=true;
    settings.setAttribute("aria-haspopup","dialog");settings.setAttribute("aria-controls","farmEllieDialog");
    const menuButton=document.getElementById("farmEllieMenuButton");
    const menuPortrait=menuButton.querySelector("img");
    menuButton.addEventListener("click",()=>{
      if(document.getElementById("farmDock").inert)return;
      openStory("menu");
    });
    const dialog=add(document.body,"dialog","farm-account-dialog farm-ellie-dialog");dialog.id="farmEllieDialog";dialog.setAttribute("aria-labelledby","farmEllieTitle");
    const card=add(dialog,"article","farm-ellie-card");
    const close=button(card,"farm-ellie-close","×",()=>dialog.close());close.autofocus=true;
    const head=add(card,"header","farm-ellie-diary-head");
    const portrait=add(head,"img","");portrait.alt="";portrait.draggable=false;
    const heading=add(head,"div","");
    const overline=add(heading,"p","farm-ellie-eyebrow");
    const name=add(heading,"h2","","Ellie");name.id="farmEllieTitle";
    const counter=add(heading,"p","farm-ellie-pages");
    const tabs=add(card,"nav","farm-ellie-sectionnav");
    const diaryButton=button(tabs,"","",()=>showPane(false));
    const skillsButton=button(tabs,"","",()=>showPane(true));
    skillsButton.id="farmEllieSkillsButton";skillsButton.setAttribute("aria-controls","farmEllieSkills");
    diaryButton.setAttribute("aria-controls","farmEllieDiary");
    const diary=add(card,"section","");diary.id="farmEllieDiary";
    const skills=add(card,"section","ellie-tree");skills.id="farmEllieSkills";skills.hidden=true;
    const skillUi=typeof mountEllieSkillTree==="function"?
      mountEllieSkillTree(skills,{host:dialog,portrait:()=>menuPortrait.getAttribute("src")||art(story.stage(farmState.houseLevel))}):mountEllieCookingSkills(skills);
    const chapterTitle=add(diary,"h3","");
    const chapterBody=add(diary,"p","farm-ellie-chapter");
    const nowTip=add(diary,"p","farm-ellie-diary-tip");
    const lock=add(diary,"p","farm-ellie-next-locked");
    const nav=add(diary,"nav","farm-ellie-nav");
    const prev=button(nav,"","",()=>{chapter--;renderStory();});
    const next=button(nav,"","",()=>{chapter++;renderStory();});
    const wealth=button(diary,"farm-ellie-wealth","",()=>{
      dialog.close();window.dispatchEvent(new Event("littlefarm-ellie-wealth"));
    });
    dialog.addEventListener("click",e=>{if(e.target===dialog)dialog.close();});
    dialog.addEventListener("keydown",e=>{if(e.key==="Escape")e.stopPropagation();});
    dialog.addEventListener("close",()=>{
      if(dialog.open){if(!skills.hidden)skillUi.render();return;}
      skillUi.stopPan?.();
      window.dispatchEvent(new Event("littlefarm-more-visibility"));
      if(openedFromMenu&&canReadDiary()&&!document.querySelector("dialog[open]"))
        document.getElementById("farmMoreButton").focus({preventScroll:true});
      openedFromMenu=false;
    });
    const languagePicker=document.getElementById("languageSelect");
    languagePicker.addEventListener("change",()=>{localize();if(dialog.open)renderStory();});
    let chapter=0,point=null,walk=null,errand=null,workRetryAt=0,millRetryAt=0,pauseUntil=0,identity=null,zoomGeometry=null,placementRetry=0,
      currentKey="",tipSignature="",tipQueue=0,bubbleUntil=0,nextSpeech=0,priorLevel=-1,priorClean=null,skin=-1,outfit=null,outfitKey="",
      view=null,width=0,height=0,walkHeading="left",lastTurn=0,seated=false,workFx=null,workRaf=0,porchTrip=null,returnAfterWork=false,porchRetryAt=0,
      firstRun=false,diaryOpened=false,openedFromMenu=false,pendingMilestone="",worldStamp="",walkingRaf=0,visibleBefore=false,spokenAt=0;
    // The diary belongs to the player menu, not to Ellie's on-map actor.
    const canReadDiary=()=>live()&&!screen.classList.contains("screen-hidden")&&!screen.classList.contains("is-world-editing")&&
      !document.body.classList.contains("farm-interior-view")&&!document.hidden;
    const visible=()=>canReadDiary()&&!sewingInProgress()&&!(typeof farmEllieInBed==="function"&&farmEllieInBed());
    function localize(){
      settings.textContent=words().open;sprite.setAttribute("aria-label",words().open);close.setAttribute("aria-label",words().close);
      if(currentKey){speech.textContent=words()[currentKey];labelBubble();}
    }
    function showPane(isSkills){
      diary.hidden=isSkills;skills.hidden=!isSkills;
      dialog.classList.toggle("has-ellie-tree",isSkills);
      diaryButton.setAttribute("aria-pressed",String(!isSkills));
      skillsButton.setAttribute("aria-pressed",String(isSkills));
      if(isSkills)skillUi.render(true);else skillUi.stopPan?.();
      dialog.scrollTop=0;
    }
    function renderStory(){
      diaryButton.textContent=ellieCookText("diary");skillsButton.textContent=ellieCookText("skills");
      if(!skills.hidden)skillUi.render();
      const copy=words(),unlocked=story.unlocked(isClean(),farmState.houseLevel);
      chapter=Math.min(unlocked-1,Math.max(0,chapter));
      const [title,body]=copy.chapters[chapter];
      const selected=currentOutfit();
      if(selected)window.paintFarmOutfitPreview(portrait,selected);
      else{
        delete portrait.dataset.elliePaint;
        const source=art(Math.max(0,chapter-1));
        if(portrait.getAttribute("src")!==source)portrait.src=source;
      }
      overline.textContent=copy.eyebrow;counter.textContent=format(copy.chapter,{n:chapter+1,total:copy.chapters.length});
      chapterTitle.textContent=title;chapterBody.textContent=body;
      nowTip.textContent="Ellie: "+copy[currentTips(Date.now())[0]];
      lock.textContent=copy.locked;lock.hidden=chapter<unlocked-1||unlocked===copy.chapters.length;
      prev.textContent=copy.prev;prev.disabled=chapter===0;
      next.textContent=copy.next;next.disabled=chapter>=unlocked-1;
      wealth.hidden=document.getElementById("farmRankingButton")?.disabled!==false;wealth.textContent=copy.wealth;
      dialog.scrollTop=0;
    }
    function openStory(source){
      if(!canReadDiary()||dialog.open||document.querySelector("dialog[open]")||(source==="sprite"&&(!visible()||suppressClick())))return;
      openedFromMenu=source==="menu";
      if(openedFromMenu)closeFarmMore();
      stopWorkFx();cancelErrand(performance.now());cancelPorchTrip(performance.now());stopWalk(performance.now());chapter=diaryOpened?story.unlocked(isClean(),farmState.houseLevel)-1:0;diaryOpened=true;
      showPane(false);renderStory();dialog.showModal();
      window.dispatchEvent(new Event("littlefarm-more-visibility"));
    }
    function labelBubble(){
      bubble.setAttribute("aria-label","Ellie: "+speech.textContent+" · "+words().dismiss);
    }
    function draw(p){
      const x=p.x/zoomGeometry.cols*width,y=p.y/zoomGeometry.rows*height;
      const transform="translate3d("+x+"px,"+y+"px,0)";
      actor.style.transform=transform;speechLayer.style.transform=transform;
      positionBubble(p);
    }
    function positionBubble(p){
      if(!p||bubble.hidden||!zoomGeometry)return;
      if(!view?.width||!width)return;
      const x=view.x+p.x/zoomGeometry.cols*width*view.zoom;
      const y=view.y+p.y/zoomGeometry.rows*height*view.zoom;
      const half=Math.min(91,(view.width-22)/2);
      const offset=Math.max(11+half-x,Math.min(view.width-11-half-x,0));
      speechLayer.style.setProperty("--ellie-shift",(offset/view.zoom)+"px");
      speechLayer.style.setProperty("--ellie-tip-scale",1/view.zoom);
      speechLayer.style.setProperty("--ellie-tail-shift",offset+"px");
      speechLayer.classList.toggle("speech-below",y<159);
      speechLayer.classList.toggle("seated",seated);
    }
    function at(now){
      if(!walk)return point;
      const t=Math.min(1,Math.max(0,(now-walk.start)/walk.ms));
      return story.walkPoint(walk.path,story.walkProgress(t));
    }
    function stopWalk(now){
      if(!walk)return;
      point=at(now);walk=null;actor.classList.remove("walking");
      cancelAnimationFrame(walkingRaf);walkingRaf=0;paintActorFrame();draw(point);
    }
    function moveFrame(ts){
      walkingRaf=0;if(!walk)return;
      if(!visible()){stopWalk(ts);return;}
      const pos=at(ts),ahead=at(ts+230);
      // Accumulate on-screen world distance, not time; pauses never cycle feet.
      walk.distance+=Math.hypot((pos.x-walk.previous.x)*width/zoomGeometry.cols,
        (pos.y-walk.previous.y)*height/zoomGeometry.rows);
      walk.previous=pos;
      walk.gait=Math.floor(walk.distance/Math.max(5,sprite.offsetHeight*.145))%strides.length;
      if(ts-lastTurn>155){
        const next=pathHeading(pos,ahead);
        if(next!==walkHeading){walkHeading=next;lastTurn=ts;}
      }
      paintActorFrame();draw(pos);
      if(ts>=walk.start+walk.ms){
        const completed=walk;
        point=walk.path.samples.at(-1);walk=null;actor.classList.remove("walking");pauseUntil=ts+360+Math.random()*660;
        paintActorFrame();
        if(completed.work===errand&&errand)arriveAtFire(ts);
        else if(completed.work===porchTrip&&porchTrip)finishPorchTrip(ts);
      }else walkingRaf=requestAnimationFrame(moveFrame);
    }
    function beginWalk(path,ts,work=null){
      const lead=story.walkPoint(path,.12);
      walkHeading=pathHeading(point,lead);
      lastTurn=ts;actor.classList.add("walking");
      walk={path,work,start:ts,ms:Math.max(800,path.total*(work?1430:1700)),previous:point,distance:0,gait:0};
      paintActorFrame();
      walkingRaf=requestAnimationFrame(moveFrame);
    }
    function sitOnPorch(seat){
      seated=true;actor.classList.add("seated");walkHeading="left";
      point=seat;paintActorFrame();draw(seat);
    }
    function cancelPorchTrip(ts){
      if(!porchTrip)return;
      if(walk?.work===porchTrip)stopWalk(ts);
      porchTrip=null;delete actor.dataset.porch;
    }
    function finishPorchTrip(ts){
      const {leaving,seat}=porchTrip;
      porchTrip=null;delete actor.dataset.porch;
      if(leaving){pauseUntil=ts+260;return;}
      returnAfterWork=false;sitOnPorch(seat);pauseUntil=ts+850;
    }
    function takePorchTrip(g,ts,leaving=false){
      if(porchTrip||!point||ts<porchRetryAt)return false;
      stopWalk(ts);
      const path=story.porchPath(point,g.seat,g.allowed,leaving,g.stairAllowed);
      if(!path){porchRetryAt=ts+2200;return false;}
      const trip={seat:g.seat,leaving};
      porchTrip=trip;actor.dataset.porch=leaving?"leaving":"returning";
      seated=false;actor.classList.remove("seated");paintActorFrame();
      bubble.hidden=true;
      // Animate even with motion reduction (without the gait bounce). The
      // character should not blink across the farm or the stairs.
      if(path.total>.015)beginWalk(path,ts,trip);
      else finishPorchTrip(ts);
      return true;
    }
    function arriveAtFire(ts){
      faceWork(errand.centerX>=point.x?"right":"left");
      actor.dataset.errand=errand.spot?"at-river":errand.worm?"at-worm-farm":"at-fire";
      errand.arrived=ts+230;
    }
    function cancelErrand(ts){
      if(!errand)return;
      if(walk?.work===errand)stopWalk(ts);
      errand=null;delete actor.dataset.errand;
    }
    const workCovered=()=>!!document.querySelector("dialog[open],.overlay.show,#seedShop.show,#farmInventory.show");
    const blend=(a,b,t)=>a+(b-a)*t;
    const clamp01=t=>Math.min(1,Math.max(0,t));
    const ease=t=>t*t*(3-2*t);
    // Re-pose Ellie's existing painted clothes, hair and legs rather than shaking the idle sprite.
    // Coordinates use the original outfit frame's 148×224 canvas. The reaching arm is independent
    // of the waist and its hand provides the contact point for every carried item.
    function drawWorkPose(phase,t,h,face,dx,dy){
      const idleArt=hasFrame(skin,"left","idle")||lastSideIdle;
      if(!rigContext||!sourceContext||!idleArt?.naturalWidth)return null;
      lastSideIdle=idleArt;
      if(workBodySource!==idleArt.src){
        sourceContext.clearRect(0,0,148,224);
        sourceContext.drawImage(idleArt,0,0,148,224);
        // Remove the resting near arm while leaving the right edge of each outfit.
        const edge=skin===3?[[89,69],[90,81],[91,94],[94,105],[96,118],[96,135]]:
          [[89,69],[91,80],[90,94],[88,104],[89,116],[91,136]];
        sourceContext.globalCompositeOperation="destination-out";
        sourceContext.beginPath();sourceContext.moveTo(...edge[0]);
        for(const p of edge.slice(1))sourceContext.lineTo(...p);
        sourceContext.lineTo(122,139);sourceContext.lineTo(122,68);sourceContext.closePath();sourceContext.fill();
        sourceContext.globalCompositeOperation="source-over";
        workBodySource=idleArt.src;
      }
      const kind=phase.kind,collect=kind==="collect"||kind==="worm-collect",rodWork=kind==="cast"||kind==="fish-wait"||kind==="reel";
      const progress=(lo,hi)=>ease(clamp01((t-lo)/(hi-lo)));
      const extend=reduce.matches?0:collect?progress(.03,.44)*(1-progress(.49,.88)):
        kind==="cast"?progress(.12,.45)*(1-.28*progress(.54,.95)):
        kind==="fish-wait"?.72:kind==="reel"?.68-.45*progress(.11,.86)+.13*Math.sin(Math.PI*t*4):
        progress(.18,.55)*(1-progress(.58,.91));
      const pick=collect?.50:.62;
      const bend=reduce.matches?0:rodWork?(kind==="cast"?(.13*extend):(.11*Math.sin(t*Math.PI))):.46*extend;
      const ctx=rigContext;
      ctx.clearRect(0,0,224,270);ctx.save();ctx.translate(38,38);
      const sinks=rodWork?0:extend*8;
      // Boots and legs stay anchored while the hip lowers and head reaches over the worksite.
      ctx.drawImage(sourceBody,0,123,148,101,0,123+sinks,148,101-sinks);
      ctx.save();ctx.translate(74,128+sinks);ctx.rotate(-bend);ctx.translate(-74,-128);
      ctx.drawImage(sourceBody,0,0,148,133,0,0,148,133);
      // Reach target is constrained to Ellie's arm length. Across an unusually wide footprint,
      // only the final tiny movement is carried separately by the ingredient/tool sprite.
      const low=rodWork?0:Math.max(0,Math.min(22,(dy/h+1)*16));
      const forward=Math.min(17,Math.abs(dx/h)*13);
      const shake=kind==="reel"&&!reduce.matches?Math.sin(t*Math.PI*4)*7:0;
      const sx=88,sy=72;
      const hx=rodWork?65-36*extend+(kind==="cast"?21*(1-progress(0,.23)):0):
        blend(58,37-forward,extend);
      const hy=rodWork?106-29*extend+shake:blend(112,120+low,extend);
      const ex=blend(85,64,extend),ey=blend(100,101+low*.65,extend);
      const fore=s=>{ctx.beginPath();ctx.moveTo(ex,ey);ctx.lineTo(hx,hy);ctx.strokeStyle=s;ctx.stroke();};
      const sleeve=ctx.createLinearGradient(sx,sy,ex+10,ey);
      const fabric=skin===3?["#b4a378","#77774b","#53583a"]:["#f7e3ba","#d2b38e","#a9815e"];
      sleeve.addColorStop(0,fabric[0]);sleeve.addColorStop(.65,fabric[1]);sleeve.addColorStop(1,fabric[2]);
      const skinTone=ctx.createLinearGradient(ex,ey-7,hx+2,hy+7);
      skinTone.addColorStop(0,"#d69a6c");skinTone.addColorStop(.48,"#f3bf8f");skinTone.addColorStop(1,"#dc9965");
      ctx.lineCap="round";
      ctx.lineWidth=15;ctx.beginPath();ctx.moveTo(sx,sy);ctx.quadraticCurveTo(sx+2,sy+12,ex,ey);
      ctx.strokeStyle=fabric[2];ctx.stroke();
      ctx.lineWidth=12;ctx.strokeStyle=sleeve;ctx.stroke();
      ctx.lineWidth=9;fore("#ba815b");ctx.lineWidth=7;fore(skinTone);
      const grip=rodWork||collect&&t>=pick||!collect&&t<pick;
      ctx.save();ctx.translate(hx,hy);ctx.rotate(Math.atan2(hy-ey,hx-ex));
      ctx.fillStyle="#ba815b";ctx.beginPath();ctx.ellipse(1,0,5.9,4.35,0,0,Math.PI*2);ctx.fill();
      ctx.fillStyle=skinTone;ctx.beginPath();ctx.ellipse(1.45,-.55,4.9,3.65,0,0,Math.PI*2);ctx.fill();
      // The thumb opens on reach, closes over the item, and opens again when releasing.
      ctx.lineWidth=2.65;ctx.strokeStyle="#ecae7e";ctx.beginPath();ctx.moveTo(1,-1);
      ctx.quadraticCurveTo(3,-3,grip?5:6.5,grip?-1.5:-4.6);ctx.stroke();ctx.restore();
      ctx.restore();ctx.restore();
      actor.classList.add("has-work-pose");
      const angle=-bend,rx=hx-74,ry=hy-128;
      return {x:(rx*Math.cos(angle)-ry*Math.sin(angle))*h/224*(-face),
        y:(128+sinks+rx*Math.sin(angle)+ry*Math.cos(angle)-224)*h/224};
    }
    function stopWorkFx(){
      if(!workFx)return;
      workFx=null;cancelAnimationFrame(workRaf);workRaf=0;props.hidden=true;
      delete actor.dataset.work;props.removeAttribute("data-phase");actor.classList.remove("has-work-pose");
      propArt.removeAttribute("src");
    }
    function startWorkFx(phases,ts,context){
      stopWorkFx();
      if(!phases.length)return;
      workFx={phases,phase:0,ts,context,owner:farmState};
      props.hidden=false;if(phases[0].kind!=="cast")bubble.hidden=true;
      workRaf=requestAnimationFrame(paintWorkFx);
    }
    function paintWorkFx(ts){
      workRaf=0;
      const fx=workFx;if(!fx)return;
      if(fx.owner!==farmState||!visible()||workCovered()||window.LittleFarmCanAutomate?.()===false){
        stopWorkFx();return;
      }
      let phase=fx.phases[fx.phase];
      let t=phase.kind==="fish-wait"?0:clamp01((ts-fx.ts)/(reduce.matches?phase.short:phase.ms));
      if(t===1){
        pauseUntil=ts+380;
        if(phase.kind==="cast")fx.phases.push({kind:"fish-wait"});
        fx.phase++;fx.ts=ts;phase=fx.phases[fx.phase];t=0;
        if(!phase){stopWorkFx();return;}
      }
      if(phase.kind==="fish-wait"){
        const now=Date.now(),spots=[fx.context.spot];
        if(!planEllieFishing(spots,now,FARM_ELLIE_FISHING_APPROACH_MS)){stopWorkFx();return;}
        if(planEllieFishing(spots,now)){
          const caught=stepEllieFishing(fx.context.spot,now);
          if(!caught){workRetryAt=ts+10000;stopWorkFx();return;}
          const info=caught.gold?farmGoldItemInfo("fish",caught.id):farmFishItem(caught.id);
          phase={kind:"reel",art:info?.art,ms:1800,short:1200};
          fx.phases.push(phase);fx.phase++;fx.ts=ts;
        }
      }
      const {x,y}=fx.context;
      const dx=(x-point.x)*width/zoomGeometry.cols,dy=(y-point.y)*height/zoomGeometry.rows;
      const h=sprite.offsetHeight||68,w=sprite.offsetWidth||44;
      const face=actor.classList.contains("facing-right")?1:-1;
      const hand=drawWorkPose(phase,t,h,face,dx,dy)||{x:face*w*.28,y:-h*.48};
      const waiting=phase.kind==="fish-wait";
      const flying=waiting||phase.kind==="cast"||phase.kind==="reel";
      if(actor.dataset.work!==phase.kind){
        actor.dataset.work=phase.kind;props.dataset.phase=phase.kind;
        if(phase.art)propArt.src=phase.art;else propArt.removeAttribute("src");
      }
      propArt.hidden=!phase.art;
      steam.style.transform="translate("+dx+"px,"+dy+"px)";
      if(flying){
        const isCast=phase.kind==="cast";
        const rodL=h*.63;
        const angle=reduce.matches?-0.62:waiting?-.52:isCast?blend(-2.15,-.52,ease(clamp01(t/.42))):
          blend(-.55,-1.75,ease(clamp01(t/.79)))+Math.sin(t*19)*.07;
        const tx=hand.x+face*Math.cos(angle)*rodL,ty=hand.y+Math.sin(angle)*rodL;
        const castT=reduce.matches?1:ease(clamp01(t/.55));
        const reelT=reduce.matches?1:ease(clamp01(t/.76));
        const endX=waiting?dx:isCast?blend(tx,dx,castT):blend(dx,hand.x+face*10,reelT);
        const endY=waiting?dy:isCast?blend(ty,dy,castT)-(reduce.matches?0:Math.sin(castT*Math.PI)*24):
          blend(dy,hand.y+6,reelT)-(reduce.matches?0:Math.sin(reelT*Math.PI)*31);
        // Paths are relative to the feet. Preserve the actual nearby water tile.
        rod.setAttribute("d","M "+hand.x+" "+hand.y+" Q "+(tx-face*rodL*.13)+" "+(ty+rodL*.21)+" "+tx+" "+ty);
        line.setAttribute("d","M "+tx+" "+ty+" Q "+((tx+endX)/2)+" "+((ty+endY)/2+5)+" "+endX+" "+endY);
        bobber.setAttribute("cx",endX);bobber.setAttribute("cy",endY);
        bobber.style.opacity=isCast||waiting?"1":"0";
        const wave=isCast?clamp01((t-.46)/.48):clamp01(t/.32);
        ripple.setAttribute("cx",dx);ripple.setAttribute("cy",dy);
        ripple.setAttribute("rx",4+wave*15);ripple.setAttribute("ry",2+wave*5);
        ripple.style.opacity=reduce.matches?"0":String(wave>0?(1-wave)*.78:0);
        propArt.style.transform="translate("+endX+"px,"+endY+"px) translate(-50%,-55%) rotate("+(reduce.matches?0:Math.sin(t*20)*(1-reelT)*24)+"deg)";
        propArt.style.opacity="1";
      }else{
        const collect=phase.kind==="collect"||phase.kind==="worm-collect";
        const transfer=reduce.matches?(collect?1:0):
          collect?ease(clamp01((t-.40)/.13)):ease(clamp01((t-.54)/.14));
        // The visible grasp or release is at the edge nearest the hand, not the far
        // side of a large pot, which would make the item jump across the scene.
        const gap=Math.hypot(dx-hand.x,dy-hand.y)||1;
        const close=Math.min(1,h*.13/gap);
        const edgeX=blend(hand.x,dx,close),edgeY=blend(hand.y,dy,close);
        const fxX=collect?blend(edgeX,hand.x,transfer):blend(hand.x,edgeX,transfer);
        const fxY=collect?blend(edgeY,hand.y,transfer):blend(hand.y,edgeY,transfer);
        propArt.style.transform="translate("+fxX+"px,"+fxY+"px) translate(-50%,-70%)";
        propArt.style.opacity=String(reduce.matches?1:collect?
          clamp01((t-.33)/.14)*(1-clamp01((t-.89)/.11)):1-clamp01((t-.60)/.18));
      }
      // Hold the rod still without running the animation loop for a whole minute.
      // The ordinary gameplay tick will refresh/cancel this pose as needed.
      if(!waiting)workRaf=requestAnimationFrame(paintWorkFx);
    }
    function workAtCampfire(g,task,fireKey,ts){
      if(!task?.kind||!fireKey){ellieCampfireBlocked=false;cancelErrand(ts);return false;}
      if(errand){
        if(errand.arrived&&ts>=errand.arrived){
          const against=errand.target;
          if(!g.allowed(point.x,point.y)||Math.hypot(point.x-against.x,point.y-against.y)>.07){
            cancelErrand(ts);return false;
          }
          const work=errand;
          returnAfterWork=true;
          cancelErrand(ts);pauseUntil=ts+730;
          if(work.spot){
            startWorkFx([{kind:"cast",ms:1550,short:400}],ts,{
              spot:work.spot,x:work.spot.x+.5,y:work.spot.y+.5
            });
          }else if(work.kind==="mill"){
            const {result,recipe}=stepEllieMill(g.mill);
            if(result==="ok"&&g.mill){
              const {x,y,w,h}=g.mill;
              startWorkFx([
                {kind:"start",art:cropRasterSprite(recipe.ingredient,"produce"),ms:1120,short:680},
                {kind:"collect",art:livestockArt(recipe.item),ms:1180,short:730}
              ],ts,{x:x+w/2,y:y+h*.68});
            }else millRetryAt=ts+(result==="save"?10000:4000);
          }else if(work.worm){
            const action=planEllieWorms(g.wormFarm),result=stepEllieWorms(g.wormFarm);
            if(result==="save")workRetryAt=ts+10000;
            if(result==="ok"&&action){
              const art=action.kind==="worm-collect"?farmFishItem("worm").art:cropRasterSprite(action.id,"produce");
              const {x,y,w,h}=g.wormFarm;
              startWorkFx([{kind:action.kind,art,ms:1350,short:850}],ts,{x:x+w/2,y:y+h*.43});
            }
          }else{
            const prior=farmState.cookingJob,result=stepEllieCooking();
            if(result==="save")workRetryAt=ts+10000;
            if(g.campfire&&(result==="collected"||result==="started")){
              const phases=[],job=farmState.cookingJob;
              if(result==="collected"&&prior?.id){
                phases.push({kind:"collect",art:farmCookingArt(prior.id),ms:1280,short:840});
              }
              if(job&&job!==prior&&job.ellie){
                const ingredients=Object.keys(FARM_RECIPE_MAP.get(job.id)?.ingredients||{});
                const ingredient=ingredients[0];
                phases.push({kind:"start",art:ingredient?farmRecipeIngredientArt(ingredient):farmCookingArt(job.id),ms:1250,short:780});
              }
              const {x,y,w,h}=g.campfire;
              startWorkFx(phases,ts,{x:x+w/2,y:y+h*.37});
            }
          }
        }
        return true;
      }
      if(ts<workRetryAt)return false;
      stopWalk(ts);
      let path=null,spot=null,centerX;
      const worm=task.kind==="worm-start"||task.kind==="worm-collect";
      if(task.kind==="fish"){
        const nearest=task.spots.flatMap(spot=>spot.banks.map(bank=>({spot,bank}))).sort((a,b)=>
          Math.hypot(point.x-a.bank.bx,point.y-a.bank.by)-Math.hypot(point.x-b.bank.bx,point.y-b.bank.by));
        for(const candidate of nearest.slice(0,8)){
          const {bank}=candidate;
          path=story.campfirePath(point,{x:bank.x,y:bank.y,w:1,h:1},g.allowed);
          if(path){spot={...candidate.spot,x:bank.x,y:bank.y};centerX=bank.x+.5;break;}
        }
      }else{
        const target=worm?g.wormFarm:task.kind==="mill"?g.mill:g.campfire;
        if(target){path=story.campfirePath(point,target,g.allowed);centerX=target.x+target.w/2;}
      }
      if(!path){
        if(task.kind==="mill")millRetryAt=ts+10000;
        else {ellieCampfireBlocked=!worm&&task.kind!=="fish";workRetryAt=ts+4000;}
        return false;
      }
      ellieCampfireBlocked=false;
      const target=path.samples.at(-1);
      errand={key:fireKey,kind:task.kind,job:task.previous,target,centerX,spot,worm,arrived:0};
      actor.dataset.errand=task.kind;
      if(path.total<.06||reduce.matches){
        point=target;draw(point);arriveAtFire(ts);
      }else beginWalk(path,ts,errand);
      return true;
    }
    function say(key,ts){
      if(!key||dismissed.has(key)){nextSpeech=ts+16500;return;}
      currentKey=key;speech.textContent=words()[key];labelBubble();bubble.hidden=false;spokenAt=ts;
      bubbleUntil=ts+(key==="intro"?8200:7400);nextSpeech=ts+16500;positionBubble(at(ts));
    }
    function paintOutfit(stage,selected){
      stage=wardrobeStage(selected,stage);
      const color=outfitColor(selected),key=(selected?.id||"auto")+":"+stage+":"+color;
      if(outfitKey===key)return;
      skin=stage;outfit=selected;outfitKey=key;
      // Drop obsolete detached wardrobes to avoid unbounded memory while browsing dozens of colors.
      for(const [k,entry] of frames){
        if(k.endsWith("|")||k.endsWith("|"+color)||entry.node===shownFrame)continue;
        entry.node.remove();frames.delete(k);
      }
      const warm=(direction,pose)=>{
        const source=frameSource(stage,direction,pose);
        requestFrame(source);
        if(color)requestFrame(source,color);
      };
      warm("left","seated");
      for(const direction of ["left","front","back"])
        for(const pose of ["idle","stride","step","opposite"])warm(direction,pose);
      paintActorFrame();
      window.paintFarmOutfitPreview(menuPortrait,selected);
      actor.dataset.look=String(stage);actor.dataset.outfit=selected?.id||"auto";
    }
    function stopSewing(){
      cancelAnimationFrame(sewingRaf);sewingRaf=0;
      sewingNode?.remove();sewingNode=null;sewingShown=null;sewingKey="";sewingOutfit=null;sewingFrames.clear();
    }
    function sewingInProgress(){
      if(typeof farmEllieSewingKnown!=="function"||!farmEllieSewingKnown()||typeof farmSewingJob!=="function")return null;
      const job=farmSewingJob();
      return job&&Number.isFinite(job.readyAt)&&job.readyAt>Date.now()?job:null;
    }
    function activeSewing(){
      if(!live()||document.hidden||!document.body.classList.contains("farm-interior-view"))return null;
      const job=sewingInProgress();
      if(!job)return null;
      const machine=document.getElementById("houseInteriorSewing");
      return machine&&!machine.closest(".interior-scene.placing")?{machine,job}:null;
    }
    function drawSewing(ts){
      sewingRaf=0;
      if(!sewingNode?.isConnected||document.hidden||Date.now()>=sewingOutfit?.readyAt||!live()){stopSewing();return;}
      const {stage,color}=sewingOutfit;
      // Hold the guiding hand at the fabric longer than the short return stroke.
      const phase=(ts-sewingOutfit.startedAt)%1320;
      const pose=reduce.matches||phase<860?0:1;
      const loaded=(id,tint)=>{
        const entry=sewingFrames.get(frameKey(sewingFrameSource(stage,id),tint));
        return entry?.ready?entry.node:null;
      };
      const next=loaded(pose,color)||loaded(0,color)||loaded(pose,"")||loaded(0,"");
      if(next&&next!==sewingShown){
        next.classList.add("is-ellie-sewing-frame");
        sewingShown?.classList.remove("is-ellie-sewing-frame");
        sewingShown=next;
      }
      sewingRaf=requestAnimationFrame(drawSewing);
    }
    function syncSewing(){
      const active=activeSewing();
      if(!active){if(sewingNode)stopSewing();return;}
      const selected=currentOutfit(),stage=wardrobeStage(selected,story.stage(farmState.houseLevel)),color=outfitColor(selected);
      const key=[active.job.readyAt,active.job.outfit,stage,color].join(":");
      if(sewingKey===key&&sewingNode?.parentNode===active.machine)return;
      stopSewing();
      sewingNode=add(active.machine,"span","farm-ellie-sewing");
      sewingNode.setAttribute("aria-hidden","true");
      sewingNode.dataset.facing="machine";
      sewingKey=key;sewingOutfit={stage,color,readyAt:active.job.readyAt,startedAt:performance.now()};
      for(const i of [0,1]){
        const path=sewingFrameSource(stage,i);
        requestFrame(path,"",sewingNode,sewingFrames);
        if(color)requestFrame(path,color,sewingNode,sewingFrames);
      }
      sewingRaf=requestAnimationFrame(drawSewing);
    }
    function tick(){
      const ts=performance.now();
      syncSewing();
      settings.hidden=!live()||screen.classList.contains("screen-hidden")||document.body.classList.contains("farm-interior-view");
      if(!visible()){
        if(visibleBefore){stopWorkFx();cancelErrand(ts);cancelPorchTrip(ts);stopWalk(ts);actor.hidden=true;bubble.hidden=true;}
        if(dialog.open&&!canReadDiary())dialog.close();
        visibleBefore=false;return;
      }
      const uid=window.LittleFarmProfileUid||"farm-session";
      if(identity!==uid){
        stopWorkFx();cancelErrand(ts);cancelPorchTrip(ts);stopWalk(ts);identity=uid;point=null;worldStamp="";placementRetry=0;workRetryAt=0;millRetryAt=0;ellieCampfireBlocked=false;priorLevel=-1;priorClean=null;
        seated=false;walkHeading="left";returnAfterWork=false;porchRetryAt=0;actor.classList.remove("seated");paintActorFrame();
        tipSignature="";tipQueue=0;dismissed.clear();firstRun=true;diaryOpened=false;currentKey="";pendingMilestone="";nextSpeech=0;bubble.hidden=true;spokenAt=0;
      }
      visibleBefore=true;
      const level=farmState.houseLevel,clean=isClean();
      paintOutfit(story.stage(level),currentOutfit());
      if(priorLevel>=0&&story.stage(level)>story.stage(priorLevel))pendingMilestone=level>=7?"dream":"home";
      if(priorClean===false&&clean){pendingMilestone="";tipSignature="";nextSpeech=0;}
      priorLevel=level;priorClean=clean;
      const g=geometry();zoomGeometry=g;view=camera();
      const worldWidth=workspace.offsetWidth,worldHeight=workspace.offsetHeight;
      const resized=width!==worldWidth||height!==worldHeight;
      width=worldWidth;height=worldHeight;
      const stamp=[g.cols,g.rows,g.anchor.x,g.anchor.y].join(":");
      if(stamp!==worldStamp){stopWorkFx();cancelErrand(ts);cancelPorchTrip(ts);stopWalk(ts);point=null;seated=false;returnAfterWork=false;actor.classList.remove("seated");worldStamp=stamp;placementRetry=0;workRetryAt=0;millRetryAt=0;porchRetryAt=0;}
      const covered=workCovered();
      const fireKey=g.campfire?Object.values(g.campfire).join(":"):"";
      const afkReady=window.syncEllieAfk?.()!==false;
      const cookingTask=afkReady&&!covered&&fireKey&&farmState.ellieCooking?.unlocked?planEllieCooking():null;
      const wormTask=afkReady&&!covered&&!cookingTask?.kind&&typeof planEllieWorms==="function"?planEllieWorms(g.wormFarm):null;
      const millTask=afkReady&&!covered&&ts>=millRetryAt&&g.mill&&typeof planEllieMill==="function"?planEllieMill(g.mill):null;
      const preferMill=millTask&&(!errand||errand.kind==="mill"||errand.kind==="fish");
      const fishingSpots=afkReady&&!covered&&!preferMill&&!cookingTask?.kind&&!wormTask&&typeof planEllieFishing==="function"?
        planEllieFishing(g.fishingSpots,Date.now(),FARM_ELLIE_FISHING_APPROACH_MS):null;
      if(workFx){
        const active=workFx.phases[workFx.phase]?.kind;
        const spot=workFx.context.spot;
        const shoreValid=spot&&fishingSpots?.some(candidate=>candidate.id===spot.id&&
          candidate.banks.some(bank=>bank.x===spot.x&&bank.y===spot.y));
        if(!afkReady||covered||!point||!g.allowed(point.x,point.y)||
          ((active==="fish-wait"||active==="cast")&&!shoreValid))stopWorkFx();
        else{
          if(resized)draw(point);
          if(active!=="fish-wait")return;
          paintWorkFx(ts);
          if(workFx?.phases[workFx.phase]?.kind==="reel")return;
        }
      }
      const task=preferMill?millTask:wormTask||(fishingSpots?{kind:"fish",spots:fishingSpots}:cookingTask);
      const taskKey=preferMill?"mill:"+Object.values(g.mill).join(":"):wormTask?"worm:"+Object.values(g.wormFarm).join(":"):
        fishingSpots?"river:"+fishingSpots.map(s=>s.id+":"+s.x+":"+s.y).join(","):fireKey;
      if(errand&&(!task?.kind||errand.key!==taskKey||errand.kind!==task.kind||errand.job!==task.previous))cancelErrand(ts);
      if(covered){
        cancelErrand(ts);cancelPorchTrip(ts);stopWalk(ts);bubble.hidden=true;
        if(dialog.open&&!skills.hidden)skillUi.render();
        return;
      }
      if(porchTrip){
        if(resized)draw(at(ts));
        return;
      }
      const shelter=story.shelterWeather(screen.dataset.weather)&&
        g.stairAllowed(g.seat.x,g.seat.y)&&g.stairAllowed(g.seat.x,g.seat.y,true);
      if(!shelter)returnAfterWork=false;
      const busyOutside=!!task?.kind&&(!!errand||ts>=workRetryAt)&&(!seated||ts>=pauseUntil);
      const wantsPorch=shelter&&(returnAfterWork||!busyOutside);
      if(wantsPorch){
        if(!point||seated){
          if(!point||!seated||point.x!==g.seat.x||point.y!==g.seat.y)sitOnPorch(g.seat);
          // On a fresh render no one saw Ellie travel, so she can start seated.
          returnAfterWork=false;
        }else{
          cancelErrand(ts);const returning=takePorchTrip(g,ts);
          actor.hidden=false;
          if(resized)draw(at(ts));
          if(returning||!busyOutside)return; // Wait instead of jumping through the house.
          returnAfterWork=false; // An inaccessible porch must not freeze reachable jobs.
        }
      }else{
        if(seated||(point&&!g.allowed(point.x,point.y)&&Math.abs(point.x-g.seat.x)<=.40&&point.y>=g.seat.y&&point.y<=g.seat.y+1.46)){
          takePorchTrip(g,ts,true);
          return;
        }
        const location=at(ts);
        if(location&&!g.allowed(location.x,location.y)){cancelErrand(ts);stopWalk(ts);point=null;placementRetry=0;}
        if(!point&&ts>=placementRetry){
          point=story.findDrySpot(g.anchor,g.allowed);
          placementRetry=ts+2500;
          if(point){draw(point);pauseUntil=ts+900;}
        }
      }
      if(!point||!shownFrame){actor.hidden=true;return;}
      actor.hidden=false;
      if(resized)draw(at(ts));
      if(!bubble.hidden&&ts>=bubbleUntil)bubble.hidden=true;
      const tips=currentTips(Date.now());const signature=tips.join(":");
      if(signature!==tipSignature){
        tipSignature=signature;tipQueue=0;dismissed.clear();
        if(!firstRun)nextSpeech=Math.min(nextSpeech,spokenAt+8100);
      }
      if(ts>=nextSpeech){
        if(firstRun){
          firstRun=false;
          let introduce=false;
          try{introduce=story.claimIntroduction(window.localStorage,window.LittleFarmProfileUid,farmState);}
          catch(_){/* An unavailable browser store must not cause repeat introductions. */}
          say(introduce?"intro":tips[tipQueue++%tips.length],ts);
        }
        else if(pendingMilestone){say(pendingMilestone,ts);pendingMilestone="";}
        else {const available=tips.filter(key=>!dismissed.has(key));say(available[tipQueue++%available.length],ts);}
      }
      const cookingVisit=!!workFx||(!seated&&workAtCampfire(g,task,taskKey,ts));
      if(!cookingVisit&&!seated&&!walk&&ts>=pauseUntil&&!reduce.matches){
        // A distant campfire must not strand Ellie outside the usual radius of the house.
        let roamAnchor=g.anchor;
        if(Math.hypot(point.x-g.anchor.x,point.y-g.anchor.y)>3.9){
          const fire=g.campfire;
          const nearby=fire?{x:fire.x+fire.w/2,y:fire.y+fire.h/2}:point;
          roamAnchor=Math.hypot(point.x-nearby.x,point.y-nearby.y)<3.4?nearby:point;
        }
        const path=story.buildWalk(point,roamAnchor,g.allowed);
        if(path)beginWalk(path,ts);
        else pauseUntil=ts+1200;
      }
      if(!bubble.hidden)positionBubble(at(ts));
    }
    localize();setInterval(tick,500);document.addEventListener("visibilitychange",tick);
    window.addEventListener?.("littlefarm-outfit-change",tick);
    window.addEventListener?.("littlefarm-ellie-rest",tick);
    new MutationObserver(tick).observe(screen,{attributes:true,attributeFilter:["data-weather"]});
    reduce.addEventListener?.("change",()=>{
      if(reduce.matches&&!porchTrip){const now=performance.now();cancelErrand(now);stopWalk(now);}
    });
  };
})();
