/* The same painted terrain is used by the editor and the read-only farm camera. */
const FarmTerrainPainter=(()=>{
  function terrainRandom(x,y,salt){
    let n=Math.imul(x+931,374761393)^Math.imul(y-613,668265263)^Math.imul(salt,2246822519);
    n=Math.imul(n^(n>>>13),1274126177);
    return ((n^(n>>>16))>>>0)/4294967296;
  }
  const root='assets/farm-painted/';
  const path=root+'terrain-dirt-path.webp';
  const sources={
    grass_a:root+'terrain-grass-short.webp',grass_b:root+'terrain-grass-varied.webp',
    grass_clover:root+'terrain-grass-clover.webp',grass_flower:root+'terrain-grass-flowers.webp',
    path_horizontal:path,path_vertical:path,path_cross:path,soil:root+'terrain-garden-soil.webp',water_tile:root+'terrain-water.webp',
    river_ice:'assets/farm-weather/river-ice.webp',river_dry:'assets/farm-weather/river-dry-bed.webp'
  };
  // Reuse the same circles and connecting strips in the painted channel and the effect clip.
  const riverNeighbors=[[1,0],[0,1],[1,1],[-1,1]];
  function riverCells(map){
    const cells=[];
    map.tiles.forEach((tile,index)=>{ if(tile==='water_tile')cells.push(index); });
    return cells;
  }
  function riverGeometry(map,cells){
    const {cols,rows}=map,links=[];
    const centers=cells.map(i=>[i%cols+.5,Math.floor(i/cols)+.5]);
    for(const i of cells){
      const x=i%cols,y=Math.floor(i/cols);
      for(const [dx,dy] of riverNeighbors){
        const xx=x+dx,yy=y+dy;
        if(xx<0||xx>=cols||yy>=rows||map.tiles[yy*cols+xx]!=='water_tile')continue;
        links.push([x+.5,y+.5,xx+.5,yy+.5]);
      }
    }
    return {centers,links};
  }
  function riverNetwork({centers,links},radius,brush=new Path2D()){
    for(const [x,y] of centers){
      brush.moveTo(x+radius,y);brush.arc(x,y,radius,0,Math.PI*2);
    }
    for(const [x,y,x2,y2] of links){
      const length=Math.hypot(x2-x,y2-y);
      const nx=-(y2-y)/length*radius,ny=(x2-x)/length*radius;
      brush.moveTo(x-nx,y-ny);brush.lineTo(x2-nx,y2-ny);brush.lineTo(x2+nx,y2+ny);brush.lineTo(x+nx,y+ny);brush.closePath();
    }
    return brush;
  }
  function riverSvgPath(geometry,radius){
    const parts=[],p=n=>Number(n.toFixed(4));
    riverNetwork(geometry,radius,{
      moveTo:(x,y)=>parts.push('M',p(x),p(y)),lineTo:(x,y)=>parts.push('L',p(x),p(y)),closePath:()=>parts.push('Z'),
      arc:(x,y,r)=>parts.push('A',r,r,0,1,1,p(x-r),p(y),'A',r,r,0,1,1,p(x+r),p(y),'Z')
    });
    return parts.join(' ');
  }
  let nextRiverEffect=0;
  function createRiverEffects(parent){
    const ns='http://www.w3.org/2000/svg',prefix='farmRiverSurface'+ ++nextRiverEffect;
    const node=(name,attrs={},parentNode)=>{
      const el=document.createElementNS(ns,name);
      for(const [key,value] of Object.entries(attrs))el.setAttribute(key,value);
      parentNode?.append(el);return el;
    };
    const svg=node('svg',{class:'farm-river-effects',preserveAspectRatio:'none','aria-hidden':'true'},parent);
    const defs=node('defs',{},svg),clip=node('clipPath',{id:prefix+'Clip'},defs),shape=node('path',{},clip);
    const wind=node('pattern',{id:prefix+'Wind',width:1.5,height:1.1,patternUnits:'userSpaceOnUse'},defs);
    const flow=node('g',{class:'farm-river-flow','fill':'none','stroke-linecap':'round'},wind);
    node('path',{d:'M-.85 .19q.12-.062 .24 0t.24 0m.43 .26q.09-.038 .18 0t.18 0m.47 .3q.12-.045 .24 0t.24 0M-.85 .97q.11-.04 .22 0t.22 0M.05 .71q.12-.055 .24 0t.24 0',stroke:'#e8ffff','stroke-width':.020,opacity:.68},flow);
    node('path',{d:'M-.94 .32q.12-.06 .24 0t.24 0m.46 .25q.13-.046 .26 0t.26 0m.23 .39q.12-.06 .24 0t.24 0',stroke:'#b9eced','stroke-width':.014,opacity:.55},flow);
    const rain=node('pattern',{id:prefix+'Rain',width:1.42,height:1.33,patternUnits:'userSpaceOnUse'},defs);
    for(const [cx,cy,n] of [[.28,.29,0],[1,.76,1],[.46,1.07,2]]){
      const impact=node('g',{transform:`translate(${cx} ${cy})`},rain);
      const rings=node('g',{class:'farm-river-rings farm-river-rain-phase-'+n,fill:'none',stroke:'#e1f9ff'},impact);
      node('ellipse',{rx:.155,ry:.08,'stroke-width':.016},rings);
      node('ellipse',{rx:.094,ry:.045,'stroke-width':.012,opacity:.68},rings);
      node('path',{class:'farm-river-drop farm-river-rain-phase-'+n,d:'M.075 -.39L0 -.17',stroke:'#e2faff','stroke-width':.022,'stroke-linecap':'round'},impact);
    }
    const water=node('g',{'clip-path':`url(#${prefix}Clip)`},svg);
    const windRect=node('rect',{class:'farm-river-wind',fill:`url(#${prefix}Wind)`},water);
    const rainRect=node('rect',{class:'farm-river-rain',fill:`url(#${prefix}Rain)`},water);
    const localRain=matchMedia('(pointer:coarse)').matches?document.createElement('div'):null;
    if(localRain){localRain.className='farm-river-local-rain';localRain.setAttribute('aria-hidden','true');parent.append(localRain);}
    let previous='';
    return (map,cells,geometry)=>{
      const key=`${map.cols}x${map.rows}:${cells.join(',')}`;
      if(key===previous)return;
      previous=key;
      if(localRain){
        const marks=geometry.centers.filter((_,i)=>i%Math.max(1,Math.ceil(cells.length/8))===0).map(([x,y],i)=>{
          const mark=document.createElement('i');
          mark.style.cssText=`left:${(x+(terrainRandom(x*10,y*10,17)-.5)*.26)*100/map.cols}%;top:${(y+(terrainRandom(x*10,y*10,21)-.5)*.26)*100/map.rows}%;--impact-delay:${-i*.271}s;--impact-cycle:${1.33+(i%4)*.18}s`;
          return mark;
        });
        localRain.replaceChildren(...marks);
      }
      svg.toggleAttribute('hidden',cells.length===0);
      svg.setAttribute('viewBox',`0 0 ${map.cols} ${map.rows}`);
      shape.setAttribute('d',riverSvgPath(geometry,.418));
      for(const rect of [windRect,rainRect]){
        rect.setAttribute('width',map.cols);rect.setAttribute('height',map.rows);
      }
    };
  }
  function create(terrainContext,onReady){
    const terrainTextureCache=new Map(),terrainPatchCache=new Map();
    let state,COLS,ROWS,originX,originY;
    const TERRAIN_COLORS={
      grass_a:'#839d58',grass_b:'#788f47',grass_clover:'#6d8b50',
      grass_flower:'#80974d',soil:'#79533a',path_horizontal:'#af8453',water_tile:'#427e80',river_ice:'#bedde6',river_dry:'#c99358'
    };
    const pathTileIds=new Set(['path_vertical','path_horizontal','path_cross']);
    const materialTiles=new Set(['grass_a','grass_clover','grass_flower','soil']);
    function terrainTexture(asset){
      const src=sources[asset];
      if(!src)return null;
      let image=terrainTextureCache.get(src);
      if(!image){
        image=new Image();image.onload=onReady;terrainTextureCache.set(src,image);image.src=src;
      }
      return image.complete&&image.naturalWidth?image:null;
    }
    function materialPatch(asset,edges){
      const key=asset+':'+edges;
      if(terrainPatchCache.has(key))return terrainPatchCache.get(key);
      const image=terrainTexture(asset),size=128,feather=asset==='soil'?17:22;
      if(!image)return null;
      const patch=document.createElement('canvas');patch.width=patch.height=size;
      const ctx=patch.getContext('2d');
      if(!ctx)return null;
      ctx.drawImage(image,0,0,size,size);ctx.globalCompositeOperation='destination-in';
      const mask=(horizontal,start,end)=>{
        if(!start&&!end)return;
        const g=ctx.createLinearGradient(0,0,horizontal?size:0,horizontal?0:size);
        g.addColorStop(0,start?'transparent':'#fff');
        g.addColorStop(feather/size,'#fff');
        g.addColorStop(1-feather/size,'#fff');
        g.addColorStop(1,end?'transparent':'#fff');
        ctx.fillStyle=g;ctx.fillRect(0,0,size,size);
      };
      mask(true,edges&1,edges&2);mask(false,edges&4,edges&8);
      terrainPatchCache.set(key,patch);return patch;
    }
    function terrainAt(col,row){
      return col<0||row<0||col>=COLS||row>=ROWS?null:state.tiles[row*COLS+col];
    }
    function pathAllows(asset,dx){
      return asset==='path_cross'||(dx!==0?asset==='path_horizontal':asset==='path_vertical');
    }
    function trailCenterlines(){
      const path=new Path2D(),cardinals=[[1,0],[-1,0],[0,1],[0,-1]];
      state.tiles.forEach((asset,index)=>{
        if(!pathTileIds.has(asset))return;
        const col=index%COLS,row=Math.floor(index/COLS),x=col+.5,y=row+.5;
        // Orientations are hints. A connected tile only grows toward real neighbors.
        // Two parallel trails stay separate unless one explicitly points at the other.
        const links=cardinals.filter(([dx,dy])=>{
          const neighbor=terrainAt(col+dx,row+dy);
          return pathTileIds.has(neighbor)&&(pathAllows(asset,dx)||pathAllows(neighbor,dx));
        });
        if(links.length===2){
          const [[ax,ay],[bx,by]]=links;
          const ox=x+bx*.5,oy=y+by*.5;
          path.moveTo(x+ax*.5,y+ay*.5);
          if(ax*bx+ay*by===0)path.arcTo(x,y,ox,oy,.34);
          path.lineTo(ox,oy);
        }else if(links.length){
          for(const [dx,dy] of links){path.moveTo(x,y);path.lineTo(x+dx*.5,y+dy*.5);}
        }else{
          // Keep isolated brush marks recognizable, without adding unused arms to joins.
          for(const [dx,dy] of cardinals.filter(([dx])=>pathAllows(asset,dx))){
            path.moveTo(x,y);path.lineTo(x+dx*.26,y+dy*.26);
          }
        }
      });
      return path;
    }
    function terrainPaint(asset,size){
      const image=terrainTexture(asset);
      const pattern=image&&terrainContext.createPattern(image,'repeat');
      if(pattern&&pattern.setTransform){
        pattern.setTransform(new DOMMatrix().scale(size/image.naturalWidth,size/image.naturalHeight));
      }
      return pattern||TERRAIN_COLORS[asset];
    }
    function fillTerrainPattern(asset,path,{size=1,alpha=1}={}){
      terrainContext.globalAlpha=alpha;
      terrainContext.fillStyle=terrainPaint(asset,size);
      terrainContext.fill(path);
      terrainContext.globalAlpha=1;
    }
    function paintTrail(){
      const ctx=terrainContext,path=trailCenterlines(),texture=terrainPaint('path_horizontal',.85);
      ctx.save();
      ctx.lineCap='round';ctx.lineJoin='round';
      for(const [radius,paint,alpha] of [[.235,'#625239',.27],[.235,texture,.33],[.199,texture,.94],[.132,'#ffe5a7',.18]]){
        ctx.lineWidth=radius*2;ctx.strokeStyle=paint;ctx.globalAlpha=alpha;ctx.stroke(path);
      }
      ctx.restore();
    }
    function fillTerrainColor(path,color){
      terrainContext.fillStyle=color;terrainContext.fill(path);
    }
    const meadowArt={};
    function meadowDetail(name){
      if(!meadowArt[name]){
        const image=new Image();meadowArt[name]=image;image.onload=onReady;
        image.src='assets/farm-painted/detail-'+name+'.svg';
      }
      const image=meadowArt[name];
      return image.complete&&image.naturalWidth?image:null;
    }
    function paintMeadowLight(){
      const ctx=terrainContext;
      for(let y=-originY-4;y<ROWS-originY+4;y++)for(let x=-originX-4;x<COLS-originX+4;x++){
        if(terrainRandom(x,y,1)>.13)continue;
        const light=terrainRandom(x,y,2)>.39;
        const radius=1.7+terrainRandom(x,y,3)*1.65;
        ctx.save();ctx.translate(x+originX+.5,y+originY+.5);ctx.rotate(-.27);ctx.scale(1.42,.69);
        const wash=ctx.createRadialGradient(0,0,0,0,0,radius);
        wash.addColorStop(0,light?'#ffe48a57':'#284e4054');
        wash.addColorStop(.55,light?'#eadb6c32':'#30563d30');
        wash.addColorStop(1,light?'#eadb6c00':'#30563d00');
        ctx.fillStyle=wash;ctx.fillRect(-radius,-radius,2*radius,2*radius);ctx.restore();
      }
    }
    function paintMeadowDetails(){
      const ctx=terrainContext;
      state.tiles.forEach((asset,index)=>{
        if(!['grass_b','grass_a','grass_clover','grass_flower'].includes(asset))return;
        const x=index%COLS,y=Math.floor(index/COLS),wx=x-originX,wy=y-originY;
        if(terrainRandom(wx,wy,5)>(asset==='grass_b'?.31:.48))return;
        const flower=asset==='grass_flower'||(asset==='grass_b'&&terrainRandom(wx,wy,7)>.83);
        const name=flower?'flower':asset==='grass_clover'?'clover':terrainRandom(wx,wy,8)>.48?'grass-b':'grass-a';
        const art=meadowDetail(name);
        if(!art)return;
        const px=x+.18+terrainRandom(wx,wy,9)*.53,py=y+.17+terrainRandom(wx,wy,10)*.55;
        const size=.14+terrainRandom(wx,wy,11)*.17;
        ctx.globalAlpha=flower?.68:.55;
        ctx.drawImage(art,px,py,size,size*.83);
        if(!flower){
          ctx.globalAlpha=.35;
          ctx.drawImage(art,px+.13,py-.055,size*.57,size*.48);
        }
        ctx.globalAlpha=1;
      });
    }
    function paint(map,weather="sun",riverEffects,night=false,paintWeather=false){
      state=map;({cols:COLS,rows:ROWS,originX,originY}=map);
      const ground=new Path2D();
      ground.rect(0,0,COLS,ROWS);
      fillTerrainPattern('grass_b',ground,{size:1.45});
  
      state.tiles.forEach((asset,index)=>{
        if(!materialTiles.has(asset))return;
        const x=index%COLS,y=Math.floor(index/COLS);
        const edges=(terrainAt(x-1,y)!==asset?1:0)|(terrainAt(x+1,y)!==asset?2:0)|
          (terrainAt(x,y-1)!==asset?4:0)|(terrainAt(x,y+1)!==asset?8:0);
        const patch=materialPatch(asset,edges);
        if(patch)terrainContext.drawImage(patch,x,y,1,1);
      });
  
      paintMeadowLight();
      paintMeadowDetails();
  
      const cells=riverCells(map),geometry=riverGeometry(map,cells);
      riverEffects?.(map,cells,geometry);
      if(cells.length){
        const shore=riverNetwork(geometry,.49),bank=riverNetwork(geometry,.468);
        const shallows=riverNetwork(geometry,.451),water=riverNetwork(geometry,.419);
        const deep=riverNetwork(geometry,.35);
        fillTerrainColor(shore,'#6652353b');
        fillTerrainPattern('path_horizontal',shore,{size:.85,alpha:.25});
        if(weather==='snow'){
          fillTerrainColor(bank,'#d4e9dfaa');
          fillTerrainColor(shallows,'#e2eef3d9');
          fillTerrainPattern('river_ice',water,{size:1.13});
          fillTerrainColor(deep,'#8acde116');
        }else if(weather==='heat'){
          fillTerrainColor(bank,'#a76d3b65');
          fillTerrainPattern('river_dry',shallows,{size:.94,alpha:.72});
          fillTerrainPattern('river_dry',water,{size:1.07});
          fillTerrainColor(deep,'#90502a21');
        }else{
          fillTerrainColor(bank,'#4a626949');
          fillTerrainPattern('water_tile',shallows,{size:1.45,alpha:.62});
          fillTerrainColor(water,'#316c7661');
          fillTerrainPattern('water_tile',water,{size:1.45,alpha:.95});
          fillTerrainColor(deep,'#245a754c');
        }
      }
      if(state.tiles.some(asset=>pathTileIds.has(asset)))paintTrail();
      if(paintWeather){
        const wash={snow:"#dceaff47",rain:"#19375a38",heat:"#da82362e",wind:"#b8b86b19"}[weather];
        if(wash)fillTerrainColor(ground,wash);
      }
      if(night){
        // Draw light into the existing terrain pixels, not a second layer that
        // could lose synchronization with the canvas during a WebView gesture.
        const tint=terrainContext.createLinearGradient(0,0,0,ROWS);
        tint.addColorStop(0,'#0f204982');tint.addColorStop(.43,'#122a484d');tint.addColorStop(1,'#0d274974');
        fillTerrainColor(ground,tint);
      }
    }
    return paint;
  }
  function stableRasterSize(layoutWidth,layoutHeight,dpr,displayScale){
    if(!(layoutWidth>0&&layoutHeight>0&&displayScale>0))return null;
    const w=layoutWidth*displayScale,h=layoutHeight*displayScale;
    const handheld=typeof matchMedia==='function'&&matchMedia('(pointer: coarse)').matches;
    const ratio=handheld?Math.min(1.4,dpr||1,2048/w,2048/h,Math.sqrt(2_400_000/(w*h))):
      Math.min(2,dpr||1,4096/w,3072/h,Math.sqrt(6_000_000/(w*h)));
    return {width:Math.max(1,Math.floor(w*ratio)),height:Math.max(1,Math.floor(h*ratio))};
  }
  return Object.freeze({create,createRiverEffects,riverCells,riverGeometry,riverSvgPath,stableRasterSize,random:terrainRandom});
})();
