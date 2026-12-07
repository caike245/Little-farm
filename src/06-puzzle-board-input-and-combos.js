const COOK_MATCH_KINDS=["cook-dish","cook-wood","cook-fire","cook-pan","cook-slop"];
    const POULTRY_MATCH_RULES={
      incubate:{kinds:["incubate-egg","incubate-incubator","incubate-cold","incubate-heat","incubate-chick","incubate-cracked"],weights:[23,17,17,17,17,9],goal:12,danger:"incubate-cracked",copy:key=>incubationMatchText(key),commit:()=>commitPoultryIncubation(Date.now(),pendingPoultryPuzzle.eggKind)},
      "collect-egg":{kinds:["egg-gath-egg","egg-gath-corn","egg-gath-worm","egg-gath-nest","egg-gath-hen"],weights:[27,21,21,21,10],goal:9,danger:"egg-gath-hen",copy:key=>eggCollectionMatchText(key),commit:()=>commitPoultryEggCollection()}
    };
    let pendingCook=null,pendingPoultryPuzzle=null;
    const poultryMatchRule=()=>POULTRY_MATCH_RULES[gameMode]||null;
    const LIVESTOCK_MATCH_RULES=Object.fromEntries([
      ["feed-hens",["feed","hen","egg","insect","soil"]],
      ["feed-cows",["hay","cow","milk","insect","soil"]],
      ["collect-milk",["milk","cow","hay","insect","soil"]],
      ["mill-feed",["feed","corn","mill","gear","straw"]],
      ["mill-sugar",["sugar","sugarcane","mill","gear","straw"]],
      ["mill-flour",["flour","wheat","mill","gear","straw"]]
    ].map(([mode,ids])=>[mode,{
      kinds:ids.map(id=>"livestock-"+id),weights:[28,18,18,18,18],goal:12,danger:null,
      copy:key=>livestockMatchText(mode,key),commit:()=>livestockPuzzleCommit(mode)
    }]));
    const livestockMatchRule=(mode=gameMode)=>Object.hasOwn(LIVESTOCK_MATCH_RULES,mode)?LIVESTOCK_MATCH_RULES[mode]:null;
    const animalMatchRule=()=>poultryMatchRule()||livestockMatchRule();
    const ANIMAL_COLLECTION_FEED=Object.freeze({"collect-egg":"feed-hens","collect-milk":"feed-cows"});
    function postCollectionFeedingMode(){
      return finished&&resultWon&&pendingPoultryPuzzle?.result==="success"&&
        pendingPoultryPuzzle.mode===gameMode&&pendingPoultryPuzzle.state===farmState&&
        pendingPoultryPuzzle.uid===window.LittleFarmProfileUid?
        ANIMAL_COLLECTION_FEED[gameMode]||null:null;
    }
    function syncPostCollectionActions(){
      const feedMode=postCollectionFeedingMode(),play=document.getElementById("playAgain"),
        note=document.getElementById("animalFeedResultNote"),block=feedMode?livestockPuzzleBlock(feedMode):null;
      play.disabled=!!block;
      if(feedMode){
        play.textContent=({"pt-BR":"Alimentar novamente",en:"Feed again",zh:"再次喂养"})[language];
        document.getElementById("goFarmLabel").textContent=({"pt-BR":"Voltar para a fazenda",en:"Return to farm",zh:"返回农场"})[language];
      }
      note.textContent=block?livestockText(block):"";
      note.hidden=!note.textContent;
    }
    // Cooking and poultry settle all rewards once, on a valid win only.
    const isPreparationPuzzle=()=>gameMode==="cook"||!!animalMatchRule();
    const matchDangerType=()=>gameMode==="harvest"?"bug":gameMode==="cook"?"cook-slop":poultryMatchRule()?.danger||null;
    const preparationGoalType=()=>gameMode==="cook"?"cook-dish":animalMatchRule()?.kinds[0]||null;
    const poultryKindQuotasMet=rule=>rule.kinds.every(type=>grid.filter(item=>item.type===type).length>=(type===rule.danger?3:1));
    function newPuzzleTile(){
      const poultry=animalMatchRule();
      if(poultry){
        let roll=Math.random()*100;
        const index=poultry.weights.findIndex(weight=>(roll-=weight)<0);
        return tile(poultry.kinds[index<0?poultry.kinds.length-1:index],"",false);
      }
      if(gameMode!=="cook")return tile();
      const roll=Math.random();
      const type=COOK_MATCH_KINDS[roll<.28?0:roll<.49?1:roll<.70?2:roll<.91?3:4];
      return tile(type,"",false);
    }
    function randomInitialBoard(){
      const out = Array(SIZE*SIZE).fill(null);
      for(let r=0;r<SIZE;r++) for(let c=0;c<SIZE;c++){
        let piece, tries=0;
        do{
          piece=isPreparationPuzzle()?newPuzzleTile():tile(randomKind()); tries++;
          const horizontal = c>=2 && out[at(r,c-1)].type===piece.type && out[at(r,c-2)].type===piece.type;
          const vertical = r>=2 && out[at(r-1,c)].type===piece.type && out[at(r-2,c)].type===piece.type;
          if(!horizontal && !vertical) break;
        }while(tries<30);
        out[at(r,c)]=piece;
      }
      return out;
    }
    function randomHarvestBoard(){
      const batch=pendingHarvest?.batch;
      const weather=FarmMatchWeather.piece(matchWeatherKind);
      const quotas=new Map([["bug",3]]);
      if(weather)quotas.set(weather,3);
      const fixed=new Map();
      if(batch){
        for(const crop of Object.keys(batch.goals))quotas.set(crop,2);
        for(const type of ["scissors","gloves","package"])quotas.set(type,2);
        // One safe, constructive move even with twenty different crops on an 8×8 board.
        const remaining=Object.keys(batch.goals).filter(id=>FarmBatchHarvest.remaining(batch.goals,batch.progress,id)>0);
        const goal=remaining[Math.floor(Math.random()*remaining.length)]||activeCropId;
        const col=Math.floor(Math.random()*(SIZE-2));
        const row=Math.floor(Math.random()*(SIZE-1));
        fixed.set(at(row,col),goal);fixed.set(at(row,col+1),"scissors");
        fixed.set(at(row,col+2),goal);fixed.set(at(row+1,col+1),goal);
      }
      for(const type of fixed.values())if(quotas.get(type)>0)quotas.set(type,quotas.get(type)-1);
      const plan=[...quotas].flatMap(([type,n])=>Array.from({length:n},()=>type));
      while(plan.length<SIZE*SIZE-fixed.size)plan.push(null);
      for(let i=plan.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[plan[i],plan[j]]=[plan[j],plan[i]];}
      const out=Array(SIZE*SIZE);
      for(let r=0;r<SIZE;r++)for(let c=0;c<SIZE;c++){
        const i=at(r,c);
        // Include any preset neighbors so random cells never make triples through the motif.
        const kind=index=>out[index]?.type||fixed.get(index);
        const fits=type=>{
          for(const [step,backward,forward] of [[1,c,SIZE-c-1],[SIZE,r,SIZE-r-1]]){
            if(backward>=2&&kind(i-step)===type&&kind(i-2*step)===type||
               backward>=1&&forward>=1&&kind(i-step)===type&&kind(i+step)===type||
               forward>=2&&kind(i+step)===type&&kind(i+2*step)===type)return false;
          }
          return true;
        };
        if(fixed.has(i)){out[i]=tile(fixed.get(i),"",false);continue;}
        const index=plan.findIndex(type=>type===null||fits(type));
        const forced=index<0?plan.shift():plan.splice(index,1)[0];
        if(forced&&fits(forced)){out[i]=tile(forced,"",false);continue;}
        let item,attempts=0;
        do{item=tile();attempts++;}while(!fits(item.type)&&attempts<40);
        out[i]=item;
      }
      return out;
    }
    function newPuzzleGrid(){return gameMode==="harvest"?randomHarvestBoard():randomInitialBoard();}
    function findMatches(){
      const cells = new Map();
      const addRun = (indices, direction) => {
        if(indices.length < 3) return;
        for(const i of indices){
          if(!cells.has(i)) cells.set(i,{dirs:new Set(),runs:[]});
          const entry=cells.get(i); entry.dirs.add(direction); entry.runs.push(indices.length);
        }
      };
      for(let r=0;r<SIZE;r++){
        let start=0;
        for(let c=1;c<=SIZE;c++){
          if(c<SIZE && grid[at(r,c)].type===grid[at(r,start)].type) continue;
          addRun(Array.from({length:c-start},(_,n)=>at(r,start+n)),"h"); start=c;
        }
      }
      for(let c=0;c<SIZE;c++){
        let start=0;
        for(let r=1;r<=SIZE;r++){
          if(r<SIZE && grid[at(r,c)].type===grid[at(start,c)].type) continue;
          addRun(Array.from({length:r-start},(_,n)=>at(start+n,c)),"v"); start=r;
        }
      }
      return cells;
    }
    function adjacent(a,b){ return Math.abs(rowOf(a)-rowOf(b))+Math.abs(colOf(a)-colOf(b))===1; }
    function swapInGrid(a,b){ const tmp=grid[a]; grid[a]=grid[b]; grid[b]=tmp; }
    function playableMatch(matches){
      const danger=matchDangerType();
      return matches.size>0&&(!danger||![...matches.keys()].some(i=>grid[i].type===danger));
    }
    function harvestCropType(item){return item.type==="goldenCrop"?item.cropId||activeCropId:item.type;}
    function hasAvailableMove(requiredType=null,forBatchGoal=false){
      for(let i=0;i<grid.length;i++){
        for(const j of [i+1, i+SIZE]){
          if(j>=grid.length || !adjacent(i,j)) continue;
          swapInGrid(i,j); const matches=findMatches();
          const batch=forBatchGoal?pendingHarvest?.batch:null;
          const found=playableMatch(matches)&&(!requiredType||[...matches.keys()].some(index=>grid[index].type===requiredType))&&
            (!batch||[...matches.keys()].some(index=>FarmBatchHarvest.remaining(batch.goals,batch.progress,harvestCropType(grid[index]))>0));
          swapInGrid(i,j);
          if(found) return true;
        }
      }
      return false;
    }
    let boardRunId=0,matchWeatherKind="sun";
    function renderMatchWeather(){
      const badge=document.getElementById("matchWeatherBadge");
      badge.hidden=isPreparationPuzzle();if(badge.hidden)return;
      const [name,part]=FarmMatchWeather.info(matchWeatherKind,language);
      const label=gameMode==="harvest"&&part?name+" · "+part:name;
      badge.querySelector("b").textContent=label;
      const hint=gameMode==="harvest"&&part?label+" · "+FarmMatchWeather.tip(language):label;
      badge.title=hint;badge.setAttribute("aria-label",hint);
    }
    function createBoard(){
      document.getElementById("playAgain").disabled=false;
      document.getElementById("animalFeedResultNote").hidden=true;
      boardRunId++;
      if(gameMode==="cleanup"){
        activePhase=pendingPlotClean===null?farmState.phase:1;
        activeTarget=pendingPlotClean===null?(pendingCleanupDebris||phaseTargetFor(farmState.phase)):null;
        activeKinds=pendingCleanupDebris?directCleanupKinds(pendingCleanupDebris):debrisKinds.slice();
        if(pendingPlotClean===null){
          farmState.phaseGoal=8+Math.min(6,Math.max(0,farmState.phase-1));
          GOAL=Math.max(1,farmState.phaseGoal-Math.max(0,Number(farmState.phaseProgress)||0));
        }else GOAL=8+Math.min(6,pendingPlotClean);
      }
      else if(gameMode==="plant"){activePhase=11;activeTarget=null;activeKinds=PLANT_KINDS.slice();GOAL=recipeTotal();missionProgress={seed:0,soil:0,water:0,manure:0};}
      else if(gameMode==="cook"){
        activePhase=11;activeTarget=null;activeKinds=COOK_MATCH_KINDS.slice();GOAL=12;missionProgress={};
        if(pendingCook)delete pendingCook.result;
      }
      else if(animalMatchRule()){
        const poultry=animalMatchRule();
        activePhase=11;activeTarget=null;activeKinds=poultry.kinds.slice();GOAL=poultry.goal;missionProgress={};
        if(pendingPoultryPuzzle)delete pendingPoultryPuzzle.result;
      }
      else{
        activePhase=11;activeTarget=activeCropId;
        const batch=pendingHarvest?.batch;
        if(batch)batch.progress=FarmBatchHarvest.blank(batch.goals);
        activeKinds=[...(batch?Object.keys(batch.goals):[activeCropId]),"scissors","gloves","package","coin","bug"];
        GOAL=batch?Object.values(batch.goals).reduce((sum,value)=>sum+value,0):HARVEST_GOAL;
        missionProgress={};harvestBugHit=false;
      }
      matchWeatherKind=isPreparationPuzzle()?"sun":(gameMode==="harvest"&&pendingHarvest?.weather)||FarmWeather.kindAt(Date.now());
      puzzleScreen.dataset.matchWeather=matchWeatherKind;
      const weatherPiece=gameMode==="harvest"&&FarmMatchWeather.piece(matchWeatherKind);
      const batch=gameMode==="harvest"?pendingHarvest?.batch:null;
      if(weatherPiece)activeKinds.push(weatherPiece);
      const poultry=animalMatchRule();
      quitRun=false;
      do{grid=newPuzzleGrid();}
      while(findMatches().size||!hasAvailableMove(gameMode==="cleanup"?pendingCleanupDebris:preparationGoalType(),!!batch)||
        (weatherPiece&&grid.filter(item=>item.type===weatherPiece).length<3)||
        (gameMode==="harvest"&&grid.filter(item=>item.type==="bug").length<3)||
        (gameMode==="cook"&&COOK_MATCH_KINDS.some(type=>grid.filter(item=>item.type===type).length<(type==="cook-slop"?3:1)))||
        (poultry&&!poultryKindQuotasMet(poultry))||
        (batch&&Object.keys(batch.goals).some(id=>!grid.some(item=>item.type===id))));
      selected=-1;moves=START_MOVES-(gameMode==="cleanup"&&pendingPlotClean!==null?Math.floor(pendingPlotClean/2):0)+(batch?FarmBatchHarvest.addMoves(batch.goals):0);
      collected=0;busy=false;finished=false;
      clearTimeout(comboTimer);comboTimer=null;if(comboAnimation){comboAnimation.cancel();comboAnimation=null;}document.getElementById("comboBanner").classList.remove("show");overlay.classList.remove("show");updateHud();render();setStatus("start");
    }
    function render(fallDistances=null){
      if(fallingTimer){clearTimeout(fallingTimer);fallingTimer=null;}
      const stride=(boardEl.firstElementChild?.getBoundingClientRect().height||42)+(parseFloat(getComputedStyle(boardEl).rowGap)||0);
      if(boardEl.children.length!==SIZE*SIZE){
        boardEl.replaceChildren();tileElements.clear();
        const fragment=document.createDocumentFragment();
        for(let i=0;i<SIZE*SIZE;i++){
          const cell=document.createElement("button");cell.type="button";cell.setAttribute("role","gridcell");
          cell.className="tile";cell.dataset.index=i;
          cell.innerHTML='<span class="drag-arrow" aria-hidden="true"></span>';
          cell.addEventListener("click",event=>onTileClick(Number(event.currentTarget.dataset.index),event));
          fragment.appendChild(cell);
        }
        boardEl.appendChild(fragment);
      }
      const cells=boardEl.children,wanted=new Set(grid),oldRects=new Map();
      if(fallDistances)for(const [item,face] of tileElements){if(wanted.has(item)&&face.isConnected)oldRects.set(item,face.getBoundingClientRect());}
      for(const [item,face] of tileElements){if(!wanted.has(item)){face.remove();tileElements.delete(item);}}
      grid.forEach((item,i)=>{
        const cell=cells[i];let face=tileElements.get(item);
        if(!face){
          face=document.createElement("span");face.className="tile-face";
          face.innerHTML='<span class="produce-icon"></span>';
          tileElements.set(item,face);
        }
        if(face.parentElement!==cell)cell.insertBefore(face,cell.firstChild);
        cell.className="tile"+(i===selected?" selected":"")+(item.special?" special "+item.special:"")+(item.golden?" golden":"")+(gameMode==="harvest"&&item.type==="bug"?" fruit-bug":"");
        cell.dataset.index=i;
        cell.dataset.kind = item.type;
        cell.setAttribute("aria-label",tileLabel(item)+(item.special?", "+t("specialPiece"):""));
        const pieceIcon=face.querySelector(".produce-icon");pieceIcon.classList.toggle("debris-icon",gameMode==="cleanup");pieceIcon.style.backgroundImage='url("'+tileSpriteUri(item)+'")';pieceIcon.style.backgroundPosition="center";pieceIcon.style.backgroundSize="contain";pieceIcon.style.backgroundRepeat="no-repeat";
        let badge=face.querySelector(".special-badge");
        if(item.special&&!badge){badge=document.createElement("span");badge.className="special-badge";badge.setAttribute("aria-hidden","true");face.appendChild(badge);}
        if(!item.special&&badge)badge.remove();
        if(item.special&&badge&&badge.dataset.mark!==item.special){badge.dataset.mark=item.special;badge.innerHTML=farmSprite(item.special.startsWith("line")?"line":item.special);}
        const arrow=cell.querySelector(".drag-arrow");if(arrow)arrow.textContent="";
        cell.style.transition="";cell.style.transform="";cell.style.opacity="";
        face.style.transition="";face.style.transform="";face.style.opacity="";
      });
      renderMatchWeather();
      if(fallDistances){
        const motions=[];
        grid.forEach((item,i)=>{
          const face=tileElements.get(item),prior=oldRects.get(item),distance=fallDistances.get(item);
          if(!prior&&!(distance>0))return;
          let dx=0,dy=0;
          if(prior){const rect=face.getBoundingClientRect();dx=prior.left-rect.left;dy=prior.top-rect.top;if(Math.abs(dx)<1&&Math.abs(dy)<1)return;}
          else dy=-(distance*stride);
          motions.push({face,dx,dy,row:rowOf(i),opacity:prior?"1":".82"});
        });
        if(motions.length){
          const duration=300,maxDelay=Math.min((SIZE-1)*5,35);
          for(const motion of motions){motion.face.style.transition="none";motion.face.style.transform="translate("+motion.dx+"px,"+motion.dy+"px)";motion.face.style.opacity=motion.opacity;}
          requestAnimationFrame(()=>requestAnimationFrame(()=>motions.forEach(({face,row})=>{
            const delay=Math.min(row*5,35);
            face.style.transition="transform "+duration+"ms cubic-bezier(.18,.72,.2,1) "+delay+"ms, opacity 180ms ease "+delay+"ms";
            face.style.transform="translate(0,0)";face.style.opacity="1";
          })));
          fallingTimer=setTimeout(()=>{motions.forEach(({face})=>{face.style.transition="";face.style.transform="";face.style.opacity="";});fallingTimer=null;},maxDelay+duration+60);
        }
      }
    }
    function onTileClick(i,event){
      if(event&&event.detail>0&&performance.now()<ignoreClickUntil)return;
      if(busy||finished)return;
      if(selected<0){selected=i;render();return;}
      if(selected===i){selected=-1;render();return;}
      if(adjacent(selected,i)){const from=selected;selected=-1;render();playSwap(from,i);return;}
      selected=i;render();
    }
    function measureBoard(){
      const rect=boardEl.getBoundingClientRect(),style=getComputedStyle(boardEl);
      const borderLeft=parseFloat(style.borderLeftWidth)||0,borderTop=parseFloat(style.borderTopWidth)||0;
      const padLeft=parseFloat(style.paddingLeft)||0,padRight=parseFloat(style.paddingRight)||0,padTop=parseFloat(style.paddingTop)||0,padBottom=parseFloat(style.paddingBottom)||0;
      const gapX=parseFloat(style.columnGap)||0,gapY=parseFloat(style.rowGap)||0;
      const innerWidth=boardEl.clientWidth-padLeft-padRight,innerHeight=boardEl.clientHeight-padTop-padBottom;
      const cellWidth=(innerWidth-gapX*(SIZE-1))/SIZE,cellHeight=(innerHeight-gapY*(SIZE-1))/SIZE;
      return {left:rect.left+borderLeft+padLeft,top:rect.top+borderTop+padTop,innerWidth,innerHeight,cellWidth,cellHeight,gapX,gapY};
    }
    function tileAtPoint(x,y){
      const m=boardMetrics||measureBoard();
      const {left,top,innerWidth,innerHeight,cellWidth,cellHeight,gapX,gapY}=m;
      const localX=x-left,localY=y-top;
      if(localX < -cellWidth*.45||localX > innerWidth+cellWidth*.45||localY < -cellHeight*.45||localY > innerHeight+cellHeight*.45)return null;
      const col=Math.max(0,Math.min(SIZE-1,Math.floor((localX+gapX/2)/(cellWidth+gapX))));
      const row=Math.max(0,Math.min(SIZE-1,Math.floor((localY+gapY/2)/(cellHeight+gapY))));
      return boardEl.children[row*SIZE+col]||null;
    }
    function swipeDestination(from,x,y){
      if(!pointerPosition)return null;
      const dx=x-pointerPosition.x,dy=y-pointerPosition.y;
      const threshold=Math.max(8,(boardMetrics?boardMetrics.cellWidth:40)*.18);
      if(Math.hypot(dx,dy)<threshold)return null;
      const to=Math.abs(dx)>Math.abs(dy)?from+(dx>0?1:-1):from+(dy>0?SIZE:-SIZE);
      return adjacent(from,to)?boardEl.children[to]||null:null;
    }
    function showDragOptions(from){
      boardEl.classList.add("drag-mode");
      dragOriginCell=boardEl.children[from];if(dragOriginCell)dragOriginCell.classList.add("drag-origin");
      for(const [to,arrow] of [[from-SIZE,"↑"],[from+1,"→"],[from+SIZE,"↓"],[from-1,"←"]]){
        if(to<0||to>=grid.length||!adjacent(from,to))continue;
        const cell=boardEl.children[to];if(!cell)continue;
        cell.classList.add("drag-option");dragOptionCells.push(cell);const badge=cell.querySelector(".drag-arrow");if(badge)badge.textContent=arrow;
      }
    }
    function clearDragOptions(){
      boardEl.classList.remove("drag-mode");
      if(dragOriginCell)dragOriginCell.classList.remove("drag-origin");dragOriginCell=null;
      for(const cell of dragOptionCells){cell.classList.remove("drag-option","drop-target");const badge=cell.querySelector(".drag-arrow");if(badge)badge.textContent="";}
      dragOptionCells=[];if(activeDropTarget)activeDropTarget.classList.remove("drop-target");activeDropTarget=null;
    }
    boardEl.addEventListener("pointerdown",event=>{
      boardMetrics=measureBoard();
      const hit=tileAtPoint(event.clientX,event.clientY),button=hit||event.target.closest(".tile");
      if(!button || busy || finished){boardMetrics=null;return;}
      event.preventDefault();
      pointerStart=Number(button.dataset.index);
      activePointerId=event.pointerId;
      pointerPosition={x:event.clientX,y:event.clientY,moved:false};
      boardEl.classList.add("is-dragging");
      button.classList.add("pointer-dragging");
      showDragOptions(pointerStart);
      if(boardEl.setPointerCapture&&event.pointerId!==undefined){try{boardEl.setPointerCapture(event.pointerId);}catch(_){}}
      startMusic();
    });
    boardEl.addEventListener("pointermove",event=>{
      if(pointerStart===null||event.pointerId!==activePointerId||!pointerPosition)return;
      event.preventDefault();
      const dx=event.clientX-pointerPosition.x,dy=event.clientY-pointerPosition.y;
      if(Math.hypot(dx,dy)>8)pointerPosition.moved=true;
      const source=boardEl.children[pointerStart];if(source&&pointerPosition.moved)source.style.transform="translate("+dx+"px,"+dy+"px) scale(1.08)";
      const button=swipeDestination(pointerStart,event.clientX,event.clientY)||tileAtPoint(event.clientX,event.clientY);
      const next=button&&adjacent(pointerStart,Number(button.dataset.index))?button:null;
      if(activeDropTarget!==next){if(activeDropTarget)activeDropTarget.classList.remove("drop-target");activeDropTarget=next;if(activeDropTarget)activeDropTarget.classList.add("drop-target");}
    });
    boardEl.addEventListener("pointerup",event=>{
      if(pointerStart===null||event.pointerId!==activePointerId)return;
      const from=pointerStart,button=swipeDestination(pointerStart,event.clientX,event.clientY)||tileAtPoint(event.clientX,event.clientY);
      pointerStart=null; activePointerId=null; boardEl.classList.remove("is-dragging");
      const wasDrag=!!(pointerPosition&&pointerPosition.moved);pointerPosition=null;
      const source=boardEl.children[from];if(source){source.classList.remove("pointer-dragging");source.style.transform="";}
      clearDragOptions();
      boardMetrics=null;
      if(!button){selected=from;render();return;}
      const to=Number(button.dataset.index);
      ignoreClickUntil=performance.now()+450;
      if(from!==to && adjacent(from,to) && !busy && !finished){
        selected=-1;playSwap(from,to);
      }else if(to===from&&!wasDrag){
        onTileClick(from);
      }else{
        selected=from;render();setStatus("dragNeighbor");
      }
    });
    boardEl.addEventListener("pointercancel",()=>{
      pointerStart=null;activePointerId=null;boardEl.classList.remove("is-dragging");
      pointerPosition=null;boardEl.querySelectorAll(".pointer-dragging").forEach(cell=>{cell.classList.remove("pointer-dragging");cell.style.transform="";});
      clearDragOptions();
      boardMetrics=null;
    });
    boardEl.addEventListener("dragstart",event=>event.preventDefault());

    async function animateSwapVisual(a,b){
      const first=boardEl.children[a]?.querySelector(".tile-face"),second=boardEl.children[b]?.querySelector(".tile-face");
      if(!first||!second)return;
      const r1=first.getBoundingClientRect(),r2=second.getBoundingClientRect();
      const dx=r2.left-r1.left,dy=r2.top-r1.top;
      first.style.transition="transform 230ms cubic-bezier(.2,.78,.2,1)";second.style.transition="transform 230ms cubic-bezier(.2,.78,.2,1)";
      first.style.transform="translate("+dx+"px,"+dy+"px) scale(1.06)";
      second.style.transform="translate("+(-dx)+"px,"+(-dy)+"px) scale(1.06)";
      await sleep(240);
    }
    async function returnSwapVisual(a,b){
      const first=boardEl.children[a]?.querySelector(".tile-face"),second=boardEl.children[b]?.querySelector(".tile-face");
      [first,second].forEach(face=>{if(face){face.style.transition="transform 210ms cubic-bezier(.2,.78,.2,1)";face.style.transform="translate(0,0) scale(1)";}});
      await sleep(230);
      [first,second].forEach(face=>{if(face){face.style.transition="";face.style.transform="";}});
    }
    async function playSwap(a,b){
      if(busy||finished)return;
      busy=true;selected=-1;
      const runId=boardRunId;
      const cancelled=()=>quitRun||runId!==boardRunId||puzzleScreen.classList.contains("screen-hidden");
      try{
        playSwapSound();swapInGrid(a,b);
        await animateSwapVisual(a,b);
        if(cancelled())return;
        const matches=findMatches();
        if(matches.size===0){
          swapInGrid(a,b);await returnSwapVisual(a,b);if(cancelled())return;render();
          playTone(246.94,.1,.035,"sine");setStatus("invalid");
          return;
        }
        moves--;updateHud();setStatus("good");
        const danger=matchDangerType();
        const lossReason=gameMode==="cook"?"slop":poultryMatchRule()?"poultry-danger":"bug";
        if(danger&&[...matches.keys()].some(i=>grid[i].type===danger)){
          for(const i of matches.keys())if(grid[i].type===danger)boardEl.children[i]?.classList.add("bug-hit");
          playTone(164.81,.35,.12,"sawtooth");await sleep(260);
          if(!cancelled())finish(false,lossReason);
          return;
        }
        const resolved=await resolveBoard(matches,b,cancelled);
        if(cancelled())return;
        if(!resolved){finish(false,lossReason);return;}
        if(missionComplete()){finish(true);return;}
        if(moves<=0){finish(false);return;}
        if(!hasAvailableMove(null,gameMode==="harvest"&&!!pendingHarvest?.batch))shuffleBoard();
        else setStatus("continue");
      }catch(error){
        console.error("Match-3 move failed",error);
        if(!cancelled()&&!finished){
          grid=grid.map(item=>item||newPuzzleTile());
          if(findMatches().size||!hasAvailableMove())shuffleBoard();
          else{render();updateHud();setStatus("continue");}
        }
      }finally{
        if(runId===boardRunId)busy=false;
      }
    }
    function showCombo(chain){
      const banner=document.getElementById("comboBanner"),number=document.getElementById("comboNumber");
      document.getElementById("comboWord").textContent=t("combo");number.textContent="×"+chain;
      const entering=!banner.classList.contains("show");
      if(comboAnimation){comboAnimation.cancel();comboAnimation=null;}
      banner.classList.add("show");
      if(typeof banner.animate==="function"){
        const resting="translate(-50%,-50%) scale(1)";
        comboAnimation=banner.animate(entering?[
          {opacity:0,transform:"translate(-50%,-50%) scale(.72)"},
          {opacity:1,transform:"translate(-50%,-50%) scale(1.1)",offset:.68},
          {opacity:1,transform:resting}
        ]:[
          {transform:resting},
          {transform:"translate(-50%,-50%) scale(1.1)",offset:.48},
          {transform:resting}
        ],{duration:entering?330:230,easing:"cubic-bezier(.2,.8,.25,1)",fill:"both"});
      }
      clearTimeout(comboTimer);comboTimer=setTimeout(()=>{
        banner.classList.remove("show");if(comboAnimation){comboAnimation.cancel();comboAnimation=null;}
      },800);
    }
    function connectedGroups(matchMap){
      const remaining=new Set(matchMap.keys()); const groups=[];
      while(remaining.size){
        const seed=remaining.values().next().value; remaining.delete(seed);
        const group=[seed], queue=[seed];
        while(queue.length){
          const i=queue.pop(), r=rowOf(i), c=colOf(i);
          for(const [dr,dc] of [[1,0],[-1,0],[0,1],[0,-1]]){
            const nr=r+dr,nc=c+dc;if(!inBounds(nr,nc))continue;
            const n=at(nr,nc);if(remaining.has(n)){remaining.delete(n);group.push(n);queue.push(n);}
          }
        }
        groups.push(group);
      }
      return groups;
    }
    function chooseSpecial(group,matchMap,preferred){
      const entries=group.map(i=>matchMap.get(i));
      const longest=Math.max(...entries.flatMap(e=>e.runs));
      const crossing=entries.some(e=>e.dirs.has("h")&&e.dirs.has("v"));
      let kind="";
      if(longest>=5&&farmState.level>=6)kind="rainbow";
      else if(crossing&&farmState.level>=4)kind="bomb";
      else if(longest>=4&&farmState.level>=2){
        const isH=entries.some(e=>e.dirs.has("h")); kind=isH?"line-h":"line-v";
      }
      if(!kind)return null;
      let anchor=preferred!==undefined&&group.includes(preferred)?preferred:group[Math.floor(group.length/2)];
      return {anchor,kind};
    }
    function expandSpecials(clearSet,excluded){
      const queue=[...clearSet].filter(i=>grid[i].special && i!==excluded); const activated=new Set();
      while(queue.length){
        const i=queue.shift();if(activated.has(i))continue;activated.add(i);
        const special=grid[i].special,r=rowOf(i),c=colOf(i);
        let added=[];
        if(special==="line-h") added=Array.from({length:SIZE},(_,x)=>at(r,x));
        else if(special==="line-v") added=Array.from({length:SIZE},(_,x)=>at(x,c));
        else if(special==="bomb"){
          for(let y=Math.max(0,r-1);y<=Math.min(SIZE-1,r+1);y++)for(let x=Math.max(0,c-1);x<=Math.min(SIZE-1,c+1);x++)added.push(at(y,x));
        }else if(special==="rainbow"){
          const counts={};for(const n of clearSet){if(n!==i)counts[grid[n].type]=(counts[grid[n].type]||0)+1;}
          const chosen=Object.keys(counts).sort((a,b)=>counts[b]-counts[a])[0]||grid[i].type;
          added=grid.map((item,n)=>item.type===chosen?n:-1).filter(n=>n>=0);
        }
        for(const n of added){if(!clearSet.has(n)){clearSet.add(n);if(grid[n].special)queue.push(n);}}
      }
      return clearSet;
    }
    function expandFarmTools(clearSet,groups){
      if(gameMode==="plant"){
        for(const group of groups){
          const type=grid[group[0]].type;
          if(type==="hoe"){
            const neighbors=[];
            for(const i of group){const r=rowOf(i),c=colOf(i);for(const [dr,dc] of [[1,0],[-1,0],[0,1],[0,-1]])if(inBounds(r+dr,c+dc))neighbors.push(at(r+dr,c+dc));}
            const rocks=neighbors.filter(i=>grid[i].type==="pebble");
            for(const i of (rocks.length?rocks:neighbors.filter(i=>grid[i].type==="soil").slice(0,2)))clearSet.add(i);
          }
          // Worms remain matchable bonus pieces; they never count as seeds.
        }
      }
      if(gameMode==="harvest"){
        for(const group of groups){if(grid[group[0]].type!=="scissors")continue;const row=rowOf(group[0]);for(let c=0;c<SIZE;c++)clearSet.add(at(row,c));}
      }
      if(gameMode==="plant")collected=Object.keys(PLANT_RECIPE).reduce((sum,key)=>sum+(missionProgress[key]||0),0);
    }
    function showGoldenCoinPopup(){
      let popup=document.getElementById("goldCoinPop");
      if(!popup){popup=document.createElement("div");popup.id="goldCoinPop";popup.className="gold-coin-pop";popup.setAttribute("role","status");popup.setAttribute("aria-live","polite");puzzleScreen.appendChild(popup);}
      popup.textContent=gameText("goldReward");popup.classList.remove("show");void popup.offsetWidth;popup.classList.add("show");
      clearTimeout(goldPopTimer);goldPopTimer=setTimeout(()=>popup.classList.remove("show"),1500);
      playTone(880,.15,.11,"triangle");playTone(1174.66,.22,.08,"sine",.07);
    }
    function rewardGoldenGroups(groups){
       if(gameMode!=="harvest")return;
      let rewards=0;
      for(const group of groups){
         if(grid[group[0]].type==="goldenCrop"&&group.length>=3)rewards++;
      }
      if(rewards){addFarmMissionCoins(rewards*10);grantFarmXp(rewards*4);showGoldenCoinPopup();document.getElementById("gameCoinCount").textContent=farmState.coins;}
    }
    async function resolveBoard(firstMatches,preferred,cancelled=()=>quitRun){
      let matchMap=firstMatches, preferredCell=preferred, loops=0;
      // Let the chain finish naturally; each animated step yields and can be cancelled.
      while(matchMap.size){
        if(cancelled())return false;
        const danger=matchDangerType();
        if(danger&&[...matchMap.keys()].some(i=>grid[i].type===danger)){
          if(gameMode==="harvest")harvestBugHit=true;
          if(isPreparationPuzzle())for(const i of matchMap.keys())if(grid[i].type===danger)boardEl.children[i]?.classList.add("bug-hit");
          playTone(164.81,.35,.12,"sawtooth");await sleep(260);return false;
        }
        loops++;
        if(loops>=2)showCombo(loops);
        const groups=connectedGroups(matchMap);let newSpecials=[];const clearSet=new Set(matchMap.keys());
        for(const group of groups){const special=chooseSpecial(group,matchMap,preferredCell);if(special){newSpecials.push(special);clearSet.delete(special.anchor);}}
        const excluded=newSpecials.length?newSpecials[0].anchor:-1;
        expandSpecials(clearSet,excluded);
        expandFarmTools(clearSet,groups);
        rewardGoldenGroups(groups);
        for(const special of newSpecials) grid[special.anchor].special=special.kind;
        const previousRows=new Map();
        grid.forEach((item,i)=>{if(item)previousRows.set(item,rowOf(i));});
        const boardButtons=[...boardEl.children];
        for(const i of clearSet){
          const item=grid[i],before=collected;
          if(gameMode==="harvest"&&item.type==="coin"){addFarmMissionCoins(1);document.getElementById("gameCoinCount").textContent=farmState.coins;}
          if(gameMode==="cleanup"){
            const relevant=pendingCleanupDebris?item.type===pendingCleanupDebris:pendingPlotClean!==null?true:(activePhase<=5?item.type===activeTarget:true);
            if(relevant){collected++;if(pendingPlotClean===null&&!pendingCleanupDebris){farmState.debrisRemaining[item.type]=Math.max(0,(farmState.debrisRemaining[item.type]||0)-1);farmState.phaseProgress=Math.min(farmState.phaseGoal,(Number(farmState.phaseProgress)||0)+1);}}
          }else if(gameMode==="plant"&&Object.hasOwn(PLANT_RECIPE,item.type)){
            missionProgress[item.type]=Math.min(PLANT_RECIPE[item.type],(missionProgress[item.type]||0)+1);collected=Object.keys(PLANT_RECIPE).reduce((sum,key)=>sum+(missionProgress[key]||0),0);
          }else if(gameMode==="harvest"){
            const batch=pendingHarvest?.batch,type=harvestCropType(item);
            if(batch?FarmBatchHarvest.record(batch,type):type===activeCropId)collected=Math.min(GOAL,collected+1);
          }
          else if(item.type===preparationGoalType())collected=Math.min(GOAL,collected+1);
          if(collected>before)flySprite(boardButtons[i],gameMode==="plant"?document.querySelector('#missionDetail [data-kind="'+item.type+'"]'):goalIcon,tileSpriteUri(item));
          if(boardButtons[i])boardButtons[i].classList.add("clearing");
        }
        if(!isPreparationPuzzle())grantFarmXp(clearSet.size*(farmState.level>=8?3:2));
        playClearSound(clearSet.size,loops);
        updateHud(); await sleep(340);
        if(cancelled())return false;
        for(const i of clearSet)grid[i]=null;
        if(gameMode!=="harvest"&&!isPreparationPuzzle())activeKinds=gameMode==="cleanup"&&pendingCleanupDebris?directCleanupKinds(pendingCleanupDebris):getUnlockedKinds();
        for(let c=0;c<SIZE;c++){
          const survivors=[];
          for(let r=SIZE-1;r>=0;r--){const item=grid[at(r,c)];if(item)survivors.push(item);}
          for(let r=SIZE-1;r>=0;r--){grid[at(r,c)]=survivors[SIZE-1-r]||(isPreparationPuzzle()?newPuzzleTile():tile());}
        }
        const fallDistances=new Map();
        grid.forEach((item,i)=>{
          const row=rowOf(i),oldRow=previousRows.get(item);
          const distance=oldRow===undefined?row+1:row-oldRow;
          if(distance>0)fallDistances.set(item,distance);
        });
        render(fallDistances);await sleep(410);
        if(cancelled())return false;
        matchMap=findMatches();preferredCell=undefined;
      }
      if(fallingTimer){clearTimeout(fallingTimer);fallingTimer=null;}
      for(const face of tileElements.values()){face.style.transition="";face.style.transform="";face.style.opacity="";}
      // The ranking counts a completed cascade from one swap, not a partial or cancelled move.
      if(!isPreparationPuzzle()){
        if(loops>=2&&loops>farmState.bestCombo)farmState.bestCombo=loops;
        persistFarmState();
      }
      return true;
    }
    function shuffleBoard(){
      const batch=gameMode==="harvest"?pendingHarvest?.batch:null;
      const poultry=animalMatchRule();
      const valid=()=>!findMatches().size&&hasAvailableMove(poultry?preparationGoalType():null,!!batch);
      const pieces=grid.slice();
      for(let i=pieces.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pieces[i],pieces[j]]=[pieces[j],pieces[i]];}
      grid=pieces;
      let guard=0;
      while(!valid()&&guard<(batch?20:80)){
        for(let i=grid.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[grid[i],grid[j]]=[grid[j],grid[i]];}
        guard++;
      }
      if((gameMode==="harvest"||isPreparationPuzzle())&&!valid()){
        do{grid=newPuzzleGrid();}while(!valid()||(poultry&&!poultryKindQuotasMet(poultry)));
      }
      render();setStatus("noMoves");
    }
    let farmReward=null;
    function flySprite(source,target,uri,delay=0){
      if(!source||!target||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
      const a=source.getBoundingClientRect(),b=target.getBoundingClientRect();
      const icon=document.createElement("img"),size=Math.min(a.width,44);
      icon.src=uri;icon.alt="";icon.style.cssText="position:fixed;pointer-events:none;z-index:1000;object-fit:contain";
      Object.assign(icon.style,{width:size+"px",height:size+"px",left:a.x+(a.width-size)/2+"px",top:a.y+(a.height-size)/2+"px"});
      document.body.append(icon);
      const dx=b.x+b.width/2-a.x-a.width/2,dy=b.y+b.height/2-a.y-a.height/2;
      if(typeof icon.animate!=="function"){icon.remove();return;}
      const motion=icon.animate([{opacity:1},{transform:"translate("+dx+"px,"+dy+"px) scale(.45)",opacity:.4}],{duration:400,delay,fill:"both"});
      motion.onfinish=()=>icon.remove();
    }
    function finish(won,reason="moves"){
      if(gameMode==="cook"&&(finished||quitRun||!pendingCook||pendingCook.state!==farmState||
        (pendingCook.source==="stove"&&pendingCook.uid!==window.LittleFarmProfileUid)||puzzleScreen.classList.contains("screen-hidden")))return;
      const poultry=animalMatchRule();
      if(poultry&&(finished||quitRun||!pendingPoultryPuzzle||pendingPoultryPuzzle.mode!==gameMode||pendingPoultryPuzzle.state!==farmState||
        pendingPoultryPuzzle.uid!==window.LittleFarmProfileUid||puzzleScreen.classList.contains("screen-hidden")))return;
      if(won&&gameMode==="cleanup"&&pendingCleanupDebris&&(activePhase!==farmState.phase||!(remainingDirectCleanup()[pendingCleanupDebris]>0)))won=false;
      finished=true;resultWon=won;resultFirstWin=false;const completedPhase=activePhase;overlay.classList.add("show");
      let rewardCoins=0,rewardXp=0,harvestedCount=0,resultTitle="",resultText="";
      if(gameMode==="cook"){
        const outcome=won&&reason!=="slop"&&missionComplete()?
          (pendingCook.source==="stove"?commitFarmStovePuzzleWin(pendingCook.recipeId):commitFarmCookPuzzleWin(pendingCook.recipeId,Date.now(),pendingCook.preferGold)):null;
        won=resultWon=outcome==="ok";
        const key=won?"success":outcome?"fail":reason==="slop"?"bad":"lost";
        pendingCook.result=key;
        resultTitle=cookingMatchText(key);resultText=cookingMatchText(key+"Info");
      }else if(poultry){
        const outcome=won&&reason!=="poultry-danger"&&missionComplete()?poultry.commit():null;
        won=resultWon=outcome==="ok"||outcome==="gold";
        const key=won?"success":outcome?"fail":reason==="poultry-danger"?"bad":"lost";
        pendingPoultryPuzzle.result=key;pendingPoultryPuzzle.golden=outcome==="gold";
        resultTitle=poultry.copy(key);resultText=poultry.copy(key+"Info")+(outcome==="gold"?" · "+farmGoldText("found"):"");
      }else if(won&&gameMode==="cleanup"){
        FarmMissionState.record("match");
        if(pendingPlotClean!==null){farmState.clearedPlots[pendingPlotClean]=true;rewardCoins=8;rewardXp=35;addFarmMissionCoins(rewardCoins);rewardXp=grantFarmXp(rewardXp);saveFarmState();resultTitle=language==="en"?"Bed cleared!":language==="zh"?"菜床已清理！":"Canteiro limpo!";resultText=language==="en"?"This bed is ready to plant. The other beds can be cleared whenever you want.":language==="zh"?"这个菜床可以种植了，其他菜床可随时清理。":"Este canteiro já pode receber sementes. Limpe os outros quando quiser.";}
        else{
          const passesLeft=pendingCleanupDebris?consumeDirectCleanup(pendingCleanupDebris):null;
          farmState.phase=Math.min(CLEANUP_PHASES+1,farmState.phase+1);
          farmState.phaseProgress=0;
          if(farmState.phase>CLEANUP_PHASES&&!farmState.clearedPlots.some(Boolean))farmState.clearedPlots[0]=true;
          farmState.phaseGoal=farmState.phase<=CLEANUP_PHASES?8+Math.min(6,farmState.phase-1):0;
          rewardCoins=8;rewardXp=35;addFarmMissionCoins(rewardCoins);rewardXp=grantFarmXp(rewardXp);saveFarmState();
          resultTitle=farmState.phase>CLEANUP_PHASES?cleanupText("phase10Title"):cleanupText("winTitle");
          resultText=farmState.phase>CLEANUP_PHASES?cleanupText("finalText"):
            pendingCleanupDebris?directCleanupText(passesLeft?"partial":"removed"):cleanupText("winText");
        }
      }else if(gameMode==="plant"){
        const crop=CROP_BY_ID[pendingPlant?.crop]||CROP_BY_ID[activeCropId];
        if(won&&pendingPlant&&crop&&(farmState.seeds[crop.id]||0)>0){
          farmState.seeds[crop.id]--;farmState.selectedCrop=crop.id;const plantedAt=Date.now();
          if(pendingPlant.field){
            farmState.fieldCrops||=[];pendingPlant.fieldId="field-crop-"+plantedAt+"-"+Math.random().toString(36).slice(2,7);
            const fieldCrop={id:pendingPlant.fieldId,x:pendingPlant.x,y:pendingPlant.y,crop:crop.id,plantedAt,weatherCycleAt:plantedAt};
            if(crop.perennial)fieldCrop.fruitReadyAt=plantedAt+crop.growthMs*2;
            farmState.fieldCrops.push(fieldCrop);
          }else if(Number.isInteger(pendingPlant.plotIndex)&&pendingPlant.plotIndex>=0&&pendingPlant.plotIndex<farmState.plots.length&&farmState.clearedPlots[pendingPlant.plotIndex]&&!farmState.plots[pendingPlant.plotIndex]){
            farmState.plots[pendingPlant.plotIndex]=crop.perennial?{crop:crop.id,plantedAt,weatherCycleAt:plantedAt,fruitReadyAt:plantedAt+crop.growthMs*2}:{crop:crop.id,plantedAt,weatherCycleAt:plantedAt};
          }else{farmState.seeds[crop.id]++;won=false;resultWon=false;resultTitle=GAME_COPY[language].movesLossTitle;resultText=GAME_COPY[language].movesLossText;}
          if(won){
          FarmMissionState.record("match");FarmMissionState.record("plant");
          rewardXp=20;rewardXp=grantFarmXp(rewardXp);saveFarmState();
          resultTitle=GAME_COPY[language].plantWinTitle;resultText=GAME_COPY[language].plantWinText.replace("{crop}",cropName(crop.id));
          }
        }else{
          won=false;resultWon=false;resultTitle=GAME_COPY[language].movesLossTitle;resultText=GAME_COPY[language].movesLossText;
        }
      }else if(gameMode==="harvest"&&pendingHarvest?.batch){
        const batch=pendingHarvest.batch;
        const result=won&&missionComplete()?putBatchHarvest(batch.entries):null;
        if(result){
          resultTitle=FarmBatchHarvest.text("done",language);resultText=batchHarvestMessage(result);
          FarmMissionState.record("match");rewardXp=20+6*(Object.keys(batch.goals).length-1);rewardXp=grantFarmXp(rewardXp);saveFarmState();
        }else{
          const hadWin=won;won=false;resultWon=false;
          resultTitle=reason==="bug"?GAME_COPY[language].bugLossTitle:GAME_COPY[language].movesLossTitle;
          resultText=reason==="bug"?GAME_COPY[language].bugLossText:hadWin?FarmBatchHarvest.text("changed",language):GAME_COPY[language].movesLossText;
        }
      }else if(gameMode==="harvest"){
        const crop=CROP_BY_ID[pendingHarvest?.crop]||CROP_BY_ID[activeCropId];
        const target=won&&crop?getHarvestTarget(pendingHarvest,crop.id):null;
        if(target&&farmHarvestHasRoom(crop,target.list[target.index])){
          const base=crop.minHarvest+Math.floor(Math.random()*(crop.maxHarvest-crop.minHarvest+1));
          const {production}=FarmWeather.growth(target.list[target.index],crop);
          const quantity=farmCropSkillHarvestQuantity(base,production);
          const harvest=storeHarvest(target,crop,quantity);
          harvestedCount=harvest.count;FarmMissionState.record("match");rewardXp=20;rewardXp=grantFarmXp(rewardXp);saveFarmState();
          resultTitle=GAME_COPY[language].harvestWinTitle;
          const message=harvest.left?houseText("left",{count:harvest.left})
            :(crop.perennial?GAME_COPY[language].harvestWinText:GAME_COPY[language].vegHarvestWinText).replace("{crop}",cropName(crop.id));
          resultText=quantity===0?farmWeatherText("noYield"):message+" · +"+harvestedCount+" "+(language==="en"?(harvestedCount===1?"item in inventory":"items in inventory"):language==="zh"?"个已存入背包":harvestedCount===1?"unidade no inventário":"unidades no inventário");
          if(harvest.gold)resultText+=" · "+farmGoldText("found");
          if(production<1&&quantity>0){
            const impact=farmWeatherText("yieldImpact").replace("{n}",String(Math.round((1-production)*100)));
            resultText+=" · "+impact;
          }
        }else{
          won=false;resultWon=false;
          resultTitle=reason==="bug"?GAME_COPY[language].bugLossTitle:GAME_COPY[language].movesLossTitle;
          resultText=target?houseText("full"):(reason==="bug"?GAME_COPY[language].bugLossText:GAME_COPY[language].movesLossText);
        }
      }
      farmReward=won&&!isPreparationPuzzle()&&!pendingHarvest?.batch?{mode:gameMode,index:gameMode==="cleanup"?pendingPlotClean:gameMode==="plant"?pendingPlant?.plotIndex:pendingHarvest?.plotIndex,fieldId:gameMode==="plant"?pendingPlant?.fieldId:gameMode==="harvest"?pendingHarvest?.fieldId:null,count:harvestedCount,crop:activeCropId}:null;
      const rewardEl=document.getElementById("resultRewards");rewardEl.hidden=!won||isPreparationPuzzle();
      rewardEl.replaceChildren();
      if(won&&!isPreparationPuzzle()){
        if(rewardCoins){
          const coins=document.createElement("span");coins.innerHTML=farmSprite("coin","farm-ui-sprite inline-ui-sprite");
          coins.append(" + "+farmQuantity(rewardCoins));coins.setAttribute("aria-label",(SEED_MENU_COPY[language]||SEED_MENU_COPY["pt-BR"]).coins+": "+rewardCoins);rewardEl.append(coins);
        }
        const xp=document.createElement("span");xp.textContent="+ "+farmQuantity(rewardXp)+" XP";rewardEl.append(xp);
      }
      const resultArt=document.getElementById("resultArt");
      if(gameMode==="cook"&&(won||reason==="slop")){
        const art=document.createElement("img");art.src=tileSpriteUri({type:won?"cook-dish":"cook-slop"});art.alt="";art.style.cssText="width:100%;height:100%;object-fit:contain";resultArt.replaceChildren(art);
      }else if(poultry&&(won||reason==="poultry-danger")){
        const art=document.createElement("img");art.src=tileSpriteUri({type:won?poultry.kinds[0]:poultry.danger});art.alt="";art.style.cssText="width:100%;height:100%;object-fit:contain";resultArt.replaceChildren(art);
      }else resultArt.innerHTML=farmSprite(won?"star":reason==="bug"?"bug":"restart");
      document.getElementById("resultTitle").textContent=resultTitle||cleanupText(won?"winTitle":"loseTitle");
      document.getElementById("resultText").textContent=resultText||(!won&&gameMode==="cleanup"&&pendingCleanupDebris?directCleanupText("lost"):cleanupText(won?"winText":"loseText"));
      document.getElementById("playAgain").textContent=won?(gameMode==="cook"?cookingMatchText("back"):poultry?poultry.copy("back"):gameMode==="cleanup"?(pendingCleanupDebris?directCleanupText("farm"):pendingPlotClean!==null?GAME_COPY[language].continue:(farmState.phase>CLEANUP_PHASES?MOBILE_COPY[language].shop:MOBILE_COPY[language].nextPhase)):GAME_COPY[language].continue):(gameMode==="cleanup"?t("retry"):GAME_COPY[language].retry);
      setStatus(won?"goalReached":"outOfMoves");
      document.getElementById("closeResult").hidden=won;
      if(gameMode==="cook"&&pendingCook?.source==="stove")document.getElementById("goFarmLabel").textContent=cookingMatchText("back");
      if(won&&!(gameMode==="cook"&&pendingCook?.source==="stove")){document.body.classList.add("farm-view");puzzleScreen.classList.add("screen-hidden");farmScreen.classList.remove("screen-hidden");updateFarmScreen();
      if(farmReward){
        const reward=farmReward;farmReward=null;
        const plot=reward.fieldId?document.querySelector('.farm-field-crop[data-field-crop-id="'+CSS.escape(reward.fieldId)+'"]'):document.querySelector('.plant-plot[data-index="'+reward.index+'"]');
        if(plot){
          const plant=plot.querySelector(".plot-crop-art:not([hidden]),.farm-field-crop-art");
          if(reward.mode==="plant"&&plant)plant.animate([{transform:"scale(.15)",opacity:0},{transform:"scale(1.1)",opacity:1},{transform:"scale(1)"}],650);
          if(reward.mode==="cleanup"){
            const pile=document.createElement("img");pile.src=EXTRA_SPRITES["trash-pile"];pile.alt="";
            pile.style.cssText="position:absolute;left:17%;top:25%;width:66%;height:45%;object-fit:contain;pointer-events:none";
            plot.append(pile);pile.animate([{opacity:1},{opacity:0,transform:"scale(.6)"}],550).onfinish=()=>pile.remove();
          }
          plot.animate([{outline:"3px solid gold"},{outline:"0 solid transparent"}],1000);
          for(let i=0;i<reward.count;i++)flySprite(plot,document.getElementById("farmInventoryButton"),cropRasterSprite(reward.crop,"produce"),i*45);
        }
      }
    }
      syncPostCollectionActions();
    }
    const farmScreen=document.getElementById("farmScreen"),puzzleScreen=document.getElementById("puzzleScreen");
    
