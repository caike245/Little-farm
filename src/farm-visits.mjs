import {exportVisit,drawVisit} from "./farm-visit-scene.mjs?v=1";
const copy={
  "pt-BR":{title:"Visitar fazendas",rank:"Ranking",intro:"Veja a última versão sincronizada da fazenda de outros jogadores. A sua também fica visível após sincronizar.",guest:"Entre com Google para continuar.",close:"Fechar",list:"Explorar fazendas",loading:"Carregando…",empty:"Nenhuma fazenda sincronizada por enquanto.",error:"Não foi possível carregar. Tente de novo quando estiver online.",disabled:"Aguardando a ativação das regras de acesso.",missing:"Essa fazenda não está mais disponível.",view:"Somente leitura · última versão sincronizada",name:"Fazenda",points:"XP",coins:"Moedas",combo:"Maior combo",noCombo:"Ainda não há combos registrados.",casual:"Ranking casual, sem prêmios. Os dados são informados pelo jogo do jogador.",noRank:"Ainda não há pontuações."},
  en:{title:"Visit farms",rank:"Ranking",intro:"See other players’ last synced farm. Your farm is also visible after syncing.",guest:"Sign in with Google to continue.",close:"Close",list:"Explore farms",loading:"Loading…",empty:"No synced farms yet.",error:"Could not load this. Try again when online.",disabled:"Waiting for access rules to be enabled.",missing:"This farm is no longer available.",view:"Read only · last synced version",name:"Farm",points:"XP",coins:"Coins",combo:"Best combo",noCombo:"No combos recorded yet.",casual:"Casual leaderboard, without prizes. Data is submitted by each player’s game.",noRank:"No scores yet."},
  zh:{title:"拜访农场",rank:"排行榜",intro:"查看其他玩家最近同步的农场。您的农场同步后也会显示。",guest:"使用 Google 登录后继续。",close:"关闭",list:"浏览农场",loading:"加载中…",empty:"暂时没有同步的农场。",error:"无法加载，请联网重试。",disabled:"访问权限尚未启用。",missing:"这个农场已不可用。",view:"只读 · 最近一次同步的版本",name:"农场",points:"经验",coins:"金币",combo:"最高连击",noCombo:"暂无连击记录。",casual:"休闲排行榜，不设奖励。数据由玩家游戏提交。",noRank:"暂无排名。"}
};
const t=k=>(copy[language]||copy["pt-BR"])[k];
const add=(parent,tag,cls)=>{const el=document.createElement(tag);if(cls)el.className=cls;parent.append(el);return el;};
const btn=(parent,key,fn)=>{const el=add(parent,"button");el.type="button";el.textContent=t(key);el.addEventListener("click",fn);return el;};
const capped=(n)=>Math.min(Number.MAX_SAFE_INTEGER,Math.max(0,Math.trunc(Number(n)||0)));
export function mountFarmVisits({access,enabled}){
  const entry=btn(document.getElementById("farmAccountSettings"),"title",()=>open("list"));
  entry.className="farm-visits-button";
  const rankTab=document.getElementById("farmRankingButton");
  const dialog=add(document.body,"dialog","farm-visits-dialog");
  dialog.id="farmVisitsDialog";dialog.setAttribute("aria-labelledby","farmVisitsTitle");
  const panel=add(dialog,"section","seed-shop-card farm-visits-panel");
  const header=add(panel,"header","seed-shop-head");
  const crest=add(header,"img","farm-ui-sprite panel-title-sprite");crest.alt="";
  const h=add(header,"h2");h.id="farmVisitsTitle";
  const close=add(header,"button","seed-shop-close");close.type="button";close.innerHTML=farmSprite("close");close.autofocus=true;
  close.addEventListener("click",()=>dialog.close());
  dialog.addEventListener("click",event=>{if(event.target===dialog)dialog.close();});
  const nav=add(panel,"div"),status=add(panel,"p","seed-inventory farm-visits-status");
  status.setAttribute("role","status");
  const body=add(panel,"div","farm-visits-body");
  let generation=0,api=null,rankCache=new Map();
  const clear=(keepNav=false)=>{generation++;if(!keepNav)nav.replaceChildren();body.replaceChildren();status.textContent="";};
  const err=e=>t(e?.code==="permission-denied"?"disabled":"error");
  const refresh=()=>{entry.textContent=t("title");if(dialog.open)dialog.close();};
  const page=(title,keepNav=false)=>{
    clear(keepNav);h.textContent=title;return generation;
  };
  const current=g=>dialog.open&&g===generation&&api===access();
  dialog.addEventListener("close",()=>{
    clear();api=null;rankCache.clear();rankTab.setAttribute("aria-expanded","false");
    delete dialog.dataset.mode;
  });
  document.getElementById("languageSelect").addEventListener("change",refresh);
  if(enabled){
    rankTab.disabled=false;rankTab.removeAttribute("aria-disabled");
    rankTab.setAttribute("aria-haspopup","dialog");rankTab.setAttribute("aria-controls",dialog.id);rankTab.setAttribute("aria-expanded","false");
    rankTab.addEventListener("click",()=>open("rank"));
  }
  function open(target){
    if(dialog.open)return;
    api=access();page(t(target==="list"?"title":"rank"));
    dialog.dataset.mode=target;
    crest.src=farmSpriteData[target==="rank"?"ranking":"farm"];
    close.setAttribute("aria-label",t("close"));
    nav.className=target==="rank"?"shop-tabs farm-rank-tabs":"farm-account-buttons";
    dialog.showModal();
    rankTab.setAttribute("aria-expanded",String(target==="rank"));
    if(!enabled){status.textContent=t("disabled");return;}
    if(!api){status.textContent=t("guest");return;}
    if(target==="list"){void list();return;}
    for(const [key,label,icon] of [["xp","points","star"],["coins","coins","coin"],["bestCombo","combo","ranking"]]){
      const button=btn(nav,label,()=>void rank(key));button.className="shop-tab";button.dataset.field=key;
      button.innerHTML=farmSprite(icon);
      add(button,"span").textContent=t(label);
    }
    void rank("xp");
  }
  async function list(){
    const g=page(t("title"));status.textContent=t("loading");
    try{
      const records=await api.list();if(!current(g))return;
      status.textContent=records.length?t("intro"):t("empty");
      const rows=add(body,"div","farm-visits-grid");
      for(const record of records){
        const item=btn(rows,"name",()=>void view(record));item.textContent=String(record.name||t("name")).slice(0,28);
      }
    }catch(e){if(current(g))status.textContent=err(e);}
  }
  async function view(record){
    const g=page(String(record.name||t("name")).slice(0,28));btn(nav,"list",()=>void list());status.textContent=t("loading");
    try{
      const raw=await api.read(record.id);if(!current(g))return;
      if(!raw){status.textContent=t("missing");return;}
      const canvas=add(body,"canvas","farm-visit-preview");canvas.setAttribute("aria-label",t("view"));
      await drawVisit(canvas,raw);
      if(current(g))status.textContent=t("view");
    }catch(e){if(current(g)){body.replaceChildren();status.textContent=err(e);}}
  }
  async function rank(field){
    const g=page(t("rank"),true);status.textContent=t("loading");
    for(const button of nav.children){
      const selected=button.dataset.field===field;
      button.setAttribute("aria-pressed",String(selected));button.classList.toggle("active",selected);
    }
    panel.scrollTop=0;
    try{
      const found=rankCache.get(field)||await api.rank(field);if(!current(g))return;
      rankCache.set(field,found);status.textContent=t(found.length?"casual":field==="bestCombo"?"noCombo":"noRank");
      if(!found.length)return;
      const rows=add(body,"ol","farm-rank-rows");rows.setAttribute("role","list");
      for(const [index,row] of found.entries()){
        const li=add(rows,"li","farm-rank-row");
        add(li,"span","farm-rank-position").textContent=String(index+1);
        const name=add(li,"span","farm-rank-name");
        name.textContent=String(row.name||t("name")).slice(0,28);
        const score=new Intl.NumberFormat(language).format(capped(row.score));
        add(li,"b").textContent=field==="bestCombo"?"×"+score:score;
      }
    }catch(e){if(current(g))status.textContent=err(e);}
  }
  const published=new Map(),inflight=new Map(),again=new Set(),denied=new Set();
  async function publish(uid){
    const bound=access();if(!enabled||!bound||denied.has(uid)||!navigator.onLine)return;
    if(inflight.has(uid)){again.add(uid);return;}
    let scene=null;try{scene=exportVisit();}catch(_){}
    const rank={xp:capped(farmState.xp),coins:capped(farmState.coins)},name=farmPublicName(uid);
    if(farmState.bestCombo>=2)rank.bestCombo=farmState.bestCombo;
    const previous=published.get(uid)||{},rankHash=JSON.stringify({name,...rank});
    const map=scene!==previous.scene?scene:null;
    const patch={name,directory:!!map||(name!==previous.name&&!!previous.scene),scene:map,rank:rankHash!==previous.rank?rank:null};
    if(!patch.directory&&!patch.rank)return;
    const job=bound.publish(uid,patch);
    inflight.set(uid,job);
    try{await job;published.set(uid,{name,scene:scene||previous.scene,rank:rankHash});}
    catch(e){if(e?.code==="permission-denied")denied.add(uid);}
    finally{
      inflight.delete(uid);
      if(again.delete(uid)&&bound===access())void publish(uid);
    }
  }
  return {refresh,publish};
}
