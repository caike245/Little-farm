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

  const pointKey=([x,y])=>x.toFixed(5)+','+y.toFixed(5);
  const fenceLayout=polygons=>layoutFenceEdges(frontier(polygons));
  function layoutFenceEdges(edges){
    const junctions=new Map(),used=new Set(),rails=[],posts=new Map();
    for(let i=0;i<edges.length;i++)for(const p of edges[i]){
      const key=pointKey(p);
      if(!junctions.has(key))junctions.set(key,[]);
      junctions.get(key).push(i);
    }
    // Decorative seam samples do not get a post when the boundary is straight.
    // Keep each actual bend as an anchor so no part of the fence cuts across land.
    function extend(start,from){
      let end=start,previous=from;
      for(;;){
        const key=pointKey(end),adjacent=junctions.get(key);
        if(adjacent?.length!==2)break;
        const next=adjacent.find(i=>!used.has(i));
        if(next===undefined)break;
        const edge=edges[next],candidate=pointKey(edge[0])===key?edge[1]:edge[0];
        const ax=end[0]-previous[0],ay=end[1]-previous[1],bx=candidate[0]-end[0],by=candidate[1]-end[1];
        if(Math.abs(ax*by-ay*bx)>1e-7||ax*bx+ay*by<=0)break;
        used.add(next);previous=end;end=candidate;
      }
      return end;
    }
    for(let i=0;i<edges.length;i++){
      if(used.has(i))continue;
      used.add(i);
      const [start,end]=edges[i],a=extend(start,end),b=extend(end,start);
      const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);
      if(!len)continue;
      const count=Math.max(1,Math.ceil(len/1.13));
      let prior=null;
      for(let j=0;j<=count;j++){
        const point=j===0?a:j===count?b:[a[0]+dx*j/count,a[1]+dy*j/count];
        const key=pointKey(point);
        if(!posts.has(key))posts.set(key,point);
        if(prior)rails.push([prior,point]);
        prior=point;
      }
    }
    return {rails,posts:[...posts.values()]};
  }

  function paintBoundary(ctx,edges,offsetX=0,offsetY=0){
    const {rails,posts}=layoutFenceEdges(edges);
    const stroke=(x1,y1,x2,y2,width,color)=>{
      ctx.strokeStyle=color;ctx.lineWidth=width;
      ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();
    };
    const dot=(x,y,rx,ry,color)=>{
      ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);ctx.fill();
    };
    ctx.save();ctx.translate(offsetX,offsetY);
    // Finish shadows first. Otherwise shadows from adjoining panels darken rail joins.
    ctx.lineCap='round';
    for(const [[ax,ay],[bx,by]] of rails)
      stroke(ax+.025,ay+.041,bx+.025,by+.041,.116,'#34421e3d');
    for(const [x,y] of posts)dot(x+.022,y+.024,.105,.047,'#34421e60');

    // Parallel planks terminate below each post. For a nearly vertical seam,
    // a slight side offset shows both planks without leaning the posts.
    ctx.lineCap='butt';
    for(const [[ax,ay],[bx,by]] of rails){
      const steep=Math.abs(by-ay)/Math.hypot(bx-ax,by-ay);
      const reveal=.043*Math.max(0,(steep-.66)/.34);
      for(const [height,shift] of [[.087,-reveal],[.227,reveal]]){
        const x1=ax+shift,y1=ay-height,x2=bx+shift,y2=by-height;
        stroke(x1,y1,x2,y2,.072,'#60452b');
        stroke(x1,y1-.008,x2,y2-.008,.050,'#a77645');
        stroke(x1-.012,y1-.021,x2-.012,y2-.021,.018,'#d7ac74');
        stroke(x1+.013,y1+.012,x2+.013,y2+.012,.011,'#8f5c37');
      }
    }
    // A single upright timber at every junction covers both ends, including at corners.
    // Paint a shaded face and exposed end grain at the same X as its footing.
    for(const [x,y] of posts){
      ctx.fillStyle='#67482b';ctx.fillRect(x-.071,y-.315,.142,.308);
      ctx.fillStyle='#9d6b3b';ctx.fillRect(x-.047,y-.315,.086,.296);
      ctx.fillStyle='#c38e55';ctx.fillRect(x-.045,y-.308,.027,.277);
      ctx.fillStyle='#ba824b';ctx.fillRect(x+.033,y-.287,.018,.267);
      stroke(x+.016,y-.286,x+.016,y-.066,.009,'#7b51316e');
      stroke(x-.029,y-.245,x-.029,y-.108,.008,'#e5bc826e');
      dot(x,y-.008,.070,.023,'#765233');
      dot(x-.004,y-.315,.071,.033,'#deb37b');
      dot(x-.008,y-.317,.042,.017,'#b98853');
      dot(x-.008,y-.318,.028,.010,'#dfad70');
    }
    ctx.restore();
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
    paintBoundary(ctx,frontier(polygons),dx,dy);
  }

  return Object.freeze({frontier,fenceLayout,paint,paintBoundary});
})();
