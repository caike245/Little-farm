import {createFarmFriends} from "./farm-friends.mjs?v=1";

const browserSdk="https://www.gstatic.com/firebasejs/13.4.0/";
const invitePattern=/^[A-Za-z0-9]{20}$/;
const copy={
  "pt-BR":{title:"Amigos",intro:"Convide alguém e visite a fazenda dos seus amigos.",email:"E-mail do amigo",create:"Preparar convite",open:"Abrir no e-mail",copy:"Copiar convite",copied:"Convite copiado.",ready:"O convite está pronto. Envie pelo seu e-mail. Só a conta desse endereço pode aceitar, em até 7 dias.",close:"Fechar",list:"Meus amigos",refresh:"Atualizar lista",empty:"Ainda não há amigos. Envie seu primeiro convite!",loading:"Carregando…",sign:"Vincule sua conta ao Google para convidar e visitar amigos.",verified:"Entre com uma conta de e-mail verificado para usar Amigos.",invite:"Convite de {name}",accept:"Aceitar amizade",later:"Agora não",visit:"Visitar fazenda",back:"Voltar aos amigos",accepted:"Você e {name} agora são amigos.",fail:"Não foi possível concluir. Confira a conexão e tente de novo.",bad:"Convite indisponível. Confira se entrou com o e-mail que recebeu o convite.",expired:"Esse convite expirou. Peça um novo para seu amigo.",used:"Esse convite já foi usado.",self:"Use o e-mail do seu amigo, não o seu.",subject:"Convite de amizade no Little Farm",message:"{name} quer ser seu amigo no Little Farm. Abra o link e entre com este e-mail para aceitar:"},
  en:{title:"Friends",intro:"Invite someone and visit your friends’ farms.",email:"Friend’s email",create:"Prepare invitation",open:"Open in email",copy:"Copy invitation",copied:"Invitation copied.",ready:"The invitation is ready. Send it from your email. Only the account with this address can accept it, within 7 days.",close:"Close",list:"My friends",refresh:"Refresh list",empty:"No friends yet. Send your first invitation!",loading:"Loading…",sign:"Link your account to Google to invite and visit friends.",verified:"Sign in with a verified email address to use Friends.",invite:"Invitation from {name}",accept:"Accept friendship",later:"Not now",visit:"Visit farm",back:"Back to friends",accepted:"You and {name} are now friends.",fail:"Could not complete this. Check your connection and try again.",bad:"Invitation unavailable. Sign in with the email that received it.",expired:"This invitation expired. Ask your friend for a new one.",used:"This invitation was already used.",self:"Enter your friend’s email, not your own.",subject:"Little Farm friend invitation",message:"{name} wants to be your friend in Little Farm. Open the link and sign in with this email to accept:"},
  es:{title:"Amigos",intro:"Invita a alguien y visita las granjas de tus amigos.",email:"Correo de tu amigo",create:"Preparar invitación",open:"Abrir en el correo",copy:"Copiar invitación",copied:"Invitación copiada.",ready:"La invitación está lista. Envíala desde tu correo. Solo la cuenta de esa dirección puede aceptarla en 7 días.",close:"Cerrar",list:"Mis amigos",refresh:"Actualizar lista",empty:"Aún no tienes amigos. ¡Envía tu primera invitación!",loading:"Cargando…",sign:"Vincula tu cuenta a Google para invitar y visitar amigos.",verified:"Inicia sesión con un correo verificado para usar Amigos.",invite:"Invitación de {name}",accept:"Aceptar amistad",later:"Ahora no",visit:"Visitar granja",back:"Volver a Amigos",accepted:"Tú y {name} ya sois amigos.",fail:"No se pudo completar. Comprueba tu conexión e inténtalo de nuevo.",bad:"Invitación no disponible. Inicia sesión con el correo que la recibió.",expired:"La invitación ha caducado. Pide otra a tu amigo.",used:"Esta invitación ya se ha usado.",self:"Introduce el correo de tu amigo, no el tuyo.",subject:"Invitación de amistad en Little Farm",message:"{name} quiere ser tu amigo en Little Farm. Abre el enlace e inicia sesión con este correo para aceptar:"},
  ja:{title:"フレンド",intro:"友達を招待して、フレンドの農場を訪れましょう。",email:"友達のメールアドレス",create:"招待を準備",open:"メールで開く",copy:"招待をコピー",copied:"招待をコピーしました。",ready:"招待をメールで送信してください。指定のメールアドレスのアカウントのみ、7日以内に承認できます。",close:"閉じる",list:"フレンド一覧",refresh:"一覧を更新",empty:"フレンドがいません。まずは招待を送りましょう！",loading:"読み込み中…",sign:"フレンドを招待するには Google アカウントと連携してください。",verified:"確認済みのメールアドレスでログインしてください。",invite:"{name}からの招待",accept:"フレンドになる",later:"今はしない",visit:"農場を訪問",back:"フレンドに戻る",accepted:"{name}とフレンドになりました。",fail:"完了できませんでした。接続を確認してお試しください。",bad:"招待を開けません。招待を受信したメールアドレスでログインしてください。",expired:"招待の期限が切れました。新しい招待を依頼してください。",used:"この招待は使用済みです。",self:"自分ではなく友達のメールアドレスを入力してください。",subject:"Little Farm のフレンド招待",message:"{name}がフレンドに招待しています。このメールアドレスでログインして承認してください："},
  zh:{title:"好友",intro:"邀请朋友并参观好友的农场。",email:"好友邮箱",create:"准备邀请",open:"在邮件中打开",copy:"复制邀请",copied:"已复制邀请。",ready:"请通过邮件发送邀请。只有该邮箱账户可在 7 天内接受。",close:"关闭",list:"我的好友",refresh:"刷新列表",empty:"暂无好友。发送第一份邀请吧！",loading:"正在加载…",sign:"关联 Google 账号后即可邀请好友并参观农场。",verified:"请使用已验证的邮箱登录。",invite:"来自{name}的邀请",accept:"接受好友邀请",later:"暂不",visit:"参观农场",back:"返回好友列表",accepted:"你和{name}已成为好友。",fail:"操作未完成。请检查网络后重试。",bad:"邀请不可用。请使用收到邀请的邮箱登录。",expired:"邀请已过期，请向好友索取新邀请。",used:"此邀请已被使用。",self:"请输入好友的邮箱，而不是你自己的邮箱。",subject:"Little Farm 好友邀请",message:"{name}想成为你在 Little Farm 的好友。请打开链接，并使用此邮箱登录接受邀请："}
};
const text=(key,values={})=>(copy[language]||copy["pt-BR"])[key].replace(/\{(\w+)\}/g,(_,k)=>values[k]??"");
const elem=(parent,tag,cls)=>{const n=document.createElement(tag);if(cls)n.className=cls;parent.append(n);return n;};
const label=(node,key,args)=>{node.textContent=text(key,args);return node;};
const button=(parent,cls,key,action)=>{const b=label(elem(parent,"button",cls),key);b.type="button";b.addEventListener("click",action);return b;};
const icon="assets/farm-painted/friends-icon.svg";
const languagePicker=()=>document.getElementById("languageSelect");
const inviteId=()=>{
  const hash=new URLSearchParams(location.hash.slice(1));
  const id=hash.get("lf-friend");return invitePattern.test(id||"")?id:null;
};
function clearInvite(){
  const url=new URL(location.href),hash=new URLSearchParams(url.hash.slice(1));
  hash.delete("lf-friend");url.hash=hash.toString();
  history.replaceState(history.state,"",url);
}
const friendlyError=error=>text(({
  "friends/email":"bad","friends/self":"self","friends/invite":"bad","friends/used":"used",
  "friends/expired":"expired","friends/sign-in":"verified","permission-denied":"bad"
})[error?.code]||"fail");

