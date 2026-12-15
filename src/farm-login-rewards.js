/* Daily login rewards use real calendar days at the game's 21h Brasília rollover. */
const FarmLoginRewards=(()=>{
  const milestones={7:250,14:600,21:1200,28:2500};
  function date(now=Date.now()){
    const utc=new Date(now),year=utc.getUTCFullYear(),month=utc.getUTCMonth()+1,day=utc.getUTCDate();
    return {month:year+"-"+String(month).padStart(2,"0"),day,length:new Date(Date.UTC(year,month,0)).getUTCDate()};
  }
  function normalize(value){
    const month=value?.month;
    if(typeof month!=="string"||!/^[2-9]\d{3}-(0[1-9]|1[0-2])$/.test(month))return null;
    const [y,m]=month.split("-").map(Number),last=new Date(Date.UTC(y,m,0)).getUTCDate();
    const days=Array.isArray(value.days)?[...new Set(value.days.filter(n=>Number.isSafeInteger(n)&&n>=1&&n<=last))].sort((a,b)=>a-b):[];
    return days.length?{month,days}:null;
  }
  function reward(day,length){
    if(day===30||(length<30&&day===length))return 10000;
    if(milestones[day])return milestones[day];
    return day===31?40:Math.min(30,8+day-1);
  }
  function assess(value,now=Date.now()){
    const current=date(now),saved=normalize(value);
    if(!saved||saved.month<current.month)return {...current,days:[],status:"ready"};
    if(saved.month>current.month)return {...current,days:[],status:"clock"};
    const {days}=saved;
    return {...current,days,status:days.includes(current.day)?"taken":days.at(-1)>current.day?"clock":"ready"};
  }
  function claim(value,now=Date.now()){
    const current=assess(value,now);
    return current.status==="ready"?{state:{month:current.month,days:[...current.days,current.day]},coins:reward(current.day,current.length)}:null;
  }
  return {date,normalize,reward,assess,claim};
})();

