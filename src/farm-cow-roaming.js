/* Local pasture coordinates use percentages of the barn's width and height. */
const FarmCowRoaming=(()=>{
  const distance=(a,b)=>Math.hypot(a.x-b.x,(a.y-b.y)*.89);
  function pasture(allows){
    const grid=[];
    for(const y of [67,85,103,119])for(const x of [-18,7,32,56,80,105,123]){
      // Walk on the two sides and out in front, never through the fence.
      if(y<100&&x>=-10&&x<=111)continue;
      const point={x,y,edges:[]};
      if(allows(x,y))grid.push(point);
    }
    for(let i=0;i<grid.length;i++)for(let j=i+1;j<grid.length;j++){
      const a=grid[i],b=grid[j],length=distance(a,b);
      if(length>36)continue;
      const steps=Math.ceil(length/4);
      let valid=true;
      for(let k=1;k<steps;k++){
        const t=k/steps,x=a.x+(b.x-a.x)*t,y=a.y+(b.y-a.y)*t;
        if((y<100&&x>=-10&&x<=111)||!allows(x,y)){valid=false;break;}
      }
      if(valid){a.edges.push(b);b.edges.push(a);}
    }
    return grid;
  }
  function start(points,index,used){
    const fronts=points.filter(p=>p.y>=100),linked=points.filter(p=>p.edges.length),frontPaths=linked.filter(p=>p.y>=100);
    const available=frontPaths.length?frontPaths:linked.length?linked:fronts.length?fronts:points;
    const target={x:9+index*20,y:104+index%2*10};
    return [...available].sort((a,b)=>(distance(a,target)+(used.has(a)?65:0))-(distance(b,target)+(used.has(b)?65:0)))[0]||
      {x:24+index*13,y:99,edges:[]};
  }
  function choose(point,previous,busy,random=Math.random){
    if(!point.edges.length)return null;
    const pool=point.edges.filter(p=>!busy.has(p));
    const options=pool.length?pool:point.edges;
    const onward=options.filter(p=>p!==previous);
    const pick=onward.length&&random()<.78?onward:options;
    return pick[Math.min(pick.length-1,Math.floor(random()*pick.length))];
  }
  function duration(a,b,random=Math.random){
    return Math.round(1000*distance(a,b)/(13+6*random()));
  }
  return Object.freeze({pasture,start,choose,duration});
})();
