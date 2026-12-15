/* Painted elevations are wider than their ground footprints. The latter stay
   unchanged for ownership, building placement, paths and animal movement. */
const FarmBuildingArt=(()=>{
  const widths=Object.freeze({"poultry-coop":1.76,"livestock-barn":4.05,"livestock-sheepfold":3.95,"livestock-mill":5.60});
  function width(id){return Object.hasOwn(widths,id)?widths[id]:0;}
  function elevation(o,cols){
    const w=width(o?.asset)*100/cols;
    return w>0?{x:o.x+(o.w-w)*.5,y:o.y+o.h,w}:null;
  }
  return Object.freeze({width,elevation});
})();
if(typeof module!=="undefined")module.exports=FarmBuildingArt;
