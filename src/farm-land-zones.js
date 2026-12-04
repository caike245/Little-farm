/* Stable land coordinates: adjacent irregular regions share exactly the same seam. */
const FarmLandZones=(()=>{
  const cols=6,rows=9;
  const adjacent=[['east',1,0],['west',-1,0],['north',0,-1],['south',0,1]];
  const key=(x,y)=>x+','+y;
  const chunk=id=>id.split(',').map(Number);
  function legacySet(sides){
    const set=new Set();
    for(let y=-sides.north;y<=sides.south;y++)for(let x=-sides.west;x<=sides.east;x++)set.add(key(x,y));
    return set;
  }
  function edge(cx,cy,horizontal,legacy){
    const first=key(cx,cy),other=horizontal?key(cx,cy-1):key(cx-1,cy);
    const straight=legacy.has(first)||legacy.has(other);
    const hash=(a,b,c)=>{
      let n=(Math.imul(a+823,374761393)^Math.imul(b-251,668265263)^Math.imul(c,2246822519))>>>0;
      n=Math.imul(n^(n>>>13),1274126177)>>>0;
      return (n^(n>>>16))>>>0;
    };
    return [0,.24,.48,.72,1].map((t,i)=>{
      const offset=!straight&&i>0&&i<4?((hash(cx,cy,i+(horizontal?19:47))%19)-9)/10:0;
      return [+(cx*cols+(horizontal?t*cols:offset)).toFixed(2),+(cy*rows+(horizontal?offset:t*rows)).toFixed(2)];
    });
  }
  function outline(x,y,legacy){
    return [...edge(x,y,true,legacy).slice(0,-1),...edge(x+1,y,false,legacy).slice(0,-1),
      ...edge(x,y+1,true,legacy).reverse().slice(0,-1),...edge(x,y,false,legacy).reverse().slice(0,-1)];
  }
  function bounds(polygons){
    const all=polygons.flat();
    return {minX:Math.floor(Math.min(...all.map(p=>p[0]))),maxX:Math.ceil(Math.max(...all.map(p=>p[0]))),
      minY:Math.floor(Math.min(...all.map(p=>p[1]))),maxY:Math.ceil(Math.max(...all.map(p=>p[1])))};
  }
  function inside(polygon,x,y){
    let hit=false;
    for(let i=0,j=polygon.length-1;i<polygon.length;j=i++){
      const [ax,ay]=polygon[i],[bx,by]=polygon[j];
      if((ay>y)!==(by>y)&&x<(bx-ax)*(y-ay)/(by-ay)+ax)hit=!hit;
    }
    return hit;
  }
  function layout(sides,plots){
    const legacy=legacySet(sides),ownedIds=new Set([...legacy,...plots]);
    const owned=[...ownedIds].map(id=>outline(...chunk(id),legacy));
    const offers=new Map();
    for(const id of ownedIds){
      const [x,y]=chunk(id);
      for(const [side,dx,dy] of adjacent){
        const nx=x+dx,ny=y+dy,next=key(nx,ny);
        if(ownedIds.has(next)||offers.has(next))continue;
        const seam=dx?edge(Math.max(nx,x),y,false,legacy)[2]:edge(x,Math.max(ny,y),true,legacy)[2];
        offers.set(next,{id:next,side,polygon:outline(nx,ny,legacy),label:[seam[0]+(dy ? .45 : 0),seam[1]]});
      }
    }
    const {minX,maxX,minY,maxY}=bounds(owned);
    return {owned,offers,dimensions:{cols:maxX-minX,rows:maxY-minY,originX:-minX,originY:-minY},
      view:bounds([...owned,...Array.from(offers.values(),o=>o.polygon)])};
  }
  function closestOwned(polygons,x,y){
    for(const poly of polygons)if(inside(poly,x,y))return [x,y];
    let closest=[x,y],best=Infinity;
    for(const poly of polygons)for(let i=0;i<poly.length;i++){
      const [ax,ay]=poly[i],[bx,by]=poly[(i+1)%poly.length],dx=bx-ax,dy=by-ay;
      const t=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy||1)));
      const px=ax+t*dx,py=ay+t*dy,dist=(px-x)**2+(py-y)**2;
      if(dist<best){best=dist;closest=[px,py];}
    }
    return closest;
  }
  return {layout,inside,closestOwned};
})();