export async function connectCurrentFarmFriends(expected){
  const [A,U,F]=await Promise.all([
    import(browserSdk+"firebase-app.js"),import(browserSdk+"firebase-auth.js"),import(browserSdk+"firebase-firestore.js")
  ]);
  // Reuse the exact signed-in Firebase session, including the Android Google bridge.
  for(const app of A.getApps().filter(app=>app.options.projectId==="little-farm-26e7d")){
    const auth=U.getAuth(app);
    if(auth.currentUser?.uid===expected.uid)
      return createFarmFriends({db:F.getFirestore(app),F,auth});
  }
  throw Object.assign(new Error("Verified farm account required"),{code:"friends/sign-in"});
}

export function mountFarmFriends({account,publicName,visit,connect=connectCurrentFarmFriends}){
  const menu=document.getElementById("farmMoreMenu");if(!menu)return;
  const entry=elem(menu,"button");entry.type="button";entry.id="farmFriendsButton";
  entry.setAttribute("aria-haspopup","dialog");entry.setAttribute("aria-controls","farmFriendsDialog");
  const menuIcon=elem(entry,"img","farm-ui-sprite");menuIcon.src=icon;menuIcon.alt="";
  const menuLabel=label(elem(entry,"span"),"title");
  const dialog=elem(document.body,"dialog","farm-friends-dialog");
  dialog.id="farmFriendsDialog";dialog.setAttribute("aria-labelledby","farmFriendsTitle");
  const header=elem(dialog,"header","farm-friends-head");
  const crest=elem(header,"img");crest.src=icon;crest.alt="";
  const title=elem(header,"h2");title.id="farmFriendsTitle";
  const close=button(header,"farm-friends-close","close",()=>dialog.close());
  close.textContent="×";close.autofocus=true;
  const body=elem(dialog,"section","farm-friends-body");
  const state=elem(dialog,"p","farm-friends-status");state.setAttribute("role","status");
  let owner=null,turn=0,pending=null,available=null,showingInvite=null,autoTimer=0,lastAuto="";
  const session=()=>{
    const user=account();
    return user?.uid?user:null;
  };
  const verified=user=>!!user&&!user.isAnonymous&&!!user.email&&user.emailVerified===true;
  const still=(g,uid)=>dialog.open&&turn===g&&session()?.uid===uid;
  const say=(key,args)=>label(state,key,args);

  function open(){
    if(dialog.open||!session())return;
    closeOtherMenus();closeFarmMore();dialog.showModal();
    window.dispatchEvent(new Event("littlefarm-more-visibility"));
    void render();
  }
  function scheduleInvite(){
    clearTimeout(autoTimer);
    const id=inviteId(),user=session();
    if(!id||!user||dialog.open||lastAuto===user.uid+":"+id)return;
    autoTimer=setTimeout(()=>{
      const now=session();
      if(!now||inviteId()!==id||document.querySelector("dialog[open]"))return;
      lastAuto=now.uid+":"+id;open();
    },220);
  }
  function updateSession(){
    const uid=session()?.uid||null;
    if(dialog.open&&owner!==uid){turn++;pending=null;dialog.close();}
    scheduleInvite();
  }

  function renderPrepared(host){
    host.replaceChildren();host.hidden=!pending;
    if(!pending)return;
    elem(host,"p").textContent=text("ready");
    const controls=elem(host,"div","farm-friends-actions");
    const message=text("message",{name:pending.name})+"\n\n"+pending.url;
    if(!window.LittleFarmAndroidAuth){
      const mail=label(elem(controls,"a","farm-friends-action"),"open");
      mail.href="mailto:"+encodeURIComponent(pending.email).replace("%40","@")+"?subject="+encodeURIComponent(text("subject"))+"&body="+encodeURIComponent(message);
    }
    button(controls,"farm-friends-action","copy",async()=>{
      try{await navigator.clipboard.writeText(message);say("copied");}
      catch(_){fallback.hidden=false;fallback.focus();fallback.select();}
    });
    const fallback=elem(host,"textarea","farm-friends-copy");
    fallback.value=message;fallback.readOnly=true;fallback.hidden=true;
    fallback.setAttribute("aria-label",text("copy"));
  }

  async function showInvitation(api,g,user,id){
    showingInvite=id;say("loading");
    let info;
    try{info=await api.readInvite(id);}
    catch(error){if(still(g,user.uid)){state.textContent=friendlyError(error);button(body,"farm-friends-action","later",()=>{clearInvite();void render();});}return;}
    if(!still(g,user.uid))return;
    state.textContent="";
    if(!info){say("bad");button(body,"farm-friends-action","later",()=>{clearInvite();void render();});return;}
    const box=elem(body,"div","farm-friends-invite");
    label(elem(box,"h3"),"invite",{name:info.fromName});
    const actions=elem(box,"div","farm-friends-actions");
    const accept=button(actions,"farm-friends-action","accept",async()=>{
      accept.disabled=true;later.disabled=true;say("loading");
      try{
        const result=await api.acceptInvite(id,publicName());
        if(!still(g,user.uid))return;
        clearInvite();await render();
        if(dialog.open&&session()?.uid===user.uid)say("accepted",{name:result?.name||info.fromName});
      }catch(error){
        if(still(g,user.uid)){state.textContent=friendlyError(error);accept.disabled=false;later.disabled=false;}
      }
    });
    const later=button(actions,"farm-friends-action","later",()=>{clearInvite();void render();});
  }

  async function loadFriends(list,api,g,user){
    list.replaceChildren();
    label(elem(list,"p"),"loading");
    try{
      const rows=await api.list();
      if(!still(g,user.uid))return;
      list.replaceChildren();
      if(!rows.length){label(elem(list,"p"),"empty");return;}
      const grid=elem(list,"ul","farm-friends-list");
      for(const row of rows){
        const item=elem(grid,"li");
        elem(item,"b").textContent=row.name;
        const go=button(item,"farm-friends-action","visit",()=>{
          if(!still(g,user.uid))return;
          dialog.close();
          const restore=()=>{if(session()?.uid===user.uid)open();};
          if(!visit(row,restore,()=>text("back"))){restore();say("fail");}
        });
        go.setAttribute("aria-label",text("visit")+": "+row.name);
      }
    }catch(error){if(still(g,user.uid)){list.replaceChildren();label(elem(list,"p"),"fail");}}
  }

  async function render(){
    const user=session(),g=++turn;
    owner=user?.uid||null;available=null;showingInvite=null;
    label(menuLabel,"title");label(title,"title");close.setAttribute("aria-label",text("close"));
    body.replaceChildren();state.textContent="";
    if(!dialog.open||!user)return;
    if(!verified(user)){
      say(user.isAnonymous?"sign":"verified");
      return;
    }
    say("loading");
    let api;
    try{api=await connect(user);}catch(error){if(still(g,user.uid))state.textContent=friendlyError(error);return;}
    if(!still(g,user.uid))return;
    available=api;
    const id=inviteId();
    if(id){void showInvitation(api,g,user,id);return;}
    state.textContent="";
    label(elem(body,"p","farm-friends-intro"),"intro");
    const form=elem(body,"form","farm-friends-invite");
    const emailLabel=label(elem(form,"label"),"email");emailLabel.htmlFor="farmFriendEmail";
    const email=elem(form,"input");email.id="farmFriendEmail";email.type="email";email.name="friend-email";email.required=true;email.maxLength=254;
    email.autocomplete="off";email.autocapitalize="off";email.spellcheck=false;
    const create=label(elem(form,"button","farm-friends-action"),"create");
    create.type="submit";
    const prepared=elem(body,"div","farm-friends-prepared");renderPrepared(prepared);
    form.addEventListener("submit",async e=>{
      e.preventDefault();
      if(create.disabled||!still(g,user.uid)||available!==api||!form.reportValidity())return;
      const address=email.value.trim().toLowerCase();
      if(address===user.email.toLowerCase()){say("self");return;}
      create.disabled=true;say("loading");
      try{
        const name=publicName(),id=await api.createInvite(address,name);
        if(!still(g,user.uid))return;
        const url=new URL("./",location.href);url.hash="lf-friend="+id;
        pending={name,email:address,url:url.href};renderPrepared(prepared);state.textContent="";
        prepared.querySelector("a,button")?.focus({preventScroll:true});
      }catch(error){if(still(g,user.uid))state.textContent=friendlyError(error);}
      finally{if(still(g,user.uid))create.disabled=false;}
    });
    const listHead=elem(body,"div","farm-friends-list-head");
    label(elem(listHead,"h3"),"list");
    const list=elem(body,"section");
    button(listHead,"farm-friends-action","refresh",()=>void loadFriends(list,api,g,user));
    void loadFriends(list,api,g,user);
  }
  entry.addEventListener("click",open);
  dialog.addEventListener("click",event=>{if(event.target===dialog)dialog.close();});
  dialog.addEventListener("close",()=>{
    if(dialog.open)return;
    turn++;pending=null;
    window.dispatchEvent(new Event("littlefarm-more-visibility"));
    if(!document.querySelector("dialog[open]"))document.getElementById("farmMoreButton")?.focus({preventScroll:true});
  });
  languagePicker()?.addEventListener("change",()=>queueMicrotask(()=>{label(menuLabel,"title");if(dialog.open)void render();}));
  window.addEventListener("littlefarm-login-reward-account",updateSession);
  window.addEventListener("hashchange",()=>{
    lastAuto="";
    if(dialog.open&&inviteId()!==showingInvite)void render();else scheduleInvite();
  });
  document.addEventListener("close",scheduleInvite,true);
  scheduleInvite();
  return {open};
}
