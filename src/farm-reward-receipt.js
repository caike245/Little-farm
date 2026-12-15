/* The same item-row presentation used for Ellie, with no inventory or network effects. */
(()=>{
  const closeNames={"pt-BR":"Fechar",en:"Close",es:"Cerrar",ja:"閉じる",zh:"关闭"};
  let dialog=null,shown=null,timer=0;
  const queued=[];
  const valid=entry=>entry.uid===window.LittleFarmProfileUid&&(!entry.still||entry.still());
  function add(parent,tag,cls,text){
    const el=document.createElement(tag);
    if(cls)el.className=cls;
    if(text!==undefined)el.textContent=text;
    parent.append(el);
    return el;
  }
  function render(entry){
    if(!dialog){
      dialog=add(document.body,"dialog","farm-ellie-summary farm-reward-receipt");
      dialog.id="farmRewardReceipt";dialog.setAttribute("aria-labelledby","farmRewardReceiptTitle");
      dialog.addEventListener("close",()=>{
        const closed=shown;shown=null;
        if(closed&&valid(closed))closed.onClose?.();
        flush();
      });
    }
    shown=entry;
    dialog.replaceChildren();
    const lang=typeof language==="string"?language:"pt-BR",fmt=new Intl.NumberFormat(lang);
    const header=add(dialog,"header","farm-ellie-summary-head");
    const logo=add(header,"img");
    logo.src=entry.icon||"assets/farm-ellie/ellie-0.webp";logo.alt="";
    const title=add(header,"h2",null,entry.title);title.id="farmRewardReceiptTitle";
    const close=add(header,"button","farm-ellie-summary-close","×");close.type="button";
    close.setAttribute("aria-label",closeNames[lang]||closeNames["pt-BR"]);
    close.addEventListener("click",()=>dialog.close());
    if(entry.description)add(dialog,"p",null,entry.description);
    const list=add(dialog,"ul");
    for(const {name,art,amount,golden,paint} of entry.rows){
      const row=add(list,"li");
      const image=add(row,"img");image.src=art;image.alt="";
      if(golden){row.dataset.gold="true";image.classList.add("farm-golden-art");}
      if(typeof paint==="function")paint(image);
      add(row,"span",null,name);add(row,"strong",null,"×"+fmt.format(amount));
    }
    dialog.showModal();close.focus();
  }
  function wrap(data){
    if(!data||!window.LittleFarmProfileUid)return null;
    const rows=(data.rows||[]).filter(r=>r.name&&r.art&&Number.isSafeInteger(r.amount)&&r.amount>0);
    return rows.length?{...data,rows,uid:window.LittleFarmProfileUid}:null;
  }
  function flush(){
    clearTimeout(timer);timer=0;
    if(shown&&!valid(shown)){dialog.close();return;}
    while(queued.length&&!valid(queued[0]))queued.shift();
    if(shown||!queued.length||document.hidden)return;
    if(window.LittleFarmCanPlay?.()&&!document.querySelector("dialog[open],#overlay.show,#seedShop.show,#farmInventory.show,.is-world-editing,.farm-interior-view")){
      render(queued.shift());return;
    }
    timer=setTimeout(flush,900);
  }
  window.LittleFarmRewardReceipt=Object.freeze({
    show(data){
      const entry=wrap(data);if(!entry||!valid(entry))return false;
      if(!document.hidden&&!shown){render(entry);return true;}
      queued.push(entry);flush();return true;
    },
    queue(data){
      const entry=wrap(data);if(!entry||!valid(entry))return false;
      queued.push(entry);flush();return true;
    }
  });
  window.addEventListener("littlefarm-login-reward-account",flush);
  document.addEventListener("visibilitychange",flush);
  window.addEventListener("pagehide",()=>{queued.length=0;if(dialog?.open)dialog.close();});
})();