function mountFarmLoginRewards(menu,closeMore){
  const copy={
    "pt-BR":{title:"Recompensas diárias",explain:"Resgate o prêmio do dia do calendário. Dias perdidos não podem ser recuperados. O dia vira às 21h de Brasília.",claim:"Resgatar",taken:"Já resgatado",untaken:"Perdido",soon:"Em breve",today:"Hoje",guest:"Entre na sua conta para resgatar.",offline:"Conecte-se para resgatar.",sync:"Sincronize sua fazenda antes de resgatar.",busy:"Resgatando…",error:"Não foi possível resgatar agora. Tente novamente.",clock:"A data está atrás do último resgate.",close:"Fechar",win:"Resgatado! +{n} moedas",rewards:"Calendário de recompensas",grand:"Prêmio principal"},
    en:{title:"Daily rewards",explain:"Claim the reward for the current calendar day. Missed days cannot be claimed later. The day changes at 9 p.m. Brasília time (00:00 UTC).",claim:"Claim",taken:"Claimed",untaken:"Missed",soon:"Upcoming",today:"Today",guest:"Sign in to claim rewards.",offline:"Connect to claim rewards.",sync:"Sync your farm before claiming.",busy:"Claiming…",error:"Could not claim the reward. Try again.",clock:"The date is behind your last claim.",close:"Close",win:"Claimed! +{n} coins",rewards:"Rewards calendar",grand:"Grand prize"},
    zh:{title:"每日奖励",explain:"领取当天的日历奖励。错过的日期无法补领。每天于 UTC 00:00（巴西利亚时间 21:00）更新。",claim:"领取",taken:"已领取",untaken:"已错过",soon:"即将到来",today:"今天",guest:"登录后即可领取奖励。",offline:"请联网后领取奖励。",sync:"领取前请先同步农场。",busy:"领取中…",error:"暂时无法领取，请重试。",clock:"当前日期早于上次领取日期。",close:"关闭",win:"领取成功！+{n} 金币",rewards:"奖励日历",grand:"大奖"}
  };
  const words=()=>copy[language]||copy["pt-BR"];
  const el=(tag,cls,parent)=>{const node=document.createElement(tag);if(cls)node.className=cls;parent.append(node);return node;};
  const entry=el("button","",menu);entry.id="farmLoginRewardsButton";entry.type="button";
  entry.setAttribute("aria-haspopup","dialog");
  const dialog=el("dialog","farm-login-rewards",document.body);
  dialog.id="farmLoginRewardsDialog";dialog.setAttribute("aria-labelledby","farmLoginRewardsTitle");
  const header=el("header","",dialog);
  const title=el("h2","",header);title.id="farmLoginRewardsTitle";
  const close=el("button","farm-login-rewards-close",header);close.type="button";close.textContent="×";
  const month=el("b","farm-login-rewards-month",dialog);
  const note=el("p","",dialog);
  const grid=el("div","farm-login-rewards-grid",dialog);
  const footer=el("footer","",dialog);
  const status=el("div","",footer);status.setAttribute("aria-live","polite");
  const claimButton=el("button","farm-login-rewards-claim",footer);claimButton.type="button";
  let claiming=false,outcome=null,timer=0;
  function localize(){const w=words();entry.textContent=w.title;title.textContent=w.title;close.setAttribute("aria-label",w.close);}
  function draw(){
    localize();if(!dialog.open)return;
    const w=words(),now=Date.now(),state=FarmLoginRewards.assess(farmState.loginRewards,now);
    month.textContent=new Intl.DateTimeFormat(language,{month:"long",year:"numeric",timeZone:"UTC"}).format(now);
    note.textContent=w.explain;
    grid.setAttribute("aria-label",w.rewards);
    grid.replaceChildren();
    const num=new Intl.NumberFormat(language);
    const weekdays=new Intl.DateTimeFormat(language,{weekday:"narrow",timeZone:"UTC"});
    const firstWeekday=new Date(now);
    firstWeekday.setUTCDate(1);
    const offset=firstWeekday.getUTCDay();
    for(let i=0;i<7;i++){
      const cap=el("span","farm-login-rewards-weekday",grid);
      cap.textContent=weekdays.format(Date.UTC(2024,0,7+i));
      cap.setAttribute("aria-hidden","true");
    }
    for(let i=0;i<offset;i++)el("span","",grid).setAttribute("aria-hidden","true");
    for(let day=1;day<=state.length;day++){
      const kind=state.days.includes(day)?"taken":day<state.day?"untaken":day===state.day?"today":"soon";
      const amount=FarmLoginRewards.reward(day,state.length);
      const cell=el("div","farm-login-reward-slot",grid);cell.dataset.state=kind;
      if(amount>=250)cell.dataset.tier=amount>=10000?"grand":"bonus";
      if(day===state.day)cell.setAttribute("aria-current","date");
      cell.setAttribute("aria-label",day+" · "+w[kind]+" · "+num.format(amount));
      if(amount>=10000)cell.title=w.grand;
      el("b","",cell).textContent=day+(kind==="taken"?" ✓":"");
      el("span","farm-login-rewards-amount",cell).textContent=num.format(amount);
    }
    const access=window.littleFarmRewardAvailability?.()||"guest";
    claimButton.textContent=w.claim;
    claimButton.disabled=claiming||access!=="ready"||state.status!=="ready";
    status.textContent=claiming?w.busy:outcome?.coins?w.win.replace("{n}",num.format(outcome.coins)):
      access!=="ready"?w[access]:outcome?.error?w[outcome.error]:state.status!=="ready"?w[state.status]:"";
    clearTimeout(timer);
    timer=setTimeout(()=>{outcome=null;draw();},86400000-now%86400000+100);
  }
  close.addEventListener("click",()=>dialog.close());
  dialog.addEventListener("close",()=>{clearTimeout(timer);document.getElementById("farmMoreButton")?.focus({preventScroll:true});});
  entry.addEventListener("click",()=>{closeMore();outcome=null;dialog.showModal();draw();});
  claimButton.addEventListener("click",async()=>{
    if(claimButton.disabled||claiming)return;
    claiming=true;outcome=null;draw();
    try{outcome=await window.claimLittleFarmLoginReward();}
    catch(_){outcome={error:"error"};}
    finally{claiming=false;draw();}
  });
  document.getElementById("languageSelect")?.addEventListener("change",draw);
  window.addEventListener("online",draw);window.addEventListener("offline",draw);
  window.addEventListener("littlefarm-login-reward-account",draw);
  localize();
}
if(typeof module!=="undefined")module.exports=FarmLoginRewards;
