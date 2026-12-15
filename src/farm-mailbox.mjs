import {openFarmSocialSession} from "./farm-friend-harvest-sync.mjs?v=1";
import {connectFarmSocialRtdb} from "./farm-social-rtdb.mjs?v=2";

/* Edit this catalog to publish in-game system notices. IDs are permanent per message.
   Never reuse an ID for a different notice; no network request or user-generated content. */
const notices=Object.freeze([
 {id:"welcome-to-little-farm",copy:{
  "pt-BR":{title:"Boas-vindas à sua fazenda!",body:"Esta é a Caixa de Correio do Little Farm. Aqui você vai encontrar avisos sobre novidades e atualizações do jogo. Boa colheita!"},
  en:{title:"Welcome to your farm!",body:"This is the Little Farm mailbox. This is where you’ll find game news and update notices. Happy harvesting!"},
  es:{title:"¡Bienvenido a tu granja!",body:"Este es el buzón de Little Farm. Aquí encontrarás avisos sobre novedades y actualizaciones del juego. ¡Que tengas una buena cosecha!"},
  ja:{title:"あなたの農場へようこそ！",body:"ここは Little Farm のポストです。ゲームの新情報やアップデートのお知らせが届きます。収穫をお楽しみください！"},
  zh:{title:"欢迎来到你的农场！",body:"这是 Little Farm 的邮箱。你可以在这里查看游戏新闻和更新通知。祝你收获满满！"}
 }}
]);
const labels={
 "pt-BR":{title:"Caixa de Correio",sender:"Equipe do Little Farm",unread:"Não lida",count:"{n} não lidas",close:"Fechar caixa de correio",back:"Voltar às mensagens",empty:"Nenhuma mensagem por enquanto.",save:"Não foi possível salvar a leitura. Tente novamente."},
 en:{title:"Mailbox",sender:"Little Farm team",unread:"Unread",count:"{n} unread",close:"Close mailbox",back:"Back to messages",empty:"No messages yet.",save:"Your read status could not be saved. Please try again."},
 es:{title:"Buzón",sender:"Equipo de Little Farm",unread:"Sin leer",count:"{n} sin leer",close:"Cerrar el buzón",back:"Volver a los mensajes",empty:"Todavía no hay mensajes.",save:"No se pudo marcar el mensaje como leído. Inténtalo de nuevo."},
 ja:{title:"ポスト",sender:"Little Farm 運営チーム",unread:"未読",count:"未読 {n} 件",close:"ポストを閉じる",back:"メッセージ一覧に戻る",empty:"まだメッセージはありません。",save:"既読にできませんでした。もう一度お試しください。"},
 zh:{title:"邮箱",sender:"Little Farm 团队",unread:"未读",count:"{n} 封未读",close:"关闭邮箱",back:"返回邮件列表",empty:"暂时没有邮件。",save:"无法保存阅读状态，请重试。"}
};
const invitationLabels={
 "pt-BR":["Convite de amizade","{name} quer adicionar você como amigo.","Aceitar","Recusar","Pendente","Não foi possível responder ao convite. Tente novamente."],
 en:["Friend request","{name} wants to add you as a friend.","Accept","Decline","Pending","Couldn't respond to the request. Please try again."],
 es:["Solicitud de amistad","{name} quiere agregarte a sus amigos.","Aceptar","Rechazar","Pendiente","No se pudo responder. Inténtalo de nuevo."],
 ja:["フレンド申請","{name}さんからフレンド申請が届きました。","承認","拒否","保留中","返信できませんでした。もう一度お試しください。"],
 zh:["好友申请","{name} 想添加你为好友。","接受","拒绝","待处理","无法回应好友申请，请重试。"]
};
let inviteOwner=null,inviteRows=[],inviteReply=null,notifyInvites=()=>{};
export function startFarmMailboxInvites({account,publicName,openSession=openFarmSocialSession,connect=connectFarmSocialRtdb}){
 let uid=null,epoch=0,stop=null,retry=0;
 const live=(id,stamp)=>uid===id&&epoch===stamp&&account()?.uid===id;
 const refresh=()=>{
  const user=account(),id=user?.uid||null;
  if(id===uid)return;
  clearTimeout(retry);stop?.();stop=null;uid=id;
  const stamp=++epoch;
  inviteOwner=id;inviteRows=[];inviteReply=null;notifyInvites();
  if(!id)return;
  const failed=()=>{
   if(!live(id,stamp))return;
   stop?.();stop=null;
   clearTimeout(retry);retry=setTimeout(()=>{if(live(id,stamp)){uid=null;refresh();}},20000);
  };
  inviteReply=async(row,accept)=>{
   if(!live(id,stamp))throw new Error("Farm account changed");
   const api=await connect(id);
   if(!live(id,stamp))throw new Error("Farm account changed");
   if(accept){await api.publishPlayer(publicName(id));if(!live(id,stamp))throw new Error("Farm account changed");}
   await (accept?api.acceptRequest(row.uid):api.declineRequest(row.uid));
   if(live(id,stamp)){inviteRows=inviteRows.filter(msg=>msg.uid!==row.uid);notifyInvites();}
  };
  void openSession(user).then(({R,db})=>{
   if(!live(id,stamp))return;
   const query=R.query(R.ref(db,"farmSocialRequests/v1/"+id),R.orderByKey(),R.limitToFirst(60));
   stop=R.onValue(query,snapshot=>{
    if(!live(id,stamp))return;
    const next=[];
    snapshot.forEach(item=>{
     const row=item.val();
     if(item.key!==id&&row?.uid===item.key&&/^[A-Za-z0-9_-]{1,128}$/.test(item.key)
       &&typeof row.name==="string"&&row.name.length>0&&row.name.length<=28&&!/[@\p{Cc}\p{Cf}]/u.test(row.name))
      next.push({kind:"invite",uid:row.uid,name:row.name});
    });
    inviteRows=next;notifyInvites();
   },failed);
  }).catch(failed);
 };
 window.addEventListener("littlefarm-login-reward-account",refresh);
 window.addEventListener("online",refresh);
 refresh();
}
const artSrc="assets/farm-mailbox/envelope.svg";
const lang=()=>typeof language!=="undefined"&&Object.hasOwn(labels,language)?language:"pt-BR";
const label=(key,n)=>labels[lang()][key].replace("{n}",n??"");
const make=(parent,tag,className,text)=>{
 const node=document.createElement(tag);
 if(className)node.className=className;
 if(text!==undefined)node.textContent=text;
 parent.append(node);return node;
};
const art=parent=>{const img=make(parent,"img","farm-mailbox-envelope");img.src=artSrc;img.alt="";img.draggable=false;return img;};
const button=(parent,id,cls,text,click)=>{
 const el=make(parent,"button",cls,text);
 if(id)el.id=id;
 el.type="button";el.addEventListener("click",click);return el;
};
const app=document.getElementById("farmScreen"),more=document.getElementById("farmMoreMenu");
if(app&&more){
 const menu=button(more,"farmMailboxMenuButton","",undefined,()=>show(menu));art(menu);
 const menuName=make(menu,"span");
 const menuBadge=make(menu,"b","farm-mailbox-menu-badge");menuBadge.setAttribute("aria-hidden","true");
 const shortcut=button(app,"farmMailboxShortcut","farm-mailbox-shortcut",undefined,()=>show(shortcut));
 art(shortcut);const indicator=make(shortcut,"b","farm-mailbox-unread");indicator.setAttribute("aria-hidden","true");
 const modal=make(document.body,"dialog","farm-mailbox-dialog");
 modal.id="farmMailboxDialog";modal.setAttribute("aria-labelledby","farmMailboxTitle");
 for(const el of [menu,shortcut]){el.setAttribute("aria-haspopup","dialog");el.setAttribute("aria-controls",modal.id);}
 const panel=make(modal,"section","seed-shop-card farm-mailbox-card");
 const head=make(panel,"header","seed-shop-head");art(head);
 const title=make(head,"h2");title.id="farmMailboxTitle";
 const close=button(head,null,"seed-shop-close farm-mailbox-close","×",()=>modal.close());
 const contents=make(panel,"div","farm-mailbox-content");
 let showing=null,opener=null,profileAtOpen=null,stateAtOpen=null;
 const canOpen=()=>!!window.LittleFarmProfileUid&&window.LittleFarmCanPlay?.()===true;
 const pending=()=>inviteOwner===window.LittleFarmProfileUid?inviteRows:[];
 const inviteLabel=(i,name)=>invitationLabels[lang()][i].replace("{name}",()=>name??"");
 const readIds=()=>new Set(Array.isArray(farmState.mailboxSeen)?farmState.mailboxSeen:[]);
 function refresh(){
  const enabled=canOpen();
  if(modal.open&&(!enabled||profileAtOpen!==window.LittleFarmProfileUid||stateAtOpen!==farmState))modal.close();
  const seen=readIds(),count=enabled?notices.filter(msg=>!seen.has(msg.id)).length+pending().length:0;
  shortcut.hidden=count===0;menuBadge.hidden=indicator.hidden=count===0;
  menu.disabled=!enabled;
  const countLabel=count?label("count",new Intl.NumberFormat(lang()).format(count)):"";
  menuName.textContent=title.textContent=label("title");
  menuBadge.textContent=indicator.textContent=countLabel?new Intl.NumberFormat(lang()).format(count):"";
  menu.setAttribute("aria-label",count?label("title")+" · "+countLabel:label("title"));
  shortcut.setAttribute("aria-label",menu.getAttribute("aria-label"));
  close.setAttribute("aria-label",label("close"));
 }
 function render(){
  refresh();contents.replaceChildren();
  if(showing){
   const back=button(contents,"farmMailboxBack","farm-mailbox-back",label("back"),()=>{showing=null;render();contents.querySelector("button")?.focus();});
   if(showing.kind==="invite"){
    const msg=showing,note=make(contents,"article","farm-mailbox-letter");
    make(note,"small",null,msg.name);make(note,"h3",null,inviteLabel(0));make(note,"p",null,inviteLabel(1,msg.name));
    const actions=make(note,"div","farm-friends-actions");
    const act=async accepted=>{
     accept.disabled=decline.disabled=true;
     try{if(!inviteReply)throw new Error("No invitation session");await inviteReply(msg,accepted);}
     catch(_){if(modal.open&&showing===msg){accept.disabled=decline.disabled=false;status.textContent=inviteLabel(5);}}
    };
    const accept=button(actions,null,"farm-friends-action",inviteLabel(2),()=>void act(true));
    const decline=button(actions,null,"farm-friends-action farm-friends-quiet",inviteLabel(3),()=>void act(false));
    const status=make(note,"p","farm-mailbox-error");status.setAttribute("role","status");return back;
   }
   const copy=showing.copy[lang()],note=make(contents,"article","farm-mailbox-letter");
   make(note,"small",null,label("sender"));make(note,"h3",null,copy.title);make(note,"p",null,copy.body);
   return back;
  }
  const seen=readIds(),list=make(contents,"ul","farm-mailbox-list");
  for(const msg of pending()){
   const row=make(list,"li"),opens=button(row,null,"farm-mailbox-letter-button",undefined,()=>{showing=msg;render()?.focus();});
   art(opens);const words=make(opens,"span","farm-mailbox-row-copy");
   make(words,"strong",null,inviteLabel(0));make(words,"small",null,msg.name);
   make(opens,"b","farm-mailbox-letter-status",inviteLabel(4));
  }
  for(const msg of notices){
   const row=make(list,"li"),opens=button(row,null,"farm-mailbox-letter-button",undefined,()=>read(msg));
   art(opens);const words=make(opens,"span","farm-mailbox-row-copy");
   make(words,"strong",null,msg.copy[lang()].title);make(words,"small",null,label("sender"));
   if(!seen.has(msg.id))make(opens,"b","farm-mailbox-letter-status",label("unread"));
  }
  if(!notices.length)make(contents,"p",null,label("empty"));
  return contents.querySelector("button")||close;
 }
 function read(msg){
  if(!canOpen()||profileAtOpen!==window.LittleFarmProfileUid||stateAtOpen!==farmState)return;
  const previous=farmState.mailboxSeen;
  if(!readIds().has(msg.id)){
   farmState.mailboxSeen=[...readIds(),msg.id].slice(-96);
   if(!persistFarmState()){
    if(previous===undefined)delete farmState.mailboxSeen;else farmState.mailboxSeen=previous;
    make(contents,"p","farm-mailbox-error",label("save")).setAttribute("role","status");
    return;
   }
  }
  showing=msg;render()?.focus();
 }
 function show(trigger){
  if(!canOpen()||modal.open||document.querySelector("dialog[open]"))return;
  closeOtherMenus?.();closeFarmMore?.();
  opener=trigger;profileAtOpen=window.LittleFarmProfileUid;stateAtOpen=farmState;showing=null;
  const initial=render();modal.showModal();initial?.focus();
 }
 modal.addEventListener("click",event=>{if(event.target===modal)modal.close();});
 modal.addEventListener("close",()=>{
  showing=null;profileAtOpen=stateAtOpen=null;contents.replaceChildren();
  const focus=opener?.getClientRects().length?opener:document.getElementById("farmMoreButton");
  opener=null;focus?.focus({preventScroll:true});
 });
 for(const event of ["littlefarm-clock-change","littlefarm-login-reward-account","online","offline"])window.addEventListener(event,refresh);
 window.FarmSaveStore?.onWrite(()=>queueMicrotask(refresh));
 document.getElementById("languageSelect")?.addEventListener("change",()=>{if(modal.open)render();else refresh();});
 const login=document.getElementById("farmLoginGate");
 if(login)new MutationObserver(refresh).observe(login,{attributes:true,attributeFilter:["open"]});
 notifyInvites=()=>{
  if(modal.open){
   if(showing?.kind==="invite"){
    const next=pending().find(msg=>msg.uid===showing.uid);
    if(next?.name===showing.name){refresh();return;}
    showing=next||null;
   }else if(showing){refresh();return;}
   render()?.focus();
  }else refresh();
 };
 app.classList.add("farm-mailbox-mounted");refresh();
}
