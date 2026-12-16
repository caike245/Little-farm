/* Intrinsic image sizes and visible alpha envelopes of the painted outdoor atlas.
   Keep transparent margins out of edit collisions without per-frame canvas reads. */
const FarmSpriteFootprints=(()=>{
  const metrics=Object.freeze({
    "assets/farm-painted/tree-pine.png":[256,256,37,8,219,247],
    "assets/farm-painted/tree-broadleaf.png":[256,256,8,12,248,248],
    "assets/farm-painted/bush-flowering.png":[256,256,9,54,246,247],
    "assets/farm-painted/stump.png":[256,256,25,140,231,248],
    "assets/farm-painted/farmhouse.png":[256,256,8,23,247,248],
    "assets/farm-painted/cabin.png":[256,256,8,46,248,248],
    "assets/farm-painted/barn.png":[256,256,9,30,248,247],
    "assets/farm-painted/chicken-coop.png":[256,256,9,36,248,248],
    "assets/farm-painted/well.png":[256,256,10,8,246,248],
    "assets/farm-painted/bridge.png":[256,256,8,95,248,248],
    "assets/farm-painted/pond.png":[256,256,8,82,247,247],
    "assets/farm-painted/windmill.png":[256,256,31,8,225,244],
    "assets/farm-painted/windmill-turning.svg":[256,256,16,26,204,255],
    "assets/farm-painted/windmill-still.webp":[256,256,16,26,204,255],
    "assets/farm-painted/fence-horizontal.png":[256,256,9,134,248,247],
    "assets/farm-painted/fence-vertical.png":[256,256,44,77,211,248],
    "assets/farm-painted/gate.png":[256,256,8,100,247,247],
    "assets/farm-painted/detail-grass-a.svg":[256,256,31,84,248,196],
    "assets/farm-painted/detail-grass-b.svg":[256,256,2,63,225,196],
    "assets/farm-painted/detail-clover.svg":[256,256,25,81,230,196],
    "assets/farm-painted/detail-flower.svg":[256,256,11,77,225,196],
    "assets/farm-painted/campfire-pot.webp":[256,256,20,27,236,248],
    "assets/farm-painted/sheepfold.webp":[260,260,11,31,249,249],
    "assets/farm-painted/house-motion-ruin.webp":[304,280,28,52,276,263],
    "assets/game-sprites/cleanup/stone.webp":[192,192,31,44,173,159],
    "assets/game-sprites/cleanup/branch.webp":[192,192,20,49,169,159],
    "assets/game-sprites/cleanup/grass.webp":[192,192,22,25,176,168],
    "assets/game-sprites/cleanup/bottle.webp":[192,192,23,45,172,150],
    "assets/game-sprites/cleanup/can.webp":[192,192,32,27,148,164],
    "assets/game-sprites/cleanup/snack.webp":[192,192,28,26,163,164],
    "assets/game-sprites/cleanup/shoe.webp":[192,192,25,34,172,157],
    "assets/farm-poultry/coop.webp":[288,288,10,7,277,280],
    "assets/farm-poultry/incubator.webp":[288,288,32,7,256,280],
    "assets/farm-livestock/barn.webp":[260,260,5,18,254,241],
    "assets/farm-fishing/worm-farm.webp":[256,256,30,58,226,238],
    "assets/crops/bed-raised.webp":[320,320,0,0,320,320],
    "assets/house-upgrades/stage-00.webp":[304,280,28,52,276,263],
    "assets/house-upgrades/stage-01.webp":[304,280,26,51,278,263],
    "assets/house-upgrades/stage-02.webp":[304,280,26,52,278,264],
    "assets/house-upgrades/stage-03.webp":[304,280,24,51,279,264],
    "assets/house-upgrades/stage-04.webp":[304,280,26,52,278,264],
    "assets/house-upgrades/stage-05.webp":[304,280,27,52,278,264],
    "assets/house-upgrades/stage-06.webp":[304,280,26,33,277,264],
    "assets/house-upgrades/stage-07.webp":[304,280,23,30,280,264],
    "assets/house-upgrades/stage-08.webp":[304,280,20,28,282,263],
    "assets/house-upgrades/stage-09.webp":[304,280,17,36,288,261],
    "assets/house-upgrades/stage-10.webp":[304,280,11,24,292,264]
  });

  function fit(frame,src,pixelWidth,pixelHeight,{bottom=false,native=false}={}){
    const m=metrics[src?.split("?")[0]];if(!m||!(pixelWidth>0&&pixelHeight>0&&frame?.w>0))return null;
    const [iw,ih,l,t,r,b]=m,unit=pixelWidth/pixelHeight;
    const fullH=native?frame.w*unit*ih/iw:frame.h;if(!(fullH>0))return null;
    const fullY=native?frame.y-fullH:frame.y;
    const scale=Math.min(frame.w*pixelWidth/iw,fullH*pixelHeight/ih);
    const w=iw*scale/pixelWidth,h=ih*scale/pixelHeight;
    const x=frame.x+(frame.w-w)/2,y=fullY+(fullH-h)*(bottom?1:.5);
    return {x:x+w*l/iw,y:y+h*t/ih,w:w*(r-l)/iw,h:h*(b-t)/ih};
  }
  return Object.freeze({fit});
})();
if(typeof module!=="undefined")module.exports=FarmSpriteFootprints;
