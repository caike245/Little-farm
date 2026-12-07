/* Cells open in a fixed order so every renovation adds room and never displaces a building. */
const HOUSE_INTERIOR_COLS=6,HOUSE_INTERIOR_ROWS=5;
const HOUSE_INTERIOR_REPAIR_ORDER=Object.freeze([
  7,8,13,14,19,20,21,25,26,27, 15, 9, 22, 16, 28, 10, 4, 3, 2, 1,
  12, 18, 24, 6, 0, 23, 29, 17, 11, 5
]);
function houseFloorCapacity(level){return 10+2*Math.min(10,Math.max(0,Math.trunc(Number(level)||0)));}
function houseFloorUsable(index,level){
  const order=HOUSE_INTERIOR_REPAIR_ORDER.indexOf(index);return order>=0&&order<houseFloorCapacity(level);
}
function houseFootprint(index,width,height){
  if(!Number.isInteger(index)||index<0||index>=HOUSE_INTERIOR_COLS*HOUSE_INTERIOR_ROWS)return [];
  const col=index%HOUSE_INTERIOR_COLS,row=Math.floor(index/HOUSE_INTERIOR_COLS);
  if(width<1||height<1||col+width>HOUSE_INTERIOR_COLS||row+height>HOUSE_INTERIOR_ROWS)return [];
  return Array.from({length:width*height},(_,n)=>index+n%width+Math.floor(n/width)*HOUSE_INTERIOR_COLS);
}
function houseCanPlaceStove(index,level){
  const tiles=houseFootprint(index,2,2);
  return tiles.length===4&&tiles.every(tile=>houseFloorUsable(tile,level));
}
