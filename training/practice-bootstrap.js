/* Runs before the production scripts in the opaque iframe only. Never reads real storage. */
(()=>{
  if(window.parent===window||window.origin!=="null")return;
  const {practiceChapter:chapter,practiceLocale:locale}=document.documentElement.dataset;
  const bytes=new Map(),storage=Object.freeze({
    getItem:key=>bytes.get(String(key))??null,
    setItem:(key,value)=>bytes.set(String(key),String(value)),
    removeItem:key=>bytes.delete(String(key)),
    clear:()=>bytes.clear()
  });
  Object.defineProperty(window,"localStorage",{configurable:false,value:storage});
  window.LittleFarmPracticeClock=true;
  window.LittleFarmPracticeSession=true;
  window.LittleFarmProfileUid="demo-training";
  window.LittleFarmCanPlay=()=>true;
  window.LittleFarmCanAutomate=()=>true;
  document.addEventListener("DOMContentLoaded",()=>{if(typeof musicEnabled!=="undefined")musicEnabled=false;},{once:true});
  storage.setItem("littleFarmLanguage",locale);
  const today=Date.now(),ripe=crop=>({crop,plantedAt:today-7200000});
  const progress={schemaVersion:14,phase:6,houseLevel:7,coins:250000,xp:300000,
    debrisRemaining:{stone:0,branch:0,grass:0,bottle:0,can:0,snack:0,shoe:0,directVersion:2},missions:{tutorial:"done"},
    seeds:{carrot:3,tomato:3,strawberry:3,corn:3,wheat:3,hay:3,"wood-tree":3},
    plots:[null],clearedPlots:[true],landSides:{east:1,south:1},
    wood:20,poultry:{},harvestInventory:{carrot:16,potato:16,strawberry:12,corn:12,wheat:12,hay:12,sugarcane:12}};
  if(chapter==="basic")Object.assign(progress,{phase:5,houseLevel:0,coins:180,xp:0,wood:0,seeds:{},
    landSides:{},plots:[null],clearedPlots:[false],harvestInventory:{},debrisRemaining:{...progress.debrisRemaining,stone:1}});
  if(chapter==="harvest"||chapter==="free"){
    progress.plots=[ripe("carrot"),ripe("strawberry"),{crop:"wood-tree",plantedAt:today+1200}];
    progress.clearedPlots=[true,true,true];
  }
  if(["cooking","home","free"].includes(chapter)){
    progress.stove={purchased:true,position:12,layoutVersion:2};
    if(chapter==="cooking")progress.goldenInventory={"wood:":2,"crop:carrot":2};
  }
  if(["animals","free"].includes(chapter))
    Object.assign(progress.poultry,{flock:[0,0],cows:[{readyAt:0,amount:0}],sheep:[{readyAt:0,amount:0}],items:{egg:2,milk:2,feed:0}});
  if(["textiles","free"].includes(chapter)){
    Object.assign(progress.poultry,{textile:{loom:{purchased:true,position:30},basin:{purchased:true,position:32}},
      wardrobe:{sewing:{purchased:true,position:50},wardrobe:{purchased:true,position:8},ellieSewing:true},
      items:{wool:10,"thread-white":2,"thread-blue":2},sheep:[{readyAt:0,amount:0}]});
  }
  if(["fishing","home","free"].includes(chapter)){
    progress.poultry.bed={purchased:true,position:28};
    if(chapter==="fishing")progress.poultry.bed.clear=[today];
  }
  if(chapter==="home")progress.poultry.wardrobe={wardrobe:{purchased:true,position:48},sewing:{purchased:true,position:56}};
  if(chapter==="town")progress.playerName=({en:"Practice farmer",es:"Granjero de práctica",ja:"練習中の農家",zh:"练习农夫"})[locale]||"Fazendeiro de treino";
  storage.setItem("littleFarmProgressV2",JSON.stringify(progress));
})();
