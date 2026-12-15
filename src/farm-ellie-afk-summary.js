/* Read-only receipt for the existing offline reconciliation, scoped to the current farm in memory. */
(()=>{
  const copy={
    "pt-BR":["Enquanto você estava fora","A Ellie colocou estes itens no inventário. minhocas podem ter sido usadas como isca.","Voltar à fazenda","Fechar"],
    en:["While you were away","Ellie put these items in your inventory. worms may have been used as bait.","Back to the farm","Close"],
    es:["Mientras no estabas","Ellie guardó estos artículos en tu inventario. que haya usado algunas lombrices como cebo.","Volver a la granja","Cerrar"],
    ja:["留守の間に","エリーがこれらのアイテムを持ち物に入れました。","ミミズの一部は釣りのエサに使われた場合があります。","農場に戻る","閉じる"],
    zh:["你离开期间","艾莉将这些物品放入了背包。","有些蚯蚓可能已用作鱼饵。","返回农场","关闭"]
  };
  let pending=null,visible=null,dialog=null;
  const el=(tag,parent,cl)=>{
    const e=document.createElement(tag);if(cl)e.className=cl;parent.append(e);return e;
  };
  const scope=(uid,state)=>uid&&uid===window.LittleFarmProfileUid&&state===farmState;
  function checkAccount(){
    if(pending&&!scope(pending.uid,pending.state))pending=null;
    if(visible&&!scope(visible.uid,visible.state)){visible=null;dialog?.close();}
  }
  function product({kind,id,gold}){
    if(gold)return farmGoldItemInfo(kind,id);
    if(kind==="dish")return {name:farmCookingName(id),art:farmCookingArt(id)};
    if(kind==="fish"||kind==="worm")return farmFishItem(id);
    return {name:livestockText(kind),art:livestockArt(kind)};
  }
  function render(batch){
    if(!dialog){
      dialog=el("dialog",document.body,"farm-ellie-summary");dialog.id="farmEllieAfkSummary";
      dialog.setAttribute("aria-labelledby","farmEllieSummaryTitle");
      dialog.addEventListener("close",()=>{visible=null;});
    }
    const labels=copy[language]||copy["pt-BR"],nf=new Intl.NumberFormat(language);
    dialog.replaceChildren();
    const header=el("header",dialog,"farm-ellie-summary-head"),portrait=el("img",header);
    portrait.alt="";portrait.src="assets/farm-ellie/ellie-0.webp";
    const title=el("h2",header);title.id="farmEllieSummaryTitle";title.textContent=labels[0];
    const close=el("button",header,"farm-ellie-summary-close");close.type="button";close.textContent="×";
    close.setAttribute("aria-label",labels[3]);close.addEventListener("click",()=>dialog.close());
    el("p",dialog).textContent=labels[1]+(Array.from(batch.items.values()).some(item=>item.kind==="fish")?" "+labels[2]:"");
    const list=el("ul",dialog);
    for(const item of batch.items.values()){
      const meta=product(item);if(!meta)continue;
      const row=el("li",list);if(item.gold)row.dataset.gold="true";
      const art=el("img",row);art.src=meta.art;art.alt="";if(item.gold)decorateFarmGold(art);
      el("span",row).textContent=meta.name;
      el("strong",row).textContent="×"+nf.format(item.amount);
    }
    if(!dialog.open)dialog.showModal();
  }
  function queue(uid,state,outputs){
    if(!scope(uid,state)||!outputs.length||window.LittleFarmPracticeTimers)return;
    if(!pending||pending.uid!==uid||pending.state!==state)pending={uid,state,items:new Map(),readyAt:Date.now()+1800};
    for(const item of outputs){
      if(!(item.amount>0))continue;
      const key=JSON.stringify([item.kind,item.id,!!item.gold]),prior=pending.items.get(key);
      pending.items.set(key,{...item,amount:item.amount+(prior?.amount||0)});
    }
  }
  function flush(uid,state){
    checkAccount();
    if(!scope(uid,state)||!pending?.items.size||Date.now()<pending.readyAt||document.hidden||
        window.LittleFarmCanAutomate?.()!==true||state.missions?.tutorial==="pending"||
        !document.getElementById("puzzleScreen")?.classList.contains("screen-hidden")||
        document.querySelector("dialog[open],[role=dialog].show,.farm-guided-tutorial,.overlay.show,#seedShop.show,#farmInventory.show,#farmMoreMenu:not([hidden])"))return;
    const batch=pending;pending=null;visible=batch;render(batch);
  }
  window.addEventListener("littlefarm-login-reward-account",checkAccount);
  window.addEventListener("pagehide",()=>{pending=null;dialog?.close();});
  document.addEventListener("change",event=>{
    if(event.target.id==="languageSelect"&&visible&&dialog?.open)queueMicrotask(()=>{if(visible&&dialog.open)render(visible);});
  });
  window.LittleFarmEllieSummary={queue,flush};
})();
