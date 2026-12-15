const text={
  "pt-BR":{open:"Ajudar na colheita",close:"Fechar",empty:"Não há plantações prontas nesta visita.",note:"Seu amigo recebe a colheita inteira quando o jogo dele sincronizar. Você ganha 1 unidade extra, sem tirar nada da fazenda dele.",item:"Colher para o amigo",queued:"Ajuda enviada. O bônus chega depois que a colheita for salva.",unavailable:"Este canteiro já recebeu ajuda ou não está mais disponível.",error:"Não foi possível enviar a ajuda. Tente novamente."},
  en:{open:"Help harvest",close:"Close",empty:"No crops are ready on this visit.",note:"Your friend gets the full harvest when their game syncs. You receive 1 extra item, without taking anything from their farm.",item:"Harvest for friend",queued:"Help sent. Your bonus arrives after the harvest is saved.",unavailable:"This plot already received help or is no longer available.",error:"Could not send help. Try again."},
  es:{open:"Ayudar con la cosecha",close:"Cerrar",empty:"No hay cultivos listos en esta visita.",note:"Tu amigo recibe toda la cosecha al sincronizar su partida. Tú recibes una unidad extra, sin quitar nada de su granja.",item:"Cosechar para mi amigo",queued:"Ayuda enviada. El bono llega cuando se guarda la cosecha.",unavailable:"Esta parcela ya recibió ayuda o no está disponible.",error:"No se pudo enviar la ayuda. Inténtalo de nuevo."},
  ja:{open:"収穫を手伝う",close:"閉じる",empty:"収穫できる作物はありません。",note:"フレンドが同期すると収穫物をすべて受け取ります。あなたには別に1個が贈られます。",item:"友達のために収穫",queued:"お手伝いを送りました。保存後にボーナスが届きます。",unavailable:"この区画はすでに手伝われたか、利用できません。",error:"送信できませんでした。もう一度お試しください。"},
  zh:{open:"帮忙收获",close:"关闭",empty:"没有可收获的作物。",note:"好友的游戏同步后会收到全部收成。你会额外获得1份，不扣除好友的物品。",item:"为好友收获",queued:"已发送帮助。保存收成后发放奖励。",unavailable:"此地块已被帮助或不可用。",error:"发送失败，请重试。"}
};
const el=(parent,tag,cls)=>{const n=document.createElement(tag);if(cls)n.className=cls;parent.append(n);return n;};
const button=(parent,caption,action)=>{const b=el(parent,"button");b.type="button";b.textContent=caption;b.addEventListener("click",action);return b;};
export function mountVisitHarvest(host,owner,entries,connect){
  const lang=text[language]||text["pt-BR"],sent=new Set(),group=el(host,"aside","farm-visit-harvest"),
    panel=el(group,"section","farm-visit-harvest-panel");
  let active=true;
  group.setAttribute("aria-label",lang.open);panel.hidden=true;
  const title=el(panel,"h3");title.textContent=lang.open;
  el(panel,"p").textContent=lang.note;
  const list=el(panel,"div","farm-visit-harvest-list"),status=el(panel,"p","farm-visit-harvest-status");
  status.setAttribute("role","status");
  const close=button(panel,lang.close,()=>{panel.hidden=true;toggle.setAttribute("aria-expanded","false");toggle.focus({preventScroll:true});});
  const toggle=button(group,lang.open,()=>{
    panel.hidden=!panel.hidden;toggle.setAttribute("aria-expanded",String(!panel.hidden));
    if(!panel.hidden){draw();close.focus({preventScroll:true});}
  });
  toggle.className="farm-visit-harvest-toggle";toggle.setAttribute("aria-expanded","false");
  function draw(){
    list.replaceChildren();status.textContent="";
    const now=Date.now(),available=entries.filter(row=>now>=row.at&&!sent.has(row.key));
    if(!available.length){el(list,"p").textContent=lang.empty;return;}
    for(const row of available){
      const item=el(list,"article"),img=el(item,"img");img.src=cropRasterSprite(row.crop,"produce");img.alt="";img.loading="lazy";
      const title=el(item,"b");title.textContent=cropName(row.crop);
      const action=button(item,lang.item,async()=>{
        action.disabled=true;
        try{
          await (await connect()).request(owner,row.key,row.crop);
          if(!active)return;
          sent.add(row.key);draw();status.textContent=lang.queued;
        }catch(e){
          if(!active)return;
          if(e?.code==="harvest-help/unavailable"){sent.add(row.key);draw();status.textContent=lang.unavailable;}
          else{status.textContent=lang.error;action.disabled=false;}
        }
      });
      action.setAttribute("aria-label",lang.item+": "+title.textContent);
    }
  }
  return ()=>{active=false;group.remove();};
}
