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
    path_horizontal:path,path_vertical:path,path_cross:path,soil:root+'terrain-garden-soil.webp',water_tile:root+'terrain-water.webp'
  };
  function create(terrainContext,onReady){
    const terrainTextureCache=new Map(),terrainPatchCache=new Map();
    let state,COLS,ROWS,originX,originY;
    const TERRAIN_COLORS={
      grass_a:'#839d58',grass_b:'#788f47',grass_clover:'#6d8b50',
      grass_flower:'#80974d',soil:'#79533a',path_horizontal:'#af8453',water_tile:'#427e80'
    };
    const pathTileIds=new Set(['path_vertical','path_horizontal','path_cross']);
    const waterTiles=new Set(['water_tile']);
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
    function terrainCircle(path,x,y,radius){
      path.moveTo(x+radius,y);path.arc(x,y,radius,0,Math.PI*2);
    }
    function terrainSegment(path,x,y,x2,y2,radius){
      const length=Math.hypot(x2-x,y2-y);
      const nx=-(y2-y)/length*radius,ny=(x2-x)/length*radius;
      path.moveTo(x-nx,y-ny);path.lineTo(x2-nx,y2-ny);path.lineTo(x2+nx,y2+ny);path.lineTo(x+nx,y+ny);path.closePath();
      terrainCircle(path,x2,y2,radius);
    }
    function pathAllows(asset,dx){
      return asset==='path_cross'||(dx!==0?asset==='path_horizontal':asset==='path_vertical');
    }
    function waterNetwork(radius){
      const path=new Path2D();
      state.tiles.forEach((asset,index)=>{
        if(!waterTiles.has(asset))return;
        const col=index%COLS,row=Math.floor(index/COLS),x=col+.5,y=row+.5;
        terrainCircle(path,x,y,radius);
        for(const [dx,dy] of [[1,0],[0,1],[1,1],[-1,1]]){
          if(waterTiles.has(terrainAt(col+dx,row+dy)))terrainSegment(path,x,y,x+dx,y+dy,radius);
        }
      });
      return path;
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
    function paint(map){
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
  
      if(state.tiles.includes('water_tile')){
        const shore=waterNetwork(.49),wetBank=waterNetwork(.468);
        const shallows=waterNetwork(.451),water=waterNetwork(.419);
        fillTerrainColor(shore,'#6652353b');
        fillTerrainPattern('path_horizontal',shore,{size:.85,alpha:.25});
        fillTerrainColor(wetBank,'#4a626949');
        fillTerrainPattern('water_tile',shallows,{size:1.45,alpha:.62});
        fillTerrainColor(water,'#316c7661');
        fillTerrainPattern('water_tile',water,{size:1.45,alpha:.95});
        const deep=waterNetwork(.35);
        fillTerrainColor(deep,'#245a754c');
      }
      if(state.tiles.some(asset=>pathTileIds.has(asset)))paintTrail();
    }
    return paint;
  }
  return Object.freeze({create,random:terrainRandom});
})();
