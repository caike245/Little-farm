const text={
  "pt-BR":{open:"Ajudar na colheita",close:"Fechar",empty:"Não há plantações prontas nesta visita.",note:"Seu amigo recebe a colheita inteira quando o jogo dele sincronizar. Você ganha 1 unidade extra, sem tirar nada da fazenda dele.",item:"Colher para o amigo",queued:"Ajuda enviada. O bônus chega à Caixa de Correio quando seu amigo sincronizar a fazenda.",unavailable:"Este canteiro já recebeu ajuda ou não está mais disponível.",error:"Não foi possível enviar a ajuda. Tente novamente."},
  en:{open:"Help harvest",close:"Close",empty:"No crops are ready on this visit.",note:"Your friend gets the full harvest when their game syncs. You receive 1 extra item, without taking anything from their farm.",item:"Harvest for friend",queued:"Help sent. Your bonus arrives in the mailbox when your friend syncs their farm.",unavailable:"This plot already received help or is no longer available.",error:"Could not send help. Try again."},
  es:{open:"Ayudar con la cosecha",close:"Cerrar",empty:"No hay cultivos listos en esta visita.",note:"Tu amigo recibe toda la cosecha al sincronizar su partida. Tú recibes una unidad extra, sin quitar nada de su granja.",item:"Cosechar para mi amigo",queued:"Ayuda enviada. El bono llega al buzón cuando tu amigo sincroniza su granja.",unavailable:"Esta parcela ya recibió ayuda o no está disponible.",error:"No se pudo enviar la ayuda. Inténtalo de nuevo."},
  ja:{open:"収穫を手伝う",close:"閉じる",empty:"収穫できる作物はありません。",note:"フレンドが同期すると収穫物をすべて受け取ります。あなたには別に1個が贈られます。",item:"友達のために収穫",queued:"お手伝いを送りました。フレンドの農場が同期されるとポストにボーナスが届きます。",unavailable:"この区画はすでに手伝われたか、利用できません。",error:"送信できませんでした。もう一度お試しください。"},
  zh:{open:"帮忙收获",close:"关闭",empty:"没有可收获的作物。",note:"好友的游戏同步后会收到全部收成。你会额外获得1份，不扣除好友的物品。",item:"为好友收获",queued:"已发送帮助。好友同步农场后，奖励将发到邮箱。",unavailable:"此地块已被帮助或不可用。",error:"发送失败，请重试。"}
};
const limitText={
  "pt-BR":"Você já usou as 10 ajudas deste amigo. O limite reinicia às 21h de Brasília.",
  en:"You used all 10 harvest assists for this friend. The limit resets at 9 p.m. Brasília time.",
  es:"Ya usaste las 10 ayudas de cosecha de este amigo. El límite se reinicia a las 21:00 de Brasilia.",
  ja:"このフレンドへの収穫のお手伝いを10回使いました。ブラジリア時間21時にリセットされます。",
  zh:"今天已为这位好友帮忙收获 10 次。次数在巴西利亚时间晚上 9 点重置。"
};
const confirmationText={
  "pt-BR":["Colheita entregue ao seu amigo! Resgate sua unidade extra na Caixa de Correio.","A colheita não estava mais disponível. Esta ajuda não conta no limite."],
  en:["Harvest delivered! Claim your extra item in the mailbox.","The crop was no longer available. This assist doesn’t count toward the limit."],
  es:["¡Cosecha entregada! Recoge tu unidad extra en el buzón.","El cultivo ya no estaba disponible. Esta ayuda no cuenta para el límite."],
  ja:["収穫物を届けました。ボーナスはポストで受け取れます。","収穫できなかったため、回数制限には含まれません。"],
  zh:["收成已送达！请在邮箱领取额外奖励。","作物已不可收获，本次不计入次数。"]
};
const el=(parent,tag,cls)=>{const n=document.createElement(tag);if(cls)n.className=cls;parent.append(n);return n;};
const button=(parent,caption,action)=>{const b=el(parent,"button");b.type="button";b.textContent=caption;b.addEventListener("click",action);return b;};
export function mountVisitHarvest(host,owner,entries,connect,startMatch,allowed){
  const matchCopy={
    "pt-BR":{lost:"Colheita não concluída. Toque no balão para tentar de novo.",bug:"Os insetos acabaram com a tentativa. Toque no balão para tentar de novo."},
    en:{lost:"Harvest not completed. Tap the bubble to try again.",bug:"Pests ended the attempt. Tap the bubble to try again."},
    es:{lost:"Cosecha no completada. Toca el globo para volver a intentarlo.",bug:"Las plagas acabaron con el intento. Toca el globo para volver a intentarlo."},
    ja:{lost:"収穫できませんでした。吹き出しを押して再挑戦できます。",bug:"害虫が発生しました。吹き出しを押して再挑戦できます。"},
    zh:{lost:"收获未完成。点击气泡重试。",bug:"害虫结束了这次尝试。点击气泡重试。"}
  }[language]||{lost:"Colheita não concluída. Toque no balão para tentar de novo.",bug:"Os insetos acabaram com a tentativa. Toque no balão para tentar de novo."};

  const limit=limitText[language]||limitText["pt-BR"],confirmation=confirmationText[language]||confirmationText["pt-BR"];
  const lang=text[language]||text["pt-BR"],sent=new Set(),buttons=new Map(),pendingChecks=new Set();
  const layer=el(host,"div","farm-visit-harvest");
  const status=el(host,"p","farm-visit-harvest-status");
  status.setAttribute("role","status");status.setAttribute("aria-live","polite");
  layer.setAttribute("aria-label",lang.open);layer.setAttribute("role","group");
  let active=true,locked=false,camera=null,readyTimer=0,statusTimer=0;
  function say(message){
    status.textContent=message;
    clearTimeout(statusTimer);
    statusTimer=setTimeout(()=>{status.textContent="";},6500);
  }
  function track(transport,key){
    if(!transport.watchRequest)return;
    let stop,done=false;
    const finish=state=>{
      if(done)return;
      done=true;
      if(stop){pendingChecks.delete(stop);stop();}
      if(active&&state)say(confirmation[state==="granted"?0:1]);
    };
    stop=transport.watchRequest(owner,key,state=>{
      if(state==="granted"||state==="skipped")finish(state);
    },()=>finish());
    if(done)stop();else pendingChecks.add(stop);
  }
  function place(button,anchor){
    button.style.left=anchor.x*camera.unitX+"px";
    button.style.top=anchor.y*camera.unitY+anchor.lift*camera.unitX+"px";
  }
  function draw(){
    clearTimeout(readyTimer);
    if(!active||!camera)return;
    const now=Date.now();
    let next=Infinity;
    for(const row of entries){
      if(sent.has(row.key))continue;
      const anchor=camera.anchors.get([row.x,row.y,row.crop].join("|"));
      if(!anchor)continue;
      if(now<row.at){next=Math.min(next,row.at);continue;}
      if(buttons.has(row.key))continue;
      const action=button(layer,"",async()=>{
        if(!active||locked||action.disabled||sent.has(row.key)||!allowed())return;
        locked=true;action.disabled=true;
        const unlock=()=>{locked=false;action.disabled=false;action.removeAttribute("aria-busy");};
        const complete=async(won,reason)=>{
          if(!active)return;
          if(!won){
            unlock();
            if(reason==="bug")say(matchCopy.bug);
            else if(reason==="moves")say(matchCopy.lost);
            else if(reason==="error")say(lang.error);
            action.focus({preventScroll:true});
            return;
          }
          action.setAttribute("aria-busy","true");
          try{
            const transport=await connect();
            if(!active||!allowed()){unlock();return;}
            await transport.request(owner,row.key,row.crop);
            if(!active)return;
            sent.add(row.key);buttons.delete(row.key);action.remove();locked=false;say(lang.queued);track(transport,row.key);
          }catch(e){
            if(!active)return;
            if(e?.code==="harvest-help/duplicate"){
              sent.add(row.key);buttons.delete(row.key);action.remove();locked=false;say(lang.unavailable);
            }else{say(e?.code==="harvest-help/limit"?limit:lang.error);unlock();}
          }
        };
        action.setAttribute("aria-busy","true");
        try{
          const transport=await connect(),used=await transport.usage?.(owner);
          if(!active||!allowed()){unlock();return;}
          if(used&&used.used>=used.limit){say(limit);unlock();return;}
          action.removeAttribute("aria-busy");
          if(!startMatch(row.crop,complete)){say(lang.error);unlock();}
        }catch(err){if(active){say(err?.code==="harvest-help/limit"?limit:lang.error);unlock();}}
      });
      action.className="farm-visit-harvest-bubble";
      action.setAttribute("aria-label",lang.item+": "+cropName(row.crop));
      action.title=lang.item+": "+cropName(row.crop)+" • "+lang.note;
      const img=el(action,"img");img.src=cropRasterSprite(row.crop,"produce");img.alt="";img.loading="lazy";
      place(action,anchor);buttons.set(row.key,{action,anchor});
    }
    if(Number.isFinite(next))readyTimer=setTimeout(draw,Math.min(2147483647,Math.max(1,next-Date.now())));
  }
  const stop=()=>{
    active=false;for(const stop of pendingChecks)stop();pendingChecks.clear();clearTimeout(readyTimer);clearTimeout(statusTimer);layer.remove();status.remove();buttons.clear();
  };
  stop.position=next=>{
    if(!active)return;
    const resized=!camera||camera.unitX!==next.unitX||camera.unitY!==next.unitY;
    camera=next;
    layer.style.transform="translate("+camera.left+"px,"+camera.top+"px) scale("+camera.zoom+")";
    if(resized){
      for(const {action,anchor} of buttons.values())place(action,anchor);
      draw();
    }
  };
  return stop;
}
