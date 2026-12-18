/* Monthly farm pass. XP and claims are separate from the player's level. */
const FarmSeasonPass=(()=>{
  const maxXp=5000, perLevel=100, maxLevel=50, periods=["day","week","month"];
  // Keep the original three indices in every period so existing saves keep their claims.
  const goals={
    day:[["plant",2,60],["harvest",4,60],["match",2,60]],
    week:[["plant",12,120],["harvest",24,120],["match",10,120],
      ["earn",600,100],["seed",5,90],["cook",4,100],["harvest",55,140]],
    month:[["plant",45,200],["harvest",90,200],["match",36,200],
      ["earn",3500,220],["seed",18,190],["cook",18,220],["harvest",180,260],["plant",95,250]]
  };
  const supportedKinds=new Set(Object.values(goals).flat().map(([kind])=>kind));
  const section=p=>p==="month"?"monthly":p;
  const num=(v,limit)=>typeof v==="number"&&Number.isSafeInteger(v)?Math.min(limit,Math.max(0,v)):0;
  function current(now=Date.now()){
    const d=new Date(now),key=d.toISOString().slice(0,10),day=d.getUTCDate();
    return {month:key.slice(0,7),day,week:Math.floor((day-1)/7)+1};
  }
  function normalize(v){
    if(!v||typeof v.month!=="string"||!/^20\d\d-(0[1-9]|1[0-2])$/.test(v.month))return null;
    const normalizePeriod=(p)=>{
      const source=v[section(p)], rows=goals[p];
      const counts=rows.map(([kind,target],i)=>{
        // Added higher targets can inherit known progress on that action from an old save.
        const known=rows.findIndex(([other])=>other===kind);
        return num(source?.counts?.[i]??(known<i?source?.counts?.[known]:undefined),target);
      });
      return {key:p==="month"?1:num(source?.key,p==="day"?31:5),counts,claimed:num(source?.claimed,(1<<rows.length)-1)};
    };
    const levels=xs=>Array.isArray(xs)?[...new Set(xs.slice(0,50).filter(n=>Number.isInteger(n)&&n>=1&&n<=maxLevel))]:[];
    return {month:v.month,xp:num(v.xp,maxXp),day:normalizePeriod("day"),week:normalizePeriod("week"),monthly:normalizePeriod("month"),free:levels(v.free),premium:levels(v.premium)};
  }
  function state(value,now=Date.now()){
    const date=current(now),old=normalize(value);
    if(old?.month>date.month||old?.month===date.month&&(old.day.key>date.day||old.week.key>date.week))return null;
    const s=old?.month===date.month?old:{month:date.month,xp:0,free:[],premium:[]};
    for(const [p,key] of [["day",date.day],["week",date.week],["month",1]]){
      const name=section(p);
      if(s[name]?.key!==key)s[name]={key,counts:goals[p].map(()=>0),claimed:0};
    }
    return s;
  }
  function progress(value,kind,amount,now){
    const n=num(amount,1e6);
    if(!supportedKinds.has(kind)||!n)return null;
    const s=state(value,now);if(!s||s.xp>=maxXp)return null;
    let changed=false;
    for(const p of periods){
      const row=s[section(p)];
      goals[p].forEach(([key,target],i)=>{
        if(key!==kind)return;
        const next=Math.min(target,row.counts[i]+n);
        if(next!==row.counts[i]){row.counts[i]=next;changed=true;}
      });
    }
    return changed?s:null;
  }
  function missions(s,p){
    if(!s||!periods.includes(p))return [];
    const row=s[section(p)];
    return goals[p].map(([kind,target,xp],i)=>({kind,i,target,count:row.counts[i],claimed:Boolean(row.claimed&(1<<i)),xp}));
  }
  function missionReady(s,m){
    return !!s&&s.xp<maxXp&&!!m&&!m.claimed&&m.count>=m.target;
  }
  function sortedMissions(s,p){
    const priority=m=>m.claimed?2:m.count>=m.target?0:1;
    return missions(s,p).sort((a,b)=>priority(a)-priority(b)||a.i-b.i);
  }
  function readyByPeriod(s){
    return Object.fromEntries(periods.map(p=>[p,missions(s,p).filter(m=>missionReady(s,m)).length]));
  }
  function claimMission(value,p,i,now){
    const s=state(value,now),m=missions(s,p)[i];
    if(!missionReady(s,m))return null;
    s[section(p)].claimed|=1<<i;s.xp=Math.min(maxXp,s.xp+m.xp);return s;
  }
  // Keep the same prize on both tracks; Premium triples stackable rewards.
  const seedMilestones={
    5:["carrot",false,3],10:["tomato",false,2],15:["strawberry",false,1],
    20:["carrot",false,3],25:["corn",false,3],30:["tomato",false,2],
    34:["carrot",false,4],37:["strawberry",false,3],40:["apple",true,1],
    43:["orange",false,3],46:["strawberry",true,1],49:["grape",true,1]
  };
  function reward(track,level){
    if(!["free","premium"].includes(track)||!Number.isInteger(level)||level<1||level>maxLevel)return null;
    const paid=track==="premium",multiplier=paid?3:1,seed=seedMilestones[level];
    const coins=level===50?10000:100+(level-1)*200;
    return {coins:coins*multiplier,medals:level%5===0?multiplier:0,
      ...(seed?{seed:{crop:seed[0],golden:seed[1],count:seed[2]*multiplier}}:{}),
      ...(paid&&level===maxLevel?{outfit:"pass-red-gala"}:{})};
  }
  function claimRewards(value,track,entitled,now){
    const s=state(value,now);
    if(!s||!["free","premium"].includes(track)||track==="premium"&&entitled!==true)return null;
    let coins=0,medals=0,count=0;
    const outfits=[],seeds=new Map();
    for(let level=1;level<=Math.floor(s.xp/perLevel);level++){
      if(s[track].includes(level))continue;
      const r=reward(track,level);s[track].push(level);coins+=r.coins;medals+=r.medals;count++;
      if(r.outfit)outfits.push(r.outfit);
      if(r.seed){
        const key=r.seed.crop+":"+r.seed.golden,previous=seeds.get(key)?.count||0;
        seeds.set(key,{...r.seed,count:r.seed.count+previous});
      }
    }
    return count?{state:s,coins,medals,count,...(outfits.length?{outfits}:{}),...(seeds.size?{seeds:[...seeds.values()]}:{})}:null;
  }
  return {normalize,current,state,progress,missions,sortedMissions,missionReady,readyByPeriod,claimMission,claimRewards,reward,periods,maxXp,maxLevel,perLevel};
})();
if(typeof module!=="undefined")module.exports=FarmSeasonPass;
if(typeof window!=="undefined"){
  const api=FarmSeasonPass;
  window.LittleFarmSeasonPass={
    normalize:api.normalize,
    record(kind,amount){
      if(window.LittleFarmPracticeTimers||!window.LittleFarmProfileUid||!window.LittleFarmCanPlay?.())return;
      const next=api.progress(farmState.seasonPass,kind,amount);
      if(next){
        farmState.seasonPass=next;
        window.dispatchEvent(new Event("littlefarm-pass-progress"));
      }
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
  const extraGoals={
    "pt-BR":{earn:"Ganhe {n} moedas",seed:"Compre sementes {n} vezes",cook:"Prepare {n} pratos"},
    en:{earn:"Earn {n} coins",seed:"Buy seeds {n} times",cook:"Cook {n} dishes"},
    es:{earn:"Gana {n} monedas",seed:"Compra semillas {n} veces",cook:"Prepara {n} platos"},
    ja:{earn:"コインを{n}枚稼ぐ",seed:"種を{n}回買う",cook:"料理を{n}品作る"},
    zh:{earn:"赚取 {n} 枚金币",seed:"购买种子 {n} 次",cook:"烹饪 {n} 道菜"}
  };
  const missionCopy=(kind,w)=>({plant:w[8],harvest:w[9],match:w[10]}[kind]||(extraGoals[typeof language!=="undefined"?language:"pt-BR"]||extraGoals["pt-BR"])[kind]);
  const progressCopy={
    "pt-BR":["{n} / {max} XP para o próximo nível","Passe concluído"],
    en:["{n} / {max} XP toward the next level","Pass complete"],
    es:["{n} / {max} XP para el próximo nivel","Pase completado"],
    ja:["次のレベルまで {n} / {max} XP","パス達成"],
    zh:["下一级进度：{n} / {max} XP","通行证已完成"]
  };
  const el=(tag,parent,copy,className)=>{const node=document.createElement(tag);if(copy!==undefined)node.textContent=copy;if(className)node.className=className;parent.append(node);return node;};
  const btn=(parent,copy,fn)=>{const b=el("button",parent,copy);b.type="button";b.addEventListener("click",fn);return b;};
  const entry=btn(menu,"",open);entry.id="farmSeasonPassButton";entry.setAttribute("aria-haspopup","dialog");
  const entryIcon=el("img",entry);entryIcon.src="assets/farm-painted/friendship-medal.svg";entryIcon.alt="";entryIcon.className="farm-login-rewards-entry-icon";
  const label=el("span",entry,words()[0]);
  const more=document.getElementById("farmMoreButton");
  const makeBadge=(button,extra="")=>{
    if(!button)return null;
    const badge=el("span",button,undefined,"farm-season-mission-badge"+(extra?" "+extra:""));
    badge.hidden=true;badge.setAttribute("aria-hidden","true");
    return badge;
  };
  const entryBadge=makeBadge(entry,"farm-season-entry-badge"),moreBadge=makeBadge(more,"farm-season-more-badge");
  const readyCopy={
    "pt-BR":["{n} missão pronta para resgatar","{n} missões prontas para resgatar","Pronta para resgatar"],
    en:["{n} mission ready to claim","{n} missions ready to claim","Ready to claim"],
    es:["{n} misión lista para reclamar","{n} misiones listas para reclamar","Lista para reclamar"],
    ja:["受け取れるミッション：{n}件","受け取れるミッション：{n}件","受け取り可能"],
    zh:["{n} 个任务可领取","{n} 个任务可领取","可领取"]
  };
  const notice=()=>readyCopy[language]||readyCopy["pt-BR"];
  function paintBadge(button,badge,count,fmt){
    if(!badge)return;
    const shown=count?fmt.format(count):"";
    if(badge.textContent!==shown)badge.textContent=shown;
    badge.hidden=!count;
    const description=count?notice()[count===1?0:1].replace("{n}",shown):"";
    if(description)button.setAttribute("aria-description",description);
    else button.removeAttribute("aria-description");
  }
  const dialog=el("dialog",document.body,undefined,"farm-season-pass");
  dialog.setAttribute("aria-labelledby","farmSeasonPassTitle");
  const top=el("header",dialog);
  const heading=el("div",top,undefined,"farm-season-heading"),mark=el("img",heading);
  mark.src="assets/farm-painted/friendship-medal.svg";mark.alt="";
  const title=el("h2",heading);title.id="farmSeasonPassTitle";
  const close=btn(top,"×",()=>dialog.close());
  const summary=el("div",dialog,undefined,"farm-season-summary");
  const tabs=el("nav",dialog,undefined,"farm-season-tabs");
  const status=el("p",dialog,undefined,"farm-season-status");status.setAttribute("role","status");
  const body=el("div",dialog,undefined,"farm-season-body");
  const missionArt={
    plant:"assets/game-sprites/tools/seed.webp",harvest:"assets/game-sprites/crops/carrot.webp",
    match:"assets/game-sprites/crops/strawberry.webp",earn:"assets/puzzle-items/coin.webp",
    seed:"assets/sprites/orchard-art/seed-pouch.webp",cook:"assets/farm-painted/cooking-dish.webp"
  };
  const shortRewards={"pt-BR":"Prêmios",es:"Premios"};
  const pendingCopy={"pt-BR":"Pendente",en:"Pending",es:"Pendiente",ja:"進行中",zh:"进行中"};
  let page="rewards",timer,reelOffset=0;
  const access=()=>window.LittleFarmCanPlay?.()===true&&Boolean(window.LittleFarmProfileUid)&&navigator.onLine!==false;
  const entitled=season=>window.littleFarmHasVerifiedSeasonPass?.(season)===true&&window.LittleFarmCanPurchaseWithGoogle?.()===true;
  const seedWords={
    "pt-BR":["Semente","Semente dourada","Libere espaço no inventário para resgatar as sementes."],
    en:["Seed","Golden seed","Make space in your inventory to claim the seeds."],
    es:["Semilla","Semilla dorada","Libera espacio en tu inventario para reclamar las semillas."],
    ja:["種","黄金の種","種を受け取るには持ち物に空きを作ってください。"],
    zh:["种子","黄金种子","请腾出背包空间再领取种子。"]
  };
  const seedCopy=()=>seedWords[language]||seedWords["pt-BR"];
  const receiptTitles={
    "pt-BR":"Recompensas resgatadas!",
    en:"Rewards claimed!",
    es:"¡Recompensas reclamadas!",
    ja:"報酬を受け取りました！",
    zh:"奖励已领取！"
  };
  function showClaimReceipt(reward,trackLabel,w){
    const receipt=window.LittleFarmRewardReceipt;
    if(!receipt?.show)return;
    const rows=[];
    if(reward.coins)rows.push({name:w[16],art:"assets/puzzle-items/coin.webp",amount:reward.coins});
    if(reward.medals)rows.push({name:w[17],art:"assets/farm-painted/friendship-medal.svg",amount:reward.medals});
    for(const {crop,golden,count} of reward.seeds||[]){
      rows.push({name:seedCopy()[golden?1:0]+": "+cropName(crop),art:seedPacketSprite(crop),amount:count,golden});
    }
    for(const id of reward.outfits||[]){
      const outfit=FARM_REWARD_OUTFITS[id];if(!outfit)continue;
      rows.push({name:farmOutfitName(outfit),art:"assets/farm-ellie/ellie-"+outfit.stage+"-front-idle.webp",amount:1,
        paint:img=>window.paintFarmOutfitPreview?.(img,outfit)});
    }
    if(rows.length)receipt.show({title:receiptTitles[language]||receiptTitles["pt-BR"],description:w[0]+" · "+trackLabel,rows,
      onClose:()=>{if(dialog.open)tabs.children[3]?.focus();}});
  }
  function seedRewardsFit(seeds){
    return seeds.every(({crop,golden,count})=>Object.hasOwn(CROP_BY_ID,crop)&&Number.isSafeInteger(farmSeedStock(crop,golden)+count))&&
      (!seeds.length||inventoryCanApply(seeds.map(({crop,golden,count})=>golden?["gold",farmGoldKey("seed",crop),count]:["seed",crop,count])));
  }
  function save(s,coins=0,medals=0,outfits=[],seeds=[]){
    if(!access()||!s||!seedRewardsFit(seeds))return false;
    const snapshot={seasonPass:farmState.seasonPass,coins:farmState.coins,friendshipMedals:farmState.friendshipMedals,poultry:farmState.poultry,seeds:farmState.seeds,goldenInventory:farmState.goldenInventory};
    const nextCoins=farmState.coins+coins,nextMedals=(farmState.friendshipMedals||0)+medals;
    if(!Number.isSafeInteger(nextCoins)||!Number.isSafeInteger(nextMedals))return false;
    Object.assign(farmState,{seasonPass:s,coins:nextCoins,friendshipMedals:nextMedals});
    if(seeds.length){
      farmState.seeds={...snapshot.seeds};farmState.goldenInventory={...snapshot.goldenInventory};
      for(const {crop,golden,count} of seeds){
        if(golden)changeFarmSeed(crop,true,count);
        else farmState.seeds[crop]=farmSeedStock(crop)+count;
      }
    }
    if(outfits.length)farmState.poultry={...snapshot.poultry,wardrobe:farmWardrobeWithRewards(outfits)};
    if(!persistFarmState()){Object.assign(farmState,snapshot);return false;}
    if(coins||seeds.length)updateFarmScreen();
    return true;
  }
  const formatter=()=>new Intl.NumberFormat(typeof language!=="undefined"?language:"pt-BR");
  function refreshBadges(now=Date.now(),fmt=formatter()){
    const s=access()?api.state(farmState.seasonPass,now):null;
    const counts=api.readyByPeriod(s),total=api.periods.reduce((sum,key)=>sum+counts[key],0);
    paintBadge(entry,entryBadge,total,fmt);paintBadge(more,moreBadge,total,fmt);
    return {s,counts};
  }
  function draw(){
    const w=words(),now=Date.now(),fmt=formatter();
    const {s,counts}=refreshBadges(now,fmt);
    label.textContent=w[0];if(!dialog.open)return;
    title.textContent=w[0];close.setAttribute("aria-label",w[18]);
    const date=api.current(now);
    const level=Math.floor((s?.xp||0)/api.perLevel);
    body.replaceChildren();
    summary.replaceChildren();tabs.replaceChildren();
    const meta=el("div",summary,undefined,"farm-season-meta");
    const full=level>=api.maxLevel,levelXp=full?api.perLevel:(s?.xp||0)%api.perLevel;
    const levelCopy=progressCopy[language]||progressCopy["pt-BR"];
    const caption=full?levelCopy[1]:levelCopy[0].replace("{n}",fmt.format(levelXp)).replace("{max}",fmt.format(api.perLevel));
    el("b",meta,w[20]+" "+level+"/"+api.maxLevel);
    el("span",meta,caption,"farm-season-level-xp");
    el("time",meta,date.month).dateTime=date.month;
    const progress=el("progress",summary);progress.max=api.perLevel;progress.value=levelXp;progress.setAttribute("aria-label",caption);
    tabs.setAttribute("aria-label",w[1]);
    for(const [i,key] of [...api.periods,"rewards"].entries()){
      const tab=btn(tabs,undefined,()=>{
        if(page===key)return;
        page=key;status.textContent="";body.scrollTop=0;draw();
        tabs.children[i]?.focus({preventScroll:true});
      });
      const tabName=w[i===3?2:5+i];
      el("span",tab,key==="rewards"?(shortRewards[language]||tabName):tabName,"farm-season-tab-label");
      if(key==="rewards")tab.setAttribute("aria-label",tabName);
      tab.setAttribute("aria-pressed",String(key===page));
      if(key!=="rewards")paintBadge(tab,makeBadge(tab),counts[key],fmt);
    }
    if(page!=="rewards"){
      const list=el("ul",body,undefined,"farm-season-missions");
      list.setAttribute("aria-label",w[1]+" · "+w[5+api.periods.indexOf(page)]);
      for(const m of api.sortedMissions(s,page)){
        const row=el("li",list),ready=api.missionReady(s,m);
        const detail=el("div",row,undefined,"farm-season-mission-detail");
        el("b",detail,missionCopy(m.kind,w).replace("{n}",fmt.format(m.target)));
        const ratio=fmt.format(m.count)+"/"+fmt.format(m.target);
        el("small",detail,ratio+" · +"+fmt.format(m.xp)+" XP","farm-season-mission-stats");
        if(ready){
          row.dataset.ready="true";
          el("span",detail,notice()[2],"farm-season-ready-label");
        }
        const action=btn(row,m.claimed?w[12]:ready?w[11]:pendingCopy[language]||pendingCopy["pt-BR"],()=>{
          const next=api.claimMission(farmState.seasonPass,page,m.i);
          status.textContent=save(next)?"":w[19];draw();
        });
        action.disabled=!ready;
        row.dataset.claimed=String(m.claimed);
        const art=el("img",row,undefined,"farm-season-mission-art");art.src=missionArt[m.kind];art.alt="";
        const gauge=el("div",detail,undefined,"farm-season-mission-gauge");
        gauge.setAttribute("aria-hidden","true");
        el("span",gauge).setAttribute("style","width:"+100*m.count/m.target+"%");
      }
    }else{
      const active=entitled(date.month);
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
          const outfit=FARM_REWARD_OUTFITS[r.outfit];
          if(outfit){
            card.classList.add("has-outfit");
            const cameo=el("span",card,undefined,"farm-season-outfit"),portrait=el("img",cameo);
            portrait.src="assets/farm-ellie/ellie-"+outfit.stage+"-front-idle.webp";portrait.alt="";portrait.loading="lazy";
            window.paintFarmOutfitPreview?.(portrait,outfit);
            el("b",cameo,farmOutfitName(outfit));
          }
          const payout=outfit?el("span",card,undefined,"farm-season-outfit-payout"):card;
          const amount=el("span",payout,undefined,"farm-season-amount");
          el("i",amount,undefined,"farm-season-coin").setAttribute("aria-hidden","true");
          const coinLabel=fmt.format(r.coins)+" "+w[16];
          if(outfit){amount.title=coinLabel;amount.setAttribute("aria-label",coinLabel);}
          el("b",amount,outfit?fmt.format(r.coins):coinLabel);
          if(r.medals){
            const bonus=el("span",payout,undefined,"farm-season-medals"),medal=el("img",bonus);
            medal.src="assets/farm-painted/friendship-medal.svg?v=1";medal.alt="";medal.loading="lazy";
            el("b",bonus,"+"+fmt.format(r.medals)).setAttribute("aria-label",r.medals+" "+w[17]);
          }
          if(r.seed){
            const seed=el("span",card,undefined,"farm-season-seed"),img=el("img",seed);
            img.src=seedPacketSprite(r.seed.crop);img.alt="";img.loading="lazy";
            if(r.seed.golden)img.classList.add("farm-golden-art");
            const name=seedCopy()[r.seed.golden?1:0]+": "+cropName(r.seed.crop),count=fmt.format(r.seed.count);
            seed.title=name;seed.setAttribute("aria-label",count+" × "+name);
            el("b",seed,count+" × "+cropName(r.seed.crop));
          }
          const rewardStatus=el("small",card,claimed?undefined:locked?h[3]:i>level?"":w[11],"farm-season-reward-state");
          if(claimed){
            el("span",rewardStatus,"\u2713","farm-season-reward-check").setAttribute("aria-hidden","true");
            el("span",rewardStatus,w[12]);
          }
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
      const claims=el("div",body,undefined,"farm-season-claims");
      for(const [track,trackLabel] of [["free",w[3]],["premium",w[4]]]){
        const b=btn(claims,trackLabel+": "+w[13],()=>{
          const r=api.claimRewards(farmState.seasonPass,track,entitled(api.current().month));
          const noSpace=r&&!seedRewardsFit(r.seeds||[]);
          const saved=!!r&&!noSpace&&save(r.state,r.coins,r.medals,r.outfits,r.seeds);
          status.textContent=noSpace?seedCopy()[2]:saved?"":w[19];
          draw();
          if(saved)showClaimReceipt(r,trackLabel,w);
        });
        b.disabled=!access()||!s||!api.claimRewards(s,track,active);
      }
      if(!active)el("p",body,w[14],"farm-season-note");
    }
    el("p",body,w[15],"farm-season-note");
  }
  function refreshOnDateChange(){
    clearTimeout(timer);
    const now=Date.now();
    timer=setTimeout(()=>{draw();refreshOnDateChange();},86400000-now%86400000+100);
  }
  let refreshQueued=false;
  function deferBadgeRefresh(){
    if(refreshQueued)return;
    refreshQueued=true;
    queueMicrotask(()=>{refreshQueued=false;refreshBadges();});
  }
  function open(){
    if(!access()||dialog.open)return;
    const {counts}=refreshBadges();
    if(!counts[page])page=api.periods.find(key=>counts[key])||page;
    if(!menu.hidden)more?.click();
    status.textContent="";body.scrollTop=0;dialog.showModal();draw();
  }
  dialog.addEventListener("close",()=>{more?.focus({preventScroll:true});});
  for(const event of ["online","offline","littlefarm-login-reward-account"])window.addEventListener(event,()=>{
    if(dialog.open&&!access())dialog.close();
    draw();
  });
  window.addEventListener("littlefarm-pass-progress",deferBadgeRefresh);
  window.FarmSaveStore?.onWrite(deferBadgeRefresh);
  document.addEventListener("visibilitychange",()=>{if(!document.hidden){draw();refreshOnDateChange();}});
  for(const node of document.querySelectorAll("select"))node.addEventListener("change",()=>{queueMicrotask(draw);});
  draw();refreshOnDateChange();
}
