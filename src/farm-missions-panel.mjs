import {renderFarmTutorial} from "./farm-tutorial.mjs?v=1";

const text = {
  "pt-BR": {
    missions:"Missões",daily:"Diárias",account:"Da conta",tutorial:"Tutorial",close:"Fechar",
    sections:"Seções das missões",refresh:"Novas missões em {time}",dailyInfo:"Complete as metas e resgate suas recompensas.",
    accountInfo:"Estas metas são permanentes e ajudam a evoluir sua fazenda.",
    empty:"Nenhuma missão disponível.",offline:"Entre na sua conta para ver suas missões.",
    claim:"Resgatar",deliverAction:"Entregar {n}",claimed:"Resgatada",waiting:"Em andamento",working:"Resgatando…",
    deliverInfo:"A entrega retira {n} do seu inventário.",harvestInfo:"Só contam colheitas feitas enquanto esta missão estiver ativa.",
    earned:"Recompensa resgatada!",expired:"O dia virou. As novas missões já estão disponíveis.",save:"Não foi possível salvar. Nenhum item foi descontado.",error:"Não foi possível resgatar. Confira o progresso e tente novamente.",
    deliver:"Entregue {n} unid. de {crop}",harvest:"Colha {n} unid. de {crop}",earn:"Ganhe {n} moedas",
    match:"Vença {n} partidas de Combinar 3",matchOne:"Vença 1 partida de Combinar 3",clear:"Conclua {n} fases de limpeza",clearOne:"Conclua 1 fase de limpeza",
    seed:"Compre {n} pacotes de sementes",seedOne:"Compre 1 pacote de sementes",plant:"Plante {n} sementes",plantOne:"Plante 1 semente",harvestAny:"Colha {n} produtos",harvestAnyOne:"Colha 1 produto",
    level:"Alcance o nível {n}",expand:"Compre {n} expansões",expandOne:"Compre 1 expansão",house:"Reforme a casa {n} vezes",houseOne:"Reforme a casa 1 vez",decorate:"Salve {n} alterações no cenário",decorateOne:"Salve 1 alteração no cenário",
    progress:"{current} de {target}",reward:"Recompensa: {coins} moedas, {xp} XP."
  },
  en: {
    missions:"Missions",daily:"Daily",account:"Account",tutorial:"Tutorial",close:"Close",
    sections:"Mission sections",refresh:"New missions at {time}",dailyInfo:"Complete goals and claim your rewards.",
    accountInfo:"These permanent goals help you build up your farm.",
    empty:"No missions available.",offline:"Sign in to see your missions.",
    claim:"Claim",deliverAction:"Deliver {n}",claimed:"Claimed",waiting:"In progress",working:"Claiming…",
    deliverInfo:"Delivery uses {n} items from your inventory.",harvestInfo:"Only produce harvested while this mission is active counts.",
    earned:"Reward claimed!",expired:"A new day has started. New missions are now available.",save:"Could not save. No items were deducted.",error:"Could not claim the reward. Check your progress and try again.",
    deliver:"Deliver {n}: {crop}",harvest:"Harvest {n}: {crop}",earn:"Earn {n} coins",
    match:"Win {n} Match-3 games",matchOne:"Win 1 Match-3 game",clear:"Complete {n} cleanup stages",clearOne:"Complete 1 cleanup stage",
    seed:"Buy {n} seed packs",seedOne:"Buy 1 seed pack",plant:"Plant {n} seeds",plantOne:"Plant 1 seed",harvestAny:"Harvest {n} produce",
    level:"Reach level {n}",expand:"Buy {n} expansions",expandOne:"Buy 1 expansion",house:"Upgrade your home {n} times",houseOne:"Upgrade your home once",decorate:"Save {n} edits to your farm",decorateOne:"Save 1 edit to your farm",
    progress:"{current} of {target}",reward:"Reward: {coins} coins, {xp} XP."
  },
  zh: {
    missions:"任务",daily:"每日",account:"账号",tutorial:"教程",close:"关闭",
    sections:"任务分类",refresh:"新任务刷新时间：{time}",dailyInfo:"完成目标即可领取奖励。",
    accountInfo:"完成这些长期目标，让农场不断成长。",
    empty:"暂时没有可用任务。",offline:"请登录后查看任务。",
    claim:"领取",deliverAction:"交付 {n} 件",claimed:"已领取",waiting:"进行中",working:"正在领取…",
    deliverInfo:"交付会扣除库存中的 {n} 件物品。",harvestInfo:"仅统计本任务期间的收获。",
    earned:"已领取奖励！",expired:"新的一天开始了，新任务已更新。",save:"无法保存，物品未被扣除。",error:"暂时无法领取。请检查进度后重试。",
    deliver:"交付 {n} 个{crop}",harvest:"收获 {n} 个{crop}",earn:"赚取 {n} 金币",
    match:"赢得 {n} 局三消",clear:"完成 {n} 个清理关卡",
    seed:"购买 {n} 包种子",plant:"种植 {n} 颗种子",harvestAny:"收获 {n} 件农产品",
    level:"达到 {n} 级",expand:"购买 {n} 块扩展地",house:"升级房屋 {n} 次",decorate:"保存 {n} 次农场布置",
    progress:"{current} / {target}",reward:"奖励：{coins} 金币，{xp} 经验。"
  }
};

