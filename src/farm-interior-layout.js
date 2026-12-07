/* Repair two damaged spaces at a time. The clear center preserves placed furniture from the old room. */
const HOUSE_INTERIOR_COLS=10,HOUSE_INTERIOR_ROWS=8,HOUSE_INTERIOR_LAYOUT_VERSION=2;
const HOUSE_DAMAGE_ORDER=Object.freeze([8,9,18,19,10,0,1,11,60,70,71,61,68,69,78,79,2,7,72,77]);
function houseFloorCapacity(level){return 60+houseRepairCount(level);}
function houseRepairCount(level){return 2*Math.min(10,Math.max(0,Math.trunc(Number(level)||0)));}
function houseFloorUsable(index,level){
  return Number.isInteger(index)&&index>=0&&index<HOUSE_INTERIOR_COLS*HOUSE_INTERIOR_ROWS&&
    !HOUSE_DAMAGE_ORDER.slice(houseRepairCount(level)).includes(index);
}
function houseFootprint(index,width,height){
  if(!Number.isInteger(index)||index<0||index>=HOUSE_INTERIOR_COLS*HOUSE_INTERIOR_ROWS)return [];
  const col=index%HOUSE_INTERIOR_COLS,row=Math.floor(index/HOUSE_INTERIOR_COLS);
  if(!Number.isInteger(width)||!Number.isInteger(height)||width<1||height<1||col+width>HOUSE_INTERIOR_COLS||row+height>HOUSE_INTERIOR_ROWS)return [];
  return Array.from({length:width*height},(_,n)=>index+n%width+Math.floor(n/width)*HOUSE_INTERIOR_COLS);
}
function houseCanPlaceStove(index,level){
  const tiles=houseFootprint(index,2,2);
  return tiles.length===4&&tiles.every(tile=>houseFloorUsable(tile,level));
}
function houseMigrateStovePosition(index,version){
  if(!Number.isInteger(index))return null;
  if(version===HOUSE_INTERIOR_LAYOUT_VERSION)return index;
  if(index<0||index>=30)return null;
  return (Math.floor(index/6)+1)*HOUSE_INTERIOR_COLS+index%6+2;
}
const HOUSE_FLOOR_STYLES=Object.freeze({old:0,honey:3,polished:7});
function normalizeHouseInterior(raw,level){
  const style=raw?.floor;
  return {floor:Object.hasOwn(HOUSE_FLOOR_STYLES,style)&&level>=HOUSE_FLOOR_STYLES[style]?style:null};
}
function houseInteriorFloorStyle(interior,level){
  return normalizeHouseInterior(interior,level).floor||(level>=7?"polished":level>=3?"honey":"old");
}
