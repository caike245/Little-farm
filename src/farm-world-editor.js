/* Editable sprite world: 6x9 terrain tiles plus freely placed object sprites. */
(() => {
  const screen = document.getElementById('farmScreen');
  if (!screen) return;

  const COLS = 6, ROWS = 9, STORAGE_KEY = 'littleFarm.spriteWorld.v1';
  const terrain = [
    ['grass_a','Grama clara'],['grass_b','Grama'],['grass_clover','Trevo'],['grass_flower','Flores'],
    ['path_vertical','Trilha vertical'],['path_horizontal','Trilha horizontal'],['path_cross','Cruzamento'],
    ['soil','Terra'],['water_tile','Água'],['wheat_field','Trigo']
  ].map(([id,label]) => ({id,label,src:`assets/sprites/terrain/${id}.png`}));
  const nature = [
    ['pine_tree','Pinheiro'],['apple_tree','Macieira'],['apple_tree_blossom','Macieira florida'],['flower_bush','Arbusto florido']
  ].map(([id,label]) => ({id,label,src:`assets/sprites/nature/${id}.png`}));
  const buildings = [
    ['farmhouse','Casa da fazenda'],['wood_cabin','Cabana'],['red_barn','Celeiro'],['chicken_coop','Galinheiro'],
    ['well','Poço'],['bridge','Ponte'],['pond','Lago'],['windmill','Moinho'],['sunflower_bed','Girassóis']
  ].map(([id,label]) => ({id,label,src:`assets/sprites/buildings/${id}.png`}));
  const details = [
    ['grass_a','Grama livre'],['grass_b','Grama variada'],['path_vertical','Trilha vertical'],['path_horizontal','Trilha horizontal'],
    ['path_cross','Cruzamento'],['fence_horizontal','Cerca horizontal'],
    ['fence_vertical','Cerca vertical'],['gate','Portão'],['grass_flower','Tufo florido'],['grass_clover','Tufo de trevo'],
    ['carrot_bed','Canteiro de cenoura'],['cabbage_bed','Canteiro de repolho']
  ].map(([id,label]) => ({id,label,src:`assets/sprites/terrain/${id}.png`}));
  const cleanup = [
    ['stone','Pedra','assets/sprites/debris/stone.png'],['branch','Galho','assets/sprites/debris/branch.png'],
    ['grass','Mato alto','assets/sprites/debris/grass.png'],['bottle','Garrafa','assets/sprites/debris/bottle.png'],
    ['can','Lata','assets/sprites/debris/can.png'],['snack','Saco de salgadinho','assets/game-sprites/cleanup/snack.webp'],
    ['shoe','Sapato velho','assets/game-sprites/cleanup/shoe.webp']
  ].map(([id,label,src]) => ({id,label,src}));
  const catalogs = {terrain,nature,buildings,details,cleanup};
  const catalog = new Map(Object.values(catalogs).flat().map(item => [item.id,item]));
  const EDITOR_COPY={
    'pt-BR':{toggle:'Editar cenário',done:'Concluir',title:'Editar fazenda',help:'Escolha uma peça. Toque no terreno para pintar; arraste os objetos para reposicionar.',paintHelp:'Escolha grama, trilha ou água. Toque ou arraste no terreno para pintar.',placeHelp:'Escolha um sprite e toque no cenário para colocar. Arraste para reposicionar.',placed:'Sprite colocado. Arraste para ajustar a posição.',terrain:'Terreno',nature:'Natureza',buildings:'Construções',details:'Detalhes',cleanup:'Entulho',smaller:'− Tamanho',larger:'+ Tamanho',duplicate:'Duplicar',back:'Atrás',front:'Frente',delete:'Apagar',save:'Salvar',export:'Exportar cenário',import:'Importar cenário',reset:'Restaurar padrão',status:'Alterações salvas neste aparelho',saved:'Cenário salvo neste aparelho'},
    en:{toggle:'Edit scene',done:'Done',title:'Edit farm',help:'Choose a piece. Tap the ground to paint; drag objects to move them.',paintHelp:'Choose grass, paths or water. Tap or drag on the ground to paint.',placeHelp:'Choose a sprite and tap the scene to place it. Drag to reposition.',placed:'Sprite placed. Drag it to adjust its position.',terrain:'Ground',nature:'Nature',buildings:'Buildings',details:'Details',cleanup:'Debris',smaller:'− Size',larger:'+ Size',duplicate:'Duplicate',back:'Backward',front:'Forward',delete:'Delete',save:'Save',export:'Export scene',import:'Import scene',reset:'Restore default',status:'Changes saved on this device',saved:'Scene saved on this device'},
    zh:{toggle:'编辑场景',done:'完成',title:'编辑农场',help:'选择一块素材。点击或拖动地面绘制，拖动对象调整位置。',paintHelp:'选择草地、道路或水面，然后点击或拖动绘制。',placeHelp:'选择素材并点击场景放置，拖动即可调整位置。',placed:'素材已放置。拖动即可调整位置。',terrain:'地面',nature:'自然',buildings:'建筑',details:'细节',cleanup:'杂物',smaller:'− 缩小',larger:'+ 放大',duplicate:'复制',back:'后移',front:'前移',delete:'删除',save:'保存',export:'导出场景',import:'导入场景',reset:'恢复默认',status:'更改已保存在此设备',saved:'场景已保存在此设备'}
  };
  const editorText=key=>(EDITOR_COPY[language]||EDITOR_COPY['pt-BR'])[key]||EDITOR_COPY['pt-BR'][key];

  function defaultState() {
    const tiles = Array(COLS * ROWS).fill('grass_b');
    const set = (col,row,id) => { tiles[row * COLS + col] = id; };
    // Break up the repeated tile pattern with small, irregular patches of meadow.
    [[0,0],[2,0],[4,0],[1,1],[3,1],[0,2],[2,2],[4,2],[1,3],[3,3],[0,4],[2,4],[4,4],[1,5],[3,5],[0,6],[2,6],[4,6],[1,7],[3,7],[0,8],[2,8],[4,8]].forEach(([c,r]) => set(c,r,'grass_a'));
    [[1,0],[5,0],[0,1],[4,1],[2,2],[5,2],[1,3],[4,3],[0,5],[3,5],[5,6],[1,7],[4,7],[3,8]].forEach(([c,r]) => set(c,r,'grass_clover'));
    [[3,0],[2,1],[5,1],[0,3],[3,4],[5,4],[2,5],[4,6],[0,7],[5,8]].forEach(([c,r]) => set(c,r,'grass_flower'));
    // A continuous creek follows the right edge. The renderer rounds only its exposed corners.
    [[5,0],[5,1],[5,2],[5,3],[4,3],[4,4],[4,5],[3,5],[3,6],[3,7],[4,7],[5,7]].forEach(([c,r]) => set(c,r,'water_tile'));
    return {
      tiles,
      objects:[
        {id:'wild-bush-right',asset:'flower_bush',x:79,y:20,w:18,h:15,z:5},
        {id:'wild-bush-left',asset:'flower_bush',x:1,y:77,w:18,h:14,z:5},
        {id:'debris-stone',asset:'stone',debris:'stone',x:23,y:68,w:10,h:8,z:7},
        {id:'debris-branch',asset:'branch',debris:'branch',x:39,y:73,w:14,h:8,z:7},
        {id:'debris-grass',asset:'grass',debris:'grass',x:61,y:70,w:12,h:10,z:7},
        {id:'debris-bottle',asset:'bottle',debris:'bottle',x:18,y:82,w:8,h:9,z:8},
        {id:'debris-can',asset:'can',debris:'can',x:73,y:84,w:8,h:8,z:8},
        {id:'debris-snack',asset:'snack',debris:'snack',x:43,y:83,w:8,h:8,z:8},
        {id:'debris-shoe',asset:'shoe',debris:'shoe',x:56,y:81,w:9,h:9,z:8}
      ]
    };
  }

  function validState(value) {
    if (!value || !Array.isArray(value.tiles) || !Array.isArray(value.objects)) return null;
    // Older saves alternated full ponds with a one-way bank sprite, which made
    // the river look like disconnected square islands. Normalize both to water;
    // the neighbor-aware renderer draws the shoreline contour around each body.
    const safeTiles = Array.from({length:COLS * ROWS},(_,i) => {
      const raw=value.tiles[i];
      return raw==='water_bank'?'water_tile':catalog.has(raw)?raw:'grass_a';
    });
    const safeObjects = value.objects.filter(o => o && catalog.has(o.asset)
      // Older default saves added a house automatically after cleanup. Clearing land
      // must not construct buildings; keep only buildings placed by the player.
      && !(o.asset==='farmhouse' && (o.id==='world-house' || o.stage==='cleared'))
      // Tree sprites belong to planted crops, which are rendered with their plots.
      && !['pine_tree','apple_tree','apple_tree_blossom'].includes(o.asset)).slice(0,250).map((o,i) => ({
      id:String(o.id || `world-${i}`), asset:o.asset,
      x:clamp(Number(o.x),0,99), y:clamp(Number(o.y),0,99),
      w:clamp(Number(o.w),3,55), h:clamp(Number(o.h),3,45), z:clamp(Number(o.z)||1,1,99),
      stage:o.stage==='cleared'?'cleared':'always',debris:catalog.has(o.debris)?o.debris:null
    }));
    return {tiles:safeTiles,objects:safeObjects};
  }
  const clamp = (n,min,max) => Math.min(max,Math.max(min,Number.isFinite(n)?n:min));
  let state = defaultState();
  try {
    const rawWorld=localStorage.getItem(STORAGE_KEY);
    if(rawWorld){
      const savedWorld=JSON.parse(rawWorld),normalized=validState(savedWorld);
      if(normalized){
        state=normalized;
        // Persist the visual fix and remove obsolete decorative trees in the saved scene.
        if(savedWorld.tiles?.includes('water_bank')||normalized.objects.length!==savedWorld.objects.length)
          localStorage.setItem(STORAGE_KEY,JSON.stringify(state));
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
  const terrainLayer = world.querySelector('#farmTerrainLayer');
  const objectLayer = world.querySelector('#farmObjectLayer');
  const nightOverlay = world.querySelector('.farm-world-night-overlay');

  const toggle = document.createElement('button');
  toggle.type='button'; toggle.className='world-editor-toggle'; toggle.id='worldEditorToggle';
  toggle.textContent='Editar cenário'; toggle.setAttribute('aria-expanded','false');
  screen.append(toggle);
  const panel = document.createElement('section');
  panel.className='world-editor-panel'; panel.id='worldEditorPanel'; panel.hidden=true;
  panel.setAttribute('aria-label','Editor do cenário');
  panel.innerHTML = `
    <header class="world-editor-head"><strong>Editar fazenda</strong><button type="button" class="world-editor-close" id="worldEditorClose" aria-label="Concluir edição">✓</button></header>
    <p class="world-editor-help" id="worldEditorHelp">Escolha uma peça. Toque no terreno para pintar; arraste os objetos para reposicionar.</p>
    <div class="world-editor-tabs" role="tablist" aria-label="Categorias de sprites">
      <button type="button" class="world-editor-tab" data-category="terrain" aria-selected="true">Terreno</button>
      <button type="button" class="world-editor-tab" data-category="nature" aria-selected="false">Natureza</button>
      <button type="button" class="world-editor-tab" data-category="buildings" aria-selected="false">Construções</button>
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
  screen.append(panel);

  let category='terrain', selectedAsset='grass_a', selectedObjectId=null, dragging=null, painting=null;
  const palette=panel.querySelector('#worldEditorPalette');
  const status=panel.querySelector('#worldEditorStatus');
  const help=panel.querySelector('#worldEditorHelp');
  const fileInput=panel.querySelector('#worldEditorFile');
  let statusTimer;

  function localizeControls(){
    toggle.textContent=screen.classList.contains('is-world-editing')?editorText('done'):editorText('toggle');
    panel.querySelector('.world-editor-head strong').textContent=editorText('title');
    help.textContent=editorText('help');status.textContent=editorText('status');
    panel.querySelectorAll('.world-editor-tab').forEach(tab=>tab.textContent=editorText(tab.dataset.category));
    panel.querySelectorAll('.world-editor-tools [data-action]').forEach(button=>button.textContent=editorText(button.dataset.action));
    panel.querySelectorAll('.world-editor-file-tools [data-action]').forEach(button=>button.textContent=editorText(button.dataset.action));
  }

  function say(message) {
    status.textContent=message;
    clearTimeout(statusTimer);
    statusTimer=setTimeout(() => { status.textContent='Alterações salvas neste aparelho'; },2200);
  }
  function save() {
    try { localStorage.setItem(STORAGE_KEY,JSON.stringify(state)); say(editorText('saved')); }
    catch (_) { say('Não foi possível salvar no navegador'); }
  }
  function renderTiles() {
    terrainLayer.replaceChildren();
    state.tiles.forEach((asset,index) => {
      const item=catalog.get(asset) || catalog.get('grass_a');
      const tile=document.createElement('div');
      tile.className='farm-terrain-tile';
      const image=document.createElement('img');image.src=item.src;image.alt='';image.draggable=false;tile.append(image);
      tile.dataset.index=String(index);
      const col=index%COLS,row=Math.floor(index/COLS);
      tile.style.left=`${col*100/COLS}%`; tile.style.top=`${row*100/ROWS}%`;
      tile.style.width=`${100/COLS}%`; tile.style.height=`${100/ROWS}%`;
      if(asset==='water_tile') {
        tile.classList.add('is-water');
        const waterAt=(x,y)=>x>=0&&x<COLS&&y>=0&&y<ROWS&&state.tiles[y*COLS+x]==='water_tile';
        const top=!waterAt(col,row-1),right=!waterAt(col+1,row),bottom=!waterAt(col,row+1),left=!waterAt(col-1,row);
        // Keep diagonal neighbors joined too; soften only the outer shoreline.
        const radius=(a,b,diagonal)=>a&&b&&!diagonal?'44%':'0';
        tile.style.setProperty('--water-tl',radius(top,left,waterAt(col-1,row-1)));
        tile.style.setProperty('--water-tr',radius(top,right,waterAt(col+1,row-1)));
        tile.style.setProperty('--water-br',radius(bottom,right,waterAt(col+1,row+1)));
        tile.style.setProperty('--water-bl',radius(bottom,left,waterAt(col-1,row+1)));
      }
      terrainLayer.append(tile);
    });
  }
  function renderObjects() {
    objectLayer.replaceChildren();
    const editing=screen.classList.contains('is-world-editing');
    state.objects.forEach(object => {
      const item=catalog.get(object.asset); if(!item) return;
      const phase=typeof farmState==='undefined'?1:farmState.phase;
      if(!editing && ['pine_tree','apple_tree','apple_tree_blossom'].includes(object.asset)) return;
      if(!editing && object.stage==='cleared' && phase<=10) return;
      if(!editing && object.debris && (phase>10 || Number(farmState?.debrisRemaining?.[object.debris]||0)<=0)) return;
      const sprite=document.createElement('img');
      sprite.className=`farm-object-sprite${['pine_tree','apple_tree','apple_tree_blossom','flower_bush'].includes(object.asset)?' is-animated':''}`;
      sprite.src=item.src; sprite.alt=''; sprite.draggable=false; sprite.dataset.objectId=object.id;
      sprite.style.left=`${object.x}%`; sprite.style.top=`${object.y}%`;
      sprite.style.width=`${object.w}%`; sprite.style.height=`${object.h}%`; sprite.style.zIndex=String(object.z);
      if(object.id===selectedObjectId) sprite.classList.add('is-selected');
      objectLayer.append(sprite);
      if(object.asset==='farmhouse') {
        const lantern=document.createElement('i');
        lantern.className='farm-world-lantern';
        lantern.dataset.objectLanternFor=object.id;
        lantern.style.left=`${object.x+object.w*.66}%`; lantern.style.top=`${object.y+object.h*.28}%`;
        lantern.style.zIndex=String(object.z+2); objectLayer.append(lantern);
      }
    });
    world.append(nightOverlay);
  }
  function renderPalette() {
    palette.replaceChildren();
    for(const item of catalogs[category]) {
      const button=document.createElement('button');
      button.type='button'; button.className='world-editor-asset'; button.dataset.asset=item.id;
      button.setAttribute('aria-pressed',String(item.id===selectedAsset));
      const img=document.createElement('img'); img.src=item.src; img.alt=''; img.draggable=false;
      const label=document.createElement('span'); label.textContent=item.label;
      button.append(img,label); palette.append(button);
    }
  }
  function redraw() { renderTiles(); renderObjects(); renderPalette(); }
  function setEditing(active) {
    screen.classList.toggle('is-world-editing',active);
    panel.hidden=!active;
    toggle.setAttribute('aria-expanded',String(active));
    localizeControls();
    if(!active) selectedObjectId=null;
    renderObjects();
  }
  function positionFromEvent(event) {
    const rect=world.getBoundingClientRect();
    return {x:clamp((event.clientX-rect.left)/rect.width*100,0,99),y:clamp((event.clientY-rect.top)/rect.height*100,0,99)};
  }
  function tileIndexAt(point) {
    const col=Math.min(COLS-1,Math.floor(point.x*COLS/100));
    const row=Math.min(ROWS-1,Math.floor(point.y*ROWS/100));
    return row*COLS+col;
  }
  function paintTerrainAt(point) {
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
      const index=tileIndexAt({x:from.x+(to.x-from.x)*ratio,y:from.y+(to.y-from.y)*ratio});
      if(state.tiles[index]!==asset){state.tiles[index]=asset;changed=true;}
    }
    if(changed) renderTiles();
    return changed;
  }
  function updateObjectElement(object) {
    const el=objectLayer.querySelector(`[data-object-id="${CSS.escape(object.id)}"]`);
    if(!el) return;
    el.style.left=`${object.x}%`; el.style.top=`${object.y}%`;
    const lantern=objectLayer.querySelector(`[data-object-lantern-for="${CSS.escape(object.id)}"]`);
    if(lantern){lantern.style.left=`${object.x+object.w*.66}%`;lantern.style.top=`${object.y+object.h*.28}%`;}
  }
  function onPointerDown(event) {
    if(!screen.classList.contains('is-world-editing') || event.button>0) return;
    const point=positionFromEvent(event);
    const sprite=event.target.closest('.farm-object-sprite');
    const hitObject=sprite&&state.objects.find(value=>value.id===sprite.dataset.objectId);
    const object=hitObject||state.objects.slice().sort((a,b)=>b.z-a.z).find(value=>
      point.x>=value.x&&point.x<=value.x+value.w&&point.y>=value.y&&point.y<=value.y+value.h
    );
    if(object) {
      event.preventDefault(); event.stopPropagation();
      selectedObjectId=object.id; renderObjects();
      dragging={id:object.id,pointerId:event.pointerId,offsetX:point.x-object.x,offsetY:point.y-object.y};
      world.setPointerCapture?.(event.pointerId);
      return;
    }
    event.preventDefault();
    if(category==='terrain') {
      paintTerrainAt(point);
      painting={pointerId:event.pointerId,lastIndex:tileIndexAt(point),lastPoint:point};
      world.setPointerCapture?.(event.pointerId);
      save();
    } else {
      const item=catalog.get(selectedAsset);
      const size = selectedAsset==='path_horizontal' ? {w:21,h:11}
        : selectedAsset==='path_vertical' ? {w:12,h:20}
        : selectedAsset==='path_cross' ? {w:16,h:16}
        : selectedAsset==='water_tile' ? {w:19,h:17}
        : {w:16,h:14};
      const object={id:`sprite-${Date.now()}-${Math.random().toString(36).slice(2,7)}`,asset:selectedAsset,
        x:clamp(point.x-size.w/2,0,100-size.w),y:clamp(point.y-size.h/2,0,100-size.h),...size,z:10+state.objects.length,
        stage:'always',debris:null};
      state.objects.push(object); selectedObjectId=object.id; renderObjects(); save();
      help.textContent=editorText('placed');
    }
  }
  function onPointerMove(event) {
    if(painting&&painting.pointerId===event.pointerId) {
      event.preventDefault();
      const point=positionFromEvent(event),index=tileIndexAt(point);
      if(index!==painting.lastIndex){if(paintTerrainSegment(painting.lastPoint,point))save();painting.lastIndex=index;painting.lastPoint=point;}
      return;
    }
    if(!dragging || dragging.pointerId!==event.pointerId) return;
    event.preventDefault();
    const object=state.objects.find(value => value.id===dragging.id); if(!object) return;
    const point=positionFromEvent(event);
    object.x=clamp(point.x-dragging.offsetX,0,100-object.w);
    object.y=clamp(point.y-dragging.offsetY,0,100-object.h);
    updateObjectElement(object);
  }
  function onPointerUp(event) {
    if(painting&&painting.pointerId===event.pointerId){painting=null;save();return;}
    if(!dragging || dragging.pointerId!==event.pointerId) return;
    dragging=null; save();
  }
  world.addEventListener('pointerdown',onPointerDown);
  world.addEventListener('pointermove',onPointerMove);
  world.addEventListener('pointerup',onPointerUp);
  world.addEventListener('pointercancel',onPointerUp);
  toggle.addEventListener('click',() => setEditing(panel.hidden));
  panel.querySelector('#worldEditorClose').addEventListener('click',() => setEditing(false));
  panel.querySelectorAll('.world-editor-tab').forEach(button => button.addEventListener('click',() => {
    category=button.dataset.category;
    panel.querySelectorAll('.world-editor-tab').forEach(tab => tab.setAttribute('aria-selected',String(tab===button)));
    help.textContent=editorText(category==='terrain'?'paintHelp':'placeHelp');
    if(category==='terrain' && !catalogs.terrain.some(item => item.id===selectedAsset)) selectedAsset='grass_a';
    if(category!=='terrain' && !catalogs[category].some(item => item.id===selectedAsset)) selectedAsset=catalogs[category][0].id;
    renderPalette();
  }));
  palette.addEventListener('click',event => {
    const button=event.target.closest('.world-editor-asset'); if(!button) return;
    selectedAsset=button.dataset.asset;
    palette.querySelectorAll('.world-editor-asset').forEach(item => item.setAttribute('aria-pressed',String(item===button)));
  });
  panel.querySelector('.world-editor-tools').addEventListener('click',event => {
    const action=event.target.closest('[data-action]')?.dataset.action;
    const object=state.objects.find(value => value.id===selectedObjectId);
    if(!object || !action) return;
    if(action==='smaller'){object.w=clamp(object.w*.88,5,55);object.h=clamp(object.h*.88,5,45);}
    if(action==='larger'){object.w=clamp(object.w*1.12,5,55);object.h=clamp(object.h*1.12,5,45);}
    if(action==='front') object.z=Math.max(...state.objects.map(value=>value.z))+1;
    if(action==='back') object.z=Math.min(...state.objects.map(value=>value.z))-1;
    if(action==='duplicate') {
      const copy={...object,id:`sprite-${Date.now()}-${Math.random().toString(36).slice(2,7)}`,x:clamp(object.x+3,0,100-object.w),y:clamp(object.y+3,0,100-object.h),z:object.z+1};
      state.objects.push(copy);selectedObjectId=copy.id;
    }
    if(action==='delete'){state.objects=state.objects.filter(value=>value.id!==object.id);selectedObjectId=null;}
    renderObjects();save();
  });
  panel.querySelector('.world-editor-file-tools').addEventListener('click',event => {
    const action=event.target.closest('[data-action]')?.dataset.action; if(!action) return;
    if(action==='save') save();
    if(action==='reset') { state=defaultState();selectedObjectId=null;redraw();save(); }
    if(action==='export') {
      const blob=new Blob([JSON.stringify({format:'little-farm-world-v1',cols:COLS,rows:ROWS,...state},null,2)],{type:'application/json'});
      const link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download='little-farm-cenario.json';link.click();
      setTimeout(()=>URL.revokeObjectURL(link.href),1000);say('Arquivo do cenário exportado');
    }
    if(action==='import') fileInput.click();
  });
  fileInput.addEventListener('change',async () => {
    const file=fileInput.files?.[0]; if(!file) return;
    try {
      const parsed=JSON.parse(await file.text());
      const imported=validState(parsed);
      if(!imported) throw new Error('invalid');
      state=imported;selectedObjectId=null;redraw();save();say('Cenário importado');
    } catch (_) { say('Arquivo de cenário inválido'); }
    fileInput.value='';
  });
  document.addEventListener('keydown',event => {
    if(!screen.classList.contains('is-world-editing') || event.target.matches('input,textarea,select')) return;
    if(event.key==='Escape') setEditing(false);
    if((event.key==='Delete'||event.key==='Backspace') && selectedObjectId) {
      state.objects=state.objects.filter(object=>object.id!==selectedObjectId);selectedObjectId=null;renderObjects();save();
    }
  });
  localizeControls();redraw();
  document.getElementById('languageSelect')?.addEventListener('change',()=>{localizeControls();renderPalette();});
  window.LittleFarmWorld={getState:()=>structuredClone(state),refresh:()=>{renderTiles();renderObjects();},reset:()=>{state=defaultState();redraw();save();},save};
})();
