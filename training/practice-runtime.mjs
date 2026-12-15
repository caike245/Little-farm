import {mountPracticeFocus} from "./practice-focus.mjs?v=es-ja-1";
import {mountFarmVisits} from "../src/farm-visits.mjs?v=wool-1";
import {exportVisit} from "../src/farm-visit-scene.mjs?v=wool-1";
import {mountFarmPlayerName} from "../src/farm-player-name.mjs?v=1";
import "../src/farm-missions-panel.mjs?v=es-ja-1";
import {tutorialActionIds,tutorialChapterIds} from "./practice-curriculum.mjs?v=es-ja-1";

// Only a new stove batch, followed by its successful collection, clears this lesson.
function practiceStoveGoal(startJob,startTotal,batchSize){
 let started=false;
 return (job,cookedTotal)=>{
   if(job&&job!==startJob)started=true;
   return started&&!job&&cookedTotal-startTotal>=batchSize;
 };
}
if(window.LittleFarmPracticeSession&&window.origin==="null"){
 const chapter=document.documentElement.dataset.practiceChapter;
 const key=document.documentElement.dataset.practiceKey;
 const send=(outcome,action)=>parent.postMessage({type:"littlefarm-training",key,outcome,action},"*");
 const world=window.LittleFarmWorld;
 // The real editor chooses safe, non-overlapping locations for demo buildings.
 const buildings={
   animals:["coop","mill","incubator","barn","sheepfold"],fishing:["wormFarm"],textiles:["sheepfold"],
   ellie:["campfire","wormFarm","mill"],free:["campfire","coop","barn","incubator","sheepfold","mill","wormFarm"]
 };
 for(const kind of buildings[chapter]||[]){
   const reservation=kind==="campfire"?world.reserveCampfire():world.reservePoultryBuilding(kind);
   if(reservation){reservation.apply();reservation.refresh();}
 }
 const initial=structuredClone(farmState),stock=(kind,id)=>inventoryStock(kind,id);
 const cookedTotal=()=>Number(farmState.missions.totals.cookAny||0);
 let stoveCheck=null;
 if(chapter==="town")window.LittleFarmMissions.record("earn",1000000);
 const dummyNames=({"pt-BR":["Dona Rosa","Seu Bento"],en:["Rosie","Ben"],es:["Doña Rosa","Don Benito"],ja:["ローザ","ベント"],zh:["罗莎","本托"]})[language]||["Rosie","Ben"];
 const demo=Object.freeze({
  rank:async field=>dummyNames.map((name,i)=>({id:"demo-"+i,name,score:(i+1)*({xp:1500,coins:1800,bestCombo:3,missionsCompleted:5}[field]||1)})),
  read:async id=>{
    if(!/^demo-[01]$/.test(id))return null;
    const sample=JSON.parse(exportVisit());sample.house[2]=id.endsWith("0")?2:6;return JSON.stringify(sample);
  }
 });
 mountFarmVisits({access:()=>demo,enabled:true});
 mountFarmPlayerName(document.getElementById("farmAccountSettings"),()=>true).refresh();
 const ranking=document.getElementById("farmRankingButton");ranking.disabled=false;
 // The only exit from the practice Tutorial tab returns to the parent course picker.
 window.LittleFarmPracticeMenu=()=>send("menu");
 const checks={
  clean:()=>farmState.phase>CLEANUP_PHASES,
  seed:()=>farmState.seeds.carrot>initial.seeds.carrot,
  plant:()=>farmState.plots.some(Boolean),
  harvest:()=>stock("produce","carrot")>initial.harvestInventory.carrot,
  inside:()=>document.body.classList.contains("farm-interior-view"),
  batch:()=>["carrot","strawberry"].some(k=>stock("produce",k)>initial.harvestInventory[k]),
  sell:()=>Object.entries(farmState.harvestInventory).some(([kind,n])=>n<initial.harvestInventory[kind]),
  edit:()=>!!farmState.missions.totals.decorate,
  land:()=>farmState.landPlots.length>initial.landPlots.length,
  fire:()=>world.hasCampfire(),
  cook:()=>cookedTotal()>Number(initial.missions.totals.cookAny||0),
  stove:()=>stoveCheck?.(farmState.stove.job,cookedTotal()),
  mill:()=>stock("feed")>0||stock("flour")>0||stock("sugar")>0,
  feed:()=>farmState.poultry.flock.some(n=>n>0),
  eggs:()=>stock("egg")>(initial.poultry.items.egg||0),
  incubate:()=>farmState.poultry.incubation.length>0||farmState.poultry.flock.length>initial.poultry.flock.length,
  store:()=>Object.keys(farmState.poultry.stored||{}).length>0,
  worm:()=>stock("worm")>0,
  fish:()=>["traira","tilapia","tuna","salmon"].some(k=>stock("fish",k)>0)||!!(gameMode==="fish"&&finished&&resultWon),
  wool:()=>stock("thread","thread-white")>(initial.poultry.items?.["thread-white"]||0),
  dye:()=>Object.entries(farmState.poultry.items).some(([k,n])=>k.startsWith("thread-")&&k!=="thread-white"&&n>(initial.poultry.items[k]||0)),
  sew:()=>farmState.poultry.wardrobe?.outfits?.length>0,
  wear:()=>!!farmState.poultry.wardrobe?.equipped,
  arrange:()=>farmState.poultry.wardrobe?.wardrobe?.position!==initial.poultry.wardrobe?.wardrobe?.position,
  bed:()=>!!farmState.poultry.bed?.morningAt,
  diary:()=>document.getElementById("farmEllieDialog")?.open,
  ellieSkill:()=>!!farmState.ellieCooking?.unlocked,
  skill:()=>Object.values(farmState.skills||{}).some(n=>n>0)||Object.keys(farmState.skillNodeLevels||{}).length>0,
  skillUpgrade:()=>[...farmSkillMap().values()].some(node=>node.nodeLevel>1),
  mission:()=>Number(farmState.missions.completedCount||0)>Number(initial.missions.completedCount||0),
  rank:()=>document.querySelector("#farmVisitsDialog[open][data-mode=visit]"),
  name:()=>farmState.playerName!==initial.playerName
 };
 const focus=chapter==="free"?null:mountPracticeFocus({send,locale:language});
 if(focus)window.LittleFarmPracticeAllowsSwap=focus.allowSwap;
 let target=null,reported=false;
 function update(){
   if(!target||reported||!Object.hasOwn(checks,target))return;
   const covered=!document.getElementById("puzzleScreen").classList.contains("screen-hidden")||document.querySelector("#overlay.show");
   if(covered&&target!=="stove")return;
   try{
     if(!checks[target]()||covered)return;
     reported=true;focus?.complete();send("action",target);
   }catch(_){/* Any malformed or unavailable practice state can still be skipped. */}
 }
 window.addEventListener("message",event=>{
    const message=event.data;
    if(event.source!==parent||message?.type!=="littlefarm-practice-step"||message.key!==key||(message.action!==null&&!tutorialActionIds.includes(message.action)))return;
    if(message.discard&&(!document.getElementById("puzzleScreen").classList.contains("screen-hidden")||document.querySelector("#overlay.show")))returnToFarm();
    target=message.action;reported=false;
    stoveCheck=target==="stove"?practiceStoveGoal(farmState.stove.job,cookedTotal(),HOUSE_STOVE_BATCH):null;
    focus?.step(target??"reading");
    if(target==="clean"&&farmState.phase<=CLEANUP_PHASES)world.focusCleanup?.();
    update();
 });
 window.setInterval(update,200);
 if(tutorialChapterIds.includes(chapter))send("ready");
}
