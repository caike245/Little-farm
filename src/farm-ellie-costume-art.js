/* Layered, painted wardrobe accents shared by all Ellie poses. */
const FarmEllieCostumeArt=(()=>{
  function shape(ctx,d,fill,stroke,width=1){
    const p=new Path2D(d);
    ctx.fillStyle=fill;ctx.fill(p);
    if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke(p);}
    return p;
  }
  function gradient(ctx,x,y,a,b,stops){
    const g=ctx.createLinearGradient(x,y,a,b);
    stops.forEach(([p,c])=>g.addColorStop(p,c));return g;
  }
  function head(px,w,h){
    let top=-1;
    for(let y=0;y<h*.32;y++){
      let n=0;for(let x=0;x<w;x++)n+=px[(y*w+x)*4+3]>185;
      if(n>=Math.max(7,w*.08)){top=y;break;}
    }
    if(top<0)return null;
    let l=w,r=-1;
    const y=Math.min(h-1,top+Math.round(h*.047));
    for(let x=0;x<w;x++)if(px[(y*w+x)*4+3]>170){l=Math.min(l,x);r=Math.max(r,x);}
    return r-l<8?null:{top,x:(l+r)/2,s:(r-l)/54};
  }
  function bunny(ctx,px,w,h,{front,back,seated,rowMin,rowMax}){
    const ref=head(px,w,h);if(!ref)return;
    const s=Math.max(.6,Math.min(1.35,ref.s));
    const hoodY=Math.max(29*s,ref.top+12*s);
    ctx.save();ctx.translate(ref.x,hoodY);ctx.scale(s,s);
    ctx.lineJoin="round";
    const fleece=gradient(ctx,-20,-28,25,25,[[0,"#fff0ce"],[.35,"#f3c49e"],[.71,"#dc9e80"],[1,"#9a615c"]]);
    const pink=gradient(ctx,-14,-29,12,2,[[0,"#fcd1bf"],[.43,"#e9a0a0"],[1,"#a95f64"]]);
    ctx.save();ctx.scale(1,Math.min(1,(hoodY-2)/(47*s)));
    // Angle the near and far ears separately on the side sprite.
    shape(ctx,front||back?"M-19 -4 C-27 -13 -37 -40 -28 -45 C-20 -49 -10 -23 -9 -6Z":"M-11 -3 C-13 -12 -11 -42 -2 -44 C7 -45 6 -19 2 -4Z",fleece,"#925f55");
    shape(ctx,front||back?"M-19 -11 C-25 -20 -30 -37 -27 -39 C-23 -41 -17 -25 -14 -12Z":"M-7 -11 C-8 -22 -6 -38 -2 -39 C2 -39 1 -20 -2 -11Z",pink);
    shape(ctx,"M8 -6 C10 -19 15 -40 25 -44 C36 -48 28 -27 21 -12 L17 -4Z",fleece,"#925f55");
    shape(ctx,"M13 -11 C16 -24 23 -38 27 -38 C29 -35 21 -21 17 -12Z",pink);
    ctx.restore();
    const hood=back
      ?"M-30 25 C-38 10 -28 -7 -15 -12 C8 -21 32 -3 33 13 C34 26 26 42 11 43 C-7 47 -24 42 -30 25Z"
      :front
      ?"M-33 26 C-40 10 -31 -9 -12 -13 C11 -20 34 -7 36 12 C37 27 28 42 13 44 Q8 44 11 39 C23 30 26 22 24 11 C21 -1 11 -4 0 -3 C-15 -3 -24 5 -25 17 C-26 26 -21 34 -12 40 Q-7 46 -16 44 C-25 41 -31 35 -33 26Z"
      :"M-27 33 C-19 34 -16 38 -8 42 C2 50 23 44 31 30 C42 11 31 -10 13 -13 C-7 -17 -24 -8 -27 6 C-18 2 -11 0 -2 3 C9 6 13 13 12 25 C11 35 3 38 -3 38 Q-15 30 -27 33Z";
    shape(ctx,hood,fleece,"#925f55",1.1);
    ctx.strokeStyle="#fff1ced0";ctx.lineWidth=1.3;
    ctx.stroke(new Path2D("M-23 0 C-16 -10 5 -14 17 -7 M24 -38 Q20 -33 16 -24"));
    ctx.restore();
    const y=Math.round(h*(seated?.59:.48)),l=rowMin[y],r=rowMax[y];
    if(r-l<8)return;
    const cx=l+(r-l)*(front||back?.5:.37),ww=(r-l)*.35;
    if(!back){
      const bib=gradient(ctx,cx-ww,y-10,cx+ww,y+20,[[0,"#fff5dd"],[.58,"#f4d7b4"],[1,"#c68f77"]]);
      ctx.fillStyle=bib;ctx.beginPath();ctx.ellipse(cx,y,ww*.75,h*.104,front?0:.13,0,Math.PI*2);ctx.fill();
      ctx.fillStyle="#a95d58";ctx.beginPath();ctx.arc(cx,y-h*.073,h*.013,0,Math.PI*2);ctx.fill();
    }else{
      const tail=ctx.createRadialGradient(cx-ww*.14,y+9,0,cx,y+16,ww);
      tail.addColorStop(0,"#fff5dc");tail.addColorStop(.7,"#ecd3b2");tail.addColorStop(1,"#b17a67");
      ctx.fillStyle=tail;ctx.beginPath();ctx.arc(cx,y+16,ww*.82,0,Math.PI*2);ctx.fill();
    }
  }
  function gala(ctx,px,w,h,{front,back,seated,rowMin,rowMax}){
    const waist=Math.round(h*(seated?.61:.47)),l=rowMin[waist],r=rowMax[waist];
    if(r-l<w*.10)return;
    const cx=(l+r)/2,span=r-l;
    let foot=waist;
    for(let y=waist;y<h;y++)for(let x=0;x<w;x++)if(px[(y*w+x)*4+3]>145){foot=y;break;}
    const hem=Math.min(h-2,Math.max(waist+h*.17,foot-(seated?h*.17:h*.036)));
    const len=hem-waist,half=Math.min(w*.32,span*(seated?.95:.92));
    ctx.save();ctx.translate(cx,waist);ctx.lineJoin="round";ctx.lineCap="round";
    const x=(n)=>+(half*n).toFixed(2),y=(n)=>+(len*n).toFixed(2);
    const skirt="M"+x(-.60)+" -1 Q0 "+y(.06)+" "+x(.55)+" -1 C"+x(.55)+" "+y(.27)+" "+x(.86)+" "+y(.62)+" "+x(1)+" "+y(.91)+" Q"+x(.65)+" "+y(1.04)+" "+x(.33)+" "+y(.98)+" Q0 "+y(1.03)+" "+x(-.36)+" "+y(.98)+" Q"+x(-.8)+" "+y(1.02)+" "+x(-1)+" "+y(.90)+" C"+x(-.74)+" "+y(.61)+" "+x(-.55)+" "+y(.26)+" "+x(-.60)+" -1Z";
    const fabric=gradient(ctx,-half,0,half,len*.47,[[0,"#641d34"],[.22,"#a82a42"],[.4,"#d34c58"],[.57,"#ac293f"],[.78,"#8a1d39"],[1,"#4c1830"]]);
    const p=shape(ctx,skirt,fabric,"#592337",1.2);
    ctx.save();ctx.clip(p);
    for(const [i,end] of [-.77,-.42,-.09,.28,.63,.88].entries()){
      const fold="M"+x(end*.24)+" 1 Q"+x(end*.31)+" "+y(.47)+" "+x(end)+" "+y(.97);
      ctx.lineWidth=i%2?1.6:2.2;ctx.strokeStyle=i%2?"#581a3460":"#f48d7976";ctx.stroke(new Path2D(fold));
    }
    ctx.lineWidth=1;ctx.strokeStyle="#f5bd829e";
    ctx.stroke(new Path2D("M"+x(-1)+" "+y(.87)+" Q0 "+y(1.01)+" "+x(1)+" "+y(.88)));ctx.restore();
    const sash=gradient(ctx,-half,0,half,0,[[0,"#8a503c"],[.5,"#f4c171"],[1,"#87453b"]]);
    shape(ctx,"M"+x(-.61)+" -3 Q0 2 "+x(.55)+" -3 L"+x(.57)+" 2 Q0 9 "+x(-.61)+" 2Z",sash);
    ctx.fillStyle="#ffdc8c";ctx.beginPath();ctx.arc(x(back?.41:front?0:-.31),2,2.25,0,Math.PI*2);ctx.fill();
    ctx.restore();
  }
  function paint(ctx,px,w,h,options){
    if(options.tailoring==="bunny")bunny(ctx,px,w,h,options);
    else if(options.tailoring==="gala")gala(ctx,px,w,h,options);
  }
  return Object.freeze({paint});
})();
if(typeof module!=="undefined")module.exports=FarmEllieCostumeArt;
