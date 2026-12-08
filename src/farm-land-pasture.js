/* Paint the unowned pasture and its wooden property line on one static map layer. */
const FarmLandPasture=(()=>{
  function frontier(polygons){
    const segments=new Map();
    for(const poly of polygons)for(let i=0;i<poly.length;i++){
      const a=poly[i],b=poly[(i+1)%poly.length];
      const key=[a.join(','),b.join(',')].sort().join(':');
      if(segments.has(key))segments.delete(key);else segments.set(key,[a,b]);
    }
    return [...segments.values()];
  }

  function paintFence(ctx,polygons,offsetX,offsetY){
    const rails=[],posts=new Map();
    for(const [[ax,ay],[bx,by]] of frontier(polygons)){
      const dx=bx-ax,dy=by-ay,length=Math.hypot(dx,dy);
      const count=Math.max(1,Math.round(length/.87));
      for(let i=0;i<=count;i++){
        const t=i/count,x=ax+dx*t+offsetX,y=ay+dy*t+offsetY;
        const key=x.toFixed(4)+','+y.toFixed(4);
        if(!posts.has(key))posts.set(key,{x,y});
        if(i)rails.push([x-dx/count,y-dy/count,x,y]);
      }
    }
    const stroke=(x1,y1,x2,y2,weight,color)=>{
      ctx.strokeStyle=color;ctx.lineWidth=weight;
      ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();
    };
    ctx.lineCap='round';
    // Ground contact, then the two rails. Moving the rail planes a little to
    // the right keeps the side fences readable in the map's top-down view.
    for(const [ax,ay,bx,by] of rails){
      stroke(ax+.045,ay+.035,bx+.045,by+.035,.17,'#354a2760');
      for(const lift of [.12,.26]){
        const shift=lift*.56;
        stroke(ax+shift,ay-lift,bx+shift,by-lift,.096,'#5b3b23');
        stroke(ax+shift,ay-lift-.012,bx+shift,by-lift-.012,.065,'#a36c39');
        stroke(ax+shift,ay-lift-.033,bx+shift,by-lift-.033,.018,'#f0c483');
      }
    }
    for(const {x,y} of posts.values()){
      const topX=x+.185,topY=y-.34;
      ctx.fillStyle='#30452660';ctx.beginPath();ctx.ellipse(x+.025,y+.016,.115,.065,0,0,Math.PI*2);ctx.fill();
      stroke(x,y,topX,topY,.125,'#614025');
      stroke(x-.016,y-.012,topX-.018,topY,.076,'#ab743d');
      stroke(x-.034,y-.031,topX-.037,topY,.017,'#e3ae68');
      ctx.fillStyle='#f1c88a';ctx.beginPath();ctx.ellipse(topX-.01,topY-.008,.06,.039,0,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='#a97442';ctx.beginPath();ctx.ellipse(topX-.01,topY-.009,.032,.018,0,0,Math.PI*2);ctx.fill();
    }
  }

  function paint(ctx,{polygons,grass,originX,originY,x,y,w,h}){
    const dx=originX-x,dy=originY-y;
    ctx.fillStyle='#7c9d46';ctx.fillRect(0,0,w,h);
    if(grass.complete&&grass.naturalWidth){
      const pattern=ctx.createPattern(grass,'repeat');
      if(pattern){
        pattern.setTransform(new DOMMatrix([4/grass.naturalWidth,0,0,3.7/grass.naturalHeight,dx,dy]));
        ctx.fillStyle=pattern;ctx.fillRect(0,0,w,h);
      }
    }
    ctx.beginPath();
    for(const poly of polygons){
      poly.forEach(([px,py],i)=>i?ctx.lineTo(px+dx,py+dy):ctx.moveTo(px+dx,py+dy));
      ctx.closePath();
    }
    // Keep real scenery inside owned parcels and only show the pasture outside.
    ctx.globalCompositeOperation='destination-out';ctx.fillStyle='#000';ctx.fill();
    ctx.globalCompositeOperation='source-over';
    paintFence(ctx,polygons,dx,dy);
  }

  return Object.freeze({frontier,paint});
})();