const kinds={deliver:"inventory",harvest:"crop",earn:"coin",match:"play",clear:"trash",seed:"seed",plant:"seed",harvestAny:"crop",level:"star",expand:"plus",house:"home",decorate:"edit"};
const sections={daily:"dice",account:"star",tutorial:"play"};
const lang=()=>typeof language!=="undefined"&&text[language]?language:"pt-BR";
const t=(key,values={})=>(text[lang()][key]||"").replace(/\{(\w+)\}/g,(_,name)=>values[name]??"");
const format=n=>new Intl.NumberFormat(lang()).format(n);
const uint=value=>{const n=Number(value);return Number.isFinite(n)?Math.max(0,Math.min(Number.MAX_SAFE_INTEGER,Math.trunc(n))):0;};
const add=(parent,tag,cls,value)=>{
  const el=document.createElement(tag);
  if(cls) el.className=cls;
  if(value!==undefined) el.textContent=value;
  parent.append(el);
  return el;
};
const icon=(parent,id,cls="farm-ui-sprite")=>{
  const src=typeof farmSpriteData!=="undefined"?farmSpriteData[id]:null;
  if(!src)return;
  const img=add(parent,"img",cls);img.src=src;img.alt="";img.draggable=false;img.setAttribute("aria-hidden","true");
};
const button=(parent,cls,label,fn)=>{
  const result=add(parent,"button",cls);result.type="button";if(label)result.textContent=label;
  result.addEventListener("click",fn);
  return result;
};
let mounted=null;

