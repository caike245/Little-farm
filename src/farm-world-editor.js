/* Editable sprite world with a free 6x9 starter plot and paid painted-grass expansions. */
(() => {
  const screen = document.getElementById('farmScreen');
  if (!screen) return;
  let weatherSurface=null;

  const BASE_COLS=6,BASE_ROWS=9,STORAGE_KEY='littleFarm.spriteWorld.v1';
  let land=FarmLandZones.layout(farmState.landSides,farmState.landPlots);
  let {cols:COLS,rows:ROWS,originX,originY}=land.dimensions;
  const landCount=()=>Object.values(farmState.landSides).reduce((sum,n)=>sum+n,0)+farmState.landPlots.length;
  const landPrice=()=>300*2**landCount();
  const previewAvailable=()=>farmState.phase>CLEANUP_PHASES&&Number.isSafeInteger(landPrice());
  const starterHouse={x:57,y:36.5};
  const homePosition=p=>({...p,x:(originX+BASE_COLS*p.x/100)*100/COLS,y:(originY+BASE_ROWS*p.y/100)*100/ROWS});
  const isOwnedPoint=(x,y)=>land.owned.some(poly=>FarmLandZones.inside(poly,x,y));
  const isOwnedPercent=(x,y)=>isOwnedPoint(x*COLS/100-originX,y*ROWS/100-originY);
  const terrain = [
    ['grass_a','Grama clara'],['grass_b','Grama'],['grass_clover','Trevo'],['grass_flower','Flores'],
    ['path_vertical','Trilha vertical'],['path_horizontal','Trilha horizontal'],['path_cross','Cruzamento'],
    ['soil','Terra'],['water_tile','Água']
  ].map(([id,label]) => ({id,label,src:`assets/sprites/terrain/${id}.png`}));
  const nature = [
    ['pine_tree','Pinheiro'],['maple_tree','Árvore de bordo'],['flower_bush','Arbusto florido'],['stump','Toco']
  ].map(([id,label]) => ({id,label,src:`assets/sprites/nature/${id}.png`}));
  // Retained only to display scenery in older saves. Not offered by the editor.
  const legacyBuildings = [
    ['farmhouse','Casa da fazenda'],['wood_cabin','Cabana'],['red_barn','Celeiro'],['chicken_coop','Galinheiro'],
    ['well','Poço'],['bridge','Ponte'],['pond','Lago'],['windmill','Moinho']
  ].concat([['fence_horizontal','Cerca horizontal'],['fence_vertical','Cerca vertical'],['gate','Portão']])
    .map(([id,label])=>({id,label,src:""}));
  const legacyBuildingIds=new Set(legacyBuildings.map(item=>item.id));
  const CAMPFIRE_ASSET='campfire-pot',CAMPFIRE_ID='purchased-campfire';
  const campfireNames={'pt-BR':'Fogueira com panela',en:'Campfire with pot',zh:'带锅篝火',es:'Hoguera con olla',ja:'鍋付きのたき火'};
  const campfireName=()=>campfireNames[language]||campfireNames['pt-BR'];
  const POULTRY_BUILDINGS=new Map([
    ['coop',{asset:'poultry-coop',id:'purchased-poultry-coop',label:'Galinheiro pequeno',w:1.24,h:1.15}],
    ['incubator',{asset:'poultry-incubator',id:'purchased-poultry-incubator',label:'Incubadora de ovos',w:.88,h:.86}],
    ['barn',{asset:'livestock-barn',id:'purchased-livestock-barn',label:'Curral de vacas',src:'assets/farm-livestock/barn.webp',w:2.70,h:2.16}],
    ['sheepfold',{asset:'livestock-sheepfold',id:'purchased-livestock-sheepfold',label:'Aprisco das Ovelhas',src:'assets/farm-painted/sheepfold.webp',w:2.14,h:1.77}],
    ['mill',{asset:'livestock-mill',id:'purchased-livestock-mill',label:'Moinho',src:'assets/farm-painted/windmill.png',w:1.32,h:1.30}],
    ['wormFarm',{asset:'worm-farm',id:'purchased-worm-farm',label:'Criadouro de minhocas',src:'assets/farm-fishing/worm-farm.webp?v=painted-2',w:.92,h:.70}]
  ]);
  const poultryKindByAsset=new Map([...POULTRY_BUILDINGS].map(([kind,entry])=>[entry.asset,kind]));
  const campfireBuilding={asset:CAMPFIRE_ASSET,id:CAMPFIRE_ID,w:1.04,h:1.12};
  const paidByAsset=new Map([[CAMPFIRE_ASSET,campfireBuilding],...[...POULTRY_BUILDINGS.values()].map(entry=>[entry.asset,entry])]);
  const reservedIds=new Set([...paidByAsset.values()].map(entry=>entry.id));
  const protectedBuilding=asset=>paidByAsset.has(asset)||legacyBuildingIds.has(asset);
  const details = [
    ['grass_a','Tufo de grama'],['grass_b','Tufo alto'],['grass_flower','Tufo florido'],['grass_clover','Tufo de trevo'],
  ].map(([id,label]) => ({id,label,src:`assets/sprites/terrain/${id}.png`}));
  const cleanup = [
    ['stone','Pedra','assets/game-sprites/cleanup/stone.webp'],['branch','Galho','assets/game-sprites/cleanup/branch.webp'],
    ['grass','Mato alto','assets/game-sprites/cleanup/grass.webp'],['bottle','Garrafa','assets/game-sprites/cleanup/bottle.webp'],
    ['can','Lata','assets/game-sprites/cleanup/can.webp'],['snack','Saco de salgadinho','assets/game-sprites/cleanup/snack.webp'],
    ['shoe','Sapato velho','assets/game-sprites/cleanup/shoe.webp']
  ].map(([id,label,src]) => ({id,label,src}));
  const cleanupKinds=new Set(cleanup.map(item=>item.id));
  const DEBRIS_CLEANUP_AT={stone:14,branch:28,grass:42,bottle:56,can:70,snack:84,shoe:100};
  const LEGACY_DEBRIS_POSITIONS={
    'debris-stone':[23,68],'debris-branch':[39,73],'debris-grass':[61,70],
    'debris-bottle':[18,82],'debris-can':[73,84],'debris-snack':[43,83],'debris-shoe':[56,81]
  };
  const LEGACY_DEFAULT_TILES_V2=['grass_a','grass_clover','grass_a','grass_flower','grass_a','water_tile','grass_clover','grass_a','grass_flower','grass_a','grass_clover','water_tile','grass_a','grass_b','grass_clover','grass_b','grass_a','water_tile','grass_flower','grass_clover','grass_b','grass_a','water_tile','water_tile','path_horizontal','path_horizontal','path_horizontal','grass_flower','water_tile','grass_flower','grass_clover','grass_a','grass_flower','water_tile','water_tile','grass_b','grass_a','grass_b','grass_a','water_tile','grass_flower','grass_clover','grass_flower','grass_clover','grass_b','water_tile','water_tile','water_tile','grass_a','grass_b','grass_a','grass_clover','grass_a','grass_flower'];
  const catalogs = {terrain,nature,details,cleanup};
  const allAssets=[...Object.values(catalogs).flat(),...legacyBuildings,
    {id:CAMPFIRE_ASSET,label:campfireNames['pt-BR'],src:'assets/farm-painted/campfire-pot.webp'},
    ...[...POULTRY_BUILDINGS].map(([kind,entry])=>({id:entry.asset,label:entry.label,src:entry.src||'assets/farm-poultry/'+kind+'.webp'}))];
  const catalog = new Map(allAssets.map(item => [item.id,item]));
  const paintedSources={
    grass_a:'terrain-grass-short.webp',grass_b:'terrain-grass-varied.webp',grass_clover:'terrain-grass-clover.webp',grass_flower:'terrain-grass-flowers.webp',
    path_vertical:'terrain-dirt-path.webp',path_horizontal:'terrain-dirt-path.webp',path_cross:'terrain-dirt-path.webp',
    soil:'terrain-garden-soil.webp',water_tile:'terrain-water.webp',
    pine_tree:'tree-pine.png',maple_tree:'tree-broadleaf.png',flower_bush:'bush-flowering.png',stump:'stump.png',
    farmhouse:'farmhouse.png',wood_cabin:'cabin.png',red_barn:'barn.png',chicken_coop:'chicken-coop.png',
    well:'well.png',bridge:'bridge.png',pond:'pond.png',windmill:'windmill.png',
    fence_horizontal:'fence-horizontal.png',fence_vertical:'fence-vertical.png',gate:'gate.png'
  };
  allAssets.forEach(item=>{
    const painted=paintedSources[item.id];
    if(painted)item.src=`assets/farm-painted/${painted}`;
  });
  const detailGroundArt={grass_a:'grass-a',grass_b:'grass-b',grass_clover:'clover',grass_flower:'flower'};
  for(const item of details){
    if(detailGroundArt[item.id])item.src=`assets/farm-painted/detail-${detailGroundArt[item.id]}.svg`;
  }
  const terrainTileIds=new Set(terrain.map(item=>item.id));
  const cropAssetIds=new Set([
    'apple_tree','apple_tree_blossom','wheat_field','sunflower_bed','carrot_bed','cabbage_bed',
    'apple','banana','blueberry','broccoli','cabbage','carrot','cherry','corn','cucumber','eggplant',
    'grapes','onion','orange','peach','pear','pepper','pineapple','potato','pumpkin','strawberry','tomato','watermelon'
  ]);
  function isCropAsset(asset) {
    const id=String(asset||'').toLowerCase();
    return cropAssetIds.has(id)||/^crop[-_]/.test(id)||/(?:^|[_-])(?:crop|plant|seedling|field|bed)(?:$|[_-])/.test(id);
  }
  const EDITOR_COPY={
    'pt-BR':{sceneLabel:'Cenário da fazenda editável',toggle:'Editar cenário',done:'Concluir',title:'Editar fazenda',cameraTools:'Controles da câmera',zoomIn:'Aumentar zoom',zoomOut:'Diminuir zoom',recenter:'Centralizar cenário',pan:'Mover visão',panActive:'Mover visão ativo',help:'Escolha uma peça. Toque no terreno para pintar; arraste os objetos para reposicionar.',paintHelp:'Escolha grama, trilha ou água. Toque ou arraste no terreno para pintar.',placeHelp:'Escolha um sprite e toque no cenário para colocar. Arraste para reposicionar.',placed:'Sprite colocado. Arraste para ajustar a posição.',dragPanel:'Mover painel',minimizePanel:'Minimizar editor',restorePanel:'Reabrir editor',terrain:'Terreno',nature:'Natureza',details:'Detalhes',cleanup:'Entulho',smaller:'− Tamanho',larger:'+ Tamanho',duplicate:'Duplicar',back:'Atrás',front:'Frente',delete:'Apagar',save:'Salvar',export:'Exportar cenário',import:'Importar cenário',reset:'Restaurar padrão',status:'Alterações salvas neste aparelho',saved:'Cenário salvo neste aparelho',loaded:'Cenário importado',loadedWithoutBuildings:'Cenário importado, sem adicionar construções.',invalidImport:'Arquivo de cenário inválido'},
    en:{sceneLabel:'Editable farm scene',toggle:'Edit scene',done:'Done',title:'Edit farm',cameraTools:'Camera controls',zoomIn:'Zoom in',zoomOut:'Zoom out',recenter:'Center scene',pan:'Move view',panActive:'Move view active',help:'Choose a piece. Tap the ground to paint; drag objects to move them.',paintHelp:'Choose grass, paths or water. Tap or drag on the ground to paint.',placeHelp:'Choose a sprite and tap the scene to place it. Drag to reposition.',placed:'Sprite placed. Drag it to adjust its position.',dragPanel:'Move editor panel',minimizePanel:'Minimize editor',restorePanel:'Reopen editor',terrain:'Ground',nature:'Nature',details:'Details',cleanup:'Debris',smaller:'− Size',larger:'+ Size',duplicate:'Duplicate',back:'Backward',front:'Forward',delete:'Delete',save:'Save',export:'Export scene',import:'Import scene',reset:'Restore default',status:'Changes saved on this device',saved:'Scene saved on this device',loaded:'Scene imported',loadedWithoutBuildings:'Scene imported without adding buildings.',invalidImport:'Invalid scene file'},
    zh:{sceneLabel:'可编辑的农场场景',toggle:'编辑场景',done:'完成',title:'编辑农场',cameraTools:'相机控制',zoomIn:'放大',zoomOut:'缩小',recenter:'居中场景',pan:'移动视图',panActive:'移动视图已启用',help:'选择一块素材。点击或拖动地面绘制，拖动对象调整位置。',paintHelp:'选择草地、道路或水面，然后点击或拖动绘制。',placeHelp:'选择素材并点击场景放置，拖动即可调整位置。',placed:'素材已放置。拖动即可调整位置。',dragPanel:'移动编辑面板',minimizePanel:'最小化编辑器',restorePanel:'重新打开编辑器',terrain:'地面',nature:'自然',details:'细节',cleanup:'杂物',smaller:'− 缩小',larger:'+ 放大',duplicate:'复制',back:'后移',front:'前移',delete:'删除',save:'保存',export:'导出场景',import:'导入场景',reset:'恢复默认',status:'更改已保存在此设备',saved:'场景已保存在此设备',loaded:'场景已导入',loadedWithoutBuildings:'场景已导入，未添加建筑。',invalidImport:'场景文件无效'},
    es:{"sceneLabel":"Escenario editable de la granja","toggle":"Editar escenario","done":"Listo","title":"Editar granja","cameraTools":"Controles de cámara","zoomIn":"Acercar","zoomOut":"Alejar","recenter":"Centrar escenario","pan":"Mover vista","panActive":"Movimiento de vista activado","help":"Elige una pieza. Toca el suelo para pintar o arrastra los objetos para moverlos.","paintHelp":"Elige césped, camino o agua. Toca el terreno o arrastra el dedo para pintar.","placeHelp":"Elige un objeto y toca el escenario para colocarlo. Arrástralo para moverlo.","placed":"Objeto colocado. Arrástralo para ajustar su posición.","dragPanel":"Mover panel","minimizePanel":"Minimizar editor","restorePanel":"Volver a abrir el editor","terrain":"Terreno","nature":"Naturaleza","details":"Detalles","cleanup":"Escombros","smaller":"− Tamaño","larger":"+ Tamaño","duplicate":"Duplicar","back":"Enviar atrás","front":"Traer adelante","delete":"Eliminar","save":"Guardar","export":"Exportar escenario","import":"Importar escenario","reset":"Restaurar diseño original","status":"Cambios guardados en este dispositivo","saved":"Escenario guardado en este dispositivo","loaded":"Escenario importado","loadedWithoutBuildings":"Escenario importado sin añadir construcciones.","invalidImport":"Archivo de escenario no válido"},
    ja:{"sceneLabel":"編集できる農場の風景","toggle":"景色を編集","done":"完了","title":"農場を編集","cameraTools":"カメラ操作","zoomIn":"拡大","zoomOut":"縮小","recenter":"中央に戻す","pan":"視点を移動","panActive":"視点移動モード","help":"素材を選び、地面をタップして塗ります。物を移動するにはドラッグします。","paintHelp":"草地、道、水面を選び、地面をタップまたはドラッグして塗ります。","placeHelp":"置きたい物を選び、画面をタップして配置します。ドラッグで移動できます。","placed":"配置しました。ドラッグで位置を調整できます。","dragPanel":"パネルを移動","minimizePanel":"編集パネルを折りたたむ","restorePanel":"編集パネルを開く","terrain":"地面","nature":"自然","details":"装飾","cleanup":"ゴミ","smaller":"− 縮小","larger":"＋ 拡大","duplicate":"複製","back":"背面へ","front":"前面へ","delete":"削除","save":"保存","export":"配置を書き出す","import":"配置を読み込む","reset":"初期配置に戻す","status":"この端末に変更を保存しました","saved":"この端末に配置を保存しました","loaded":"配置を読み込みました","loadedWithoutBuildings":"建物を追加せずに配置を読み込みました。","invalidImport":"配置ファイルが無効です"}
  };
  const ASSET_LABELS={
    terrain:{
      en:{grass_a:'Short grass',grass_b:'Meadow',grass_clover:'Clover meadow',grass_flower:'Flower meadow',path_vertical:'Vertical path',path_horizontal:'Horizontal path',path_cross:'Crossing',soil:'Soil',water_tile:'Water'},
      zh:{grass_a:'短草',grass_b:'草甸',grass_clover:'三叶草地',grass_flower:'花草地',path_vertical:'纵向小路',path_horizontal:'横向小路',path_cross:'交叉小路',soil:'土壤',water_tile:'水面'},
      es:{"grass_a":"Césped corto","grass_b":"Pradera","grass_clover":"Pradera de trébol","grass_flower":"Pradera con flores","path_vertical":"Camino vertical","path_horizontal":"Camino horizontal","path_cross":"Cruce","soil":"Tierra","water_tile":"Agua"},
      ja:{"grass_a":"短い草","grass_b":"草原","grass_clover":"クローバーの草原","grass_flower":"花の草原","path_vertical":"縦の小道","path_horizontal":"横の小道","path_cross":"交差点","soil":"土","water_tile":"水面"}
    },
    details:{
      en:{grass_a:'Grass tuft',grass_b:'Tall grass tuft',grass_flower:'Flower clump',grass_clover:'Clover clump'},
      zh:{grass_a:'小草丛',grass_b:'高草丛',grass_flower:'花丛',grass_clover:'三叶草丛'},
      es:{"grass_a":"Mata de hierba","grass_b":"Mata de hierba alta","grass_flower":"Ramillete de flores","grass_clover":"Mata de trébol"},
      ja:{"grass_a":"草の茂み","grass_b":"背の高い草","grass_flower":"花の茂み","grass_clover":"クローバーの茂み"}
    },
    nature:{
      en:{pine_tree:'Pine',maple_tree:'Maple',flower_bush:'Flowering bush',stump:'Stump'},
      zh:{pine_tree:'松树',maple_tree:'枫树',flower_bush:'开花灌木',stump:'树桩'},
      es:{"pine_tree":"Pino","maple_tree":"Arce","flower_bush":"Arbusto en flor","stump":"Tocón"},
      ja:{"pine_tree":"松","maple_tree":"カエデ","flower_bush":"花の咲く低木","stump":"切り株"}
    },
    cleanup:{
      en:{stone:'Stone',branch:'Branch',grass:'Weeds',bottle:'Bottle',can:'Can',snack:'Snack bag',shoe:'Old shoe'},
      zh:{stone:'石头',branch:'树枝',grass:'杂草',bottle:'瓶子',can:'罐子',snack:'零食袋',shoe:'旧鞋'},
      es:{"stone":"Piedra","branch":"Rama","grass":"Malezas","bottle":"Botella","can":"Lata","snack":"Bolsa vacía","shoe":"Zapato viejo"},
      ja:{"stone":"石","branch":"枝","grass":"雑草","bottle":"びん","can":"缶","snack":"お菓子の袋","shoe":"古い靴"}
    }
  };
  const editorText=key=>(EDITOR_COPY[language]||EDITOR_COPY['pt-BR'])[key]||EDITOR_COPY['pt-BR'][key];

  const legacyBedPositions=()=>Array.from({length:12},(_,index)=>({
    x:[4,25,54,75][index%4],y:[33,50,67][Math.floor(index/4)]
  }));
  function defaultPlantingPlots(){
    const slots=[];
    for(const y of [40,55,70,83])for(const x of [2,32,62])slots.push({x,y});
    [slots[0],slots[1]]=[slots[1],slots[0]];
    return slots;
  }

  function defaultState() {
    const tiles=Array(COLS*ROWS).fill('grass_b');
    // A narrow starter stream at the eastern edge, away from the initial beds.
    // Saved layouts are still loaded verbatim, including deliberately dry farms.
    for(const [col,row] of [[5,2],[5,3],[5,4],[5,5],[4,6],[4,7]])tiles[(originY+row)*COLS+originX+col]='water_tile';
    const objects=[
      {id:'forest-pine-nw',asset:'pine_tree',x:0,y:1,w:23,h:27,z:2},
      {id:'forest-maple-ne',asset:'maple_tree',x:75,y:0,w:24,h:24,z:2},
      {id:'forest-pine-sw',asset:'pine_tree',x:0,y:66,w:22,h:26,z:2},
      {id:'forest-maple-se',asset:'maple_tree',x:77,y:73,w:22,h:23,z:2},
      {id:'forest-shrub-n',asset:'flower_bush',x:22,y:1,w:15,h:12,z:3},
      {id:'forest-shrub-s',asset:'flower_bush',x:63,y:85,w:14,h:11,z:3},
      {id:'forest-stump',asset:'stump',x:16,y:56,w:10,h:8,z:4},
      {id:'wild-bush-right',asset:'flower_bush',x:72,y:26,w:18,h:15,z:5},
      {id:'wild-bush-left',asset:'flower_bush',x:25,y:80,w:18,h:14,z:5},
      {id:'debris-stone',asset:'stone',debris:'stone',cleanupAt:14,x:18,y:24,w:9,h:8,z:7},
      {id:'debris-branch',asset:'branch',debris:'branch',cleanupAt:28,x:45,y:18,w:15,h:8,z:7},
      {id:'debris-grass',asset:'grass',debris:'grass',cleanupAt:42,x:76,y:31,w:11,h:10,z:7},
      {id:'debris-bottle',asset:'bottle',debris:'bottle',cleanupAt:56,x:21,y:49,w:7,h:8,z:8},
      {id:'debris-can',asset:'can',debris:'can',cleanupAt:70,x:79,y:56,w:8,h:8,z:8},
      {id:'debris-snack',asset:'snack',debris:'snack',cleanupAt:84,x:48,y:70,w:8,h:8,z:8},
      {id:'debris-shoe',asset:'shoe',debris:'shoe',cleanupAt:100,x:24,y:81,w:9,h:9,z:8}
    ].map(object=>({stage:'always',debris:null,cleanupAt:null,...homePosition(object),w:object.w*BASE_COLS/COLS,h:object.h*BASE_ROWS/ROWS}));
    return {
      worldVersion:7,cols:COLS,rows:ROWS,originX,originY,tiles,
      plantingPlots:defaultPlantingPlots().map(homePosition),houseAnchor:homePosition(starterHouse),
      plantingCoordinateVersion:2,objects
    };
  }

  function validState(value,fallbackPositions=[]) {
    if(!value||!Array.isArray(value.tiles)||!Array.isArray(value.objects))return null;
    const sourceVersion=Number(value.worldVersion||1);
    const sourceCols=clamp(Math.floor(Number(value.cols)||(sourceVersion>=4?COLS:BASE_COLS)),BASE_COLS,BASE_COLS*47);
    const sourceRows=clamp(Math.floor(Number(value.rows)||BASE_ROWS),1,BASE_ROWS*47);
    const sourceOriginX=clamp(Math.floor(Number(value.originX)||0),0,sourceCols-BASE_COLS);
    const sourceOriginY=clamp(Math.floor(Number(value.originY)||0),0,Math.max(0,sourceRows-BASE_ROWS));
    const dx=originX-sourceOriginX,dy=originY-sourceOriginY;
    const widthScale=sourceCols/COLS,heightScale=sourceRows/ROWS,offsetX=dx*100/COLS,offsetY=dy*100/ROWS;
    const safeTiles=Array(COLS*ROWS).fill('grass_b');
    for(let row=Math.max(0,-dy);row<Math.min(ROWS-dy,sourceRows);row++)for(let col=Math.max(0,-dx);col<Math.min(COLS-dx,sourceCols);col++){
      const raw=value.tiles[row*sourceCols+col];
      safeTiles[(row+dy)*COLS+col+dx]=raw==='water_bank'?'water_tile':isCropAsset(raw)?'grass_b':terrainTileIds.has(raw)?raw:'grass_b';
    }
    const hadTerrainObjects=value.objects.some(object=>object&&terrainTileIds.has(object.asset));
    if(sourceVersion<3&&!hadTerrainObjects&&JSON.stringify(value.tiles)===JSON.stringify(LEGACY_DEFAULT_TILES_V2))safeTiles.fill('grass_b');
    const defaultPlots=defaultPlantingPlots();
    const isUntouchedGrid=Array.isArray(value.plantingPlots)&&Number(value.plantingCoordinateVersion)===2&&
      legacyBedPositions().every(({x,y},i)=>{
        const old=value.plantingPlots[i];return old&&Math.abs(old.x-x*BASE_COLS/sourceCols)<.01&&Math.abs(old.y-y)<.01;
      });
    const coordinateVersion=Number(value.plantingCoordinateVersion)===2?2:1;
    const positionCount=Math.max(defaultPlots.length,farmState.plots.length);
    const safePlantingPlots=Array.from({length:positionCount},(_,index)=>{
      const template=defaultPlots[index];
      if(isUntouchedGrid&&template)return homePosition(template);
      const stored=value.plantingPlots?.[index];
      if(!stored||!Number.isFinite(Number(stored.x))||!Number.isFinite(Number(stored.y)))
        return fallbackPositions[index]||(template?homePosition(template):null);
      const rawX=Number(stored.x),rawY=Number(stored.y);
      if(coordinateVersion!==2)return homePosition({x:clamp(2+rawX*.96,0,100),y:clamp(32+rawY*.51,0,72)});
      return {x:clamp(rawX*widthScale+offsetX,0,100),y:clamp(rawY*heightScale+offsetY,0,100)};
    });
    const safeObjects=[],seenIds=new Set();
    const paidObjects=new Map();
    value.objects.forEach((o,i)=>{
      if(!o)return;
      const debris=cleanupKinds.has(o.debris)?o.debris:null;
      const asset=debris||(o.asset==='water_bank'?'water_tile':o.asset);
      if(isCropAsset(asset))return;
      const rawX=Number.isFinite(Number(o.x))?Number(o.x):0,rawY=Number.isFinite(Number(o.y))?Number(o.y):0;
      const rawW=Number.isFinite(Number(o.w))?Number(o.w):3,rawH=Number.isFinite(Number(o.h))?Number(o.h):3;
      const x=rawX*widthScale+offsetX,y=rawY*heightScale+offsetY,w=clamp(rawW*widthScale,3*BASE_COLS/COLS,55*BASE_COLS/COLS),h=clamp(rawH*heightScale,3*BASE_ROWS/ROWS,45*BASE_ROWS/ROWS);
      if(terrainTileIds.has(asset)&&!(o.groundProp&&detailGroundArt[asset])){
        const col=Math.min(COLS-1,Math.floor(clamp(x+w/2,0,99)*COLS/100)),row=Math.min(ROWS-1,Math.floor(clamp(y+h/2,0,99)*ROWS/100));
        safeTiles[row*COLS+col]=asset;return;
      }
      if(!catalog.has(asset))return;
      if(asset==='farmhouse'&&(o.id==='world-house'||o.stage==='cleared'))return;
      const paid=paidByAsset.get(asset);
      if(paid&&(paidObjects.has(asset)||o.id!==paid.id||o.stage==='cleared'))return;
      let id=String(o.id||('world-'+i));
      while(seenIds.has(id)||(!paid&&reservedIds.has(id)))id+='-'+i;
      seenIds.add(id);
      const normalized={
        id,asset,
        x:clamp(x,0,Math.max(0,100-w)),y:clamp(y,0,Math.max(0,100-h)),
        w,h,z:clamp(Number(o.z)||1,1,99),
        ...(detailGroundArt[asset]&&o.groundProp?{groundProp:true}:{}),
        stage:o.stage==='cleared'?'cleared':'always',debris,
        cleanupAt:debris?clamp(Number.isFinite(Number(o.cleanupAt))?Number(o.cleanupAt):DEBRIS_CLEANUP_AT[debris],10,100):null
      };
      // Retain the one paid structure even if a legacy world hit the scenery limit.
      if(paid)paidObjects.set(asset,normalized);
      else safeObjects.push(normalized);
    });
    if(sourceVersion<2){
      const defaults=defaultState().objects.filter(object=>object.debris),byId=new Map(safeObjects.map(object=>[object.id,object]));
      defaults.forEach(defaultObject=>{
        const existing=byId.get(defaultObject.id);
        if(existing){
          const legacy=LEGACY_DEBRIS_POSITIONS[existing.id];
          if(legacy&&Math.abs((existing.x-offsetX)/widthScale-legacy[0])<.01&&Math.abs((existing.y-offsetY)/heightScale-legacy[1])<.01){
            existing.x=defaultObject.x;existing.y=defaultObject.y;existing.w=defaultObject.w;existing.h=defaultObject.h;
          }
          existing.asset=defaultObject.debris;existing.cleanupAt=defaultObject.cleanupAt;
        }else{const copy={...defaultObject};safeObjects.push(copy);byId.set(copy.id,copy);}
      });
    }
    safeObjects.splice(250-paidObjects.size);
    safeObjects.push(...paidObjects.values());
    const fallback=homePosition(starterHouse),storedHouse=value.houseAnchor;
    const candidate=storedHouse&&Number.isFinite(storedHouse.x)&&Number.isFinite(storedHouse.y)
      ?{x:storedHouse.x*widthScale+offsetX,y:storedHouse.y*heightScale+offsetY}:fallback;
    const houseAnchor=isOwnedPercent(candidate.x,candidate.y-.6)?candidate:fallback;
    return {worldVersion:7,cols:COLS,rows:ROWS,originX,originY,tiles:safeTiles,plantingPlots:safePlantingPlots,houseAnchor,plantingCoordinateVersion:2,objects:safeObjects};
  }
  const clamp = (n,min,max) => Math.min(max,Math.max(min,Number.isFinite(n)?n:min));
  let state = defaultState();
  try {
    const rawWorld=FarmSaveStore.get(STORAGE_KEY);
    if(rawWorld){
      const savedWorld=JSON.parse(rawWorld),normalized=validState(savedWorld,state.plantingPlots);
      if(normalized){
        state=normalized;
        // Persist normalized world data and migrate old debris positions to the Match-3 sprites.
        if(normalized.worldVersion!==savedWorld.worldVersion||normalized.cols!==savedWorld.cols||normalized.rows!==savedWorld.rows||JSON.stringify(normalized.tiles)!==JSON.stringify(savedWorld.tiles)||JSON.stringify(normalized.plantingPlots)!==JSON.stringify(savedWorld.plantingPlots)||JSON.stringify(normalized.objects)!==JSON.stringify(savedWorld.objects))
          FarmSaveStore.set(STORAGE_KEY,JSON.stringify(state));
      }
    }
  } catch (_) {}

  const world = document.createElement('div');
  world.className = 'farm-sprite-world';
  world.id = 'farmSpriteWorld';
  world.setAttribute('aria-label',editorText('sceneLabel'));
  world.innerHTML = '<div class="farm-terrain-layer" id="farmTerrainLayer"></div><div class="farm-object-layer" id="farmObjectLayer"></div><div class="farm-world-night-overlay"></div>';
  const sceneLayers = screen.querySelector('.farm-scene-layers');
  if (sceneLayers) sceneLayers.insertAdjacentElement('afterend',world); else screen.prepend(world);
  const paintedLight=screen.querySelector('.farm-painted-light');if(paintedLight)world.append(paintedLight);
  const terrainLayer = world.querySelector('#farmTerrainLayer');
  const objectLayer = world.querySelector('#farmObjectLayer');
  const nightOverlay = world.querySelector('.farm-world-night-overlay');
  const terrainCanvas=document.createElement('canvas');
  terrainCanvas.className='farm-terrain-canvas';terrainCanvas.id='farmTerrainCanvas';
  terrainCanvas.setAttribute('aria-hidden','true');
  terrainLayer.append(terrainCanvas);
  const terrainContext=terrainCanvas.getContext('2d',{alpha:false});
  const paintFarmTerrain=FarmTerrainPainter.create(terrainContext,scheduleTerrainDraw);
  const riverEffects=FarmTerrainPainter.createRiverEffects(terrainLayer);
  const riverWeather=()=>screen.classList.contains('is-world-editing')?'sun':screen.dataset.weather||'sun';
  const mobileTerrain=matchMedia('(pointer:coarse)').matches;
  const mobileNightTerrain=()=>mobileTerrain&&screen.classList.contains('is-night')&&!screen.classList.contains('is-world-editing');
  let riverMaterial='sun',lastTerrainNight=false;
  new MutationObserver(()=>{
    const next=riverWeather(),material=mobileTerrain||next==='snow'||next==='heat'?next:'sun';
    const night=mobileNightTerrain();
    if(material===riverMaterial&&night===lastTerrainNight)return;
    riverMaterial=material;lastTerrainNight=night;scheduleTerrainDraw();
  }).observe(screen,{attributes:true,attributeFilter:['class','data-weather']});
  let terrainRaf=0;
  function scheduleTerrainDraw(){
    if(terrainRaf)return;
    terrainRaf=requestAnimationFrame(()=>{terrainRaf=0;renderTiles();});
  }

  const toggle = document.createElement('button');
  toggle.type='button'; toggle.className='world-editor-toggle'; toggle.id='worldEditorToggle';
  const toggleText=document.createElement('span');toggleText.textContent=editorText('toggle');
  toggle.innerHTML=farmSprite('edit');toggle.append(toggleText); toggle.setAttribute('aria-expanded','false');
  toggle.hidden=!(typeof farmState!=='undefined'&&farmState.phase>CLEANUP_PHASES);
  document.getElementById("farmEditorSetting").append(toggle);
  toggle.setAttribute("aria-controls","worldEditorPanel");
  const panel = document.createElement('section');
  panel.className='world-editor-panel'; panel.id='worldEditorPanel'; panel.hidden=true;
  panel.setAttribute('aria-label',editorText('title'));
  panel.innerHTML = `
    <header class="world-editor-head">
      <button type="button" class="world-editor-drag-handle" id="worldEditorDragHandle" aria-label="Mover painel" title="Mover painel"><span aria-hidden="true">⠿</span></button>
      <strong>Editar fazenda</strong>
      <button type="button" class="world-editor-minimize" id="worldEditorMinimize" aria-label="Minimizar editor" title="Minimizar editor">−</button>
      <button type="button" class="world-editor-close" id="worldEditorClose" aria-label="Concluir edição">✓</button>
    </header>
    <p class="world-editor-help" id="worldEditorHelp">Escolha uma peça. Toque no terreno para pintar; arraste os objetos para reposicionar.</p>
    <div class="world-editor-camera-tools" role="group" aria-label="Controles da câmera">
      <button type="button" data-camera="out" aria-label="Diminuir zoom" title="Diminuir zoom">−</button>
      <button type="button" data-camera="reset" aria-label="Centralizar cenário" title="Centralizar cenário">⌖</button>
      <button type="button" data-camera="in" aria-label="Aumentar zoom" title="Aumentar zoom">+</button>
      <button type="button" data-camera="pan" aria-label="Mover visão" title="Mover visão" aria-pressed="false">↔</button>
    </div>
    <div class="world-editor-tabs" role="tablist" aria-label="Categorias de sprites">
      <button type="button" class="world-editor-tab" data-category="terrain" aria-selected="true">Terreno</button>
      <button type="button" class="world-editor-tab" data-category="nature" aria-selected="false">Natureza</button>
      <button type="button" class="world-editor-tab" data-category="details" aria-selected="false">Detalhes</button>
      <button type="button" class="world-editor-tab" data-category="cleanup" aria-selected="false">Entulho</button>
    </div>
    <div class="world-editor-palette" id="worldEditorPalette"></div>
    <div class="world-editor-tools" aria-label="Ações do objeto selecionado">
      <button type="button" class="world-editor-action" data-action="smaller">− Tamanho</button>
      <button type="button" class="world-editor-action" data-action="larger">+ Tamanho</button>
      <button type="button" class="world-editor-action" data-action="duplicate">Duplicar</button>
      <button type="button" class="world-editor-action" data-action="back">Atrás</button>
      <button type="button" class="world-editor-action" data-action="front">Frente</button>
      <button type="button" class="world-editor-action" data-action="delete">Apagar</button>
    </div>
    <div class="world-editor-file-tools">
      <button type="button" class="world-editor-action" data-action="save">Salvar</button>
      <button type="button" class="world-editor-action" data-action="export">Exportar cenário</button>
      <button type="button" class="world-editor-action" data-action="import">Importar cenário</button>
      <button type="button" class="world-editor-action" data-action="reset">Restaurar padrão</button>
    </div>
    <p class="world-editor-status" id="worldEditorStatus" aria-live="polite">${editorText('status')}</p>
    <input class="world-editor-asset-input" id="worldEditorFile" type="file" accept="application/json,.json">
  `;
  for(const [selector,icon] of [
    ['#worldEditorDragHandle','edit'],['#worldEditorMinimize','minus'],['#worldEditorClose','check'],
    ['[data-camera="out"]','minus'],['[data-camera="reset"]','home'],['[data-camera="in"]','plus'],['[data-camera="pan"]','globe']
  ])panel.querySelector(selector).innerHTML=farmSprite(icon);
  screen.append(panel);
  const plantingGrid=screen.querySelector('#plantingGrid');
  const freeCropLayer=screen.querySelector('.farm-free-crop-layer');
  const growthTimerLayer=screen.querySelector('.farm-growth-timer-layer');
  const cameraViewport=document.createElement('div');cameraViewport.className='farm-edit-viewport';cameraViewport.id='farmEditViewport';
  const cameraWorld=document.createElement('div');cameraWorld.className='farm-edit-workspace';cameraWorld.id='farmEditWorkspace';
  world.parentNode.insertBefore(cameraViewport,world);cameraViewport.append(cameraWorld);
  // Terrain clips at the map edge, but a building's roof may extend over the pasture.
  // Keep objects in the same camera coordinates without inheriting the terrain clip.
  cameraWorld.append(world,objectLayer);
  const drawFishingMap=typeof mountFarmFishingMap==="function"?mountFarmFishingMap(cameraWorld,screen,()=>performance.now()<suppressOfferClickUntil):null;
  let fishingPoints=[],fishingTerrainStamp=null,fishingLand=null;
  function updateFishingSpots(){
    if(!drawFishingMap)return [];
    const anchor=state.houseAnchor;
    // The terrain can be painted in place. Track water and owned geometry, not draw or camera state.
    const stamp=COLS+":"+ROWS+":"+anchor.x+":"+anchor.y+":"+land.owned.length+":"+state.tiles.map(id=>id==="water_tile"?1:0).join("");
    if(stamp!==fishingTerrainStamp||land!==fishingLand){
      fishingTerrainStamp=stamp;fishingLand=land;
      fishingPoints=farmFishingSpots(state.tiles,COLS,ROWS,(x,y)=>isOwnedPoint(x-originX,y-originY),
        {x:anchor.x*COLS/100,y:anchor.y*ROWS/100});
    }
    drawFishingMap(fishingPoints,COLS,ROWS);
    return fishingPoints;
  }
  if(plantingGrid)cameraWorld.append(plantingGrid);
  if(freeCropLayer)cameraWorld.append(freeCropLayer);
  if(growthTimerLayer)cameraWorld.append(growthTimerLayer);
  const cleanupLayer=document.createElement('div');
  cleanupLayer.className='farm-debris-actions';cameraWorld.append(cleanupLayer);
  const homeHouse=document.createElement('button'),homeHouseArt=document.createElement('img');
  let houseDrag=null;
  const houseWidth=()=>48+farmState.houseLevel;
  homeHouse.type='button';homeHouse.id='farmHouse';homeHouse.className='farm-house-building';
  homeHouseArt.alt='';homeHouseArt.draggable=false;
  const homeRoofSnow=document.createElement('span');
  homeRoofSnow.className='farm-snow-roof';homeRoofSnow.setAttribute('aria-hidden','true');
  homeHouse.append(homeHouseArt,homeRoofSnow);cameraWorld.append(homeHouse);
  homeHouse.addEventListener('click',event=>{
    if(screen.classList.contains('is-world-editing')||camera.panMode||
       (event.detail!==0&&performance.now()<suppressOfferClickUntil))return;
    openFarmHouseCard();
  });
  function renderFarmHouse(){
    const level=farmState.houseLevel,anchor=state.houseAnchor;
    homeRoofSnow.style.setProperty('--snow-roof-frame',String(level*10)+'%');
    homeHouse.dataset.level=String(level);homeHouse.style.left=anchor.x+'%';homeHouse.style.top=anchor.y+'%';
    homeHouse.style.width=houseWidth()*BASE_COLS/COLS+'%';
    homeHouse.setAttribute('aria-label',houseText('house')+' · '+houseStageName(level));homeHouse.title=homeHouse.getAttribute('aria-label');
    const src=level===0?'assets/farm-painted/house-motion-ruin.webp':houseStageSprite(level);
    if(homeHouseArt.getAttribute('src')!==src)homeHouseArt.src=src;
  }
  window.renderFarmHouse=renderFarmHouse;
  const placementLayer=document.createElement('div');
  placementLayer.className='farm-placement';placementLayer.setAttribute('aria-hidden','true');placementLayer.hidden=true;
  const footprintLayer=document.createElement('div');
  footprintLayer.className='farm-footprints';footprintLayer.setAttribute('aria-hidden','true');footprintLayer.hidden=true;
  const ghost=document.createElement('img');ghost.alt='';ghost.className='farm-placement-ghost';
  const marker=document.createElement('span');marker.className='farm-placement-marker';
  placementLayer.append(ghost,marker);cameraWorld.append(footprintLayer,placementLayer);
  const FIT_COPY={
    'pt-BR':{guide:'A área verde indica que cabe. A vermelha está bloqueada.',fits:'Cabe aqui',busy:'Espaço ocupado',land:'Fora do terreno liberado',water:'Canteiro precisa de terra ou grama',campwater:'A construção não pode ficar sobre água'},
    en:{guide:'Green means it fits. Red means the spot is blocked.',fits:'Fits here',busy:'Space occupied',land:'Outside unlocked land',water:'Garden beds need soil or grass',campwater:'This building cannot stand over water'},
    zh:{guide:'绿色表示可放置，红色表示不可放置。',fits:'可放在这里',busy:'空间已占用',land:'超出已解锁土地',water:'菜床需要泥土或草地',campwater:'建筑不能建在水上'},
    es:{"guide":"En verde se puede colocar, en rojo no.","fits":"Se puede colocar aquí","busy":"Espacio ocupado","land":"Fuera del terreno desbloqueado","water":"Los bancales necesitan tierra o césped","campwater":"No se puede construir sobre el agua"},
    ja:{"guide":"緑は配置可能、赤は配置できません。","fits":"ここに置けます","busy":"ほかの物があります","land":"まだ解放していない土地です","water":"畑には土か草地が必要です","campwater":"水の上に建物は置けません"}
  };
  const fitText=key=>(FIT_COPY[language]||FIT_COPY['pt-BR'])[key];
  const mapBox=(x,y,w,h)=>({x,y,w,h});
  const pointInBox=(p,b)=>p.x>=b.x&&p.x<=b.x+b.w&&p.y>=b.y&&p.y<=b.y+b.h;
  const overlaps=(a,b)=>a.x<b.x+b.w-.001&&a.x+a.w>b.x+.001&&a.y<b.y+b.h-.001&&a.y+a.h>b.y+.001;
  const objectBox=o=>{
    if(o.asset===CAMPFIRE_ASSET)return mapBox(o.x+o.w*.06,o.y+o.h*.16,o.w*.88,o.h*.79);
    if(poultryKindByAsset.has(o.asset)){
      // Reserve the part that sits on the ground, not the roof above it.
      const kind=poultryKindByAsset.get(o.asset),top=kind==='barn'?.43:kind==='coop'?.33:kind==='sheepfold'?.28:kind==='mill'?.46:.18;
      return mapBox(o.x+o.w*.04,o.y+o.h*top,o.w*.92,o.h*(.97-top));
    }
    const painted=objectArtworkBox(o);if(painted)return painted;
    const flat=!legacyBuildingIds.has(o.asset)||['bridge','pond','well'].includes(o.asset);
    const inset=flat?.04:.09,top=flat?.09:.35;
    return mapBox(o.x+o.w*inset,o.y+o.h*top,o.w*(1-2*inset),o.h*(.98-top));
  };
  function objectArtworkBox(o,mapWidth=world.offsetWidth,mapHeight=world.offsetHeight){
    if(typeof FarmSpriteFootprints==='undefined')return null;
    const src=catalog.get(o.asset)?.src;if(!src)return null;
    const elevation=FarmBuildingArt.elevation(o,COLS);
    return FarmSpriteFootprints.fit(elevation||o,src,mapWidth,mapHeight,{bottom:poultryKindByAsset.has(o.asset),native:!!elevation});
  }
  const editingObjectBox=o=>objectArtworkBox(o)||objectBox(o);
  function houseEditBox(anchor){
    const frame=houseArtworkBox(anchor,farmState.houseLevel);
    return (typeof FarmSpriteFootprints!=='undefined'&&FarmSpriteFootprints.fit(frame,houseStageSprite(farmState.houseLevel),world.offsetWidth,world.offsetHeight,{bottom:true}))||frame;
  }
  function houseBox(anchor){
    // Reserve the future home's base so upgrades cannot create a collision.
    const w=(48+FARM_HOUSE_MAX)*BASE_COLS/COLS*.76,h=6.1*BASE_ROWS/ROWS;
    return mapBox(anchor.x-w/2,anchor.y-h,w,h);
  }
  function houseArtworkBox(anchor,level=FARM_HOUSE_MAX){
    const w=(48+level)*BASE_COLS/COLS,h=w*world.offsetWidth/(world.offsetHeight||1);
    return mapBox(anchor.x-w/2,anchor.y-h,w,h);
  }
  const touchCenter=box=>mapBox(box.x+box.w*.42,box.y+box.h*.42,box.w*.16,box.h*.16);
  function bedDimensions(width=world.offsetWidth,height=world.offsetHeight){
    const side=Math.max(44,1.5*width/COLS);
    return {w:width?side/width*100:25*BASE_COLS/COLS,h:height?side/height*100:15*BASE_ROWS/ROWS};
  }
  const bedBox=(p,size=bedDimensions())=>mapBox(p.x,p.y,size.w,size.h);
  function occupiesGround(object) {
    return !object.debris||remainingDirectCleanup()[object.debris]>0;
  }
  function occupiedBoxes(scene=state,size=bedDimensions(),visual=false){
    return [
      {id:'house',box:visual?houseEditBox(scene.houseAnchor):houseBox(scene.houseAnchor)},
      ...scene.plantingPlots.flatMap((p,i)=>p&&farmState.clearedPlots[i]?[{id:'bed:'+i,box:bedBox(p,size)}]:[]),
      ...scene.objects.filter(occupiesGround).map(o=>({id:'object:'+o.id,box:visual?editingObjectBox(o):objectBox(o)})),
      ...(farmState.fieldCrops||[]).map(c=>{
        const w=4.8*BASE_COLS/COLS,h=4.8*BASE_ROWS/ROWS;
        return {id:'crop:'+c.id,box:mapBox(c.x-w/2,c.y-h/2,w,h)};
      })
    ];
  }
  let borderLayout,outerEdges;
  function boundaries(){
    if(borderLayout===land)return outerEdges;
    const edges=new Map();
    for(const poly of land.owned)for(let i=0;i<poly.length;i++){
      const a=poly[i],b=poly[(i+1)%poly.length],id=[String(a),String(b)].sort().join('|');
      if(edges.has(id))edges.delete(id);else edges.set(id,[a,b]);
    }
    borderLayout=land;outerEdges=[...edges.values()];return outerEdges;
  }
  function edgeEntersRect(a,b,left,top,right,bottom){
    let low=0,high=1;
    for(const [from,to,min,max] of [[a[0],b[0],left,right],[a[1],b[1],top,bottom]]){
      const delta=to-from;
      if(!delta){if(from<=min||from>=max)return false;continue;}
      const t1=(min-from)/delta,t2=(max-from)/delta;
      low=Math.max(low,Math.min(t1,t2));high=Math.min(high,Math.max(t1,t2));
      if(low>=high)return false;
    }
    return true;
  }
  function overlappingTiles(box){
    const tiles=[];
    const left=Math.max(0,Math.floor(box.x*COLS/100+.00001));
    const right=Math.min(COLS-1,Math.ceil((box.x+box.w)*COLS/100-.00001)-1);
    const top=Math.max(0,Math.floor(box.y*ROWS/100+.00001));
    const bottom=Math.min(ROWS-1,Math.ceil((box.y+box.h)*ROWS/100-.00001)-1);
    for(let row=top;row<=bottom;row++)for(let col=left;col<=right;col++)tiles.push(row*COLS+col);
    return tiles;
  }
  const findPaidBuilding=(asset,scene=state)=>scene.objects.find(object=>object.asset===asset);
  const hasCampfire=()=>!!findPaidBuilding(CAMPFIRE_ASSET);
  const hasPoultryBuilding=kind=>POULTRY_BUILDINGS.has(kind)&&!!findPaidBuilding(POULTRY_BUILDINGS.get(kind).asset);
  function cowPasture(objectId,kind='barn'){
    if(kind!=='barn'&&kind!=='sheepfold')return [];
    const barn=findPaidBuilding(POULTRY_BUILDINGS.get(kind).asset);
    if(!barn||barn.id!==objectId)return [];
    const obstacles=occupiedBoxes();
    return FarmCowRoaming.pasture((x,y)=>{
      const padX=actorWidth[kind]*.27*100/COLS,padY=.056*100/ROWS;
      const feet=mapBox(barn.x+barn.w*x/100-padX,barn.y+barn.h*y/100-padY,padX*2,padY*2);
      return placementRule(feet,null,'cow',obstacles)==='fits'&&
        overlappingTiles(feet).every(tile=>state.tiles[tile]!=='water_tile');
    });
  }
  const paidFootprintTiles=scene=>new Set(scene.objects.filter(o=>paidByAsset.has(o.asset)).flatMap(o=>overlappingTiles(objectBox(o))));
  function placementRule(box,except,kind,occupied=occupiedBoxes()){
    if(box.x<-.001||box.y<-.001||box.x+box.w>100.001||box.y+box.h>100.001)return 'land';
    const left=box.x*COLS/100-originX+.0001,right=(box.x+box.w)*COLS/100-originX-.0001;
    const top=box.y*ROWS/100-originY+.0001,bottom=(box.y+box.h)*ROWS/100-originY-.0001;
    if(![[left,top],[right,top],[left,bottom],[right,bottom]].every(([x,y])=>isOwnedPoint(x,y))||
       boundaries().some(([a,b])=>edgeEntersRect(a,b,left,top,right,bottom)))return 'land';
    if(occupied.some(entry=>entry.id!==except&&overlaps(box,entry.box)))return 'busy';
    // A paid structure is a button on the map. Keep it clear of the house's
    // clickable artwork, not just the much smaller ground footprint.
    if(kind==='dry-building'||kind==='poultry-building'){
      if(kind==='poultry-building'&&overlaps(touchCenter(box),houseArtworkBox(state.houseAnchor)))return 'busy';
      if(overlappingTiles(box).some(index=>state.tiles[index]==='water_tile'))return 'campwater';
    }
    if(kind==='bed'){
      const tile=state.tiles[Math.floor((box.y+box.h/2)*ROWS/100)*COLS+Math.floor((box.x+box.w/2)*COLS/100)];
      if(tile!=='soil'&&!tile?.startsWith('grass_'))return 'water';
    }
    return 'fits';
  }
  const actorWidth={coop:.34,barn:.95,sheepfold:.66};
  function reconcileBuildingScale(){
    if(!world.offsetWidth||!world.offsetHeight)return;
    const offsets=[[0,0],[-.25,0],[.25,0],[0,-.25],[0,.25],[-.45,0],[.45,0],[0,-.45],[0,.45],[-.35,-.35],[.35,-.35],[-.35,.35],[.35,.35],[-.65,0],[.65,0],[0,-.65],[0,.65],[-.75,-.45],[.75,-.45],[-.75,.45],[.75,.45]];
    for(const o of state.objects){
      const target=paidByAsset.get(o.asset);if(!target)continue;
      const fullW=target.w*100/COLS,fullH=target.h*100/ROWS;
      if(Math.abs(o.w-fullW)<1e-5&&Math.abs(o.h-fullH)<1e-5)continue;
      const foot=objectBox(o),cx=foot.x+foot.w/2,cy=foot.y+foot.h;
      const occupied=occupiedBoxes(),kind=poultryKindByAsset.has(o.asset)?'poultry-building':'dry-building';
      for(const f of [1,.92,.84,.76]){
        if(f<1&&fullW*f<=o.w+1e-5)break;
        const w=fullW*f,h=fullH*f;
        let fit=null;
        for(const [dx,dy] of offsets){
          const proposal={...o,x:cx-w/2+dx*100/COLS,y:cy-h*.97+dy*100/ROWS,w,h};
          if(proposal.x<-.001||proposal.x+w>100.001||proposal.y+h>100.001)continue;
          if(placementRule(objectBox(proposal),'object:'+o.id,kind,occupied)==='fits'){fit=proposal;break;}
        }
        if(fit){Object.assign(o,fit);break;}
      }
    }
  }
  function setBox(element,box){
    for(const [style,key] of [['left','x'],['top','y'],['width','w'],['height','h']])element.style[style]=box[key]+'%';
  }
  function editPlacementRule(visual,ground,except,kind,occupied=occupiedBoxes(state,bedDimensions(),true)){
    const result=placementRule(ground,except,kind,[]);
    if(result!=='fits')return result;
    return occupied.some(o=>o.id!==except&&overlaps(visual,o.box))?'busy':'fits';
  }
  function renderFootprints(){
    if(!screen.classList.contains('is-world-editing')){footprintLayer.hidden=true;return;}
    const fragment=document.createDocumentFragment();
    for(const {id,box} of occupiedBoxes(state,bedDimensions(),true)){
      const outline=document.createElement('i');outline.dataset.footprint=id;setBox(outline,box);fragment.append(outline);
    }
    footprintLayer.replaceChildren(fragment);footprintLayer.hidden=false;
  }
  function hidePlacement(){placementLayer.hidden=true;}
  function showPlacement(box,result,visual,src){
    setBox(marker,box);
    placementLayer.classList.toggle('is-blocked',result!=='fits');
    marker.dataset.result=result;marker.dataset.label=fitText(result);
    ghost.hidden=!src;
    const elevation=src&&FarmBuildingArt.elevation(visual,COLS);
    ghost.toggleAttribute('data-monument',!!elevation);
    ghost.style.objectPosition=visual?.house||poultryKindByAsset.has(visual?.asset)?'center bottom':'center';
    if(src){if(ghost.getAttribute('src')!==src)ghost.src=src;setBox(ghost,elevation?{...elevation,h:0}:visual||box);}
    placementLayer.hidden=false;
  }
  function finishPlacement(result){
    if(result==='fits'){hidePlacement();renderFootprints();save();}
    else say(fitText(result));
  }
  const houseVisual=anchor=>({...houseArtworkBox(anchor,farmState.houseLevel),house:true});
  function housePlacementRule(anchor){
    const result=editPlacementRule(houseEditBox(anchor),houseBox(anchor),'house');
    if(result!=='fits')return result;
    return state.objects.some(o=>poultryKindByAsset.has(o.asset)&&overlaps(touchCenter(objectBox(o)),houseArtworkBox(anchor)))?'busy':'fits';
  }
  homeHouse.addEventListener('pointerdown',event=>{
    if(!screen.classList.contains('is-world-editing')||camera.panMode||event.button>0||dragging||plotDragging||painting||houseDrag)return;
    const point=positionFromEvent(event);
    houseDrag={id:event.pointerId,dx:state.houseAnchor.x-point.x,dy:state.houseAnchor.y-point.y};
    homeHouse.setPointerCapture?.(event.pointerId);previewHouseDrag(event);event.preventDefault();event.stopPropagation();
  });
  homeHouse.addEventListener('pointermove',event=>{
    if(houseDrag?.id!==event.pointerId)return;
    previewHouseDrag(event);
    event.preventDefault();event.stopPropagation();
  });
  function previewHouseDrag(event){
    const point=positionFromEvent(event);
    const anchor={x:point.x+houseDrag.dx,y:point.y+houseDrag.dy};
    const box=houseEditBox(anchor),result=housePlacementRule(anchor);
    showPlacement(box,result,houseVisual(anchor),houseStageSprite(farmState.houseLevel));
    return {anchor,result};
  }
  function finishHouseDrag(event){
    if(houseDrag?.id!==event.pointerId)return;
    if(event.type==='pointercancel')hidePlacement();
    else{
      const {anchor,result}=previewHouseDrag(event);
      if(result==='fits'){state.houseAnchor=anchor;renderFarmHouse();}
      finishPlacement(result);
    }
    houseDrag=null;event.stopPropagation();
  }
  homeHouse.addEventListener('pointerup',finishHouseDrag);
  homeHouse.addEventListener('pointercancel',finishHouseDrag);
  homeHouse.addEventListener('keydown',event=>{
    if(!screen.classList.contains('is-world-editing'))return;
    const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[event.key];
    if(!delta)return;
    event.preventDefault();
    const anchor={x:state.houseAnchor.x+delta[0]*30/COLS,y:state.houseAnchor.y+delta[1]*30/ROWS};
    const result=housePlacementRule(anchor);
    if(result==='fits'){state.houseAnchor=anchor;renderFarmHouse();}
    finishPlacement(result);
  });


  const LAND_COPY={
    "pt-BR":{north:"Norte",south:"Sul",east:"Leste",west:"Oeste",coins:"moedas",title:"Comprar terreno?",summary:"Liberar a área {side} por {price} moedas.",balance:"Saldo: {balance} moedas",short:"Faltam {missing} moedas.",cancel:"Cancelar",buy:"Comprar",done:"Terreno liberado"},
    en:{north:"North",south:"South",east:"East",west:"West",coins:"coins",title:"Buy land?",summary:"Unlock the {side} area for {price} coins.",balance:"Balance: {balance} coins",short:"You need {missing} more coins.",cancel:"Cancel",buy:"Buy",done:"Land unlocked"},
    zh:{north:"北侧",south:"南侧",east:"东侧",west:"西侧",coins:"金币",title:"购买土地？",summary:"花费 {price} 金币解锁{side}土地。",balance:"余额：{balance} 金币",short:"还差 {missing} 金币。",cancel:"取消",buy:"购买",done:"土地已解锁"},
    es:{"north":"norte","south":"sur","east":"este","west":"oeste","coins":"Monedas","title":"¿Comprar terreno?","summary":"Desbloquea el terreno al {side} por {price} monedas.","balance":"Saldo: {balance} monedas.","short":"Te faltan {missing} monedas.","cancel":"Cancelar","buy":"Comprar","done":"Terreno desbloqueado"},
    ja:{"north":"北側","south":"南側","east":"東側","west":"西側","coins":"コイン","title":"土地を購入しますか？","summary":"{price}コインで{side}の土地を解放します。","balance":"所持：{balance}コイン","short":"あと{missing}コイン必要です。","cancel":"キャンセル","buy":"購入","done":"土地を解放しました"}
  };
  const landCopy=()=>LAND_COPY[language]||LAND_COPY["pt-BR"];
  const money=n=>new Intl.NumberFormat(language==="zh"?"zh-CN":language==="en"?"en":"pt-BR").format(n);
  const svgNS='http://www.w3.org/2000/svg';
  // A single bounded layer keeps the pasture and fence steady while panning or pinching.
  const pasture=document.createElement('canvas');
  pasture.className='farm-land-pasture';pasture.setAttribute('aria-hidden','true');cameraWorld.append(pasture);
  const pastureContext=pasture.getContext('2d');
  const meadow=new Image();
  meadow.addEventListener('load',()=>{if(renderedLand===land)paintLandPasture();});
  meadow.src='assets/farm-painted/meadow-grass.webp';
  function paintLandPasture(){
    const {minX,maxX,minY,maxY}=land.view;
    const x=minX+originX-6,y=minY+originY-6,w=maxX-minX+12,h=maxY-minY+12;
    Object.assign(pasture.style,{left:x*100/COLS+'%',top:y*100/ROWS+'%',width:w*100/COLS+'%',height:h*100/ROWS+'%'});
    if(!pastureContext)return;
    const resolution=Math.min(64,2048/Math.max(w,h));
    pasture.width=Math.round(w*resolution);pasture.height=Math.round(h*resolution);
    pastureContext.setTransform(pasture.width/w,0,0,pasture.height/h,0,0);
    FarmLandPasture.paint(pastureContext,{polygons:land.owned,grass:meadow,originX,originY,x,y,w,h});
  }
  const offerLayer=document.createElement('div');offerLayer.className='farm-land-offers';offerLayer.hidden=true;cameraWorld.append(offerLayer);
  const offerShapes=document.createElementNS(svgNS,'svg');
  offerShapes.classList.add('farm-land-shapes');offerShapes.setAttribute('preserveAspectRatio','none');offerShapes.setAttribute('aria-hidden','true');
  const offerLabels=document.createElement('div');offerLabels.className='farm-land-labels';offerLayer.append(offerShapes,offerLabels);
  let renderedLand=null;
  const polyPath=poly=>'M'+poly.map(([x,y])=>(x+originX)+' '+(y+originY)).join('L')+'Z';
  function renderLandGeometry(){
    renderedLand=land;
    const view=land.view,viewWidth=view.maxX-view.minX,viewHeight=view.maxY-view.minY;
    paintLandPasture();
    offerShapes.setAttribute('viewBox',[view.minX+originX,view.minY+originY,viewWidth,viewHeight].join(' '));
    Object.assign(offerShapes.style,{left:(view.minX+originX)*100/COLS+'%',top:(view.minY+originY)*100/ROWS+'%',
      width:viewWidth*100/COLS+'%',height:viewHeight*100/ROWS+'%'});
    offerShapes.replaceChildren();offerLabels.replaceChildren();
    for(const {id,side,polygon,label} of land.offers.values()){
      const path=document.createElementNS(svgNS,'path');
      path.classList.add('farm-land-offer','farm-land-area');path.dataset.zone=id;path.setAttribute('d',polyPath(polygon));
      path.setAttribute('vector-effect','non-scaling-stroke');
      path.addEventListener('click',()=>requestLandPurchase(id));offerShapes.append(path);
      const btn=document.createElement('button');btn.type='button';btn.className='farm-land-offer farm-land-price';
      btn.dataset.zone=id;btn.dataset.side=side;btn.style.left=(label[0]+originX)*100/COLS+'%';btn.style.top=(label[1]+originY)*100/ROWS+'%';
      btn.innerHTML=farmSprite('coin')+'<b></b>';btn.addEventListener('click',()=>requestLandPurchase(id));offerLabels.append(btn);
    }
  }
  const landDialog=document.createElement('dialog');landDialog.id='farmLandDialog';landDialog.setAttribute('aria-labelledby','farmLandTitle');
  landDialog.innerHTML='<form method="dialog"><h2 id="farmLandTitle"></h2><p class="farm-land-summary"></p><p class="farm-land-balance"></p><p class="farm-land-short" hidden></p><div class="farm-land-actions"><button value="cancel" autofocus></button><button value="buy"></button></div></form>';
  document.body.append(landDialog);
  let pendingLand=null;
  function requestLandPurchase(id){
    if(!previewAvailable()||landDialog.open||pendingLand||performance.now()<suppressOfferClickUntil)return;
    const area=land.offers.get(id);if(!area)return;
    const copy=landCopy(),price=landPrice(),balance=farmState.coins;
    pendingLand={id,price};landDialog.returnValue='';
    landDialog.querySelector('h2').textContent=copy.title;
    landDialog.querySelector('.farm-land-summary').textContent=copy.summary.replace('{side}',copy[area.side]).replace('{price}',money(price));
    landDialog.querySelector('.farm-land-balance').textContent=copy.balance.replace('{balance}',money(balance));
    const short=landDialog.querySelector('.farm-land-short');short.hidden=balance>=price;short.textContent=copy.short.replace('{missing}',money(Math.max(0,price-balance)));
    landDialog.querySelector('[value="cancel"]').textContent=copy.cancel;
    const buy=landDialog.querySelector('[value="buy"]');buy.textContent=copy.buy;buy.disabled=balance<price;
    landDialog.showModal();
  }
  landDialog.addEventListener('close',()=>{
    const pending=pendingLand;pendingLand=null;
    if(landDialog.returnValue==='buy'&&pending&&pending.price===landPrice()&&buyLand(pending.id))showFarmToast(landCopy().done);
  });
  function refreshLandOffers(){
    if(renderedLand!==land)renderLandGeometry();
    offerLayer.hidden=!previewAvailable();
    if(offerLayer.hidden)return;
    const copy=landCopy(),price=money(landPrice());
    for(const btn of offerLabels.children){
      btn.querySelector('b').textContent=price;
      btn.setAttribute('aria-label',copy[btn.dataset.side]+': '+price+' '+copy.coins);
    }
  }
  const syncWorkspaceDimensions=()=>{
    cameraWorld.style.width=(COLS/BASE_COLS*112)+'%';cameraWorld.style.height=(ROWS/BASE_ROWS*100)+'%';
    cameraWorld.style.setProperty('--farm-world-cols',String(COLS));
    if(plantingGrid)plantingGrid.style.setProperty('--farm-world-cols',String(COLS));
    renderFarmHouse();
  };
  syncWorkspaceDimensions();
  let category='terrain', selectedAsset='grass_a', selectedObjectId=null, dragging=null, painting=null, plotDragging=null;
  const palette=panel.querySelector('#worldEditorPalette');
  const status=panel.querySelector('#worldEditorStatus');
  const help=panel.querySelector('#worldEditorHelp');
  const fileInput=panel.querySelector('#worldEditorFile');
  const dragHandle=panel.querySelector('#worldEditorDragHandle');
  const minimizeButton=panel.querySelector('#worldEditorMinimize');
  let statusTimer;
  let panelDrag=null,panelPositioned=false;
  let camera={zoom:1,x:0,y:0,panMode:false},cameraDrag=null,pinchStart=null,suppressOfferClickUntil=0;
  let updateWildlifeCamera=null,lastWildlifeFrame=null;
  let cameraFrame=0,lastZoomTransform='',gestureGeometry=null,overviewSettleTimer=0;
  function settleMobileOverview(){
    screen.classList.add('is-overview-settling');
    clearTimeout(overviewSettleTimer);
    overviewSettleTimer=setTimeout(()=>{
      overviewSettleTimer=0;
      screen.classList.remove('is-overview-settling');
    },350);
  }
  const scheduleCamera=()=>{if(!cameraFrame)cameraFrame=requestAnimationFrame(()=>{cameraFrame=0;applyCamera();});};
  const cameraPointers=new Map();
  let cameraViewportSize={width:screen.clientWidth||1,height:screen.clientHeight||1};
  const viewportSize=()=>({width:cameraViewport.clientWidth||screen.clientWidth||1,height:cameraViewport.clientHeight||screen.clientHeight||1});
  // The camera may peek a small fixed margin past the owned border for labels, never a whole locked parcel.
  function borderPeek(width,height){
    return previewAvailable()?{x:clamp(width*.10,28,44),y:clamp(height*.12,62,105)}:{x:0,y:0};
  }
  // Keep crops legible on expanded maps and avoid oversized terrain renders.
  const MAX_MAP_ZOOM=mobileTerrain?1.50:1.65;
  const zoomInButton=panel.querySelector('[data-camera="in"]'),zoomOutButton=panel.querySelector('[data-camera="out"]');
  function farmLayoutMinimumZoom(width,height,mapW,mapH,peek){
    const fitted=Math.min(1,Math.max(.60,Math.min((width-2*peek.x)/(mapW||width),(height-2*peek.y)/(mapH||height))));
    // Leave one zoom-out step in reserve on touch. On some Android WebViews
    // the original farthest raster scale repeatedly flashes during panning.
    return mobileTerrain?Math.max(.80,Math.min(1.04,fitted*1.12+.06)):fitted;
  }
  // The farthest tested stable zoom on Android is 93%. Preserve tighter limits on small maps.
  const farmMinimumZoom=layoutMinimum=>mobileTerrain?Math.max(.93,layoutMinimum):layoutMinimum;
  const minZoom=()=>{
    const {width,height}=viewportSize(),peek=borderPeek(width,height);
    return farmMinimumZoom(farmLayoutMinimumZoom(width,height,cameraWorld.offsetWidth,cameraWorld.offsetHeight,peek));
  };
  const limitZoom=value=>clamp(value,minZoom(),MAX_MAP_ZOOM);
  const cameraLimit=(position,viewport,start,end)=>{
    return end-start<=viewport?(viewport-start-end)/2:clamp(position,viewport-end,-start);
  };
  const applyCamera=()=>{
    if(cameraFrame){cancelAnimationFrame(cameraFrame);cameraFrame=0;}
    const activeGesture=!!pinchStart||!!cameraDrag;
    const geometry=activeGesture&&gestureGeometry?.land===land?gestureGeometry:null;
    const {width,height}=geometry||viewportSize();
    const peek=geometry?.peek||borderPeek(width,height);
    const mapW=geometry?.mapW??cameraWorld.offsetWidth,mapH=geometry?.mapH??cameraWorld.offsetHeight;
    gestureGeometry=activeGesture?{width,height,peek,mapW,mapH,land}:null;
    const layoutMinimum=farmLayoutMinimumZoom(width,height,mapW,mapH,peek);
    const minimum=farmMinimumZoom(layoutMinimum);
    camera.zoom=clamp(camera.zoom,minimum,MAX_MAP_ZOOM);
    if(mobileTerrain){
      // Use a single baked sprite at far zoom; WebViews can flash an animated
      // image surface when the parent camera is shrinking it.
      const wasDistant=cameraWorld.classList.contains('is-distant-windmill');
      const distant=camera.zoom<=Math.max(.92,layoutMinimum+.06)+(wasDistant?.04:0);
      if(wasDistant!==distant)cameraWorld.classList.toggle('is-distant-windmill',distant);
      // Do not animate more layers over a near-full-map repaint on mobile.
      // Terrain, puddles, snow cover and all interactive elements stay visible.
      const wasOverview=screen.classList.contains('is-mobile-farm-overview');
      const overview=camera.zoom<=layoutMinimum+.045+(wasOverview?.025:0);
      if(wasOverview!==overview)screen.classList.toggle('is-mobile-farm-overview',overview);
    }
    const blockIn=camera.zoom>=MAX_MAP_ZOOM-.001,blockOut=camera.zoom<=minimum+.001;
    if(zoomInButton.disabled!==blockIn)zoomInButton.disabled=blockIn;
    if(zoomOutButton.disabled!==blockOut)zoomOutButton.disabled=blockOut;
    const unitX=mapW*camera.zoom/COLS,unitY=mapH*camera.zoom/ROWS;
    if(!unitX||!unitY)return;
    const restrict=()=>{
      camera.x=cameraLimit(camera.x,width,-peek.x,COLS*unitX+peek.x);
      camera.y=cameraLimit(camera.y,height,-peek.y,ROWS*unitY+peek.y);
    };
    restrict();
    const focusX=(width/2-camera.x)/unitX-originX,focusY=(height/2-camera.y)/unitY-originY;
    const [ownedX,ownedY]=FarmLandZones.closestOwned(land.owned,focusX,focusY);
    if(Math.abs(ownedX-focusX)>.001||Math.abs(ownedY-focusY)>.001){
      camera.x=width/2-(ownedX+originX)*unitX;
      camera.y=height/2-(ownedY+originY)*unitY;
      // A concave farm may leave pasture inside its enclosing rectangle. Keep the focus on a real parcel.
      camera.x=clamp(camera.x,-COLS*unitX+width/2,width/2);
      camera.y=clamp(camera.y,-ROWS*unitY+height/2,height/2);
    }
    // Pan and pinch reuse the same ground and fence pixels. Resizing the backing
    // canvases with the gesture can briefly expose the fallback grass at their seam.
    const density=Math.min(3,window.devicePixelRatio||1);
    const x=Math.round(camera.x*density)/density,y=Math.round(camera.y*density)/density;
    // Keep the same compositor path throughout a touch gesture, including at 1x.
    const transform=mobileTerrain
      ?'matrix3d('+camera.zoom+',0,0,0,0,'+camera.zoom+',0,0,0,0,1,0,'+x+','+y+',0,1)'
      :'matrix('+camera.zoom+',0,0,'+camera.zoom+','+x+','+y+')';
    if(lastZoomTransform!==transform){
      if(mobileTerrain&&screen.classList.contains('is-mobile-farm-overview'))settleMobileOverview();
      lastZoomTransform=transform;cameraWorld.style.transform=transform;
    }
    const oldFrame=lastWildlifeFrame;
    if(updateWildlifeCamera&&(!oldFrame||oldFrame.width!==width||oldFrame.height!==height||
      oldFrame.x!==x||oldFrame.y!==y||oldFrame.unitX!==unitX||oldFrame.unitY!==unitY||
      oldFrame.zoom!==camera.zoom||oldFrame.polygons!==land.owned||oldFrame.originX!==originX||oldFrame.originY!==originY)){
      lastWildlifeFrame={width,height,x,y,unitX,unitY,zoom:camera.zoom,polygons:land.owned,originX,originY};
      updateWildlifeCamera(lastWildlifeFrame);
    }
    const scale=String(1/camera.zoom);
    if(offerLabels.style.getPropertyValue('--land-label-scale')!==scale){
      offerLabels.style.setProperty('--land-label-scale',scale);
      cleanupLayer.style.setProperty('--cleanup-label-scale',scale);
    }
  };
  const resetCamera=()=>{
    gestureGeometry=null;
    const {width,height}=viewportSize(),zoom=farmState.phase<=CLEANUP_PHASES?minZoom():Math.max(1.23,minZoom());
    const anchor=state.houseAnchor,artHeight=homeHouse.offsetWidth;
    camera={zoom,
      x:width/2-anchor.x/100*cameraWorld.offsetWidth*zoom,
      y:height*.42-(anchor.y/100*cameraWorld.offsetHeight-artHeight*.47)*zoom,panMode:false};
    cameraViewportSize={width,height};applyCamera();
    panel.querySelector('[data-camera="pan"]').setAttribute('aria-pressed','false');
    cameraViewport.classList.remove('is-camera-panning');
  };
  function setFarmCameraZoom(value){
    if(!Number.isFinite(value))return camera.zoom;
    const nextZoom=limitZoom(value);
    if(nextZoom===camera.zoom)return camera.zoom;
    const {width,height}=viewportSize(),ratio=nextZoom/camera.zoom;
    camera.x=width/2-(width/2-camera.x)*ratio;
    camera.y=height/2-(height/2-camera.y)*ratio;
    camera.zoom=nextZoom;applyCamera();
    return camera.zoom;
  }
  function zoomCamera(action){
    if(action==='reset'){resetCamera();return;}
    setFarmCameraZoom(camera.zoom*(action==='in'?1.2:1/1.2));
  }
  function say(message) {
    status.textContent=message;
    clearTimeout(statusTimer);
    statusTimer=setTimeout(() => { status.textContent=editorText('status'); },2200);
  }
  function save() {
    try {
      const raw=JSON.stringify(state);
      const newEdit=screen.classList.contains('is-world-editing')&&!farmState.missions.totals.decorate&&FarmSaveStore.get(STORAGE_KEY)!==raw;
      FarmSaveStore.set(STORAGE_KEY,raw);
      if(newEdit){FarmMissionState.record("decorate");persistFarmState();}
      say(editorText('saved'));
    }
    catch (_) { say('Não foi possível salvar no navegador'); }
  }
  // Join two soil squares by their ground edges, never by the plant canopy.
  function neighboringBedSlots(p,size){
    return [
      {x:p.x-size.w,y:p.y},{x:p.x+size.w,y:p.y},
      {x:p.x,y:p.y-size.h},{x:p.x,y:p.y+size.h}
    ];
  }
  function savePlantingPlotPositions() {
    if(!plantingGrid)return;
    let patchChanged=false;
    plantingGrid.querySelectorAll('.plant-plot').forEach(plot=>{
      const index=Number(plot.dataset.index),position=state.plantingPlots[index];
      if(position){
        const width=world.offsetWidth,height=world.offsetHeight;
        const maxX=width?100-plot.offsetWidth/width*100:100;
        const maxY=height?100-plot.offsetHeight/height*100:100;
        plot.style.left=clamp(position.x,0,Math.max(0,maxX))+'%';
        const top=clamp(position.y,0,Math.max(0,maxY));
        plot.style.top=top+'%';
        plot.style.zIndex=String(Math.round(top*1000));
      }
      else for(const property of ['left','top','z-index'])plot.style.removeProperty(property);
      const seed=position?farmPatchSeed(position.x,position.y):0;
      if(Number(plot.dataset.patchSeed)!==seed){plot.dataset.patchSeed=String(seed);patchChanged=true;}
      if(typeof syncGrowthTimerPosition==='function')syncGrowthTimerPosition(plot);
    });
    if(patchChanged&&typeof updatePlantingPlots==='function')updatePlantingPlots();
  }
  function reserveBed(index){
    if(!Number.isInteger(index)||index<0||farmState.clearedPlots[index])return false;
    if(!world.offsetWidth||!world.offsetHeight)return false;
    const size=bedDimensions(),w=size.w*COLS/100,h=size.h*ROWS/100,occupied=occupiedBoxes();
    const allowed=(x,y)=>placementRule(bedBox({x:x*100/COLS,y:y*100/ROWS},size),null,'bed',occupied)==='fits';
    const slot=state.plantingPlots[index];
    let pick=null,best=Infinity;
    // Fill the edge of an existing row before looking for a detached spot.
    for(let i=0;i<state.plantingPlots.length&&!pick;i++){
      const bed=state.plantingPlots[i];
      if(!bed||!farmState.clearedPlots[i])continue;
      for(const p of neighboringBedSlots(bed,size)){
        const x=p.x*COLS/100,y=p.y*ROWS/100;
        if(allowed(x,y)){pick={x,y};break;}
      }
    }
    if(!pick&&slot){
      const x=slot.x*COLS/100,y=slot.y*ROWS/100;if(allowed(x,y))pick={x,y};
    }
    if(!pick){
      const anchor=state.plantingPlots.find((p,i)=>p&&farmState.clearedPlots[i])||homePosition({x:32,y:40});
      const ax=anchor.x*COLS/100,ay=anchor.y*ROWS/100;
      for(let y=.13;y+h<ROWS;y+=.32)for(let x=.13;x+w<COLS;x+=.26){
        const distance=(x-ax)**2+(y-ay)**2;
        if(distance>=best||!allowed(x,y))continue;
        best=distance;pick={x,y};
      }
    }
    if(!pick)return false;
    state.plantingPlots[index]={x:pick.x*100/COLS,y:pick.y*100/ROWS};save();return true;
  }
  const reserveCampfire=()=>reservePaidBuilding(campfireBuilding);
  const reservePoultryBuilding=kind=>reservePaidBuilding(POULTRY_BUILDINGS.get(kind));
  function reservePaidBuilding(building){
    if(!building||findPaidBuilding(building.asset)||state.objects.length>=250||farmState.phase<=CLEANUP_PHASES||
      !world.offsetWidth||!world.offsetHeight)return false;
    const occupied=occupiedBoxes(),base=state,kind=poultryKindByAsset.has(building.asset)?'poultry-building':'dry-building';
    // Prefer dry ground beside/in front of the house, then check other owned areas.
    const anchor=state.houseAnchor;let wx=building.w,hy=building.h;
    const ax=anchor.x*COLS/100,ay=anchor.y*ROWS/100+.88;
    const objectAt=(x,y)=>({id:building.id,asset:building.asset,x:x*100/COLS,y:y*100/ROWS,w:wx*100/COLS,h:hy*100/ROWS,z:12,stage:'always',debris:null,cleanupAt:null});
    let pick=null,best=Infinity;
    const consider=(x,y)=>{
      const distance=(x+wx/2-ax)**2+(y+hy/2-ay)**2;
      if(distance>=best)return;
      const candidate=objectAt(x,y);
      if(placementRule(objectBox(candidate),null,kind,occupied)!=='fits')return;
      best=distance;pick=candidate;
    };
    const compact=building.asset==='livestock-barn'?[1,.90,.80]:building.asset==='livestock-sheepfold'?[1,.88,.76]:[1];
    for(const f of compact){
      wx=building.w*f;hy=building.h*f;
      for(let y=Math.max(.04,ay-3.1);y<Math.min(ROWS-hy,ay+3.1);y+=.22)
        for(let x=Math.max(.04,ax-3.1);x<Math.min(COLS-wx,ax+3.1);x+=.22)consider(x,y);
      if(!pick)for(const polygon of land.owned){
        const xs=polygon.map(([x])=>x+originX),ys=polygon.map(([,y])=>y+originY);
        for(let y=Math.max(.03,Math.min(...ys));y<Math.min(ROWS-hy,Math.max(...ys));y+=.20)
          for(let x=Math.max(.03,Math.min(...xs));x<Math.min(COLS-wx,Math.max(...xs));x+=.20)consider(x,y);
      }
      if(pick)break;
    }
    if(!pick)return false;
    let previous,oldRaw,next=null;
    return Object.freeze({
      apply(){
        if(next||state!==base||findPaidBuilding(building.asset)||state.objects.length>=250||
          placementRule(objectBox(pick),null,kind)!=='fits')throw new Error('Building position is no longer available');
        previous=state;oldRaw=FarmSaveStore.get(STORAGE_KEY);
        next={...previous,objects:[...previous.objects,pick]};
        state=next;
        try{FarmSaveStore.set(STORAGE_KEY,JSON.stringify(next),{quiet:true});}
        catch(error){state=previous;next=null;throw error;}
        return true;
      },
      rollback(){
        if(!next||state!==next)return false;
        state=previous;next=null;
        if(oldRaw==null)FarmSaveStore.remove(STORAGE_KEY);
        else FarmSaveStore.set(STORAGE_KEY,oldRaw,{quiet:true});
        renderObjects();
        return true;
      },
      refresh(){renderObjects();renderFootprints();}
    });
  }
  function buyLand(id){
    if(!land.offers.has(id)||!previewAvailable()||farmState.coins<landPrice())return false;
    const price=landPrice(),plots=[...farmState.landPlots,id],newLand=FarmLandZones.layout(farmState.landSides,plots);
    const target=newLand.dimensions,dx=target.originX-originX,dy=target.originY-originY;
    const oldCols=COLS,oldRows=ROWS;
    const remap=p=>({...p,x:(p.x/100*oldCols+dx)*100/target.cols,y:(p.y/100*oldRows+dy)*100/target.rows});
    const expanded=Array(target.cols*target.rows).fill('grass_b');
    for(let row=0;row<oldRows;row++)for(let col=0;col<oldCols;col++){
      expanded[(row+dy)*target.cols+col+dx]=state.tiles[row*oldCols+col]||'grass_b';
    }
    camera.x-=dx*cameraWorld.offsetWidth/oldCols*camera.zoom;
    camera.y-=dy*cameraWorld.offsetHeight/oldRows*camera.zoom;
    state={...state,...target,tiles:expanded,houseAnchor:remap(state.houseAnchor),plantingPlots:state.plantingPlots.map(p=>p?remap(p):null),
      objects:state.objects.map(o=>({...remap(o),w:o.w*oldCols/target.cols,h:o.h*oldRows/target.rows}))};
    ({cols:COLS,rows:ROWS,originX,originY}=target);
    farmState.fieldCrops=(farmState.fieldCrops||[]).map(remap);
    land=newLand;farmState.coins-=price;farmState.landPlots=plots;
    syncWorkspaceDimensions();
    save();saveFarmState();
    renderTiles();renderObjects();savePlantingPlotPositions();applyCamera();
    return true;
  }
  // Prepare a bounded full-resolution map at rest, using layout dimensions
  // that don't include the camera transform. Real edits, textures and weather
  // can still paint a new frame at any time.
  function renderTiles(){
    updateFishingSpots();
    weatherSurface?.refresh();
    if(!terrainContext)return;
    const raster=FarmTerrainPainter.stableRasterSize(terrainLayer.offsetWidth,terrainLayer.offsetHeight,
      window.devicePixelRatio,MAX_MAP_ZOOM);
    if(!raster)return;
    const width=Math.max(COLS,raster.width),height=Math.max(ROWS,raster.height);
    if(terrainCanvas.width!==width)terrainCanvas.width=width;
    if(terrainCanvas.height!==height)terrainCanvas.height=height;
    terrainContext.imageSmoothingEnabled=true;
    terrainContext.setTransform(width/COLS,0,0,height/ROWS,0,0);
    terrainContext.clearRect(0,0,COLS,ROWS);
    paintFarmTerrain(state,riverWeather(),riverEffects,mobileNightTerrain(),mobileTerrain);
  }
  function visibleObjects(editing,remaining=remainingDirectCleanup()){
    const phase=farmState.phase,anchor=state.houseAnchor;
    const width=houseWidth()*BASE_COLS/COLS,height=width*(world.offsetWidth||screen.clientWidth||1)/(world.offsetHeight||screen.clientHeight||1);
    // If an older imported world lost any of the starter props, draw only that prop
    // at its original location. Do not rewrite the imported scenery or its history.
    const currentObjects=state.objects.slice();
    if(farmState.phase<=CLEANUP_PHASES){
      for(const fallback of defaultState().objects){
        if(!fallback.debris||remaining[fallback.debris]<=0)continue;
        if(!currentObjects.some(object=>object.debris===fallback.debris&&object.stage!=='cleared'
          &&isOwnedPercent(object.x+object.w/2,object.y+object.h*.74)))
          currentObjects.push({...fallback,id:fallback.id+'-fallback'});
      }
    }
    return currentObjects.flatMap(source=>{
      if(!catalog.has(source.asset)||(!editing&&(isCropAsset(source.asset)||source.stage==='cleared'&&phase<=CLEANUP_PHASES))
        ||source.debris&&!(remaining[source.debris]>0))return [];
      let object=source;
      // Share the same visible position with rendering and navigation.
      if(!editing&&source.debris==='branch'){
        const x=source.x+source.w/2,y=source.y+source.h/2;
        if(x>anchor.x-width/2&&x<anchor.x+width/2&&y>anchor.y-height&&y<anchor.y){
          const below=anchor.y+4*BASE_ROWS/ROWS;
          if(isOwnedPercent(x,below+source.h*.74))object={...source,y:below};
        }
      }
      return [object];
    });
  }
  function appendFarmWindmill(sprite){
    const frame=document.createElement('span');
    frame.className='farm-windmill-art';
    frame.setAttribute('aria-hidden','true');
    for(const layer of ['still','body','sails']){
      const image=document.createElement('img');
      image.className='farm-windmill-'+layer;
      image.src='assets/farm-painted/windmill-'+layer+'.webp';
      image.alt='';image.draggable=false;
      frame.append(image);
    }
    if(mobileTerrain){
      const overview=document.createElement('span');
      overview.className='farm-windmill-overview';
      frame.append(overview);
      prepareOverviewMill();
    }
    sprite.append(frame);
  }
  let overviewMillRequested=false;
  function prepareOverviewMill(){
    if(!mobileTerrain||overviewMillRequested)return;
    overviewMillRequested=true;
    const atlas=new Image();
    atlas.src='assets/farm-painted/windmill-overview.webp';
    const ready=()=>cameraWorld.classList.add('has-overview-mill-art');
    if(atlas.decode)atlas.decode().then(ready,()=>{});
    else if(atlas.complete&&atlas.naturalWidth)ready();
    else atlas.addEventListener('load',ready,{once:true});
  }
  function renderObjects() {
    updateFishingSpots();
    objectLayer.replaceChildren();cleanupLayer.replaceChildren();
    const editing=screen.classList.contains('is-world-editing');
    const selectedProtected=!!selectedObjectId&&state.objects.some(o=>o.id===selectedObjectId&&protectedBuilding(o.asset));
    for(const button of panel.querySelectorAll('.world-editor-tools [data-action]'))button.disabled=selectedProtected;
    const remaining=remainingDirectCleanup(),represented=new Set();
    let overviewCanopies=0;
    visibleObjects(editing,remaining).forEach(object=>{
      const item=catalog.get(object.asset);
      const poultryKind=poultryKindByAsset.get(object.asset);
      const isLivestock=poultryKind==='barn'||poultryKind==='mill'||poultryKind==='sheepfold';
      const isWormFarm=poultryKind==='wormFarm';
      const interactiveCampfire=object.asset===CAMPFIRE_ASSET&&!editing;
      const interactivePoultry=!!poultryKind&&!editing;
      const interactive=interactiveCampfire||interactivePoultry;
      const sprite=document.createElement(interactive?'button':'img');
      sprite.className=`farm-object-sprite${!editing&&['pine_tree','flower_bush'].includes(object.asset)?' is-animated':''}`;
      const windmill=poultryKind==='mill';
      const elevation=FarmBuildingArt.elevation(object,COLS);
      if(elevation){
        sprite.classList.add('farm-monument');
        if(interactive)sprite.style.setProperty('--farm-elevation-width',elevation.w*100/object.w+'%');
      }
      if(poultryKind)sprite.classList.add('farm-perspective-building');
      if(actorWidth[poultryKind])sprite.style.setProperty('--farm-actor-width',10000*actorWidth[poultryKind]/(object.w*COLS)+'%');
      if(!interactive){sprite.src=item.src;sprite.alt='';sprite.draggable=false;}
      sprite.dataset.objectId=object.id;sprite.style.objectFit='contain';
      if(interactive){
        sprite.type='button';sprite.classList.add(interactiveCampfire?'farm-campfire-button':'farm-poultry-button');
        const name=interactiveCampfire?campfireName():isWormFarm?(typeof wormFarmText==='function'?wormFarmText('name'):item.label):isLivestock?(typeof livestockText==='function'?livestockText(poultryKind):item.label):(typeof poultryText==='function'?poultryText(poultryKind):item.label);
        sprite.setAttribute('aria-label',name);sprite.title=name;
        if(interactiveCampfire)farmCampfireArt(sprite);
        else{
          if(isLivestock){sprite.classList.add('farm-livestock-button');sprite.dataset.livestockKind=poultryKind;}
          else if(isWormFarm)sprite.dataset.wormFarm='true';
          else sprite.dataset.poultryKind=poultryKind;
          if(windmill)appendFarmWindmill(sprite);
          else{
            const art=document.createElement('img');art.src=item.src;art.alt='';art.draggable=false;sprite.append(art);
          }
        }
        sprite.addEventListener('click',event=>{
          event.stopPropagation();
          if(!window.LittleFarmCanPlay?.()||screen.hidden||screen.inert||
            screen.classList.contains('is-world-editing')||screen.classList.contains('screen-hidden')||
            camera.panMode||(event.detail!==0&&performance.now()<suppressOfferClickUntil)||
            document.querySelector('dialog[open],#overlay.show,#settingsOverlay.show,#seedShop.show,#seedPicker.show,#farmInventory.show'))return;
          if(interactiveCampfire)window.openFarmCooking?.();
          else if(isWormFarm){if(typeof openWormFarm==='function')openWormFarm();}
          else if(isLivestock){if(typeof openLivestockDialog==='function')openLivestockDialog(poultryKind);}
          else if(typeof openPoultryDialog==='function')openPoultryDialog(poultryKind);
        });
      }
      if(legacyBuildingIds.has(object.asset))sprite.classList.add('is-legacy-building');
      sprite.style.left=`${object.x}%`; sprite.style.top=`${object.y}%`;
      sprite.style.width=object.w+'%';sprite.style.height=object.h+'%';
      sprite.style.zIndex=String(elevation?object.y+object.h<state.houseAnchor.y?10:12:object.z);
      if(elevation&&!interactive)setBox(sprite,{...elevation,h:0});
      if(object.id===selectedObjectId) sprite.classList.add('is-selected');
      objectLayer.append(sprite);
      if(['pine_tree','maple_tree','flower_bush'].includes(object.asset)){
        sprite.dataset.weatherCanopy=object.asset;
        const snow=document.createElement('span');
        snow.className='farm-snow-canopy'+(sprite.classList.contains('is-animated')?' is-animated':'');
        snow.dataset.weatherCanopy=object.asset;
        if(!editing&&!object.debris&&overviewCanopies<2&&isOwnedPercent(object.x+object.w/2,object.y+object.h/2)){
          sprite.classList.add('farm-overview-canopy');snow.classList.add('farm-overview-canopy');
          overviewCanopies++;
        }
        snow.setAttribute('aria-hidden','true');
        snow.style.cssText=sprite.style.cssText;
        objectLayer.append(snow);
      }
      if(!editing&&object.debris&&!represented.has(object.debris)&&isOwnedPercent(object.x+object.w/2,object.y+object.h*.74)){
        represented.add(object.debris);
        const button=document.createElement('button');
        button.type='button';button.className='farm-debris-clean';button.dataset.cleanDebris=object.debris;
        button.dataset.cleanLeft=String(remaining[object.debris]);
        const labelAbove=(object.y+object.h/2)*ROWS/BASE_ROWS-originY*100/BASE_ROWS>79;
        button.classList.toggle('is-above-debris',labelAbove);
        button.style.left=`${object.x+object.w*.5}%`;
        button.style.top=`${labelAbove?object.y+object.h*.06:object.y+object.h*.82}%`;
        button.innerHTML=farmSprite('trash');
        const label=document.createElement('span');label.textContent=directCleanupText('action');button.append(label);
        const amount=remaining[object.debris];
        if(amount>1){
          const badge=document.createElement('b');badge.textContent=String(amount);badge.setAttribute('aria-hidden','true');button.append(badge);
        }
        const itemName=ASSET_LABELS.cleanup[language]?.[object.debris]||item.label;
        button.setAttribute('aria-label',directCleanupText('action')+': '+itemName+(amount>1?' · '+directCleanupText('remaining').replace('{n}',amount):''));
        button.addEventListener('click',event=>{
          event.stopPropagation();
          if(performance.now()<suppressOfferClickUntil&&event.detail!==0)return;
          if(startDirectCleanupRun(object.debris))return;
        });
        cleanupLayer.append(button);
      }
      if(object.asset==='farmhouse') {
        const lantern=document.createElement('i');
        lantern.className='farm-world-lantern';
        lantern.dataset.objectLanternFor=object.id;
        lantern.style.left=`${object.x+object.w*.66}%`; lantern.style.top=`${object.y+object.h*.28}%`;
        lantern.style.zIndex=String(object.z+2); objectLayer.append(lantern);
      }
    });
    world.append(nightOverlay);renderFootprints();weatherSurface?.refresh();
  }
  function renderPalette() {
    palette.replaceChildren();palette.dataset.category=category;
    for(const item of catalogs[category]) {
      const button=document.createElement('button');
      button.type='button'; button.className='world-editor-asset'; button.dataset.asset=item.id;
      button.setAttribute('aria-pressed',String(item.id===selectedAsset));
      const img=document.createElement('img'); img.src=item.src; img.alt=''; img.draggable=false;
      const label=document.createElement('span'); label.textContent=ASSET_LABELS[category]?.[language]?.[item.id]||item.label;
      button.append(img,label); palette.append(button);
    }
  }
  function localizeControls() {
    world.setAttribute('aria-label',editorText('sceneLabel'));
    const editing=screen.classList.contains('is-world-editing');
    const minimized=panel.classList.contains('is-minimized');
    toggle.querySelector('img').src=farmSpriteData[editing?'check':'edit'];
    toggleText.textContent=editorText(editing?'done':'toggle');
    panel.querySelector('.world-editor-head strong').textContent=editorText('title');
    help.textContent=editorText(category==='terrain'?'paintHelp':'placeHelp')+' '+fitText('guide');
    const editorIcons={terrain:'farm',nature:'seed',details:'star',cleanup:'trash',
      smaller:'minus',larger:'plus',duplicate:'plus',back:'back',front:'play',delete:'trash',save:'check',
      export:'back',import:'inventory',reset:'restart'};
    for(const button of panel.querySelectorAll('button[data-category], button[data-action]')){
      const key=button.dataset.category||button.dataset.action,label=document.createElement('span');
      label.textContent=editorText(key);
      button.innerHTML=farmSprite(editorIcons[key]);button.append(label);
    }
    for(const [selector,key] of [
      ['#worldEditorDragHandle','dragPanel'],['#worldEditorMinimize',minimized?'restorePanel':'minimizePanel'],
      ['#worldEditorClose','done'],['[data-camera="in"]','zoomIn'],['[data-camera="out"]','zoomOut'],
      ['[data-camera="reset"]','recenter'],['[data-camera="pan"]',camera.panMode?'panActive':'pan']
    ]){
      const button=panel.querySelector(selector);
      button.title=editorText(key);button.setAttribute('aria-label',editorText(key));
    }
    minimizeButton.querySelector('img').src=farmSpriteData[minimized?'plus':'minus'];
    minimizeButton.setAttribute('aria-expanded',String(!minimized));
    panel.querySelector('.world-editor-camera-tools').setAttribute('aria-label',editorText('cameraTools'));
    panel.setAttribute('aria-label',editorText('title'));
    status.textContent=editorText('status');
  }
  function redraw() { renderTiles(); renderObjects(); renderPalette(); }
  function setEditing(active) {
    if(active&&(typeof farmState==='undefined'||farmState.phase<=CLEANUP_PHASES)){toggle.hidden=true;return;}
    screen.classList.toggle('is-world-editing',active);
    offerLayer.inert=active;hidePlacement();
    if(active)document.getElementById('settingsOverlay').classList.remove('show');else{houseDrag=null;dragging=null;painting=null;plotDragging=null;}
    panel.hidden=!active;
    toggle.hidden=active||!(typeof farmState!=='undefined'&&farmState.phase>CLEANUP_PHASES);
    if(active) panel.classList.remove('is-minimized');
    plantingGrid?.classList.toggle('is-world-editor-active',active);
    if(active){applyCamera();requestAnimationFrame(savePlantingPlotPositions);}else{applyCamera();savePlantingPlotPositions();}
    toggle.setAttribute('aria-expanded',String(active));
    localizeControls();
    if(!active) selectedObjectId=null;
    renderObjects();
    if(active&&panelPositioned)requestAnimationFrame(()=>clampEditorPanelToScreen());
  }
  let wasCleared=farmState.phase>CLEANUP_PHASES;
  window.updateFarmEditorAvailability=()=>{
    const unlocked=typeof farmState!=='undefined'&&farmState.phase>CLEANUP_PHASES;
    toggle.hidden=!unlocked||!panel.hidden;
    if(!unlocked&&!panel.hidden)setEditing(false);
    refreshLandOffers();
    if(unlocked!==wasCleared){wasCleared=unlocked;resetCamera();}
  };
  function clampEditorPanelToScreen(left,top){
    if(panel.hidden)return;
    const bounds=screen.getBoundingClientRect(),rect=panel.getBoundingClientRect();
    const wantedLeft=Number.isFinite(left)?left:rect.left-bounds.left;
    const wantedTop=Number.isFinite(top)?top:rect.top-bounds.top;
    const maxLeft=Math.max(0,bounds.width-rect.width),maxTop=Math.max(0,bounds.height-rect.height);
    panel.style.left=`${Math.round(clamp(wantedLeft,0,maxLeft))}px`;
    panel.style.top=`${Math.round(clamp(wantedTop,0,maxTop))}px`;
    panel.style.right='auto';panel.style.bottom='auto';
  }
  function positionFromEvent(event) {
    const rect=world.getBoundingClientRect();
    return {x:(event.clientX-rect.left)/rect.width*100,y:(event.clientY-rect.top)/rect.height*100};
  }
  function tileIndexAt(point) {
    const col=Math.min(COLS-1,Math.floor(point.x*COLS/100));
    const row=Math.min(ROWS-1,Math.floor(point.y*ROWS/100));
    return row*COLS+col;
  }
  function paintTerrainAt(point) {
    if(!isOwnedPercent(point.x,point.y))return false;
    if(category!=='terrain') return false;
    const index=tileIndexAt(point);
    const asset=selectedAsset==='water_bank'?'water_tile':selectedAsset;
    if(state.tiles[index]===asset) return false;
    if(asset==='water_tile'&&paidFootprintTiles(state).has(index)){
      say(fitText('campwater'));return false;
    }
    state.tiles[index]=asset;
    scheduleTerrainDraw();
    return true;
  }
  function paintTerrainSegment(from,to) {
    if(category!=='terrain') return false;
    const span=Math.max(Math.abs(to.x-from.x)*COLS/100,Math.abs(to.y-from.y)*ROWS/100);
    const steps=Math.max(1,Math.ceil(span*2));
    const asset=selectedAsset==='water_bank'?'water_tile':selectedAsset;
    let changed=false;
    const protectedTiles=asset==='water_tile'?paidFootprintTiles(state):null;
    for(let step=1;step<=steps;step++){
      const ratio=step/steps;
      const point={x:from.x+(to.x-from.x)*ratio,y:from.y+(to.y-from.y)*ratio};
      if(!isOwnedPercent(point.x,point.y))continue;
      const index=tileIndexAt(point);
      if(protectedTiles?.has(index))continue;
      if(state.tiles[index]!==asset){state.tiles[index]=asset;changed=true;}
    }
    if(changed) scheduleTerrainDraw();
    return changed;
  }
  const newObjectId=()=>`sprite-${Date.now()}-${Math.random().toString(36).slice(2,7)}`;
  const scenerySizes={pine_tree:[24,26],maple_tree:[24,23],flower_bush:[14,11],stump:[8,7],grass_a:[7,5],grass_b:[8,6],grass_clover:[6,4],grass_flower:[7,6]};
  function newPieceAt(point){
    const [width,height]=scenerySizes[selectedAsset]||[16,14],w=width*BASE_COLS/COLS,h=height*BASE_ROWS/ROWS;
    return {asset:selectedAsset,x:point.x-w/2,y:point.y-h/2,w,h,z:10+state.objects.length,stage:'always',debris:null,
      ...(category==='details'&&detailGroundArt[selectedAsset]?{groundProp:true}:{})};
  }
  function previewObject(object,except){
    const box=editingObjectBox(object),ground=objectBox(object),kind=poultryKindByAsset.has(object.asset)?'poultry-building':paidByAsset.has(object.asset)?'dry-building':null;
    const outside=object.x<-.001||object.y<-.001||object.x+object.w>100.001||object.y+object.h>100.001;
    const result=outside?'land':editPlacementRule(box,ground,except,kind);
    showPlacement(box,result,object,catalog.get(object.asset)?.src);
    return result;
  }
  function onPointerDown(event) {
    if(!screen.classList.contains('is-world-editing')||camera.panMode||event.button>0||dragging||painting||houseDrag||plotDragging)return;
    const point=positionFromEvent(event);
    const sprite=event.target.closest('.farm-object-sprite');
    const find=s=>s&&state.objects.find(value=>value.id===s.dataset.objectId&&!legacyBuildingIds.has(value.asset)&&pointInBox(point,editingObjectBox(value)));
    let object=find(sprite);
    // A transparent corner of a taller sprite must not swallow the object behind it.
    if(!object&&sprite)for(const hit of document.elementsFromPoint(event.clientX,event.clientY)){
      object=find(hit.closest('.farm-object-sprite'));if(object)break;
    }
    if(object) {
      event.preventDefault();event.stopPropagation();
      selectedObjectId=object.id;renderObjects();
      dragging={id:object.id,pointerId:event.pointerId,offsetX:point.x-object.x,offsetY:point.y-object.y};
      previewObject(object,'object:'+object.id);
      cameraViewport.setPointerCapture?.(event.pointerId);
      return;
    }
    event.preventDefault();
    if(category==='terrain') {
      if(!isOwnedPercent(point.x,point.y))return;
      paintTerrainAt(point);
      painting={pointerId:event.pointerId,lastIndex:tileIndexAt(point),lastPoint:point};
      cameraViewport.setPointerCapture?.(event.pointerId);
      save();
    }else{
      if(!catalogs[category]?.some(item=>item.id===selectedAsset))return;
      dragging={pointerId:event.pointerId,placing:true};
      previewObject(newPieceAt(point));
      cameraViewport.setPointerCapture?.(event.pointerId);
    }
  }
  function pendingObject(point){
    if(dragging.placing)return newPieceAt(point);
    const original=state.objects.find(value=>value.id===dragging.id);
    return original&&{...original,x:point.x-dragging.offsetX,y:point.y-dragging.offsetY};
  }
  function onPointerMove(event) {
    if(!screen.classList.contains('is-world-editing')||camera.panMode||pinchStart||houseDrag||plotDragging)return;
    if(painting&&painting.pointerId===event.pointerId) {
      event.preventDefault();
      const point=positionFromEvent(event),index=tileIndexAt(point);
      if(index!==painting.lastIndex){if(paintTerrainSegment(painting.lastPoint,point))save();painting.lastIndex=index;painting.lastPoint=point;}
      return;
    }
    const point=positionFromEvent(event);
    if(dragging?.pointerId===event.pointerId){
      event.preventDefault();
      const candidate=pendingObject(point);
      if(candidate)previewObject(candidate,dragging.placing?undefined:'object:'+candidate.id);
    }else if(!dragging&&category!=='terrain'&&event.pointerType==='mouse'&&!event.buttons){
      if(event.target.closest('.farm-object-sprite,.plant-plot,.farm-house-building'))hidePlacement();
      else previewObject(newPieceAt(point));
    }
  }
  function onPointerUp(event) {
    if(painting&&painting.pointerId===event.pointerId){painting=null;save();return;}
    if(!dragging||dragging.pointerId!==event.pointerId)return;
    if(event.type==='pointercancel'){dragging=null;hidePlacement();return;}
    const candidate=pendingObject(positionFromEvent(event)),placing=dragging.placing;
    dragging=null;
    if(!candidate){hidePlacement();return;}
    const result=previewObject(candidate,placing?undefined:'object:'+candidate.id);
    if(result==='fits'){
      if(placing){
        if(state.objects.length>=250){hidePlacement();say(fitText('busy'));return;}
        candidate.id=newObjectId();state.objects.push(candidate);selectedObjectId=candidate.id;
      }else{
        const original=state.objects.find(value=>value.id===candidate.id);
        Object.assign(original,candidate);
      }
      renderObjects();
    }
    finishPlacement(result);
  }
  function previewBedDrag(event){
    const point=positionFromEvent(event),index=plotDragging.index;
    const raw={x:point.x-plotDragging.offsetX,y:point.y-plotDragging.offsetY};
    let position=raw;
    const size=bedDimensions(),occupied=occupiedBoxes(state,size,true),except='bed:'+index;
    let best=.18**2;
    for(let i=0;i<state.plantingPlots.length;i++){
      const bed=state.plantingPlots[i];
      if(i===index||!bed||!farmState.clearedPlots[i])continue;
      for(const p of neighboringBedSlots(bed,size)){
        const distance=((p.x-raw.x)/size.w)**2+((p.y-raw.y)/size.h)**2;
        if(distance>=best||placementRule(bedBox(p,size),except,'bed',occupied)!=='fits')continue;
        best=distance;
        position=p;
      }
    }
    const box=bedBox(position,size),result=placementRule(box,except,'bed',occupied);
    showPlacement(box,result,box,GARDEN_BED_ART.empty);
    return {index,position,result};
  }
  function onPlantPlotPointerDown(event){
    if(!screen.classList.contains('is-world-editing')||camera.panMode||event.button>0||dragging||painting||houseDrag||plotDragging)return;
    const plot=event.target.closest('.plant-plot');
    if(!plot||!plantingGrid?.contains(plot))return;
    const index=Number(plot.dataset.index),position=state.plantingPlots[index];
    if(!position)return;
    event.preventDefault();event.stopPropagation();
    const point=positionFromEvent(event);
    plotDragging={index,pointerId:event.pointerId,offsetX:point.x-position.x,offsetY:point.y-position.y};
    plot.setPointerCapture?.(event.pointerId);
    previewBedDrag(event);
  }
  function onPlantPlotPointerMove(event){
    if(plotDragging?.pointerId!==event.pointerId)return;
    event.preventDefault();event.stopPropagation();previewBedDrag(event);
  }
  function onPlantPlotPointerUp(event){
    if(plotDragging?.pointerId!==event.pointerId)return;
    event.stopPropagation();
    if(event.type==='pointercancel')hidePlacement();
    else{
      const {index,position,result}=previewBedDrag(event);
      if(result==='fits'){state.plantingPlots[index]=position;savePlantingPlotPositions();}
      finishPlacement(result);
    }
    plotDragging=null;
  }
  if(plantingGrid){
    plantingGrid.addEventListener('pointerdown',onPlantPlotPointerDown);
    plantingGrid.addEventListener('pointermove',onPlantPlotPointerMove);
    plantingGrid.addEventListener('pointerup',onPlantPlotPointerUp);
    plantingGrid.addEventListener('pointercancel',onPlantPlotPointerUp);
    plantingGrid.addEventListener('click',event=>{
      if(!screen.classList.contains('is-world-editing')||!event.target.closest('.plant-plot'))return;
      event.preventDefault();event.stopImmediatePropagation();
    },true);
    new MutationObserver(()=>{savePlantingPlotPositions();renderFootprints();}).observe(plantingGrid,{childList:true});
    savePlantingPlotPositions();
  }
  cameraWorld.addEventListener('pointerdown',onPointerDown);
  cameraViewport.addEventListener('pointermove',onPointerMove);
  cameraViewport.addEventListener('pointerup',onPointerUp);
  cameraViewport.addEventListener('pointercancel',onPointerUp);
  cameraViewport.addEventListener('pointerleave',()=>{if(!dragging&&!houseDrag&&!plotDragging)hidePlacement();});
  panel.querySelector('.world-editor-camera-tools').addEventListener('click',event=>{
    const button=event.target.closest('[data-camera]');if(!button)return;
    const action=button.dataset.camera;
    if(action==='reset'){resetCamera();return;}
    if(action==='pan'){hidePlacement();camera.panMode=!camera.panMode;button.setAttribute('aria-pressed',String(camera.panMode));button.setAttribute('aria-label',editorText(camera.panMode?'panActive':'pan'));button.title=editorText(camera.panMode?'panActive':'pan');cameraViewport.classList.toggle('is-camera-panning',camera.panMode);return;}
    zoomCamera(action);
  });
  const mapUiSelector='button,input,select,textarea,.farm-header,.farm-brand,.farm-tools,.farm-footer,.player-badge,.farm-coins,.world-editor-panel,.world-editor-toggle,#farmActionPanel,#farmDock,.plant-plot,.farm-free-crop-layer,.farm-field-crop,.farm-site-layer,.region-lock-shade,.farm-toast,.cleared-farm-title';
  const isMapUiTarget=target=>!!target?.closest?.(mapUiSelector);
  function moveCameraByPointer(event,gesture){
    if(!gesture.startedMotion){gesture.startedMotion=true;gestureGeometry=null;}
    camera.x+=event.clientX-gesture.x;camera.y+=event.clientY-gesture.y;
    gesture.x=event.clientX;gesture.y=event.clientY;
    scheduleCamera();
  }
  screen.addEventListener('pointerdown',event=>{
    const hasTap=event.target.closest('.farm-land-offer,.plant-plot,.farm-field-crop,.farm-house-building,.farm-debris-clean,.farm-campfire-button,.farm-poultry-button,.farm-ellie-hit');
    if(screen.classList.contains('is-world-editing')||event.button>0||(isMapUiTarget(event.target)&&!hasTap))return;
    if(event.pointerType==='touch'){
      cameraPointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
      if(cameraPointers.size>=2){
        const points=[...cameraPointers.values()],mid={x:(points[0].x+points[1].x)/2,y:(points[0].y+points[1].y)/2};
        pinchStart={distance:Math.hypot(points[0].x-points[1].x,points[0].y-points[1].y),mid,zoom:camera.zoom,x:camera.x,y:camera.y,bounds:screen.getBoundingClientRect(),minZoom:minZoom()};
        for(const id of cameraPointers.keys())screen.setPointerCapture?.(id);
        suppressOfferClickUntil=performance.now()+400;cameraDrag=null;event.preventDefault();return;
      }
    }
    cameraDrag={pointerId:event.pointerId,x:event.clientX,y:event.clientY,active:!hasTap};
    if(cameraDrag.active){screen.classList.add('is-map-panning');screen.setPointerCapture?.(event.pointerId);event.preventDefault();}
  },true);
  screen.addEventListener('pointermove',event=>{
    if(screen.classList.contains('is-world-editing'))return;
    const tracked=cameraPointers.get(event.pointerId);
    if(tracked){tracked.x=event.clientX;tracked.y=event.clientY;}
    if(pinchStart&&cameraPointers.size>=2){
      const points=[...cameraPointers.values()],mid={x:(points[0].x+points[1].x)/2,y:(points[0].y+points[1].y)/2};
      const bounds=pinchStart.bounds,startX=pinchStart.mid.x-bounds.left,startY=pinchStart.mid.y-bounds.top;
      const currentX=mid.x-bounds.left,currentY=mid.y-bounds.top;
      const distance=Math.hypot(points[0].x-points[1].x,points[0].y-points[1].y);
      const zoom=clamp(pinchStart.zoom*distance/Math.max(1,pinchStart.distance),pinchStart.minZoom,MAX_MAP_ZOOM);
      camera.x=currentX-(startX-pinchStart.x)*zoom/pinchStart.zoom;
      camera.y=currentY-(startY-pinchStart.y)*zoom/pinchStart.zoom;
      camera.zoom=zoom;scheduleCamera();event.preventDefault();return;
    }
    if(cameraDrag?.pointerId!==event.pointerId)return;
    if(!cameraDrag.active){
      if(Math.hypot(event.clientX-cameraDrag.x,event.clientY-cameraDrag.y)<6)return;
      cameraDrag.active=true;cameraDrag.startedOnTapTarget=true;
      screen.classList.add('is-map-panning');screen.setPointerCapture?.(event.pointerId);
    }
    moveCameraByPointer(event,cameraDrag);event.preventDefault();
  },true);
  const finishFarmMapGesture=event=>{
    if(screen.classList.contains('is-world-editing'))return;
    const pinching=!!pinchStart;
    cameraPointers.delete(event.pointerId);
    if(cameraDrag?.pointerId===event.pointerId){
      if(cameraDrag.startedOnTapTarget)suppressOfferClickUntil=performance.now()+300;
      cameraDrag=null;
    }
    if(cameraPointers.size<2){
      pinchStart=null;
      if(pinching)suppressOfferClickUntil=performance.now()+300;
      if(pinching&&cameraPointers.size===1){
        const [pointerId,point]=cameraPointers.entries().next().value;
        cameraDrag={pointerId,x:point.x,y:point.y,active:true,startedOnTapTarget:true};
      }
      if(cameraPointers.size===0)screen.classList.remove('is-map-panning');
    }
  };
  screen.addEventListener('pointerup',finishFarmMapGesture,true);
  screen.addEventListener('pointercancel',finishFarmMapGesture,true);
  screen.addEventListener('wheel',event=>{
    if(screen.classList.contains('is-world-editing')||(isMapUiTarget(event.target)&&!event.target.closest('.farm-land-offer,.plant-plot,.farm-field-crop,.farm-house-building,.farm-debris-clean,.farm-campfire-button,.farm-poultry-button,.farm-ellie-hit')))return;
    const bounds=screen.getBoundingClientRect(),ratio=event.deltaY<0?1.12:1/1.12;
    const zoom=limitZoom(camera.zoom*ratio),x=event.clientX-bounds.left,y=event.clientY-bounds.top;
    camera.x=x-(x-camera.x)*zoom/camera.zoom;camera.y=y-(y-camera.y)*zoom/camera.zoom;
    camera.zoom=zoom;scheduleCamera();event.preventDefault();
  },{capture:true,passive:false});
  cameraViewport.addEventListener('pointerdown',event=>{
    if(event.pointerType==='touch'){
      cameraPointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
      if(cameraPointers.size===2){
        const points=[...cameraPointers.values()],mid={x:(points[0].x+points[1].x)/2,y:(points[0].y+points[1].y)/2};
        pinchStart={distance:Math.hypot(points[0].x-points[1].x,points[0].y-points[1].y),mid,zoom:camera.zoom,x:camera.x,y:camera.y,bounds:screen.getBoundingClientRect(),minZoom:minZoom()};
        dragging=null;painting=null;plotDragging=null;houseDrag=null;hidePlacement();cameraDrag=null;cameraViewport.setPointerCapture?.(event.pointerId);event.preventDefault();event.stopPropagation();
      }else if(camera.panMode){
        cameraDrag={pointerId:event.pointerId,x:event.clientX,y:event.clientY,cameraX:camera.x,cameraY:camera.y};
        cameraViewport.setPointerCapture?.(event.pointerId);event.preventDefault();event.stopPropagation();
      }
    }else if(event.button===0&&camera.panMode){
      cameraDrag={pointerId:event.pointerId,x:event.clientX,y:event.clientY,cameraX:camera.x,cameraY:camera.y};
      cameraViewport.setPointerCapture?.(event.pointerId);event.preventDefault();event.stopPropagation();
    }
  },true);
  cameraViewport.addEventListener('pointermove',event=>{
    const tracked=cameraPointers.get(event.pointerId);
    if(tracked){tracked.x=event.clientX;tracked.y=event.clientY;}
    if(pinchStart&&cameraPointers.size>=2){
      const points=[...cameraPointers.values()],mid={x:(points[0].x+points[1].x)/2,y:(points[0].y+points[1].y)/2};
      const distance=Math.hypot(points[0].x-points[1].x,points[0].y-points[1].y);
      const bounds=pinchStart.bounds,zoom=clamp(pinchStart.zoom*distance/Math.max(1,pinchStart.distance),pinchStart.minZoom,MAX_MAP_ZOOM);
      const startX=pinchStart.mid.x-bounds.left,startY=pinchStart.mid.y-bounds.top,currentX=mid.x-bounds.left,currentY=mid.y-bounds.top;
      camera.x=currentX-(startX-pinchStart.x)*zoom/pinchStart.zoom;camera.y=currentY-(startY-pinchStart.y)*zoom/pinchStart.zoom;
      camera.zoom=zoom;scheduleCamera();event.preventDefault();return;
    }
    if(cameraDrag?.pointerId===event.pointerId){moveCameraByPointer(event,cameraDrag);event.preventDefault();}
  },true);
  const finishCameraPointer=event=>{cameraPointers.delete(event.pointerId);if(cameraPointers.size<2)pinchStart=null;if(cameraDrag?.pointerId===event.pointerId)cameraDrag=null;};
  cameraViewport.addEventListener('pointerup',finishCameraPointer,true);
  cameraViewport.addEventListener('pointercancel',finishCameraPointer,true);
  const holdObjectSelector='.farm-house-building,.plant-plot,.farm-field-crop,.farm-campfire-button,.farm-poultry-button';
  function mayOpenEditorByHold(){
    return farmState.phase>CLEANUP_PHASES&&panel.hidden&&!screen.hidden&&!screen.inert&&
      !screen.classList.contains('screen-hidden')&&window.LittleFarmCanPlay?.()&&
      !document.querySelector('dialog[open],#overlay.show,#settingsOverlay.show,#seedShop.show,#seedPicker.show,#farmInventory.show');
  }
  FarmLongPress.bind(screen,{
    press:active=>screen.classList.toggle("is-map-hold-pending",active),
    pick(event){
      if(!mayOpenEditorByHold()||event.target.closest('.farm-land-offer,.farm-debris-clean'))return null;
      const control=event.target.closest(holdObjectSelector);
      if(control&&cameraWorld.contains(control)&&!control.hidden)return {control,fieldId:control.dataset.fieldCropId,id:control.dataset.objectId};
      if(isMapUiTarget(event.target))return null;
      const point=positionFromEvent(event);
      if(!isOwnedPercent(point.x,point.y))return null;
      const topmost=[...objectLayer.querySelectorAll('img.farm-object-sprite')]
        .filter(sprite=>{const o=state.objects.find(value=>value.id===sprite.dataset.objectId);return o&&pointInBox(point,editingObjectBox(o));})
        .sort((a,b)=>Number(b.style.zIndex)-Number(a.style.zIndex))[0];
      return topmost?{id:topmost.dataset.objectId}:null;
    },
    hold(target,event){
      if(!mayOpenEditorByHold()||pinchStart)return false;
      if(target.control&&!target.control.isConnected&&(!target.fieldId||
         !freeCropLayer?.querySelector('[data-field-crop-id="'+CSS.escape(target.fieldId)+'"]')))return false;
      if(target.id&&!state.objects.some(object=>object.id===target.id))return false;
      cameraPointers.clear();pinchStart=null;cameraDrag=null;
      screen.classList.remove('is-map-panning');
      // Release cannot also open the shop, seed picker, or a harvest puzzle.
      try{screen.setPointerCapture?.(event.pointerId);}catch(_){}
      selectedObjectId=state.objects.some(object=>object.id===target.id&&!legacyBuildingIds.has(object.asset))?target.id:null;
      setEditing(true);
      return !panel.hidden;
    }
  });
  toggle.addEventListener('click',() => {
    if(typeof farmState==='undefined'||farmState.phase<=CLEANUP_PHASES){window.updateFarmEditorAvailability();return;}
    setEditing(panel.hidden);
    if(!panel.hidden)panel.querySelector("#worldEditorClose").focus({preventScroll:true});
  });
  panel.querySelector('#worldEditorClose').addEventListener('click',()=>{setEditing(false);farmSettingsButton.focus({preventScroll:true});});
  panel.querySelectorAll('.world-editor-tab').forEach(button => button.addEventListener('click',() => {
    hidePlacement();category=button.dataset.category;
    panel.querySelectorAll('.world-editor-tab').forEach(tab => tab.setAttribute('aria-selected',String(tab===button)));
    help.textContent=editorText(category==='terrain'?'paintHelp':'placeHelp')+' '+fitText('guide');
    if(category==='terrain' && !catalogs.terrain.some(item => item.id===selectedAsset)) selectedAsset='grass_a';
    if(category!=='terrain' && !catalogs[category].some(item => item.id===selectedAsset)) selectedAsset=catalogs[category][0].id;
    renderPalette();
  }));
  palette.addEventListener('click',event => {
    const button=event.target.closest('.world-editor-asset'); if(!button) return;
    hidePlacement();selectedAsset=button.dataset.asset;
    palette.querySelectorAll('.world-editor-asset').forEach(item => item.setAttribute('aria-pressed',String(item===button)));
  });
  panel.querySelector('.world-editor-tools').addEventListener('click',event => {
    const action=event.target.closest('[data-action]')?.dataset.action;
    const object=state.objects.find(value => value.id===selectedObjectId);
    if(!object||!action||protectedBuilding(object.asset))return;
    if(action==='smaller'||action==='larger'){
      const scale=action==='smaller'?.88:1.12;
      const next={...object,w:clamp(object.w*scale,3*BASE_COLS/COLS,55*BASE_COLS/COLS),h:clamp(object.h*scale,3*BASE_ROWS/ROWS,45*BASE_ROWS/ROWS)};
      const oldBase=editingObjectBox(object),newBase=editingObjectBox(next);
      next.x+=(oldBase.w-newBase.w)/2+oldBase.x-newBase.x;
      next.y+=oldBase.y+oldBase.h-newBase.y-newBase.h;
      const result=previewObject(next,'object:'+object.id);
      if(result!=='fits'){finishPlacement(result);return;}
      Object.assign(object,next);hidePlacement();
    }
    if(action==='front') object.z=Math.max(...state.objects.map(value=>value.z))+1;
    if(action==='back') object.z=Math.min(...state.objects.map(value=>value.z))-1;
    if(action==='duplicate') {
      if(state.objects.length>=250){say(fitText('busy'));return;}
      const artwork=editingObjectBox(object),distanceX=artwork.w+.04,distanceY=artwork.h+.04,occupied=occupiedBoxes(state,bedDimensions(),true);
      const candidates=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]].map(([dx,dy])=>({...object,x:object.x+dx*distanceX,y:object.y+dy*distanceY}));
      const copy=candidates.find(candidate=>candidate.x>=0&&candidate.y>=0&&candidate.x+candidate.w<=100&&candidate.y+candidate.h<=100&&editPlacementRule(editingObjectBox(candidate),objectBox(candidate),null,null,occupied)==='fits');
      if(!copy){const result=previewObject(candidates[0]);finishPlacement(result);return;}
      Object.assign(copy,{id:newObjectId(),z:object.z+1});
      state.objects.push(copy);selectedObjectId=copy.id;hidePlacement();
    }
    if(action==='delete'){hidePlacement();state.objects=state.objects.filter(value=>value.id!==object.id);selectedObjectId=null;}
    renderObjects();save();
  });
  panel.querySelector('.world-editor-file-tools').addEventListener('click',event => {
    const action=event.target.closest('[data-action]')?.dataset.action; if(!action) return;
    if(action==='save') save();
    if(action==='reset') resetScenery();
    if(action==='export') {
      const blob=new Blob([JSON.stringify({format:'little-farm-world-v1',cols:COLS,rows:ROWS,...state},null,2)],{type:'application/json'});
      const link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download='little-farm-cenario.json';link.click();
      setTimeout(()=>URL.revokeObjectURL(link.href),1000);say('Arquivo do cenário exportado');
    }
    if(action==='import'){if(typeof farmState==='undefined'||farmState.phase<=CLEANUP_PHASES)return;fileInput.click();}
  });
  fileInput.addEventListener('change',async () => {
    if(typeof farmState==='undefined'||farmState.phase<=CLEANUP_PHASES){fileInput.value='';return;}
    const file=fileInput.files?.[0]; if(!file) return;
    try {
      const parsed=JSON.parse(await file.text());
      const imported=validState(parsed,state.plantingPlots);
      if(!imported) throw new Error('invalid');
      // Files can import scenery, not grant unpurchased construction stock.
      const buildings=state.objects.filter(object=>protectedBuilding(object.asset));
      const protectedIds=new Set(buildings.map(object=>object.id));
      const removedNewBuildings=imported.objects.some(object=>protectedBuilding(object.asset)&&!protectedIds.has(object.id));
      imported.objects=[...imported.objects.filter(object=>!protectedBuilding(object.asset)&&!protectedIds.has(object.id))
        .slice(0,Math.max(0,250-buildings.length)),...buildings];
      if([...paidFootprintTiles(imported)].some(index=>imported.tiles[index]==='water_tile')){
        say(fitText('campwater'));return;
      }
      if(imported.objects.some(o=>poultryKindByAsset.has(o.asset)&&overlaps(touchCenter(objectBox(o)),houseArtworkBox(imported.houseAnchor)))){
        say(fitText('busy'));return;
      }
      const occupied=occupiedBoxes(imported);
      const previous=new Map(occupiedBoxes().map(entry=>[entry.id,entry.box]));
      const same=(a,b)=>a&&b&&['x','y','w','h'].every(key=>Math.abs(a[key]-b[key])<.00001);
      const result=occupied.map(entry=>{
        const issue=placementRule(entry.box,entry.id,null,occupied);
        if(issue==='fits'||!same(entry.box,previous.get(entry.id)))return issue;
        // Old saves remain intact. Import may retain existing conflicts, but may not add any.
        if(issue==='land')return 'fits';
        return occupied.some(other=>other.id!==entry.id&&overlaps(entry.box,other.box)&&!same(other.box,previous.get(other.id)))?issue:'fits';
      }).find(value=>value!=='fits');
      if(result){say(fitText(result));return;}
      state=imported;selectedObjectId=null;redraw();save();say(editorText(removedNewBuildings?'loadedWithoutBuildings':'loaded'));
    } catch (_) { say(editorText('invalidImport')); }
    finally{fileInput.value='';}
  });
  document.addEventListener('keydown',event => {
    if(!screen.classList.contains('is-world-editing') || event.target.matches('input,textarea,select')) return;
    if(event.key==='Escape'){setEditing(false);farmSettingsButton.focus({preventScroll:true});}
    if((event.key==='Delete'||event.key==='Backspace') && selectedObjectId) {
      const chosen=state.objects.find(object=>object.id===selectedObjectId);
      if(chosen&&protectedBuilding(chosen.asset))return;
      hidePlacement();state.objects=state.objects.filter(object=>object.id!==selectedObjectId);selectedObjectId=null;renderObjects();save();
    }
  });
  dragHandle.addEventListener('pointerdown',event=>{
    if(event.button>0||panel.hidden)return;
    event.preventDefault();
    const rect=panel.getBoundingClientRect();
    panelDrag={pointerId:event.pointerId,offsetX:event.clientX-rect.left,offsetY:event.clientY-rect.top};
    panelPositioned=true;
    dragHandle.setPointerCapture?.(event.pointerId);
  });
  dragHandle.addEventListener('pointermove',event=>{
    if(!panelDrag||panelDrag.pointerId!==event.pointerId)return;
    event.preventDefault();
    const bounds=screen.getBoundingClientRect();
    clampEditorPanelToScreen(event.clientX-bounds.left-panelDrag.offsetX,event.clientY-bounds.top-panelDrag.offsetY);
  });
  const finishPanelDrag=event=>{
    if(panelDrag?.pointerId===event.pointerId)panelDrag=null;
  };
  dragHandle.addEventListener('pointerup',finishPanelDrag);
  dragHandle.addEventListener('pointercancel',finishPanelDrag);
  minimizeButton.addEventListener('click',()=>{
    panel.classList.toggle('is-minimized');
    localizeControls();
    if(panelPositioned)requestAnimationFrame(()=>clampEditorPanelToScreen());
  });
  window.addEventListener('resize',()=>{
    gestureGeometry=null;
    const width=screen.clientWidth||screen.getBoundingClientRect().width,height=screen.clientHeight||screen.getBoundingClientRect().height;
    if(cameraViewportSize.width&&cameraViewportSize.height){camera.x*=width/cameraViewportSize.width;camera.y*=height/cameraViewportSize.height;}
    cameraViewportSize={width,height};applyCamera();
    savePlantingPlotPositions();renderFootprints();
    if(panelPositioned&&!panel.hidden)clampEditorPanelToScreen();
  });
  resetCamera();localizeControls();redraw();window.updateFarmEditorAvailability();
  if(window.ResizeObserver){const terrainObserver=new ResizeObserver(()=>{gestureGeometry=null;renderTiles();});terrainObserver.observe(terrainLayer);}
  else window.addEventListener('resize',renderTiles);
  document.getElementById('languageSelect')?.addEventListener('change',()=>{localizeControls();renderPalette();renderObjects();refreshLandOffers();});
  function resetScenery(){
    const beds=state.plantingPlots,house=state.houseAnchor,buildings=state.objects.filter(object=>protectedBuilding(object.asset));
    const oldTiles=state.tiles;
    state=defaultState();state.plantingPlots=beds;state.houseAnchor=house;
    const defaults=state.objects;state.objects=[...buildings];
    for(const index of paidFootprintTiles(state))
      if(state.tiles[index]==='water_tile')state.tiles[index]=oldTiles[index]!=='water_tile'&&oldTiles[index]||'grass_b';
    for(const object of defaults)if(!occupiesGround(object)||placementRule(objectBox(object))==='fits')state.objects.push(object);
    selectedObjectId=null;hidePlacement();redraw();savePlantingPlotPositions();save();
  }
  weatherSurface=FarmWeatherSurface.install({screen,terrainLayer,scene:()=>state,owned:()=>land.owned,
    obstacles:()=>occupiedBoxes().map(({box})=>box)});
  updateWildlifeCamera=window.installFarmWildlife?.({
    screen,viewport:cameraViewport,scene:()=>state,house:homeHouse,
    owned:(x,y)=>isOwnedPoint(x-originX,y-originY),obstacles:frame=>occupiedBoxes(state,bedDimensions(frame.unitX*COLS/frame.zoom,frame.unitY*ROWS/frame.zoom)).map(({box})=>box)
  });
  if(updateWildlifeCamera)applyCamera();
  function ellieScenery(mapWidth,mapHeight){
    const boxes=visibleObjects(false).map(o=>({
      id:'object:'+o.id,box:objectArtworkBox(o,mapWidth,mapHeight)||objectBox(o)
    }));
    const size=bedDimensions(mapWidth,mapHeight),now=Date.now();
    for(let i=0;i<state.plantingPlots.length;i++){
      const p=state.plantingPlots[i];if(!p||!farmState.clearedPlots[i])continue;
      boxes.push({id:'bed:'+i,box:bedBox(p,size)});
      const plant=farmState.plots[i],crop=CROP_BY_ID[plant?.crop];
      if(!crop)continue;
      const scale=farmCropVisualSize(crop.id,'ready');
      // Low crops stay inside the soil square; larger trees can extend behind it.
      const top=.62-.94*scale;
      if(top>=0||now<FarmWeather.growth(plant,crop,now).sproutAt)continue;
      boxes.push({id:'canopy:'+i,box:mapBox(p.x+size.w*(1-scale)/2,p.y+size.h*top,size.w*scale,-size.h*top+.001)});
    }
    for(const p of farmState.fieldCrops||[]){
      const crop=CROP_BY_ID[p.crop];if(!crop)continue;
      const growth=FarmWeather.growth(p,crop,now),scale=farmCropVisualSize(crop.id,now<growth.sproutAt?'sprout':'ready');
      const w=Math.max(4.8*BASE_COLS/COLS,clamp(innerWidth*.12,48,82)/mapWidth*100*scale);
      const h=Math.max(4.8*BASE_ROWS/ROWS,clamp(innerHeight*.12,58,92)/mapHeight*76*scale);
      boxes.push({id:'crop:'+p.id,box:mapBox(p.x-w/2,p.y-h,w,h)});
    }
    return boxes;
  }
  window.installFarmEllie?.({
    screen,workspace:cameraWorld,
    camera:()=>({...viewportSize(),x:camera.x,y:camera.y,zoom:camera.zoom}),
    suppressClick:()=>performance.now()<suppressOfferClickUntil,
    geometry:()=>{
      const here=state.houseAnchor;
      const anchor={x:here.x*COLS/100,y:here.y*ROWS/100};
      const padX=12/COLS,padY=8/ROWS;
      const mapWidth=world.offsetWidth||1,mapHeight=world.offsetHeight||1;
      const scenery=ellieScenery(mapWidth,mapHeight);
      const obstacles=[{id:'house',box:houseEditBox(here)},...scenery];
      const ellieHeight=clamp(Math.min(innerWidth,innerHeight)*.102,61,87);
      const halfBody=(Math.max(39,ellieHeight*.68)/2+3)*COLS/mapWidth;
      const head=(ellieHeight+4)*ROWS/mapHeight;
      // The fence is a foreground layer: test the whole projected sprite
      // against its planks, posts, and the opaque pasture, not just her feet.
      const fenceClear=(x,y,seated=false)=>{
        // The seated sprite is offset around her hips instead of her feet.
        const shiftX=seated?ellieHeight*.085*COLS/mapWidth:0;
        const shiftY=seated?ellieHeight*.25*ROWS/mapHeight:0;
        const left=x-originX-shiftX-halfBody-.12,right=x-originX-shiftX+halfBody+.12;
        const top=y-originY+shiftY-head-.06,bottom=y-originY+shiftY+.37;
        return [[left,top],[right,top],[left,bottom],[right,bottom]].every(([px,py])=>isOwnedPoint(px,py))&&
          !boundaries().some(([a,b])=>edgeEntersRect(a,b,left,top,right,bottom));
      };
      const artWidth=homeHouse.offsetWidth,artHeight=artWidth*(280/304); // object-fit: contain, center bottom
      const tread=FarmEllieStory.porchTread(farmState.houseLevel);
      const seat={x:anchor.x+(tread.x-.5)*artWidth/mapWidth*COLS,
        y:anchor.y-(1-tread.y)*artHeight/mapHeight*ROWS};
      const cellsFor=asset=>{
        const building=findPaidBuilding(asset),box=building?(objectArtworkBox(building,mapWidth,mapHeight)||objectBox(building)):null;
        return box?{x:box.x*COLS/100,y:box.y*ROWS/100,w:box.w*COLS/100,h:box.h*ROWS/100}:null;
      };
      const campfire=cellsFor(CAMPFIRE_ASSET),wormFarm=cellsFor(POULTRY_BUILDINGS.get('wormFarm').asset);
      const canStand=(x,y,boxes,seated=false)=>{
        const feet=mapBox(x*100/COLS-padX,y*100/ROWS-padY,padX*2,padY*2);
        return fenceClear(x,y,seated)&&placementRule(feet,null,'ellie',boxes)==='fits'&&
          overlappingTiles(feet).every(tile=>state.tiles[tile]!=='water_tile');
      };
      return {cols:COLS,rows:ROWS,anchor,seat,campfire,wormFarm,mill:cellsFor(POULTRY_BUILDINGS.get('mill').asset),fishingSpots:fishingPoints,
        allowed:(x,y)=>canStand(x,y,obstacles),
        // Only the house itself can be crossed during the final stair steps.
        stairAllowed:(x,y,seated=false)=>canStand(x,y,scenery,seated)
      };
    }
  });
  function loadAccountWorld(raw){
    if(!panel.hidden)setEditing(false);
    land=FarmLandZones.layout(farmState.landSides,farmState.landPlots);
    ({cols:COLS,rows:ROWS,originX,originY}=land.dimensions);
    const defaultWorld=defaultState();
    state=defaultWorld;
    if(raw){
      try{state=validState(JSON.parse(raw),defaultWorld.plantingPlots)||defaultWorld;}catch(_){}
    }
    selectedObjectId=null;hidePlacement();
    syncWorkspaceDimensions();reconcileBuildingScale();refreshLandOffers();resetCamera();redraw();savePlantingPlotPositions();
  }
  function focusCleanup(){
    const candidates=[...cleanupLayer.querySelectorAll('.farm-debris-clean')];
    if(!candidates.length)return null;
    const frame=screen.getBoundingClientRect();
    const alreadyVisible=candidates.find(button=>{
      const box=button.getBoundingClientRect();
      const hit=document.elementFromPoint(box.x+box.width/2,box.y+box.height/2);
      return box.width>0&&box.left>=frame.left&&box.right<=frame.right&&box.top>=frame.top+48&&box.bottom<=frame.bottom-45&&button.contains(hit);
    });
    if(alreadyVisible)return alreadyVisible;
    const target=candidates[0],x=parseFloat(target.style.left)/100*cameraWorld.offsetWidth,y=parseFloat(target.style.top)/100*cameraWorld.offsetHeight;
    const {width,height}=viewportSize();
    camera.zoom=Math.max(minZoom(),Math.min(1.23,camera.zoom));
    camera.x=width*.5-x*camera.zoom;camera.y=height*.55-y*camera.zoom;
    applyCamera();
    return target;
  }
  window.LittleFarmWorld={loadAccountWorld,
    getCameraZoom:()=>({value:camera.zoom,min:minZoom(),max:MAX_MAP_ZOOM}),setCameraZoom:setFarmCameraZoom,fishingSpots:updateFishingSpots,reserveBed,reserveCampfire,hasCampfire,reservePoultryBuilding,hasPoultryBuilding,cowPasture,focusHouse:resetCamera,focusCleanup,exitEditing:()=>{if(!panel.hidden)setEditing(false);},getState:()=>structuredClone(state),refresh:()=>{syncWorkspaceDimensions();renderTiles();renderObjects();savePlantingPlotPositions();},resetNewGame:()=>{land=FarmLandZones.layout(farmState.landSides,farmState.landPlots);({cols:COLS,rows:ROWS,originX,originY}=land.dimensions);state=defaultState();syncWorkspaceDimensions();refreshLandOffers();resetCamera();redraw();savePlantingPlotPositions();save();},reset:resetScenery,save};
})();
