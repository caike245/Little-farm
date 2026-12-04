/* Editable sprite world with a free 6x9 starter plot and paid painted-grass expansions. */
(() => {
  const screen = document.getElementById('farmScreen');
  if (!screen) return;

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
  const allAssets=[...Object.values(catalogs).flat(),...legacyBuildings];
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
  const terrainCatalog=new Map(terrain.map(item=>[item.id,item]));
  const pathTileIds=new Set(['path_vertical','path_horizontal','path_cross']);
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
    'pt-BR':{toggle:'Editar cenário',done:'Concluir',title:'Editar fazenda',cameraTools:'Controles da câmera',zoomIn:'Aumentar zoom',zoomOut:'Diminuir zoom',recenter:'Centralizar cenário',pan:'Mover visão',panActive:'Mover visão ativo',help:'Escolha uma peça. Toque no terreno para pintar; arraste os objetos para reposicionar.',paintHelp:'Escolha grama, trilha ou água. Toque ou arraste no terreno para pintar.',placeHelp:'Escolha um sprite e toque no cenário para colocar. Arraste para reposicionar.',placed:'Sprite colocado. Arraste para ajustar a posição.',dragPanel:'Mover painel',minimizePanel:'Minimizar editor',restorePanel:'Reabrir editor',terrain:'Terreno',nature:'Natureza',details:'Detalhes',cleanup:'Entulho',smaller:'− Tamanho',larger:'+ Tamanho',duplicate:'Duplicar',back:'Atrás',front:'Frente',delete:'Apagar',save:'Salvar',export:'Exportar cenário',import:'Importar cenário',reset:'Restaurar padrão',status:'Alterações salvas neste aparelho',saved:'Cenário salvo neste aparelho',loaded:'Cenário importado',loadedWithoutBuildings:'Cenário importado, sem adicionar construções.',invalidImport:'Arquivo de cenário inválido'},
    en:{toggle:'Edit scene',done:'Done',title:'Edit farm',cameraTools:'Camera controls',zoomIn:'Zoom in',zoomOut:'Zoom out',recenter:'Center scene',pan:'Move view',panActive:'Move view active',help:'Choose a piece. Tap the ground to paint; drag objects to move them.',paintHelp:'Choose grass, paths or water. Tap or drag on the ground to paint.',placeHelp:'Choose a sprite and tap the scene to place it. Drag to reposition.',placed:'Sprite placed. Drag it to adjust its position.',dragPanel:'Move editor panel',minimizePanel:'Minimize editor',restorePanel:'Reopen editor',terrain:'Ground',nature:'Nature',details:'Details',cleanup:'Debris',smaller:'− Size',larger:'+ Size',duplicate:'Duplicate',back:'Backward',front:'Forward',delete:'Delete',save:'Save',export:'Export scene',import:'Import scene',reset:'Restore default',status:'Changes saved on this device',saved:'Scene saved on this device',loaded:'Scene imported',loadedWithoutBuildings:'Scene imported without adding buildings.',invalidImport:'Invalid scene file'},
    zh:{toggle:'编辑场景',done:'完成',title:'编辑农场',cameraTools:'相机控制',zoomIn:'放大',zoomOut:'缩小',recenter:'居中场景',pan:'移动视图',panActive:'移动视图已启用',help:'选择一块素材。点击或拖动地面绘制，拖动对象调整位置。',paintHelp:'选择草地、道路或水面，然后点击或拖动绘制。',placeHelp:'选择素材并点击场景放置，拖动即可调整位置。',placed:'素材已放置。拖动即可调整位置。',dragPanel:'移动编辑面板',minimizePanel:'最小化编辑器',restorePanel:'重新打开编辑器',terrain:'地面',nature:'自然',details:'细节',cleanup:'杂物',smaller:'− 缩小',larger:'+ 放大',duplicate:'复制',back:'后移',front:'前移',delete:'删除',save:'保存',export:'导出场景',import:'导入场景',reset:'恢复默认',status:'更改已保存在此设备',saved:'场景已保存在此设备',loaded:'场景已导入',loadedWithoutBuildings:'场景已导入，未添加建筑。',invalidImport:'场景文件无效'}
  };
  const ASSET_LABELS={
    terrain:{
      en:{grass_a:'Short grass',grass_b:'Meadow',grass_clover:'Clover meadow',grass_flower:'Flower meadow',path_vertical:'Vertical path',path_horizontal:'Horizontal path',path_cross:'Crossing',soil:'Soil',water_tile:'Water'},
      zh:{grass_a:'短草',grass_b:'草甸',grass_clover:'三叶草地',grass_flower:'花草地',path_vertical:'纵向小路',path_horizontal:'横向小路',path_cross:'交叉小路',soil:'土壤',water_tile:'水面'}
    },
    details:{
      en:{grass_a:'Grass tuft',grass_b:'Tall grass tuft',grass_flower:'Flower clump',grass_clover:'Clover clump'},
      zh:{grass_a:'小草丛',grass_b:'高草丛',grass_flower:'花丛',grass_clover:'三叶草丛'}
    },
    nature:{
      en:{pine_tree:'Pine',maple_tree:'Maple',flower_bush:'Flowering bush',stump:'Stump'},
      zh:{pine_tree:'松树',maple_tree:'枫树',flower_bush:'开花灌木',stump:'树桩'}
    },
    cleanup:{
      en:{stone:'Stone',branch:'Branch',grass:'Weeds',bottle:'Bottle',can:'Can',snack:'Snack bag',shoe:'Old shoe'},
      zh:{stone:'石头',branch:'树枝',grass:'杂草',bottle:'瓶子',can:'罐子',snack:'零食袋',shoe:'旧鞋'}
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
      let id=String(o.id||('world-'+i));
      while(seenIds.has(id))id+='-'+i;
      seenIds.add(id);
      safeObjects.push({
        id,asset,
        x:clamp(x,0,Math.max(0,100-w)),y:clamp(y,0,Math.max(0,100-h)),
        w,h,z:clamp(Number(o.z)||1,1,99),
        ...(detailGroundArt[asset]&&o.groundProp?{groundProp:true}:{}),
        stage:o.stage==='cleared'?'cleared':'always',debris,
        cleanupAt:debris?clamp(Number.isFinite(Number(o.cleanupAt))?Number(o.cleanupAt):DEBRIS_CLEANUP_AT[debris],10,100):null
      });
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
    safeObjects.splice(250);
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
  world.setAttribute('aria-label','Cenário da fazenda formado por sprites editáveis');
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
  const terrainContext=terrainCanvas.getContext('2d');
  const terrainTextureCache=new Map(),terrainPatchCache=new Map();
  let lastTerrainZoom=null,terrainRaf=0;
  function scheduleTerrainDraw(){
    if(terrainRaf)return;
    terrainRaf=requestAnimationFrame(()=>{terrainRaf=0;renderTiles();});
  }

  const toggle = document.createElement('button');
  toggle.type='button'; toggle.className='world-editor-toggle'; toggle.id='worldEditorToggle';
  const toggleText=document.createElement('span');toggleText.textContent='Editar cenário';
  toggle.innerHTML=farmSprite('edit');toggle.append(toggleText); toggle.setAttribute('aria-expanded','false');
  toggle.hidden=!(typeof farmState!=='undefined'&&farmState.phase>CLEANUP_PHASES);
  document.getElementById("farmActionButtons").append(toggle);
  toggle.setAttribute("aria-controls","worldEditorPanel");
  const panel = document.createElement('section');
  panel.className='world-editor-panel'; panel.id='worldEditorPanel'; panel.hidden=true;
  panel.setAttribute('aria-label','Editor do cenário');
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
    <p class="world-editor-status" id="worldEditorStatus" aria-live="polite">Alterações salvas neste aparelho</p>
    <input class="world-editor-asset-input" id="worldEditorFile" type="file" accept="application/json,.json">
  `;
  for(const [selector,icon] of [
    ['#worldEditorDragHandle','edit'],['#worldEditorMinimize','minus'],['#worldEditorClose','check'],
    ['[data-camera="out"]','minus'],['[data-camera="reset"]','home'],['[data-camera="in"]','plus'],['[data-camera="pan"]','globe']
  ])panel.querySelector(selector).innerHTML=farmSprite(icon);
  screen.append(panel);
  const plantingGrid=screen.querySelector('#plantingGrid');
  const freeCropLayer=screen.querySelector('.farm-free-crop-layer');
  const cameraViewport=document.createElement('div');cameraViewport.className='farm-edit-viewport';cameraViewport.id='farmEditViewport';
  const cameraWorld=document.createElement('div');cameraWorld.className='farm-edit-workspace';cameraWorld.id='farmEditWorkspace';
  world.parentNode.insertBefore(cameraViewport,world);cameraViewport.append(cameraWorld);cameraWorld.append(world);
  if(plantingGrid)cameraWorld.append(plantingGrid);
  if(freeCropLayer)cameraWorld.append(freeCropLayer);
  const cleanupLayer=document.createElement('div');
  cleanupLayer.className='farm-debris-actions';cameraWorld.append(cleanupLayer);
  const homeHouse=document.createElement('button'),homeHouseArt=document.createElement('img');
  let houseDrag=null;
  const houseWidth=()=>48+farmState.houseLevel;
  homeHouse.type='button';homeHouse.id='farmHouse';homeHouse.className='farm-house-building';
  homeHouseArt.alt='';homeHouseArt.draggable=false;homeHouse.append(homeHouseArt);cameraWorld.append(homeHouse);
  homeHouse.addEventListener('click',()=>{if(!screen.classList.contains('is-world-editing'))openSeedShop('build');});
  function renderFarmHouse(){
    const level=farmState.houseLevel,anchor=state.houseAnchor;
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
    'pt-BR':{guide:'A área verde indica que cabe. A vermelha está bloqueada.',fits:'Cabe aqui',busy:'Espaço ocupado',land:'Fora do terreno liberado',water:'Canteiro precisa de terra ou grama'},
    en:{guide:'Green means it fits. Red means the spot is blocked.',fits:'Fits here',busy:'Space occupied',land:'Outside unlocked land',water:'Garden beds need soil or grass'},
    zh:{guide:'绿色表示可放置，红色表示不可放置。',fits:'可放在这里',busy:'空间已占用',land:'超出已解锁土地',water:'菜床需要泥土或草地'}
  };
  const fitText=key=>(FIT_COPY[language]||FIT_COPY['pt-BR'])[key];
  const mapBox=(x,y,w,h)=>({x,y,w,h});
  const overlaps=(a,b)=>a.x<b.x+b.w-.001&&a.x+a.w>b.x+.001&&a.y<b.y+b.h-.001&&a.y+a.h>b.y+.001;
  const objectBox=o=>{
    const flat=!legacyBuildingIds.has(o.asset)||['bridge','pond','well'].includes(o.asset);
    const inset=flat?.04:.09,top=flat?.09:.35;
    return mapBox(o.x+o.w*inset,o.y+o.h*top,o.w*(1-2*inset),o.h*(.98-top));
  };
  function houseBox(anchor){
    // Reserve the future home's base so upgrades cannot create a collision.
    const w=(48+FARM_HOUSE_MAX)*BASE_COLS/COLS*.76,h=6.1*BASE_ROWS/ROWS;
    return mapBox(anchor.x-w/2,anchor.y-h,w,h);
  }
  function bedDimensions(){
    const width=world.offsetWidth,height=world.offsetHeight;
    const widthPx=Math.max(44,1.68*width/COLS);
    return {w:width?widthPx/width*100:28*BASE_COLS/COLS,h:height?Math.max(44,widthPx/1.12)/height*100:15*BASE_ROWS/ROWS};
  }
  const bedBox=(p,size=bedDimensions())=>mapBox(p.x,p.y,size.w,size.h);
  function occupiesGround(object) {
    return !object.debris||remainingDirectCleanup()[object.debris]>0;
  }
  function occupiedBoxes(scene=state){
    const size=bedDimensions();
    return [
      {id:'house',box:houseBox(scene.houseAnchor)},
      ...scene.plantingPlots.flatMap((p,i)=>p&&farmState.clearedPlots[i]?[{id:'bed:'+i,box:bedBox(p,size)}]:[]),
      ...scene.objects.filter(occupiesGround).map(o=>({id:'object:'+o.id,box:objectBox(o)})),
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
  function placementRule(box,except,kind,occupied=occupiedBoxes()){
    if(box.x<-.001||box.y<-.001||box.x+box.w>100.001||box.y+box.h>100.001)return 'land';
    const left=box.x*COLS/100-originX+.0001,right=(box.x+box.w)*COLS/100-originX-.0001;
    const top=box.y*ROWS/100-originY+.0001,bottom=(box.y+box.h)*ROWS/100-originY-.0001;
    if(![[left,top],[right,top],[left,bottom],[right,bottom]].every(([x,y])=>isOwnedPoint(x,y))||
       boundaries().some(([a,b])=>edgeEntersRect(a,b,left,top,right,bottom)))return 'land';
    if(occupied.some(entry=>entry.id!==except&&overlaps(box,entry.box)))return 'busy';
    if(kind==='bed'){
      const tile=state.tiles[Math.floor((box.y+box.h/2)*ROWS/100)*COLS+Math.floor((box.x+box.w/2)*COLS/100)];
      if(tile!=='soil'&&!tile?.startsWith('grass_'))return 'water';
    }
    return 'fits';
  }
  function setBox(element,box){
    for(const [style,key] of [['left','x'],['top','y'],['width','w'],['height','h']])element.style[style]=box[key]+'%';
  }
  function renderFootprints(){
    if(!screen.classList.contains('is-world-editing')){footprintLayer.hidden=true;return;}
    const fragment=document.createDocumentFragment();
    for(const {box} of occupiedBoxes()){
      const outline=document.createElement('i');setBox(outline,box);fragment.append(outline);
    }
    footprintLayer.replaceChildren(fragment);footprintLayer.hidden=false;
  }
  function hidePlacement(){placementLayer.hidden=true;}
  function showPlacement(box,result,visual,src){
    setBox(marker,box);
    placementLayer.classList.toggle('is-blocked',result!=='fits');
    marker.dataset.result=result;marker.dataset.label=fitText(result);
    ghost.hidden=!src;
    if(src){if(ghost.getAttribute('src')!==src)ghost.src=src;setBox(ghost,visual||box);}
    placementLayer.hidden=false;
  }
  function finishPlacement(result){
    if(result==='fits'){hidePlacement();renderFootprints();save();}
    else say(fitText(result));
  }
  const houseVisual=anchor=>{
    const w=houseWidth()*BASE_COLS/COLS,h=w*world.offsetWidth/(world.offsetHeight||1);
    return mapBox(anchor.x-w/2,anchor.y-h,w,h);
  };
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
    const box=houseBox(anchor),result=placementRule(box,'house');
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
    if(moveHouse({x:state.houseAnchor.x+delta[0]*30/COLS,y:state.houseAnchor.y+delta[1]*30/ROWS}))save();
  });


  const LAND_COPY={
    "pt-BR":{north:"Norte",south:"Sul",east:"Leste",west:"Oeste",coins:"moedas",title:"Comprar terreno?",summary:"Liberar a área {side} por {price} moedas.",balance:"Saldo: {balance} moedas",short:"Faltam {missing} moedas.",cancel:"Cancelar",buy:"Comprar",done:"Terreno liberado"},
    en:{north:"North",south:"South",east:"East",west:"West",coins:"coins",title:"Buy land?",summary:"Unlock the {side} area for {price} coins.",balance:"Balance: {balance} coins",short:"You need {missing} more coins.",cancel:"Cancel",buy:"Buy",done:"Land unlocked"},
    zh:{north:"北侧",south:"南侧",east:"东侧",west:"西侧",coins:"金币",title:"购买土地？",summary:"花费 {price} 金币解锁{side}土地。",balance:"余额：{balance} 金币",short:"还差 {missing} 金币。",cancel:"取消",buy:"购买",done:"土地已解锁"}
  };
  const landCopy=()=>LAND_COPY[language]||LAND_COPY["pt-BR"];
  const money=n=>new Intl.NumberFormat(language==="zh"?"zh-CN":language==="en"?"en":"pt-BR").format(n);
  const svgNS='http://www.w3.org/2000/svg';
  const svgElement=(tag,attrs={})=>{
    const element=document.createElementNS(svgNS,tag);
    for(const [key,value] of Object.entries(attrs))element.setAttribute(key,value);
    return element;
  };
  // A single opaque fog bank covers both purchasable land and the spaces between it.
  const fog=svgElement('svg',{'aria-hidden':'true',preserveAspectRatio:'none'});
  const fogPath=svgElement('path',{'fill-rule':'evenodd',class:'farm-fog-cover'});
  const fogClouds=svgElement('path',{'fill-rule':'evenodd',fill:'url(#farmMistTexture)'});
  const fogDefs=svgElement('defs');
  const mist=svgElement('pattern',{id:'farmMistTexture',patternUnits:'userSpaceOnUse',width:8,height:6});
  mist.append(svgElement('image',{href:'assets/farm-painted/exploration-mist.webp',width:8,height:6,preserveAspectRatio:'none'}));
  const fringeGradient=svgElement('radialGradient',{id:'farmMistFringe'});
  fringeGradient.append(svgElement('stop',{'stop-color':'#829b9c','stop-opacity':'.43'}),
    svgElement('stop',{offset:'.55','stop-color':'#829b9c','stop-opacity':'.2'}),
    svgElement('stop',{offset:'1','stop-color':'#829b9c','stop-opacity':'0'}));
  const fogFringe=svgElement('g',{fill:'url(#farmMistFringe)'});
  fogDefs.append(mist,fringeGradient);
  fog.classList.add('farm-land-fog');fog.append(fogDefs,fogPath,fogClouds,fogFringe);cameraWorld.append(fog);
  function paintFogFringe(){
    const frontier=new Map();
    // Each shared edge occurs twice, so only the actual explored perimeter gets mist.
    for(const polygon of land.owned){
      polygon.forEach((a,i)=>{
        const b=polygon[(i+1)%polygon.length],key=[a.join(','),b.join(',')].sort().join(':');
        if(frontier.has(key))frontier.delete(key);else frontier.set(key,[a,b]);
      });
    }
    const fringe=document.createDocumentFragment();
    for(const [[ax,ay],[bx,by]] of frontier.values()){
      const dx=bx-ax,dy=by-ay,len=Math.hypot(dx,dy),steps=Math.max(1,Math.ceil(len/.68));
      const angle=Math.atan2(dy,dx)*180/Math.PI;
      for(let i=0;i<steps;i++){
        const t=(i+.5)/steps,x=ax+dx*t+originX,y=ay+dy*t+originY;
        const r=.23+terrainRandom(Math.round((x-originX)*8),Math.round((y-originY)*8),21)*.23;
        fringe.append(svgElement('ellipse',{cx:x,cy:y,rx:Math.max(.29,len/steps*.77),ry:r,transform:`rotate(${angle} ${x} ${y})`}));
      }
    }
    fogFringe.replaceChildren(fringe);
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
    // Extend past the plotted offers so screen margins never reveal a hard fog edge.
    const x=view.minX+originX-6,y=view.minY+originY-6,w=viewWidth+12,h=viewHeight+12;
    fog.setAttribute('viewBox',[x,y,w,h].join(' '));
    Object.assign(fog.style,{left:x*100/COLS+'%',top:y*100/ROWS+'%',width:w*100/COLS+'%',height:h*100/ROWS+'%'});
    mist.setAttribute('x',originX);mist.setAttribute('y',originY);
    const covered=`M${x} ${y}h${w}v${h}h-${w}Z`+land.owned.map(polyPath).join('');
    fogPath.setAttribute('d',covered);fogClouds.setAttribute('d',covered);paintFogFringe();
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
  const cameraPointers=new Map();
  let cameraViewportSize={width:screen.clientWidth||1,height:screen.clientHeight||1};
  const viewportSize=()=>({width:cameraViewport.clientWidth||screen.clientWidth||1,height:cameraViewport.clientHeight||screen.clientHeight||1});
  // The camera may peek a small fixed margin past the owned border for labels, never a whole locked parcel.
  function borderPeek(width,height){
    return previewAvailable()?{x:clamp(width*.10,28,44),y:clamp(height*.12,62,105)}:{x:0,y:0};
  }
  const minZoom=()=>{
    const {width,height}=viewportSize(),peek=borderPeek(width,height);
    return Math.min(1,Math.max(.04,Math.min((width-2*peek.x)/(cameraWorld.offsetWidth||width),(height-2*peek.y)/(cameraWorld.offsetHeight||height))));
  };
  const cameraLimit=(position,viewport,start,end)=>{
    return end-start<=viewport?(viewport-start-end)/2:clamp(position,viewport-end,-start);
  };
  const applyCamera=()=>{
    camera.zoom=clamp(camera.zoom,minZoom(),3);
    const {width,height}=viewportSize(),peek=borderPeek(width,height);
    const unitX=cameraWorld.offsetWidth*camera.zoom/COLS,unitY=cameraWorld.offsetHeight*camera.zoom/ROWS;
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
      // A concave farm may leave fog inside its enclosing rectangle. Keep the focus on a real parcel.
      camera.x=clamp(camera.x,-COLS*unitX+width/2,width/2);
      camera.y=clamp(camera.y,-ROWS*unitY+height/2,height/2);
    }
    cameraWorld.style.transform='translate('+camera.x+'px,'+camera.y+'px) scale('+camera.zoom+')';
    if(lastTerrainZoom!==camera.zoom){lastTerrainZoom=camera.zoom;scheduleTerrainDraw();}
    offerLabels.style.setProperty('--land-label-scale',String(1/camera.zoom));
    cleanupLayer.style.setProperty('--cleanup-label-scale',String(1/camera.zoom));
  };
  const resetCamera=()=>{
    const {width,height}=viewportSize(),zoom=farmState.phase<=CLEANUP_PHASES?minZoom():Math.max(1.23,minZoom());
    const anchor=state.houseAnchor,artHeight=homeHouse.offsetWidth;
    camera={zoom,
      x:width/2-anchor.x/100*cameraWorld.offsetWidth*zoom,
      y:height*.42-(anchor.y/100*cameraWorld.offsetHeight-artHeight*.47)*zoom,panMode:false};
    cameraViewportSize={width,height};applyCamera();
    panel.querySelector('[data-camera="pan"]').setAttribute('aria-pressed','false');
    cameraViewport.classList.remove('is-camera-panning');
  };
  function zoomCamera(action){
    if(action==='reset'){resetCamera();return;}
    const bounds=screen.getBoundingClientRect(),ratio=action==='in'?1.2:1/1.2,nextZoom=clamp(camera.zoom*ratio,minZoom(),3);
    camera.x=bounds.width/2-(bounds.width/2-camera.x)*(nextZoom/camera.zoom);
    camera.y=bounds.height/2-(bounds.height/2-camera.y)*(nextZoom/camera.zoom);
    camera.zoom=nextZoom;applyCamera();
  }
  function say(message) {
    status.textContent=message;
    clearTimeout(statusTimer);
    statusTimer=setTimeout(() => { status.textContent='Alterações salvas neste aparelho'; },2200);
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
  function savePlantingPlotPositions() {
    if(!plantingGrid)return;
    plantingGrid.querySelectorAll('.plant-plot').forEach(plot=>{
      const index=Number(plot.dataset.index),position=state.plantingPlots[index];
      if(position){
        const width=world.offsetWidth,height=world.offsetHeight;
        const maxX=width?100-plot.offsetWidth/width*100:100;
        const maxY=height?100-plot.offsetHeight/height*100:100;
        plot.style.left=clamp(position.x,0,Math.max(0,maxX))+'%';
        plot.style.top=clamp(position.y,0,Math.max(0,maxY))+'%';
      }
      else{plot.style.removeProperty('left');plot.style.removeProperty('top');}
    });
  }
  function reserveBed(index){
    if(!Number.isInteger(index)||index<0||farmState.clearedPlots[index])return false;
    if(!world.offsetWidth||!world.offsetHeight)return false;
    const size=bedDimensions(),w=size.w*COLS/100,h=size.h*ROWS/100,occupied=occupiedBoxes();
    const allowed=(x,y)=>placementRule(bedBox({x:x*100/COLS,y:y*100/ROWS},size),null,'bed',occupied)==='fits';
    const slot=state.plantingPlots[index];
    let pick=null,best=Infinity;
    if(slot){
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
  // The painted canvas is rebuilt when the layout, zoom or a texture changes, not on a timer.
  const TERRAIN_COLORS={
    grass_a:'#839d58',grass_b:'#788f47',grass_clover:'#6d8b50',
    grass_flower:'#80974d',soil:'#79533a',path_horizontal:'#af8453',water_tile:'#427e80'
  };
  const waterTiles=new Set(['water_tile']);
  const materialTiles=new Set(['grass_a','grass_clover','grass_flower','soil']);
  function terrainTexture(asset){
    const src=terrainCatalog.get(asset)?.src;
    if(!src)return null;
    let image=terrainTextureCache.get(src);
    if(!image){
      image=new Image();image.onload=renderTiles;terrainTextureCache.set(src,image);image.src=src;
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
      const image=new Image();meadowArt[name]=image;image.onload=renderTiles;
      image.src='assets/farm-painted/detail-'+name+'.svg';
    }
    const image=meadowArt[name];
    return image.complete&&image.naturalWidth?image:null;
  }
  function terrainRandom(x,y,salt){
    let n=Math.imul(x+931,374761393)^Math.imul(y-613,668265263)^Math.imul(salt,2246822519);
    n=Math.imul(n^(n>>>13),1274126177);
    return ((n^(n>>>16))>>>0)/4294967296;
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
  function renderTiles(){
    if(!terrainContext||!terrainLayer.offsetWidth||!terrainLayer.offsetHeight)return;
    const rect=terrainLayer.getBoundingClientRect(),pixelRatio=Math.min(2,window.devicePixelRatio||1);
    // Bound the backing store for large farms without changing world coordinates.
    const width=Math.min(4096,Math.max(COLS,Math.round(rect.width*pixelRatio)));
    const height=Math.min(3072,Math.max(ROWS,Math.round(rect.height*pixelRatio)));
    if(terrainCanvas.width!==width)terrainCanvas.width=width;
    if(terrainCanvas.height!==height)terrainCanvas.height=height;
    terrainContext.imageSmoothingEnabled=true;
    terrainContext.setTransform(width/COLS,0,0,height/ROWS,0,0);
    terrainContext.clearRect(0,0,COLS,ROWS);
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
  function renderObjects() {
    objectLayer.replaceChildren();cleanupLayer.replaceChildren();
    const editing=screen.classList.contains('is-world-editing');
    const remaining=remainingDirectCleanup();
    const represented=new Set();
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
    currentObjects.forEach(source => {
      let object=source;
      // At the starter house's newer size the legacy branch can sit behind its
      // roof. Draw it in front of the house while keeping saved geometry intact.
      if(!editing&&source.debris==='branch'&&remaining.branch>0){
        const width=houseWidth()*BASE_COLS/COLS,height=width*(world.offsetWidth||screen.clientWidth||1)/(world.offsetHeight||screen.clientHeight||1);
        const anchor=state.houseAnchor,x=source.x+source.w/2,y=source.y+source.h/2;
        if(x>anchor.x-width/2&&x<anchor.x+width/2&&y>anchor.y-height&&y<anchor.y){
          const below=anchor.y+4*BASE_ROWS/ROWS;
          if(isOwnedPercent(x,below+source.h*.74))object={...source,y:below};
        }
      }
      const item=catalog.get(object.asset); if(!item) return;
      const phase=typeof farmState==='undefined'?1:farmState.phase;
      if(!editing && isCropAsset(object.asset)) return;
      if(!editing && object.stage==='cleared' && phase<=10) return;
      if(!occupiesGround(object))return;
      const sprite=document.createElement('img');
      sprite.className=`farm-object-sprite${['pine_tree','flower_bush'].includes(object.asset)?' is-animated':''}`;
      sprite.src=item.src; sprite.alt=''; sprite.draggable=false; sprite.dataset.objectId=object.id;
      sprite.style.objectFit='contain';
      if(legacyBuildingIds.has(object.asset))sprite.classList.add('is-legacy-building');
      sprite.style.left=`${object.x}%`; sprite.style.top=`${object.y}%`;
      sprite.style.width=`${object.w}%`; sprite.style.height=`${object.h}%`; sprite.style.zIndex=String(object.z);
      if(object.id===selectedObjectId) sprite.classList.add('is-selected');
      objectLayer.append(sprite);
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
    world.append(nightOverlay);renderFootprints();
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
    state.tiles[index]=asset;
    renderTiles();
    return true;
  }
  function paintTerrainSegment(from,to) {
    if(category!=='terrain') return false;
    const span=Math.max(Math.abs(to.x-from.x)*COLS/100,Math.abs(to.y-from.y)*ROWS/100);
    const steps=Math.max(1,Math.ceil(span*2));
    const asset=selectedAsset==='water_bank'?'water_tile':selectedAsset;
    let changed=false;
    for(let step=1;step<=steps;step++){
      const ratio=step/steps;
      const point={x:from.x+(to.x-from.x)*ratio,y:from.y+(to.y-from.y)*ratio};
      if(!isOwnedPercent(point.x,point.y))continue;
      const index=tileIndexAt(point);
      if(state.tiles[index]!==asset){state.tiles[index]=asset;changed=true;}
    }
    if(changed) renderTiles();
    return changed;
  }
  const newObjectId=()=>`sprite-${Date.now()}-${Math.random().toString(36).slice(2,7)}`;
  function newPieceAt(point){
    const w=16*BASE_COLS/COLS,h=14*BASE_ROWS/ROWS;
    return {asset:selectedAsset,x:point.x-w/2,y:point.y-h/2,w,h,z:10+state.objects.length,stage:'always',debris:null,
      ...(category==='details'&&detailGroundArt[selectedAsset]?{groundProp:true}:{})};
  }
  function previewObject(object,except){
    const box=objectBox(object),result=placementRule(box,except);
    showPlacement(box,result,object,catalog.get(object.asset)?.src);
    return result;
  }
  function onPointerDown(event) {
    if(!screen.classList.contains('is-world-editing')||camera.panMode||event.button>0||dragging||painting||houseDrag||plotDragging)return;
    const point=positionFromEvent(event);
    const sprite=event.target.closest('.farm-object-sprite');
    const object=sprite&&state.objects.find(value=>value.id===sprite.dataset.objectId&&!legacyBuildingIds.has(value.asset));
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
    const position={x:point.x-plotDragging.offsetX,y:point.y-plotDragging.offsetY};
    const box=bedBox(position),result=placementRule(box,'bed:'+index,'bed');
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
    camera.x+=event.clientX-gesture.x;camera.y+=event.clientY-gesture.y;
    gesture.x=event.clientX;gesture.y=event.clientY;
    applyCamera();
  }
  screen.addEventListener('pointerdown',event=>{
    const hasTap=event.target.closest('.farm-land-offer,.plant-plot,.farm-field-crop,.farm-house-building,.farm-debris-clean');
    if(screen.classList.contains('is-world-editing')||event.button>0||(isMapUiTarget(event.target)&&!hasTap))return;
    if(event.pointerType==='touch'){
      cameraPointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
      if(cameraPointers.size>=2){
        const points=[...cameraPointers.values()],mid={x:(points[0].x+points[1].x)/2,y:(points[0].y+points[1].y)/2};
        pinchStart={distance:Math.hypot(points[0].x-points[1].x,points[0].y-points[1].y),mid,zoom:camera.zoom,x:camera.x,y:camera.y};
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
      const bounds=screen.getBoundingClientRect(),startX=pinchStart.mid.x-bounds.left,startY=pinchStart.mid.y-bounds.top;
      const currentX=mid.x-bounds.left,currentY=mid.y-bounds.top;
      const distance=Math.hypot(points[0].x-points[1].x,points[0].y-points[1].y);
      const zoom=clamp(pinchStart.zoom*distance/Math.max(1,pinchStart.distance),minZoom(),3);
      camera.x=currentX-(startX-pinchStart.x)*zoom/pinchStart.zoom;
      camera.y=currentY-(startY-pinchStart.y)*zoom/pinchStart.zoom;
      camera.zoom=zoom;applyCamera();event.preventDefault();return;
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
    if(screen.classList.contains('is-world-editing')||(isMapUiTarget(event.target)&&!event.target.closest('.farm-land-offer,.plant-plot,.farm-field-crop,.farm-house-building,.farm-debris-clean')))return;
    const bounds=screen.getBoundingClientRect(),ratio=event.deltaY<0?1.12:1/1.12;
    const zoom=clamp(camera.zoom*ratio,minZoom(),3),x=event.clientX-bounds.left,y=event.clientY-bounds.top;
    camera.x=x-(x-camera.x)*zoom/camera.zoom;camera.y=y-(y-camera.y)*zoom/camera.zoom;
    camera.zoom=zoom;applyCamera();event.preventDefault();
  },{capture:true,passive:false});
  cameraViewport.addEventListener('pointerdown',event=>{
    if(event.pointerType==='touch'){
      cameraPointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
      if(cameraPointers.size===2){
        const points=[...cameraPointers.values()],mid={x:(points[0].x+points[1].x)/2,y:(points[0].y+points[1].y)/2};
        pinchStart={distance:Math.hypot(points[0].x-points[1].x,points[0].y-points[1].y),mid,zoom:camera.zoom,x:camera.x,y:camera.y};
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
      const bounds=screen.getBoundingClientRect(),zoom=clamp(pinchStart.zoom*distance/Math.max(1,pinchStart.distance),minZoom(),3);
      const startX=pinchStart.mid.x-bounds.left,startY=pinchStart.mid.y-bounds.top,currentX=mid.x-bounds.left,currentY=mid.y-bounds.top;
      camera.x=currentX-(startX-pinchStart.x)*zoom/pinchStart.zoom;camera.y=currentY-(startY-pinchStart.y)*zoom/pinchStart.zoom;
      camera.zoom=zoom;applyCamera();event.preventDefault();return;
    }
    if(cameraDrag?.pointerId===event.pointerId){moveCameraByPointer(event,cameraDrag);event.preventDefault();}
  },true);
  const finishCameraPointer=event=>{cameraPointers.delete(event.pointerId);if(cameraPointers.size<2)pinchStart=null;if(cameraDrag?.pointerId===event.pointerId)cameraDrag=null;};
  cameraViewport.addEventListener('pointerup',finishCameraPointer,true);
  cameraViewport.addEventListener('pointercancel',finishCameraPointer,true);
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
    if(!object||!action||legacyBuildingIds.has(object.asset))return;
    if(action==='smaller'||action==='larger'){
      const scale=action==='smaller'?.88:1.12;
      const next={...object,w:clamp(object.w*scale,3*BASE_COLS/COLS,55*BASE_COLS/COLS),h:clamp(object.h*scale,3*BASE_ROWS/ROWS,45*BASE_ROWS/ROWS)};
      const oldBase=objectBox(object),newBase=objectBox(next);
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
      const distanceX=object.w*.91,distanceY=object.h*.91,occupied=occupiedBoxes();
      const candidates=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]].map(([dx,dy])=>({...object,x:object.x+dx*distanceX,y:object.y+dy*distanceY}));
      const copy=candidates.find(candidate=>placementRule(objectBox(candidate),null,null,occupied)==='fits');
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
      const legacyObjects=state.objects.filter(object=>legacyBuildingIds.has(object.asset));
      const protectedIds=new Set(legacyObjects.map(object=>object.id));
      const removedNewBuildings=imported.objects.some(object=>legacyBuildingIds.has(object.asset)&&!protectedIds.has(object.id));
      imported.objects=[...imported.objects.filter(object=>!legacyBuildingIds.has(object.asset)&&!protectedIds.has(object.id)),...legacyObjects];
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
    const width=screen.clientWidth||screen.getBoundingClientRect().width,height=screen.clientHeight||screen.getBoundingClientRect().height;
    if(cameraViewportSize.width&&cameraViewportSize.height){camera.x*=width/cameraViewportSize.width;camera.y*=height/cameraViewportSize.height;}
    cameraViewportSize={width,height};applyCamera();
    savePlantingPlotPositions();renderFootprints();
    if(panelPositioned&&!panel.hidden)clampEditorPanelToScreen();
  });
  resetCamera();localizeControls();redraw();window.updateFarmEditorAvailability();
  if(window.ResizeObserver){const terrainObserver=new ResizeObserver(renderTiles);terrainObserver.observe(terrainLayer);}
  else window.addEventListener('resize',renderTiles);
  document.getElementById('languageSelect')?.addEventListener('change',()=>{localizeControls();renderPalette();refreshLandOffers();});
  function resetScenery(){
    const beds=state.plantingPlots,house=state.houseAnchor,legacy=state.objects.filter(object=>legacyBuildingIds.has(object.asset));
    state=defaultState();state.plantingPlots=beds;state.houseAnchor=house;
    const defaults=state.objects;state.objects=[...legacy];
    for(const object of defaults)if(!occupiesGround(object)||placementRule(objectBox(object))==='fits')state.objects.push(object);
    selectedObjectId=null;hidePlacement();redraw();savePlantingPlotPositions();save();
  }
  window.installFarmWildlife?.({
    screen,viewport:cameraViewport,workspace:cameraWorld,scene:()=>state,house:homeHouse,
    owned:(x,y)=>isOwnedPoint(x-originX,y-originY),obstacles:()=>occupiedBoxes().map(({box})=>box)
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
    syncWorkspaceDimensions();refreshLandOffers();resetCamera();redraw();savePlantingPlotPositions();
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
  window.LittleFarmWorld={loadAccountWorld,reserveBed,focusHouse:resetCamera,focusCleanup,exitEditing:()=>{if(!panel.hidden)setEditing(false);},getState:()=>structuredClone(state),refresh:()=>{syncWorkspaceDimensions();renderTiles();renderObjects();savePlantingPlotPositions();},resetNewGame:()=>{land=FarmLandZones.layout(farmState.landSides,farmState.landPlots);({cols:COLS,rows:ROWS,originX,originY}=land.dimensions);state=defaultState();syncWorkspaceDimensions();refreshLandOffers();resetCamera();redraw();savePlantingPlotPositions();save();},reset:resetScenery,save};
})();
