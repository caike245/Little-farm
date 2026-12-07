const FARM_HAY_ART="assets/farm-livestock/hay.webp";
function cropRasterSprite(cropId,state="produce",golden=false){if(cropId==="hay")return FARM_HAY_ART;if(cropId===FARM_WOOD_CROP)return FARM_COOKING_ASSETS.tree;const id=CROP_BY_ID[cropId]?cropId:"carrot";return golden?(GAME_RASTER_SPRITES.golden[id]||GAME_RASTER_SPRITES.golden.carrot):(GAME_RASTER_SPRITES.crops[id]||GAME_RASTER_SPRITES.crops.carrot);}
    function farmRasterSprite(type){return GAME_RASTER_SPRITES.tools[type]||GAME_RASTER_SPRITES.tools.soil;}
    function seedPacketSprite(cropId){return cropId==="hay"?"assets/game-sprites/seeds/hay.webp":cropId===FARM_WOOD_CROP?FARM_COOKING_ASSETS.tree:GAME_RASTER_SPRITES.seeds[cropId]||GAME_RASTER_SPRITES.seeds.carrot;}
    const EXTRA_SPRITES={gloves:"assets/puzzle-items/gloves.webp",package:"assets/puzzle-items/package.webp",coin:"assets/puzzle-items/coin.webp","trash-pile":"assets/puzzle-items/trash-pile.webp"};
    