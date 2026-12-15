/* Monthly farm pass. XP and claims are separate from the player's level. */
const FarmSeasonPass=(()=>{
  const maxXp=5000, perLevel=100, maxLevel=50, kinds=["plant","harvest","match"], periods=["day","week","month"];
  const targets={day:[2,4,2],week:[12,24,10],month:[45,90,36]};
  const awards={day:45,week:120,month:200};
  const num=(v,limit)=>typeof v==="number"&&Number.isSafeInteger(v)?Math.min(limit,Math.max(0,v)):0;
  function current(now=Date.now()){
    const d=new Date(now),key=d.toISOString().slice(0,10),day=d.getUTCDate();
    return {month:key.slice(0,7),day,week:Math.floor((day-1)/7)+1};
  }
  function normalize(v){
    if(!v||typeof v.month!=="string"||!/^20\d\d-(0[1-9]|1[0-2])$/.test(v.month))return null;
    const section=(period)=>{
      const source=v[period];
      return {key:period==="monthly"?1:num(source?.key,period==="day"?31:5),counts:targets[period==="monthly"?"month":period].map((n,i)=>num(source?.counts?.[i],n)),claimed:num(source?.claimed,7)};
    };
    const levels=xs=>Array.isArray(xs)?[...new Set(xs.slice(0,50).filter(n=>Number.isInteger(n)&&n>=1&&n<=maxLevel))]:[];
    return {month:v.month,xp:num(v.xp,maxXp),day:section("day"),week:section("week"),monthly:section("monthly"),free:levels(v.free),premium:levels(v.premium)};
  }
  function state(value,now=Date.now()){
    const date=current(now),old=normalize(value);
    if(old?.month>date.month||old?.month===date.month&&(old.day.key>date.day||old.week.key>date.week))return null;
    const s=old?.month===date.month?old:{month:date.month,xp:0,free:[],premium:[]};
    for(const [name,key] of [["day",date.day],["week",date.week],["monthly",1]]){
      if(s[name]?.key!==key)s[name]={key,counts:[0,0,0],claimed:0};
    }
    return s;
  }
  const kindIndex=kind=>kinds.indexOf(kind),section=p=>p==="month"?"monthly":p;
  function progress(value,kind,amount,now){
    const i=kindIndex(kind),n=num(amount,1e6);
    if(i<0||!n)return null;
    const s=state(value,now);if(!s||s.xp>=maxXp)return null;
    let changed=false;
    for(const p of periods){
      const row=s[section(p)],next=Math.min(targets[p][i],row.counts[i]+n);
      if(next!==row.counts[i]){row.counts[i]=next;changed=true;}
    }
    return changed?s:null;
  }
  function missions(s,p){
    if(!s||!periods.includes(p))return [];
    const row=s[section(p)];
    return kinds.map((kind,i)=>({kind,i,target:targets[p][i],count:row.counts[i],claimed:Boolean(row.claimed&(1<<i)),xp:awards[p]}));
  }
  function claimMission(value,p,i,now){
    const s=state(value,now),m=missions(s,p)[i];
    if(!m||m.claimed||m.count<m.target||s.xp>=maxXp)return null;
    s[section(p)].claimed|=1<<i;s.xp=Math.min(maxXp,s.xp+m.xp);return s;
  }
  function reward(track,level){
    if(!["free","premium"].includes(track)||!Number.isInteger(level)||level<1||level>maxLevel)return null;
    const paid=track==="premium";
    return {coins:level*(paid?10:5)*(level===50?3:1),medals:level%5===0?(paid?2:1):0};
  }
  function claimRewards(value,track,entitled,now){
    const s=state(value,now);
    if(!s||!["free","premium"].includes(track)||track==="premium"&&entitled!==true)return null;
    let coins=0,medals=0,count=0;
    for(let level=1;level<=Math.floor(s.xp/perLevel);level++){
      if(s[track].includes(level))continue;
      const r=reward(track,level);s[track].push(level);coins+=r.coins;medals+=r.medals;count++;
    }
    return count?{state:s,coins,medals,count}:null;
  }
  return {normalize,current,state,progress,missions,claimMission,claimRewards,reward,periods,maxXp,maxLevel,perLevel};
})();
if(typeof module!=="undefined")module.exports=FarmSeasonPass;
if(typeof window!=="undefined"){
  const api=FarmSeasonPass;
  window.LittleFarmSeasonPass={
    normalize:api.normalize,
    record(kind,amount){
      if(window.LittleFarmPracticeTimers||!window.LittleFarmProfileUid||!window.LittleFarmCanPlay?.())return;
      const next=api.progress(farmState.seasonPass,kind,amount);
      if(next)farmState.seasonPass=next;
    }
  };
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mountFarmSeasonPass,{once:true});
  else mountFarmSeasonPass();
}
function mountFarmSeasonPass(){
  if(window.LittleFarmPracticeTimers)return;
  const menu=document.getElementById("farmMoreMenu");if(!menu)return;
  const api=FarmSeasonPass,dict={"pt-BR":["Passe da Fazenda","Missões do passe","Recompensas","Grátis","Premium","Diárias","Semanais","Mensais","Plante {n} vezes","Colha {n} itens","Vença {n} partidas de Match-3","Resgatar","Resgatado","Resgatar disponíveis","Premium ainda não está à venda.","As missões dão XP só para o passe. A temporada reinicia todo mês e o dia vira às 21h de Brasília.","moedas","medalhas da amizade","Fechar","Não foi possível salvar. Tente novamente quando estiver online.","Nível","Aguardando progresso"],"en":["Farm Pass","Pass missions","Rewards","Free","Premium","Daily","Weekly","Monthly","Plant {n} times","Harvest {n} items","Win {n} Match-3 games","Claim","Claimed","Claim available rewards","Premium is not yet on sale.","Missions earn XP for the pass only. Each month starts a new season. Days reset at 9 p.m. Brasília time.","coins","friendship medals","Close","Could not save. Try again when online.","Level","Progress required"],"es":["Pase de granja","Misiones del pase","Recompensas","Gratis","Premium","Diarias","Semanales","Mensuales","Planta {n} veces","Cosecha {n} productos","Gana {n} partidas de Match-3","Reclamar","Reclamado","Reclamar disponibles","El pase Premium aún no está a la venta.","Las misiones solo dan XP para el pase. Cada mes comienza una nueva temporada. El día cambia a las 21:00 de Brasilia.","monedas","medallas de amistad","Cerrar","No se pudo guardar. Inténtalo cuando estés en línea.","Nivel","Falta progreso"],"ja":["ファームパス","パスミッション","報酬","無料","プレミアム","デイリー","ウィークリー","マンスリー","作物を{n}回植える","作物を{n}個収穫する","マッチ3で{n}回勝利する","受け取る","受け取り済み","受け取れる報酬を一括受取","プレミアムはまだ販売されていません。","ミッションのXPはファームパス専用です。シーズンは毎月更新され、日付はブラジリア時間の午後9時に切り替わります。","コイン","友情メダル","閉じる","保存できませんでした。オンラインで再試行してください。","レベル","条件未達成"],"zh":["农场通行证","通行证任务","奖励","免费","高级","每日","每周","每月","种植 {n} 次","收获 {n} 件作物","赢得 {n} 场三消游戏","领取","已领取","领取可用奖励","高级通行证暂未发售。","任务经验仅用于通行证。每月开始新的赛季，每日于巴西利亚时间21点重置。","金币","友谊奖章","关闭","无法保存。请联网后重试。","等级","进度不足"]};
  const words=()=>dict[typeof language!=="undefined"?language:"pt-BR"]||dict["pt-BR"];
  const el=(tag,parent,copy,className)=>{const node=document.createElement(tag);if(copy!==undefined)node.textContent=copy;if(className)node.className=className;parent.append(node);return node;};
  const btn=(parent,copy,fn)=>{const b=el("button",parent,copy);b.type="button";b.addEventListener("click",fn);return b;};
  const entry=btn(menu,"",open);entry.id="farmSeasonPassButton";entry.setAttribute("aria-haspopup","dialog");
  const entryIcon=el("img",entry);entryIcon.src="assets/farm-painted/friendship-medal.svg";entryIcon.alt="";entryIcon.className="farm-login-rewards-entry-icon";
  const label=el("span",entry,words()[0]);
  const dialog=el("dialog",document.body,undefined,"farm-season-pass");
  dialog.setAttribute("aria-labelledby","farmSeasonPassTitle");
  const top=el("header",dialog);
  const heading=el("div",top,undefined,"farm-season-heading"),mark=el("img",heading);
  mark.src="assets/farm-painted/friendship-medal.svg";mark.alt="";
  const title=el("h2",heading);title.id="farmSeasonPassTitle";
  const close=btn(top,"×",()=>dialog.close());
  const body=el("div",dialog),status=el("p",dialog);status.setAttribute("role","status");
  let page="rewards",timer,reelOffset=0;
  const access=()=>window.LittleFarmCanPlay?.()===true&&Boolean(window.LittleFarmProfileUid)&&navigator.onLine!==false;
  const entitled=season=>window.littleFarmHasVerifiedSeasonPass?.(season)===true&&window.LittleFarmCanPurchaseWithGoogle?.()===true;
  function save(s,coins=0,medals=0){
    if(!access()||!s)return false;
    const snapshot={seasonPass:farmState.seasonPass,coins:farmState.coins,friendshipMedals:farmState.friendshipMedals};
    const nextCoins=farmState.coins+coins,nextMedals=(farmState.friendshipMedals||0)+medals;
    if(!Number.isSafeInteger(nextCoins)||!Number.isSafeInteger(nextMedals))return false;
    Object.assign(farmState,{seasonPass:s,coins:nextCoins,friendshipMedals:nextMedals});
    if(!persistFarmState()){Object.assign(farmState,snapshot);return false;}
    if(coins)updateFarmScreen();
    return true;
  }
  function draw(){
    const w=words();label.textContent=w[0];if(!dialog.open)return;
    title.textContent=w[0];close.setAttribute("aria-label",w[18]);
    const s=api.state(farmState.seasonPass),date=api.current();
    const level=Math.floor((s?.xp||0)/api.perLevel),fmt=new Intl.NumberFormat(typeof language!=="undefined"?language:"pt-BR");
    body.replaceChildren();
    const meta=el("div",body,undefined,"farm-season-meta");
    el("b",meta,w[20]+" "+level+"/50");
    el("span",meta,fmt.format(s?.xp||0)+" / "+fmt.format(api.maxXp)+" XP");
    el("time",meta,date.month).dateTime=date.month;
    const progress=el("progress",body);progress.max=api.maxXp;progress.value=s?.xp||0;progress.setAttribute("aria-label",w[0]+" XP");
    const tabs=el("nav",body,undefined,"farm-season-tabs");tabs.setAttribute("aria-label",w[1]);
    for(const [i,key] of [...api.periods,"rewards"].entries()){
      const tab=btn(tabs,w[i===3?2:5+i],()=>{page=key;status.textContent="";draw();});tab.setAttribute("aria-pressed",String(key===page));
    }
    if(page!=="rewards"){
      const list=el("ul",body,undefined,"farm-season-missions");
      for(const m of api.missions(s,page)){
        const row=el("li",list);
        const detail=el("span",row);el("b",detail,w[8+m.i].replace("{n}",m.target));el("small",detail,m.count+"/"+m.target+" · +"+m.xp+" XP");
        const action=btn(row,m.claimed?w[12]:w[11],()=>{
          const next=api.claimMission(farmState.seasonPass,page,m.i);
          status.textContent=save(next)?"":w[19];draw();
        });
        action.disabled=!access()||m.claimed||m.count<m.target||s.xp===api.maxXp;
      }
    }else{
      const active=entitled(date.month);
      const claims=el("div",body,undefined,"farm-season-claims");
      for(const [track,trackLabel] of [["free",w[3]],["premium",w[4]]]){
        const b=btn(claims,trackLabel+": "+w[13],()=>{
          const r=api.claimRewards(farmState.seasonPass,track,entitled(api.current().month));
          status.textContent=r&&save(r.state,r.coins,r.medals)?"":w[19];draw();
        });
        b.disabled=!access()||!s||!api.claimRewards(s,track,active);
      }
      const hints={ "pt-BR":["Deslize para ver os 50 níveis","Níveis anteriores","Próximos níveis","Bloqueado"],en:["Swipe to see all 50 levels","Previous levels","Next levels","Locked"],es:["Desliza para ver los 50 niveles","Niveles anteriores","Siguientes niveles","Bloqueado"],ja:["横にスワイプして全50レベルを表示","前のレベル","次のレベル","ロック中"],zh:["横向滑动查看全部 50 级","前面的等级","后续等级","未解锁"]};
      const h=hints[language]||hints["pt-BR"];
      const nav=el("div",body,undefined,"farm-season-track-nav");
      const back=btn(nav,"‹",()=>move(-1)),hint=el("small",nav,h[0]),next=btn(nav,"›",()=>move(1));
      hint.setAttribute("aria-hidden","true");back.setAttribute("aria-label",h[1]);next.setAttribute("aria-label",h[2]);
      const reel=el("div",body,undefined,"farm-season-reel");reel.setAttribute("role","region");reel.setAttribute("aria-label",w[2]);reel.tabIndex=0;
      const table=el("table",reel,undefined,"farm-season-table"),head=el("tr",el("thead",table)),rows=el("tbody",table);
      el("th",head,w[20]).scope="col";
      for(let i=1;i<=api.maxLevel;i++){
        const th=el("th",head,undefined);th.scope="col";
        th.dataset.milestone=String(i%5===0);
        if(i===level)th.setAttribute("aria-current","step");
        el("span",th,fmt.format(i));
      }
      for(const [track,trackLabel] of [["free",w[3]],["premium",w[4]]]){
        const row=el("tr",rows);row.dataset.track=track;
        el("th",row,trackLabel).scope="row";
        for(let i=1;i<=api.maxLevel;i++){
          const cell=el("td",row),r=api.reward(track,i),card=el("div",cell,undefined,"farm-season-reward");
          const claimed=s?.[track].includes(i),locked=track==="premium"&&!active;
          card.dataset.state=claimed?"claimed":locked?"locked":i>level?"future":"ready";
          card.dataset.milestone=String(i%5===0);
          const amount=el("span",card,undefined,"farm-season-amount");
          el("i",amount,undefined,"farm-season-coin").setAttribute("aria-hidden","true");
          el("b",amount,fmt.format(r.coins)+" "+w[16]);
          if(r.medals){
            const bonus=el("span",card,undefined,"farm-season-medals"),medal=el("img",bonus);
            medal.src="assets/farm-painted/friendship-medal.svg?v=1";medal.alt="";medal.loading="lazy";
            el("b",bonus,"+"+fmt.format(r.medals)).setAttribute("aria-label",r.medals+" "+w[17]);
          }
          el("small",card,claimed?"✓ "+w[12]:locked?h[3]:i>level?"":w[11],"farm-season-reward-state");
        }
      }
      function syncRail(){reelOffset=reel.scrollLeft;back.disabled=reelOffset<2;next.disabled=reelOffset>=reel.scrollWidth-reel.clientWidth-2;}
      function move(dir){
        reel.scrollBy({left:dir*Math.max(115,reel.clientWidth-94),behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"});
      }
      reel.addEventListener("scroll",syncRail,{passive:true});
      reel.addEventListener("keydown",event=>{
        if(event.key==="ArrowRight"||event.key==="ArrowLeft"){event.preventDefault();move(event.key==="ArrowRight"?1:-1);}
        else if(event.key==="Home"||event.key==="End"){event.preventDefault();reel.scrollLeft=event.key==="Home"?0:reel.scrollWidth;}
      });
      reel.scrollLeft=reelOffset;syncRail();
      if(!active)el("p",body,w[14],"farm-season-note");
    }
    el("p",body,w[15],"farm-season-note");
    clearTimeout(timer);const now=Date.now();timer=setTimeout(draw,86400000-now%86400000+100);
  }
  function open(){
    if(!access()||dialog.open)return;
    if(!menu.hidden)document.getElementById("farmMoreButton")?.click();
    status.textContent="";dialog.showModal();draw();
  }
  dialog.addEventListener("close",()=>{clearTimeout(timer);document.getElementById("farmMoreButton")?.focus({preventScroll:true});});
  for(const event of ["online","offline","littlefarm-login-reward-account"])window.addEventListener(event,()=>{if(dialog.open&&!access())dialog.close();else draw();});
  for(const node of document.querySelectorAll("select"))node.addEventListener("change",()=>{queueMicrotask(draw);});
}
