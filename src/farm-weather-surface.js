/* Cosmetic world-space effects: terrain, props and saves are never modified. */
const FarmWeatherSurface=(()=>{
  const plantable=tile=>tile==="soil"||tile?.startsWith("grass_")||tile?.startsWith("path_");
  const spread=(x,y,salt)=>{
    let n=Math.imul(x+512,374761393)^Math.imul(y+962,668265263)^Math.imul(salt,1779033703);
    n=Math.imul(n^(n>>>13),1274126177);
    return ((n^(n>>>16))>>>0)/4294967296;
  };
  function inside(poly,x,y){
    let yes=false;
    for(let i=0,j=poly.length-1;i<poly.length;j=i++){
      const [a,b]=poly[i],[c,d]=poly[j];
      if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)yes=!yes;
    }
    return yes;
  }
  function scatter(map,polygons,obstacles){
    const {cols,rows,originX,originY,tiles}=map;
    const segments=new Map(),used=new Map(),puddles=[];
    for(const box of obstacles){
      const rect=[box.x*cols/100,box.y*rows/100,(box.x+box.w)*cols/100,(box.y+box.h)*rows/100];
      for(let y=Math.max(0,Math.floor(rect[1]));y<=Math.min(rows-1,Math.floor(rect[3]));y++)
        for(let x=Math.max(0,Math.floor(rect[0]));x<=Math.min(cols-1,Math.floor(rect[2]));x++){
          const id=y*cols+x;
          if(!segments.has(id))segments.set(id,[]);
          segments.get(id).push(rect);
        }
    }
    outer:for(const polygon of polygons){
      const left=Math.max(0,Math.floor(Math.min(...polygon.map(p=>p[0]))+originX));
      const right=Math.min(cols,Math.ceil(Math.max(...polygon.map(p=>p[0]))+originX));
      const top=Math.max(0,Math.floor(Math.min(...polygon.map(p=>p[1]))+originY));
      const bottom=Math.min(rows,Math.ceil(Math.max(...polygon.map(p=>p[1]))+originY));
      const candidates=[];
      for(let y=top;y<bottom;y++)for(let x=left;x<right;x++){
        if(!plantable(tiles[y*cols+x]))continue;
        const wx=x-originX,wy=y-originY;
        const cx=x+.4+spread(wx,wy,4)*.2,cy=y+.37+spread(wx,wy,5)*.23;
        const w=.38+spread(wx,wy,6)*.31,h=.16+spread(wx,wy,7)*.115;
        const r=[cx-w*.53,cy-h*.59,cx+w*.53,cy+h*.59];
        if(![[r[0],r[1]],[r[2],r[1]],[r[0],r[3]],[r[2],r[3]]].every(([a,b])=>inside(polygon,a-originX,b-originY)))continue;
        if(segments.get(y*cols+x)?.some(([l,t,rgt,b])=>l<r[2]&&rgt>r[0]&&t<r[3]&&b>r[1]))continue;
        const weight=spread(wx,wy,9);
        candidates.push({cx,cy,x,y,w,h,weight,variant:Math.floor(spread(wx,wy,10)*3)});
      }
      candidates.sort((a,b)=>a.weight-b.weight);
      let count=0;
      for(const item of candidates){
        const {cx,cy,x,y}=item;
        let near=false;
        for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
          if(x+dx<0||x+dx>=cols)continue;
          const prev=used.get((y+dy)*cols+x+dx);
          if(prev&&Math.hypot(cx-prev.cx,cy-prev.cy)<1.34)near=true;
        }
        if(near)continue;
        used.set(y*cols+x,item);
        puddles.push(item);
        if(puddles.length>=180)break outer;
        if(++count===5)break;
      }
    }
    return puddles;
  }
  function install({screen,terrainLayer,scene,owned,obstacles}){
    const layer=document.createElement("div");
    layer.className="farm-weather-ground";layer.setAttribute("aria-hidden","true");
    terrainLayer.append(layer);
    let timer=0,key="",wasWet=false;
    const wet=()=>screen.dataset.weather==="rain"&&screen.classList.contains("has-farm-weather");
    function render(){
      timer=0;
      if(!wet())return;
      const map=scene(),sites=scatter(map,owned(),obstacles());
      const next=map.cols+"/"+map.rows+"/"+sites.map(p=>p.cx+":"+p.cy).join(",");
      if(next===key)return;
      key=next;
      const frag=document.createDocumentFragment();
      for(const p of sites){
        const node=document.createElement("i");
        node.className="farm-weather-puddle";
        node.style.left=p.cx/map.cols*100+"%";node.style.top=p.cy/map.rows*100+"%";
        node.style.width=p.w/map.cols*100+"%";node.style.height=p.h/map.rows*100+"%";
        node.style.setProperty("--puddle-variant",p.variant*50+"%");
        node.style.setProperty("--puddle-delay",(-.3-p.weight*2.4)+"s");
        frag.append(node);
      }
      layer.replaceChildren(frag);
    }
    function refresh(){
      if(screen.dataset.weather==="snow"&&screen.classList.contains("has-farm-weather"))screen.dataset.snowArt="ready";
      if(!wet()||timer)return;
      timer=setTimeout(render,50);
    }
    function weatherChanged(){
      const nowWet=wet();
      if(nowWet!==wasWet){wasWet=nowWet;if(nowWet)refresh();}
      if(screen.dataset.weather==="snow"&&screen.classList.contains("has-farm-weather")&&screen.dataset.snowArt!=="ready")screen.dataset.snowArt="ready";
    }
    new MutationObserver(weatherChanged).observe(screen,{attributes:true,attributeFilter:["data-weather","class"]});
    weatherChanged();return {refresh};
  }
  return Object.freeze({scatter,install});
})();
