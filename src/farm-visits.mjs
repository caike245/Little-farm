import {createVisitCheckpoint} from "./farm-visit-sync.mjs?v=1";
import {DAY_MS,rankingCutoff} from "./farm-daily-ranking.mjs?v=1";
import {mountVisitHarvest} from "./farm-visit-harvest.mjs?v=friend-harvest-match-1";
import {exportVisit,mountVisitScene,parseVisit} from "./farm-visit-scene.mjs?v=crop-balloons-1";
const copy={
  "pt-BR":{rank:"Ranking",guest:"Entre para abrir o ranking.",close:"Fechar",loading:"Carregando…",error:"Não foi possível carregar. Tente de novo quando estiver online.",disabled:"Aguardando a ativação das regras de acesso.",missing:"Esta fazenda ainda não foi sincronizada.",view:"Somente leitura",name:"Fazenda",level:"Nível",coins:"Moedas",combo:"Maior combo",noCombo:"Ainda não há combos registrados.",missions:"Missões",missionsRule:"Cada missão diária ou da conta com recompensa resgatada vale 1 ponto.",noMissions:"Ainda não há missões resgatadas no ranking.",casual:"Ranking casual, sem prêmios.",rollover:"Atualizado todos os dias às 21h (horário de Brasília).",noRank:"Ainda não há pontuações.",open:"Visitar fazenda de {name}",farm:"Fazenda de {name}",back:"Voltar ao ranking",camera:"Arraste para explorar e use dois dedos para aproximar.",in:"Aproximar",out:"Afastar",center:"Ir para a casa"},
  en:{rank:"Ranking",guest:"Sign in to open the ranking.",close:"Close",loading:"Loading…",error:"Could not load this. Try again when online.",disabled:"Waiting for access rules to be enabled.",missing:"This farm has not been synced yet.",view:"Read only",name:"Farm",level:"Level",coins:"Coins",combo:"Best combo",noCombo:"No combos recorded yet.",missions:"Missions",missionsRule:"Each claimed daily or account mission is worth one point.",noMissions:"No claimed missions in the ranking yet.",casual:"Casual leaderboard, without prizes.",rollover:"Updated daily at 9 p.m. Brasília time.",noRank:"No scores yet.",open:"Visit {name}’s farm",farm:"{name}’s farm",back:"Back to ranking",camera:"Drag to explore and pinch to zoom.",in:"Zoom in",out:"Zoom out",center:"Go to house"},
  zh:{rank:"排行榜",guest:"请登录以查看排行榜。",close:"关闭",loading:"加载中…",error:"无法加载，请联网重试。",disabled:"访问权限尚未启用。",missing:"该农场尚未同步。",view:"只读",name:"农场",level:"等级",coins:"金币",combo:"最高连击",noCombo:"暂无连击记录。",missions:"任务",missionsRule:"每领取一个日常或账号任务奖励，获得一分。",noMissions:"排行榜还没有已领取奖励的任务。",casual:"休闲排行榜，不设奖励。",rollover:"每日巴西利亚时间 21:00 更新。",noRank:"暂无排名。",open:"拜访 {name} 的农场",farm:"{name} 的农场",back:"返回排行榜",camera:"拖动以探索，双指缩放。",in:"放大",out:"缩小",center:"回到房屋"}
};
copy.es={"rank":"Clasificación","guest":"Inicia sesión para ver la clasificación.","close":"Cerrar","loading":"Cargando.","error":"No se pudo cargar. Vuelve a intentarlo cuando tengas conexión.","disabled":"La clasificación aún no está disponible.","missing":"Esta granja aún no se ha sincronizado.","view":"Solo lectura","name":"Granja","level":"Nivel","coins":"Monedas","combo":"Mejor combo","noCombo":"Todavía no hay combos.","missions":"Misiones","missionsRule":"Cada recompensa de misión diaria o de cuenta reclamada vale 1 punto.","noMissions":"Todavía no hay misiones reclamadas.","casual":"Clasificación casual, sin premios.","rollover":"Se actualiza todos los días a las 21:00 (hora de Brasilia).","noRank":"Todavía no hay puntuaciones.","open":"Visitar la granja de {name}","farm":"Granja de {name}","back":"Volver a la clasificación","camera":"Arrastra para explorar y usa dos dedos para acercar.","in":"Acercar","out":"Alejar","center":"Ir a la casa"};
copy.ja={"rank":"ランキング","guest":"ランキングを見るにはログインしてください。","close":"閉じる","loading":"読み込み中。","error":"読み込めませんでした。接続を確認してもう一度お試しください。","disabled":"ランキングはまだ利用できません。","missing":"この農場はまだ同期されていません。","view":"閲覧のみ","name":"農場","level":"レベル","coins":"コイン","combo":"最高コンボ","noCombo":"まだコンボ記録はありません。","missions":"ミッション","missionsRule":"受け取ったデイリーまたはアカウントミッション報酬1件につき1ポイントです。","noMissions":"まだ報酬受け取りの記録はありません。","casual":"賞品のないカジュアルランキングです。","rollover":"毎日ブラジリア時間21時に更新されます。","noRank":"まだスコアはありません。","open":"{name}の農場を訪問","farm":"{name}の農場","back":"ランキングに戻る","camera":"ドラッグで移動、ピンチで拡大・縮小。","in":"拡大","out":"縮小","center":"家へ移動"};
const t=k=>(copy[language]||copy["pt-BR"])[k];
const add=(parent,tag,cls)=>{const el=document.createElement(tag);if(cls)el.className=cls;parent.append(el);return el;};
const btn=(parent,key,fn)=>{const el=add(parent,"button");el.type="button";el.textContent=t(key);if(fn)el.addEventListener("click",fn);return el;};
const capped=n=>Math.min(Number.MAX_SAFE_INTEGER,Math.max(0,Math.trunc(Number(n)||0)));
const EYE='<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M2.5 12s3.7-5.8 9.5-5.8 9.5 5.8 9.5 5.8-3.7 5.8-9.5 5.8S2.5 12 2.5 12Z" fill="#fff2ca" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="12" r="3.15" fill="#678359" stroke="currentColor" stroke-width="1.15"/><circle cx="11.25" cy="10.9" r="1" fill="#fff7d9"/></svg>';
export function mountFarmVisits({access,enabled,helpAccess,helpAllowed=()=>false}){
  const rankTab=document.getElementById("farmRankingButton");
  const dialog=add(document.body,"dialog","farm-visits-dialog");
  dialog.id="farmVisitsDialog";dialog.setAttribute("aria-labelledby","farmVisitsTitle");
  const panel=add(dialog,"section","seed-shop-card farm-visits-panel");
  const header=add(panel,"header","seed-shop-head");
  const crest=add(header,"img","farm-ui-sprite panel-title-sprite");crest.alt="";
  const h=add(header,"h2");h.id="farmVisitsTitle";
  const close=add(header,"button","seed-shop-close");close.type="button";close.innerHTML=farmSprite("close");close.autofocus=true;
  const nav=add(panel,"div","shop-tabs farm-rank-tabs"),status=add(panel,"p","seed-inventory farm-visits-status");
  status.setAttribute("role","status");
  const schedule=add(panel,"p","seed-inventory farm-visits-status");
  const body=add(panel,"div","farm-visits-body");

  const visit=add(dialog,"section","farm-visit-screen");visit.hidden=true;
  const viewport=add(visit,"div","farm-visit-viewport");viewport.tabIndex=0;viewport.setAttribute("role","region");
  const canvas=add(viewport,"canvas","farm-visit-map");canvas.setAttribute("aria-hidden","true");
  const bar=add(visit,"header","farm-visit-header");
  const back=btn(bar,"back",()=>backToRank());back.className="farm-visit-back";back.innerHTML=farmSprite("back");
  const heading=add(bar,"div","farm-visit-heading");
  const visitorTitle=add(heading,"h2");visitorTitle.id="farmVisitorTitle";
  const readOnly=add(heading,"span","farm-visit-readonly");
  const visitStatus=add(visit,"p","farm-visit-status");visitStatus.setAttribute("role","status");
  const camera=add(visit,"div","farm-visit-camera");
  const controls={out:btn(camera,"out"),center:btn(camera,"center"),in:btn(camera,"in")};
  for(const [key,icon] of [["out","minus"],["center","home"],["in","plus"]])controls[key].innerHTML=farmSprite(icon);

  let generation=0,api=null,rankCache=new Map(),lastEye=null,friendReturn=null,destroyScene=null,destroyHelp=null,rollTimer=0,activeField="level";
  let suspension=null;
  const err=e=>t(e?.code==="permission-denied"?"disabled":"error");
  function stopScene(){destroyHelp?.();destroyHelp=null;destroyScene?.();destroyScene=null;}
  function reset(){
    const paused=!!suspension;suspension=null;
    clearTimeout(rollTimer);generation++;stopScene();
    if(paused)window.cancelFarmFriendHarvestMatch?.();api=null;rankCache.clear();lastEye=null;friendReturn=null;
    rankTab.setAttribute("aria-expanded","false");
    delete dialog.dataset.mode;
    dialog.setAttribute("aria-labelledby",h.id);
    visit.hidden=true;panel.hidden=false;
    nav.replaceChildren();body.replaceChildren();status.textContent="";
  }
  function refresh(){if(dialog.open)dialog.close();reset();}
  const current=(g,mode)=>dialog.open&&g===generation&&dialog.dataset.mode===mode&&api===access();
  close.addEventListener("click",refresh);
  dialog.addEventListener("click",event=>{if(event.target===dialog&&dialog.dataset.mode==="rank")refresh();});
  dialog.addEventListener("cancel",event=>{
    event.preventDefault();
    if(dialog.dataset.mode==="visit")backToRank();else refresh();
  });
  dialog.addEventListener("close",()=>{
    if(dialog.open||suspension)return;
    reset();window.dispatchEvent(new Event("littlefarm-more-visibility"));
    document.getElementById("farmMoreButton")?.focus({preventScroll:true});
  });
  document.getElementById("languageSelect").addEventListener("change",refresh);
  if(enabled){
    rankTab.disabled=false;rankTab.removeAttribute("aria-disabled");
    rankTab.setAttribute("aria-haspopup","dialog");
    rankTab.setAttribute("aria-controls",dialog.id);rankTab.setAttribute("aria-expanded","false");
    rankTab.addEventListener("click",()=>open());
    window.addEventListener("littlefarm-ellie-wealth",()=>open("coins"));
  }
  function open(initialField="level"){
    if(dialog.open)return;
    closeOtherMenus();closeFarmMore();
    api=access();h.textContent=t("rank");schedule.textContent=t("rollover");dialog.dataset.mode="rank";
    crest.src=farmSpriteData.ranking;close.setAttribute("aria-label",t("close"));
    dialog.showModal();rankTab.setAttribute("aria-expanded","true");
    window.dispatchEvent(new Event("littlefarm-more-visibility"));
    if(!enabled){status.textContent=t("disabled");return;}
    if(!api){status.textContent=t("guest");return;}
    for(const [key,label,icon] of [["level","level","star"],["coins","coins","coin"],["bestCombo","combo","ranking"],["missionsCompleted","missions","edit"]]){
      const button=btn(nav,label,()=>void rank(key));button.className="shop-tab";button.dataset.field=key;
      button.innerHTML=farmSprite(icon);
      add(button,"span").textContent=t(label);
    }
    void rank(initialField);
  }
  function backToRank(){
    if(!dialog.open||dialog.dataset.mode!=="visit")return;
    if(friendReturn){
      const restore=friendReturn;friendReturn=null;
      dialog.close();reset();
      // Allow dialog close/focus handling to finish before reopening the friend list.
      setTimeout(restore,0);
      return;
    }
    generation++;stopScene();
    visit.hidden=true;panel.hidden=false;dialog.dataset.mode="rank";
    dialog.setAttribute("aria-labelledby",h.id);
    (lastEye||close).focus({preventScroll:true});lastEye=null;
    if(!rankCache.has(rankingCutoff()+":"+activeField))void rank(activeField);
  }
  function startHelpMatch(crop,complete){
    if(!dialog.open||dialog.dataset.mode!=="visit"||suspension||!helpAllowed())return false;
    const token={generation,api};suspension=token;dialog.close();
    const restore=()=>{
      if(suspension!==token||token.generation!==generation||token.api!==access())return false;
      suspension=null;dialog.showModal();
      window.dispatchEvent(new Event("littlefarm-more-visibility"));
      return true;
    };
    const started=window.startFarmFriendHarvestMatch?.(crop,(won,reason,returnToVisit)=>{
      if(returnToVisit&&restore())void complete(won,reason);
      else if(suspension===token)reset();
    });
    if(!started)restore();
    return started===true;
  }
  async function view(row,eye,name,external=false){
    if(!dialog.open||(!external&&dialog.dataset.mode!=="rank")||!api||api!==access())return;
    const g=++generation;
    lastEye=eye;panel.hidden=true;visit.hidden=false;dialog.dataset.mode="visit";
    dialog.setAttribute("aria-labelledby",visitorTitle.id);
    visitorTitle.textContent=t("farm").replace("{name}",()=>name);
    readOnly.textContent=t("view");
    const backLabel=external?externalBack():t("back");back.setAttribute("aria-label",backLabel);back.title=backLabel;
    viewport.setAttribute("aria-label",t("camera"));
    for(const key of Object.keys(controls)){controls[key].setAttribute("aria-label",t(key));controls[key].title=t(key);}
    visitStatus.hidden=false;visitStatus.textContent=t("loading");camera.hidden=true;
    back.focus({preventScroll:true});
    try{
      const raw=await api.read(row.id);if(!current(g,"visit"))return;
      if(!raw){visitStatus.textContent=t("missing");return;}
      if(external&&row.social===true&&helpAccess&&helpAllowed())destroyHelp=mountVisitHarvest(viewport,row.id,parseVisit(raw).help,helpAccess,startHelpMatch,()=>current(g,"visit")&&helpAllowed());
      try{destroyScene=mountVisitScene(viewport,canvas,raw,controls,destroyHelp?.position);}
      catch(e){stopScene();throw e;}
      visitStatus.hidden=true;camera.hidden=false;
    }catch(e){if(current(g,"visit"))visitStatus.textContent=err(e);}
  }
  let externalBack=()=>t("close");
  function openFriend({uid,name,social=false},onBack,backLabel){
    if(!enabled||dialog.open||!access()?.read)return false;
    closeOtherMenus();closeFarmMore();
    api=access();friendReturn=onBack;externalBack=backLabel;
    dialog.showModal();
    window.dispatchEvent(new Event("littlefarm-more-visibility"));
    void view({id:uid,social},null,name,true);
    return true;
  }
  async function rank(field){
    activeField=field;
    clearTimeout(rollTimer);
    const cutoff=rankingCutoff();
    rollTimer=setTimeout(()=>{rankCache.clear();if(dialog.open&&dialog.dataset.mode==="rank")void rank(activeField);},
      Math.max(1,cutoff+DAY_MS-Date.now()+1000));
    const g=++generation;body.replaceChildren();status.textContent=t("loading");
    for(const button of nav.children){
      const selected=button.dataset.field===field;
      button.setAttribute("aria-pressed",String(selected));button.classList.toggle("active",selected);
    }
    const missions=field==="missionsCompleted";
    schedule.textContent=t("rollover")+(missions?" "+t("missionsRule"):"");
    panel.scrollTop=0;
    try{
      const key=cutoff+":"+field;
      const found=rankCache.get(key)||await api.rank(field==="level"?"xp":field);if(!current(g,"rank"))return;
      rankCache.set(key,found);status.textContent=t(found.length?"casual":missions?"noMissions":field==="bestCombo"?"noCombo":"noRank");
      if(!found.length)return;
      const rows=add(body,"ol","farm-rank-rows");rows.setAttribute("role","list");
      const format=new Intl.NumberFormat(language);
      for(const [index,row] of found.entries()){
        const li=add(rows,"li","farm-rank-row");
        add(li,"span","farm-rank-position").textContent=String(index+1);
        const name=String(row.name||t("name")).slice(0,28);
        add(li,"span","farm-rank-name").textContent=name;
        if(typeof api.read==="function"){
          const eye=btn(li,"open",()=>void view(row,eye,name));eye.className="farm-rank-eye";
          eye.innerHTML=EYE;eye.setAttribute("aria-label",t("open").replace("{name}",()=>name));eye.title=eye.getAttribute("aria-label");
        }else add(li,"span").setAttribute("aria-hidden","true");
        const score=format.format(field==="level"?levelFromXp(capped(row.score)):capped(row.score));
        add(li,"b").textContent=field==="bestCombo"?"×"+score:score;
      }
    }catch(e){if(current(g,"rank"))status.textContent=err(e);}
  }
  const checkpoint=createVisitCheckpoint(),inflight=new Set(),again=new Map(),denied=new Set();
  async function publish(uid,revision){
    const bound=access();if(!enabled||!bound||denied.has(uid)||!navigator.onLine)return;
    if(inflight.has(uid)){again.set(uid,revision);return;}
    let scene=null;try{scene=exportVisit();}catch(_){}
    if(!scene)return;
    const name=farmPublicName(uid);
    inflight.add(uid);
    try{
      const change=await checkpoint.compare(uid,revision,name,scene);
      if(!change||bound!==access())return;
      const {patch}=change;
      if(patch.directory||patch.scene)await bound.publish(uid,patch);
      if(bound===access())change.accept();
    }catch(e){if(e?.code==="permission-denied")denied.add(uid);}
    finally{
      inflight.delete(uid);
      const later=again.get(uid);again.delete(uid);
      if(later!==undefined&&bound===access())void publish(uid,later);
    }
  }
  async function noteSaved(uid,revision){
    // A private-only action can advance the cloud revision without changing
    // the public copy. Retain its verified checkpoint even on a quick reload.
    const bound=access();
    if(!enabled||!bound||!checkpoint.isWarm(uid)||inflight.has(uid))return;
    try{
      const change=await checkpoint.compare(uid,revision,farmPublicName(uid),exportVisit());
      if(bound===access()&&change&&!change.patch.directory&&!change.patch.scene)change.accept();
    }catch(_){}
  }
  return {refresh,publish,noteSaved,openFriend,resetPublication:()=>checkpoint.clear()};
}