export function mountFarmMissions(){
  if(mounted)return mounted;
  const trigger=document.getElementById("farmMissionsButton");
  if(!trigger)return null;
  const dialog=add(document.body,"dialog","farm-visits-dialog farm-missions-dialog");
  dialog.id="farmMissionsDialog";dialog.setAttribute("aria-labelledby","farmMissionsTitle");
  const panel=add(dialog,"section","seed-shop-card farm-visits-panel farm-missions-panel");
  const header=add(panel,"header","seed-shop-head");
  icon(header,"check","farm-ui-sprite panel-title-sprite");
  const heading=add(header,"h2",null,t("missions"));heading.id="farmMissionsTitle";
  const dismiss=button(header,"seed-shop-close","",()=>close(initial?"skip":"close"));
  dismiss.autofocus=true;icon(dismiss,"close");
  const tabs=add(panel,"div","shop-tabs farm-rank-tabs farm-missions-tabs");
  tabs.setAttribute("role","tablist");
  const notice=add(panel,"p","farm-missions-notice");
  notice.setAttribute("role","status");
  const body=add(panel,"div","farm-missions-body");
  body.id="farmMissionsBody";
  const buttons=new Map();
  const pending=new Set();
  let selected="daily",initial=false,onDone=null,timer=0,outcome="close",queued=false,run=0,nudgeTimer=0;
  const canOpen=()=>typeof dialog.showModal==="function"&&navigator.onLine!==false&&!document.querySelector("#farmLoginGate[open]")&&
    (typeof window.LittleFarmCanPlay!=="function"||window.LittleFarmCanPlay());
  const afterClose=()=>{
    clearTimeout(timer);clearTimeout(nudgeTimer);timer=0;nudgeTimer=0;
    const done=onDone,result=outcome;
    ++run;
    onDone=null;initial=false;outcome="close";trigger.setAttribute("aria-expanded","false");notice.textContent="";
    body.replaceChildren();
    window.dispatchEvent(new CustomEvent("littlefarm-missions-visibility",{detail:{open:false}}));
    if(done)done(result);
  };
  const close=(reason="interrupted")=>{if(dialog.open){outcome=reason;dialog.close();}};
  dialog.addEventListener("close",afterClose);
  dialog.addEventListener("cancel",event=>{event.preventDefault();close(initial?"skip":"close");});
  dialog.addEventListener("click",event=>{if(event.target===dialog&&!initial)close("close");});
  trigger.setAttribute("aria-haspopup","dialog");
  trigger.setAttribute("aria-controls",dialog.id);
  trigger.setAttribute("aria-expanded","false");

  for(const [key,art] of Object.entries(sections)){
    const tab=button(tabs,"shop-tab","",()=>select(key));
    tab.id="farmMissionTab-"+key;tab.setAttribute("role","tab");tab.setAttribute("aria-controls",body.id);
    icon(tab,art);const label=add(tab,"span");
    buttons.set(key,{tab,label});
    tab.addEventListener("keydown",event=>{
      const keys=Object.keys(sections);let index=keys.indexOf(key);
      switch(event.key){
        case "ArrowRight": index=(index+1)%keys.length;break;
        case "ArrowLeft": index=(index+keys.length-1)%keys.length;break;
        case "Home": index=0;break;
        case "End": index=keys.length-1;break;
        default:return;
      }
      event.preventDefault();
      select(keys[index]);buttons.get(keys[index]).tab.focus();
    });
  }

  function localize(){
    heading.textContent=t(initial?"tutorial":"missions");
    dismiss.setAttribute("aria-label",t("close"));dismiss.title=t("close");
    tabs.setAttribute("aria-label",t("sections"));
    for(const [key,{tab,label}] of buttons){
      label.textContent=t(key);
      tab.tabIndex=selected===key?0:-1;
      tab.setAttribute("aria-selected",String(selected===key));
      tab.classList.toggle("active",selected===key);
    }
    const triggerLabel=trigger.querySelector("span");
    if(triggerLabel) triggerLabel.textContent=t("missions");
    trigger.setAttribute("aria-label",t("missions"));
    if(initial){
      body.removeAttribute("role");body.removeAttribute("aria-labelledby");
    }else{
      body.setAttribute("role","tabpanel");body.setAttribute("aria-labelledby",buttons.get(selected).tab.id);
    }
  }

  function select(key){
    selected=key;notice.textContent="";panel.scrollTop=0;draw();
  }

  function show(key,{initial:required=false,onDone:callback}={}){
    if(!canOpen()||dialog.open)return false;
    initial=required;onDone=typeof callback==="function"?callback:null;outcome="close";
    tabs.hidden=initial;
    // The explicit skip and finish controls own the first-run flow.
    dismiss.hidden=initial;
    if(typeof closeOtherMenus==="function")closeOtherMenus();
    select(key);
    dialog.showModal();trigger.setAttribute("aria-expanded","true");
    window.dispatchEvent(new CustomEvent("littlefarm-missions-visibility",{detail:{open:true}}));
    return true;
  }

  function message(key){
    clearTimeout(nudgeTimer);notice.textContent=t(key);
    nudgeTimer=setTimeout(()=>{notice.textContent="";},5000);
  }

  async function claim(goal){
    const api=window.LittleFarmMissions,version=run;
    if(!canOpen()||!api?.claim||pending.has(goal.id))return;
    pending.add(goal.id);draw();
    try{
      const result=await api.claim(goal.id);
      if(dialog.open&&version===run)message(result?.ok?"earned":(["expired","save"].includes(result?.reason)?result.reason:"error"));
    }catch(_){
      if(dialog.open&&version===run)message("error");
    }finally{
      pending.delete(goal.id);
      if(dialog.open&&version===run){draw();if(document.activeElement===document.body)buttons.get(selected)?.tab.focus();}
    }
  }

  function missionCard(parent,goal){
    const target=Math.max(1,uint(goal.target)), count=Math.min(target,uint(goal.progress));
    const n=format(target),crop=goal.crop?(typeof cropName==="function"?cropName(goal.crop,lang()):goal.crop):"";
    const title=t(target===1&&text[lang()][goal.kind+"One"]?goal.kind+"One":goal.kind,{n,crop});
    if(!title)return;
    const card=add(parent,"li","farm-mission-card");
    if(goal.claimed)card.dataset.state="claimed";
    else if(goal.ready)card.dataset.state="ready";
    const art=add(card,"div","farm-mission-art");
    icon(art,kinds[goal.kind]||"star");
    const summary=add(card,"div","farm-mission-summary");
    add(summary,"h3",null,title);
    if(goal.kind==="deliver"||goal.kind==="harvest"){
      add(summary,"p","farm-mission-description",t(goal.kind==="deliver"?"deliverInfo":"harvestInfo",{n}));
    }
    const progressRow=add(card,"div","farm-mission-progress");
    const progress=add(progressRow,"progress");progress.max=target;progress.value=goal.claimed?target:count;
    const value=t("progress",{current:format(progress.value),target:n});
    progress.setAttribute("aria-label",title);progress.setAttribute("aria-valuetext",value);
    add(progressRow,"span",null,value);
    const actions=add(card,"div","farm-mission-footer");
    const reward=add(actions,"div","farm-mission-reward");reward.setAttribute("aria-label",t("reward",{coins:format(uint(goal.coins)),xp:format(uint(goal.xp))}));
    if(goal.coins){const gold=add(reward,"span");icon(gold,"coin");gold.append("+"+format(uint(goal.coins)));}
    if(goal.xp){const xp=add(reward,"span");icon(xp,"star");xp.append("+"+format(uint(goal.xp))+" XP");}
    if(goal.claimed){const done=add(actions,"span","farm-mission-claimed");icon(done,"check");done.append(t("claimed"));}
    else if(goal.ready){
      const busy=pending.has(goal.id);
      const take=button(actions,"seed-buy farm-mission-claim",busy?t("working"):goal.kind==="deliver"?t("deliverAction",{n}):t("claim"),()=>void claim(goal));
      take.disabled=busy;
    } else add(actions,"span","farm-mission-waiting",t("waiting"));
  }

  function draw(){
    clearTimeout(timer);timer=0;localize();body.replaceChildren();
    if(selected==="tutorial"){
      renderFarmTutorial(body,{language:lang(),initial,onSkip:()=>close("skip"),onFinish:()=>close("finish")});
      return;
    }
    const api=window.LittleFarmMissions;
    if(!api){add(body,"p","seed-inventory",t("offline"));return;}
    const daily=selected==="daily"?api.daily():null;
    const goals=daily?.goals??api.account();
    const info=add(body,"div","seed-inventory farm-missions-summary");
    add(info,"span",null,t(daily?"dailyInfo":"accountInfo"));
    if(daily&&Number.isFinite(daily.nextReset)){
      const remaining=daily.nextReset-Date.now();
      if(remaining>0){
        const formatted=new Intl.DateTimeFormat(lang(),{hour:"numeric",minute:"2-digit"}).format(new Date(daily.nextReset));
        add(info,"strong",null,t("refresh",{time:formatted}));
        // Refresh once at the rollover without polling the database.
        timer=setTimeout(()=>{if(dialog.open&&selected==="daily")draw();},Math.min(2147483000,remaining+70));
      }
    }
    if(!Array.isArray(goals)||!goals.length){add(body,"p","farm-missions-empty",t("empty"));return;}
    const list=add(body,"ul","farm-mission-list");list.setAttribute("role","list");
    goals.slice().sort((a,b)=>Number(a.claimed)-Number(b.claimed)||Number(b.ready)-Number(a.ready)).forEach(goal=>missionCard(list,goal));
  }

  trigger.addEventListener("click",()=>show("daily"));
  window.addEventListener("littlefarm-missions-change",()=>{
    if(queued||!dialog.open||selected==="tutorial")return;
    queued=true;queueMicrotask(()=>{queued=false;if(dialog.open&&selected!=="tutorial")draw();});
  });
  document.getElementById("languageSelect")?.addEventListener("change",()=>{
    if(dialog.open)draw();else localize();
  });
  window.addEventListener("offline",()=>close("interrupted"));
  mounted={openTutorial:options=>show("tutorial",options),close};
  window.openFarmTutorial=mounted.openTutorial;
  window.closeFarmMissions=close;
  localize();
  window.dispatchEvent(new Event("littlefarm-missions-ready"));
  return mounted;
}

mountFarmMissions();
