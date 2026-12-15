/* A new 28-step login calendar starts each month, at 21h Brasília (00:00 UTC). */
const FarmLoginRewards=(()=>{
  const rewards=[
    [12],[0,"seed","carrot",2],[18],[0,"produce","banana",2],[24],[0,"dish","carrot-soup",1],
    [250,"gold","produce:strawberry",1],
    [28],[0,"seed","tomato",2],[35],[0,"produce","strawberry",3],[42],[0,"dish","strawberry-compote",1],
    [600,"gold","dish:carrot-soup",1],
    [55],[0,"seed","corn",2],[65],[0,"produce","apple",3],[75],[0,"dish","apple-compote",1],
    [1200,"gold","produce:apple",2],
    [90],[0,"seed","strawberry",2],[105],[0,"gold","produce:banana",1],[125],[0,"dish","berry-jam",2],
    [10000,"gold","dish:berry-jam",2]
  ];
  const MEDAL_ART="assets/farm-painted/friendship-medal.svg?v=1";
  const medalName=(locale,amount=1)=>({"pt-BR":amount===1?"Medalha da Amizade":"Medalhas da Amizade",en:amount===1?"Friendship Medal":"Friendship Medals",es:amount===1?"Medalla de la Amistad":"Medallas de la Amistad",ja:"友情メダル",zh:"友谊奖章"}[locale]||"Medalha da Amizade");
  const pad=n=>String(n).padStart(2,"0");
  function date(now=Date.now()){
    const utc=new Date(now),year=utc.getUTCFullYear(),month=utc.getUTCMonth()+1,day=utc.getUTCDate();
    const key=year+"-"+pad(month);
    return {month:key,day,key:key+"-"+pad(day),length:new Date(Date.UTC(year,month,0)).getUTCDate()};
  }
  function normalize(value){
    const month=value?.month;
    if(typeof month!=="string"||!/^[2-9]\d{3}-(0[1-9]|1[0-2])$/.test(month))return null;
    const [y,m]=month.split("-").map(Number),last=new Date(Date.UTC(y,m,0)).getUTCDate();
    if(value.version===2){
      const {count,lastDay}=value;
      if(!Number.isSafeInteger(count)||count<0||count>28||!Number.isSafeInteger(lastDay)||lastDay<Math.max(1,count)||lastDay>last)return null;
      return {version:2,month,count,lastDay};
    }
    // The original calendar granted by date. Keep that day's claim block, not its position in the new pass.
    const lastDay=Array.isArray(value.days)?Math.max(0,...value.days.filter(n=>Number.isSafeInteger(n)&&n>=1&&n<=last).slice(0,366)):0;
    return lastDay?{version:2,month,count:0,lastDay}:null;
  }
  function reward(step){
    const row=rewards[step-1];
    if(!row)return null;
    const [coins,kind,id,amount]=row;
    return {coins,...(step%7===0?{medals:1}:{}),...(kind?{item:{kind,id,amount}}:{})};
  }
  function assess(value,now=Date.now()){
    const current=date(now),saved=normalize(value),same=saved?.month===current.month,count=same?saved.count:0;
    return {...current,count,status:!saved||saved.month<current.month?"ready":
      saved.month>current.month||saved.lastDay>current.day?"clock":count===28?"complete":saved.lastDay===current.day?"taken":"ready"};
  }
  function claim(value,now=Date.now()){
    const current=assess(value,now);
    return current.status==="ready"?{state:{version:2,month:current.month,count:current.count+1,lastDay:current.day},...reward(current.count+1)}:null;
  }
  const bucket=item=>({seed:"seeds",produce:"harvestInventory",dish:"cookedInventory",gold:"goldenInventory"})[item.kind];
  function credit(state,item){
    if(!item)return state;
    const key=bucket(item),bag=state[key]||{},amount=(bag[item.id]||0)+item.amount;
    if(!key||!Number.isSafeInteger(amount))return null;
    return {...state,[key]:{...bag,[item.id]:amount}};
  }
  function medalBalance(balance,amount=0){
    const next=(Number.isSafeInteger(balance)&&balance>=0?balance:0)+amount;
    return Number.isSafeInteger(next)&&next>=0?next:null;
  }
  function itemInfo(item){
    if(item.kind==="gold")return farmGoldItemInfo(...item.id.split(":"));
    if(item.kind==="dish")return {name:farmCookingName(item.id),art:farmCookingArt(item.id)};
    return {name:item.kind==="seed"?cropName(item.id)+" · "+({en:"Seed",es:"Semilla",ja:"種",zh:"种子"}[language]||"Semente"):cropName(item.id),
      art:item.kind==="seed"?seedPacketSprite(item.id):cropRasterSprite(item.id,"produce")};
  }
  return {date,normalize,reward,assess,claim,bucket,credit,itemInfo,medalBalance,medalName,MEDAL_ART};
})();

function mountFarmLoginRewards(menu,closeMore){
  const copy={
    "pt-BR":{title:"Recompensas diárias",explain:"Comece pelo prêmio 1 em qualquer dia do mês. Resgate um por dia, em ordem. O calendário reinicia no mês seguinte: se começar tarde, pode não chegar ao prêmio 28. O dia vira às 21h de Brasília.",claim:"Resgatar",taken:"Já resgatado hoje",soon:"Em breve",today:"Próximo prêmio",guest:"Entre na sua conta para resgatar.",offline:"Conecte-se para resgatar.",sync:"Sincronize sua fazenda antes de resgatar.",busy:"Resgatando…",error:"Não foi possível resgatar agora. Tente novamente.",clock:"A data está atrás do último resgate.",close:"Fechar",win:"Resgatado!",rewards:"Calendário de recompensas",grand:"Prêmio principal",earned:"Resgatado",complete:"Calendário concluído! Volte no próximo mês.",full:"Libere espaço no inventário para resgatar este prêmio.",coins:"moedas",device:"No modo convidado, o calendário tem backup na nuvem. Só este aparelho guarda o acesso."},
    en:{title:"Daily rewards",explain:"Start at reward 1 on any day of the month. Claim one per day, in order. The calendar resets next month: late starts may not reach reward 28. The day changes at 9 p.m. Brasília time (00:00 UTC).",claim:"Claim",taken:"Already claimed today",soon:"Upcoming",today:"Next reward",guest:"Sign in to claim rewards.",offline:"Connect to claim rewards.",sync:"Sync your farm before claiming.",busy:"Claiming…",error:"Could not claim the reward. Try again.",clock:"The date is behind your last claim.",close:"Close",win:"Claimed!",rewards:"Rewards calendar",grand:"Grand prize",earned:"Claimed",complete:"Calendar complete! Come back next month.",full:"Make space in your inventory to claim this reward.",coins:"coins",device:"The guest calendar is backed up online, but only this device holds access."},
    es:{title:"Recompensas diarias",explain:"Empieza por el premio 1 cualquier día del mes. Reclama uno por día, en orden. El calendario se reinicia el mes siguiente: si empiezas tarde, quizá no llegues al premio 28. El día cambia a las 21:00, hora de Brasilia (00:00 UTC).",claim:"Reclamar",taken:"Ya lo reclamaste hoy",soon:"Próximamente",today:"Próximo premio",guest:"Inicia sesión para reclamar recompensas.",offline:"Conéctate para reclamar.",sync:"Sincroniza tu granja antes de reclamar.",busy:"Reclamando…",error:"No se pudo reclamar el premio. Inténtalo de nuevo.",clock:"La fecha actual es anterior a la de tu último reclamo.",close:"Cerrar",win:"¡Premio reclamado!",rewards:"Calendario de recompensas",grand:"Gran premio",earned:"Reclamado",complete:"¡Calendario completado! Vuelve el próximo mes.",full:"Libera espacio en el inventario para reclamar este premio.",coins:"monedas",device:"El calendario de invitado tiene una copia en la nube, pero solo este dispositivo conserva el acceso."},
    ja:{title:"デイリー報酬",explain:"月の途中でも、報酬1から始められます。1日に1つ、順番に受け取ってください。パスは翌月にリセットされるため、開始が遅いと報酬28まで届かないことがあります。日付はブラジリア時間の21時（UTC 0時）に切り替わります。",claim:"受け取る",taken:"本日は受け取り済み",soon:"今後の報酬",today:"次の報酬",guest:"報酬を受け取るにはログインしてください。",offline:"報酬を受け取るにはインターネットに接続してください。",sync:"農場を同期してから報酬を受け取ってください。",busy:"受け取り中…",error:"報酬を受け取れませんでした。もう一度お試しください。",clock:"現在の日付が前回の受取日より前になっています。",close:"閉じる",win:"受け取りました！",rewards:"報酬カレンダー",grand:"最終報酬",earned:"受け取り済み",complete:"パスを達成しました！また来月お越しください。",full:"報酬を受け取るには、持ち物に空きを作ってください。",coins:"コイン",device:"ゲストのパスはクラウドにバックアップされていますが、アクセス情報はこの端末にだけ保存されています。"},
    zh:{title:"每日奖励",explain:"本月任意一天都可以从第 1 份奖励开始，按顺序每天领取一份。新月份会重置进度，开始太晚可能无法领取第 28 份大奖。每日于巴西利亚时间 21:00（UTC 00:00）刷新。",claim:"领取",taken:"今天已领取",soon:"即将解锁",today:"下一份奖励",guest:"请登录账号领取。",offline:"请联网领取。",sync:"请先同步农场。",busy:"正在领取…",error:"暂时无法领取，请重试。",clock:"当前日期早于上次领取日期。",close:"关闭",win:"领取成功！",rewards:"奖励日历",grand:"大奖",earned:"已领取",complete:"本月奖励已领完，下个月再来！",full:"请先腾出背包空间，再领取奖励。",coins:"金币",device:"访客通行证已备份到云端，但只有本设备保留访问权限。"}
  };
  const words=()=>copy[language]||copy["pt-BR"];
  const el=(tag,cls,parent)=>{const node=document.createElement(tag);if(cls)node.className=cls;parent.append(node);return node;};
  const entry=el("button","",menu);entry.id="farmLoginRewardsButton";entry.type="button";
  entry.setAttribute("aria-haspopup","dialog");
  const menuIcon=el("img","farm-login-rewards-entry-icon",entry);menuIcon.alt="";
  menuIcon.src="assets/farm-painted/calendar-icon.svg?v=1";
  const menuLabel=el("span","",entry);
  const dialog=el("dialog","farm-login-rewards",document.body);
  dialog.id="farmLoginRewardsDialog";dialog.setAttribute("aria-labelledby","farmLoginRewardsTitle");
  const header=el("header","",dialog);
  const title=el("h2","",header);title.id="farmLoginRewardsTitle";
  const close=el("button","farm-login-rewards-close",header);close.type="button";close.textContent="×";
  const month=el("b","farm-login-rewards-month",dialog);
  const note=el("p","",dialog);
  const grid=el("div","farm-login-rewards-grid",dialog);
  const legend=el("div","farm-login-rewards-legend",dialog);
  const legendCheck=el("span","farm-login-reward-check",legend);
  legendCheck.textContent="\u2713";legendCheck.setAttribute("aria-hidden","true");
  const legendLabel=el("span","",legend);
  const footer=el("footer","",dialog);
  const status=el("div","",footer);status.setAttribute("aria-live","polite");
  const claimButton=el("button","farm-login-rewards-claim",footer);claimButton.type="button";
  let claiming=false,outcome=null,timer=0,autoTimer=0;
  const seenThisLaunch=new Set();
  const presentationKey=(uid,now=Date.now())=>uid+"\n"+FarmLoginRewards.date(now).key;
  function localize(){const w=words();menuLabel.textContent=w.title;title.textContent=w.title;close.setAttribute("aria-label",w.close);}
  function draw(){
    localize();if(!dialog.open)return;
    const w=words(),now=Date.now(),state=FarmLoginRewards.assess(farmState.loginRewards,now);
    const fmtDate=new Intl.DateTimeFormat(language,{day:"numeric",month:"short",timeZone:"UTC"});
    const first=new Date(now);first.setUTCDate(1);
    const last=new Date(first);last.setUTCDate(state.length);
    month.textContent=fmtDate.format(first)+" – "+fmtDate.format(last)+" · "+first.getUTCFullYear();
    const guestMode=window.littleFarmRewardGuestMode?.()??window.LittleFarmProfileUid==="local-guest";
    note.textContent=w.explain+(guestMode?" "+w.device:"");
    grid.setAttribute("aria-label",w.rewards);
    grid.replaceChildren();
    legend.hidden=state.count===0;legendLabel.textContent=w.earned;
    const num=new Intl.NumberFormat(language);
    const describe=prize=>[
      prize.coins?num.format(prize.coins)+" "+w.coins:null,
      prize.item?prize.item.amount+" × "+FarmLoginRewards.itemInfo(prize.item)?.name:null,
      prize.medals?num.format(prize.medals)+" × "+FarmLoginRewards.medalName(language,prize.medals):null
    ].filter(Boolean).join(" + ");
    for(let week=0;week<4;week++){
      const row=el("div","farm-login-rewards-week",grid);
      for(const place of [1,2,3,4,5,6,7]){
        const step=week*7+place,kind=step<=state.count?"earned":step===state.count+1?"today":"soon";
        const prize=FarmLoginRewards.reward(step),art=prize.item&&FarmLoginRewards.itemInfo(prize.item);
        const cell=el("div","farm-login-reward-slot",row);cell.dataset.state=kind;
        if(place===7)cell.dataset.tier=step===28?"grand":"bonus";
        if(kind==="today")cell.setAttribute("aria-current","step");
        const detail=step+" · "+w[kind]+" · "+describe(prize)+(step===28?" · "+w.grand:"");
        cell.setAttribute("aria-label",detail);cell.title=detail;
        const stepLabel=el("b","farm-login-reward-step",cell);stepLabel.textContent=num.format(step);
        if(kind==="earned"){
          const mark=el("span","farm-login-reward-check",stepLabel);mark.textContent="\u2713";mark.setAttribute("aria-hidden","true");
        }
        if(art?.art){
          const badge=el("span","farm-login-rewards-item",cell);
          const img=el("img","",badge);img.alt="";img.src=art.art;if(prize.item.kind==="gold")img.classList.add("farm-golden-art");
          el("small","",badge).textContent="×"+prize.item.amount;
        }
        if(prize.medals){
          const badge=el("span","farm-login-rewards-item farm-login-rewards-medal",cell);
          const img=el("img","",badge);img.alt="";img.src=FarmLoginRewards.MEDAL_ART;
          el("small","",badge).textContent="×"+num.format(prize.medals);
        }
        if(prize.coins)el("span","farm-login-rewards-amount",cell).textContent=num.format(prize.coins);
      }
    }
    const access=window.littleFarmRewardAvailability?.()||"guest";
    claimButton.textContent=state.status==="taken"?w.earned:w.claim;
    claimButton.disabled=claiming||access!=="ready"||state.status!=="ready";
    status.textContent=claiming?w.busy:outcome?.reward?w.win+" "+describe(outcome.reward):
      access!=="ready"?w[access]:outcome?.error?w[outcome.error]:state.status!=="ready"?w[state.status]:describe(FarmLoginRewards.reward(state.count+1));
    clearTimeout(timer);
    timer=setTimeout(()=>{outcome=null;draw();},86400000-now%86400000+100);
  }
  close.addEventListener("click",()=>{if(!claiming)dialog.close();});
  dialog.addEventListener("cancel",event=>{if(claiming)event.preventDefault();});
  dialog.addEventListener("close",()=>{clearTimeout(timer);document.getElementById("farmMoreButton")?.focus({preventScroll:true});});
  function open(){
    if(dialog.open)return;
    closeMore();outcome=null;dialog.showModal();
    const uid=window.LittleFarmProfileUid;
    if(uid)seenThisLaunch.add(presentationKey(uid));
    draw();
  }
  function tryAutoOpen(){
    autoTimer=0;
    const uid=window.LittleFarmProfileUid,now=Date.now();
    if(document.hidden||!uid||dialog.open||seenThisLaunch.has(presentationKey(uid,now))||
      window.LittleFarmCanPlay?.()!==true||!farmState.missions)return;
    const reward=FarmLoginRewards.claim(farmState.loginRewards,now);
    if(!reward||reward.item&&inventorySpaceFor(reward.item.kind,reward.item.id)<reward.item.amount)return;
    const access=window.littleFarmRewardAvailability?.();
    if(access!=="ready"&&access!=="sync")return;
    // Wait for account/terms initialization, guided play, or existing dialogs without replacing them.
    if(farmState.missions.tutorial==="pending"||
      document.querySelector("dialog[open],[role=dialog].show,.farm-guided-tutorial,#puzzleScreen:not(.screen-hidden)")||
      !menu.hidden){
      autoTimer=setTimeout(tryAutoOpen,850);
      return;
    }
    if(access==="ready")open();
  }
  function scheduleAutoOpen(){
    if(!autoTimer&&!document.hidden)autoTimer=setTimeout(tryAutoOpen,0);
  }
  function stopAutoOpen(){clearTimeout(autoTimer);autoTimer=0;}
  entry.addEventListener("click",open);
  claimButton.addEventListener("click",async()=>{
    if(claimButton.disabled||claiming)return;
    claiming=true;outcome=null;draw();
    try{outcome=await window.claimLittleFarmLoginReward();}
    catch(_){outcome={error:"error"};}
    finally{claiming=false;draw();}
  });
  document.getElementById("languageSelect")?.addEventListener("change",draw);
  function accountChanged(){draw();scheduleAutoOpen();}
  window.addEventListener("online",accountChanged);window.addEventListener("offline",()=>{stopAutoOpen();draw();});
  window.addEventListener("littlefarm-login-reward-account",accountChanged);
  window.addEventListener("littlefarm-missions-ready",scheduleAutoOpen);
  window.addEventListener("pageshow",scheduleAutoOpen);
  window.addEventListener("pagehide",stopAutoOpen);
  document.addEventListener("visibilitychange",()=>document.hidden?stopAutoOpen():scheduleAutoOpen());
  document.addEventListener("close",scheduleAutoOpen,true);
  localize();
  scheduleAutoOpen();
}
if(typeof module!=="undefined")module.exports=FarmLoginRewards;
