import {mountFarmGuestExit} from "./farm-guest-exit.mjs?v=es-ja-1";
import {connectGuestFarmFirebase} from "./farm-guest-firebase.mjs?v=guest-visit-1";
import {FARM_TERMS_VERSION,acceptedTerms,latestAcceptance,mountFarmTerms} from "./farm-terms.mjs?v=es-ja-1";
import {mountFarmReset,resetButtonText,resetFarmProgress,finishFarmReset} from "./farm-reset.mjs?v=recovery-i18n-1";
import {mountFarmVisits} from "./farm-visits.mjs?v=steady-mill-1";
import {mountFarmFriends} from "./farm-friends-ui.mjs?v=social-rtdb-3";
import {connectFarmSocialRtdb} from "./farm-social-rtdb.mjs?v=harvest-notice-1";
import {startFarmMailboxInvites,setFarmHarvestMailbox,frameFarmReceiptCrop} from "./farm-mailbox.mjs?v=harvest-receipt-1";
import {mountFarmHarvestSync} from "./farm-friend-harvest-sync.mjs?v=harvest-receipt-1";
import {mountFarmPlayerName} from "./farm-player-name.mjs?v=ellie-i18n-2";
import {cloudConfigured,facebookConfigured,visitsConfigured,connectFarmFirebase} from "./farm-firebase.mjs?v=mission-ranking-1";

const text={
  "pt-BR":{
    publicNote:"Pessoas conectadas poderão ver seu nome de jogador, cenário, nível, moedas e maior combo. Seu inventário, seu save completo e seu e-mail não são compartilhados.",
    account:"Conta da fazenda",login:"Entrar com Google",facebookLogin:"Entrar com Facebook",facebookLink:"Vincular Facebook",logout:"Sair da conta",sync:"Sincronizar agora",
    facebookLinked:"Facebook vinculado. As duas formas de entrar abrem a mesma fazenda.",
    facebookUnavailable:"O login pelo Facebook não está disponível agora. Sua fazenda continua salva.",
    collision:"Este e-mail já está associado a outro método de login. Entre como antes e vincule o Facebook em Configurações para manter a mesma fazenda.",
    linkConflict:"Este Facebook já está associado a outra conta. Nenhuma fazenda foi alterada ou mesclada.",
    otherSession:"Já existe uma sessão de outro método de login neste aparelho. Saia da conta nas configurações antes de trocar de método.",
    signedOut:"",disabled:"O serviço de login ainda não foi configurado.",gateIntro:"Entre com Google ou jogue como convidado. A conexão é necessária.",gateOffline:"Você está sem conexão. O jogo está pausado.",gateRetry:"Tentar novamente",
    guest:"Jogar como convidado",guestNote:"O progresso tem backup na nuvem, mas só este app ou navegador guarda o acesso. Vincule o Google para poder recuperar sua fazenda em outro aparelho.",guestExit:"Sair do modo convidado",
    loading:"Conectando à nuvem…",pending:"Salvo neste aparelho. Sincronização pendente.",conflictPending:"Há outra versão na nuvem. Toque em Sincronizar agora para comparar.",saving:"Salvando na nuvem…",saved:"Fazenda salva na nuvem.",offline:"Sem sincronização. As mudanças estão salvas neste aparelho.",
    failed:"Não foi possível acessar a nuvem. Sua fazenda continua salva.",popup:"Permita a janela de login e tente de novo.",
    tooLarge:"Este save excede o limite da nuvem. A cópia local foi preservada.",badSave:"O save da nuvem é incompatível. Nenhuma cópia foi substituída.",
    conflict:"Há duas versões da sua fazenda.",conflictNote:"Escolha qual manter ativa. Se escolher a da nuvem, guardaremos uma cópia extra da versão deste aparelho.",
    keep:"Manter a deste aparelho",cloud:"Carregar a da nuvem",cancel:"Agora não",
    first:"Começar na sua conta",firstNote:"Você pode copiar sua fazenda de convidado ou começar uma nova. O save de convidado não será apagado.",
    copy:"Copiar fazenda atual",fresh:"Criar fazenda nova",signout:"Sair mantendo as mudanças neste aparelho?",
    signoutNote:"Ainda há mudanças que não chegaram à nuvem. Elas ficarão disponíveis neste aparelho quando entrar nesta mesma conta.",
    local:"Seu save local não pôde ser gravado. Não feche o jogo antes de tentar novamente.", 
  },
  en:{
    publicNote:"Signed-in players can see your player name, scenery, level, coins and best combo. Your inventory, full save and email are not shared.",
    account:"Farm account",login:"Sign in with Google",facebookLogin:"Sign in with Facebook",facebookLink:"Link Facebook",logout:"Sign out",sync:"Sync now",
    facebookLinked:"Facebook linked. Both sign-in methods now open the same farm.",
    facebookUnavailable:"Facebook sign-in is unavailable right now. Your farm is still safe.",
    collision:"This email is already associated with a different sign-in method. Sign in as before and link Facebook in Settings to keep the same farm.",
    linkConflict:"This Facebook account is already associated with another account. Neither farm was changed or merged.",
    otherSession:"This device is already signed in with a different method. Sign out in Settings before switching methods.",
    signedOut:"",disabled:"Sign-in has not been configured yet.",gateIntro:"Sign in with Google or play as a guest. An internet connection is required.",gateOffline:"You are offline. The game is paused.",gateRetry:"Try again",
    guest:"Play as a guest",guestNote:"Progress is backed up, but only this app or browser holds access. Link Google to recover your farm on another device.",guestExit:"Leave guest mode",
    loading:"Connecting to the cloud…",pending:"Saved on this device. Cloud sync pending.",conflictPending:"There is another version in the cloud. Tap Sync now to compare.",saving:"Saving to the cloud…",saved:"Farm saved to the cloud.",offline:"Not synced. Changes are saved on this device.",
    failed:"Could not access the cloud save. Your local game is still safe.",popup:"Allow the sign-in window and try again.",
    tooLarge:"This save is too large for the cloud. Your local copy is safe.",badSave:"The cloud save is incompatible. Neither copy was replaced.",
    conflict:"There are two versions of your farm.",conflictNote:"Choose which version to play. Choosing the cloud version keeps an extra backup of the one on this device.",
    keep:"Keep this device’s farm",cloud:"Load cloud farm",cancel:"Not now",
    first:"Start with your account",firstNote:"You can copy your guest farm or start a new one. Your guest save will not be deleted.",
    copy:"Copy my current farm",fresh:"Create a new farm",signout:"Sign out and keep changes on this device?",
    signoutNote:"Some changes have not reached the cloud. They will be available on this device when you sign into the same account again.",
    local:"Could not save on this device. Keep the game open and try again."
  },
  zh:{
    publicNote:"登录玩家可以查看您的玩家名称、农场场景、等级、金币和最高连击。背包、完整存档和电子邮件不会公开。",
    account:"农场账号",login:"使用 Google 登录",facebookLogin:"使用 Facebook 登录",facebookLink:"绑定 Facebook",logout:"退出账号",sync:"立即同步",
    facebookLinked:"Facebook 已绑定，两种登录方式都会打开同一个农场。",
    facebookUnavailable:"暂时无法使用 Facebook 登录，您的农场存档未受影响。",
    collision:"此邮箱已关联其他登录方式。请用原有方式登录，再在设置中绑定 Facebook，以保留同一个农场。",
    linkConflict:"此 Facebook 账号已关联其他账户，农场存档未被修改或合并。",
    otherSession:"此设备已用其他方式登录。请先在设置中退出账号，再切换登录方式。",
    signedOut:"",disabled:"登录服务尚未配置。",gateIntro:"使用 Google 登录或以访客身份游玩。游戏需要联网。",gateOffline:"网络已断开，游戏已暂停。",gateRetry:"重试",
    guest:"以访客身份游玩",guestNote:"进度已备份到云端，但只有本设备保留访问权限。关联 Google 后可在其他设备上找回农场。",guestExit:"退出访客模式",
    loading:"正在连接云端…",pending:"已保存在此设备上，等待同步到云端。",conflictPending:"云端存在其他版本。点击“立即同步”可进行比较。",saving:"正在保存到云端…",saved:"农场已保存到云端。",offline:"尚未同步，更改已保存在此设备。",
    failed:"无法访问云存档，本地游戏未受影响。",popup:"请允许弹出登录窗口，然后重试。",
    tooLarge:"存档超出云端大小限制，本地副本已保留。",badSave:"云存档不兼容，未替换任何副本。",
    conflict:"您的农场有两个版本。",conflictNote:"请选择要保留的版本。选择云端版本时，会额外备份此设备上的版本。",
    keep:"保留此设备的农场",cloud:"加载云端农场",cancel:"暂不处理",
    first:"开始使用账号",firstNote:"您可以复制访客农场或新建农场，访客存档不会被删除。",
    copy:"复制当前农场",fresh:"新建农场",signout:"退出账号并在此设备保留更改？",
    signoutNote:"部分更改尚未同步，下次在此设备登录同一账号时可以继续。",
    local:"无法保存到此设备，请保持游戏打开并重试。"
  }
};
text.es={"publicNote":"Otros jugadores conectados pueden ver tu nombre, granja, nivel, monedas y mejor combo. No compartimos el inventario, la partida completa ni tu correo.","account":"Cuenta de la granja","login":"Iniciar sesión con Google","facebookLogin":"Iniciar sesión con Facebook","facebookLink":"Vincular Facebook","logout":"Cerrar sesión","sync":"Sincronizar ahora","facebookLinked":"Facebook vinculado. Ambas formas de entrar abren la misma granja.","facebookUnavailable":"Facebook no está disponible por ahora. Tu granja sigue guardada.","collision":"Este correo ya usa otro método. Entra como antes y vincula Facebook en Configuración.","linkConflict":"Este Facebook ya pertenece a otra cuenta. No se modificó ninguna granja.","otherSession":"Ya hay otra sesión en este dispositivo. Ciérrala antes de cambiar de método.","signedOut":"","disabled":"El inicio de sesión aún no está configurado.","gateIntro":"Inicia sesión con Google o juega como invitado. Necesitas conexión a internet.","gateOffline":"No hay conexión. El juego está en pausa.","gateRetry":"Reintentar","guest":"Jugar como invitado","guestNote":"Hay una copia en la nube, pero solo este dispositivo conserva el acceso. Vincula Google para recuperar tu granja en otro dispositivo.","guestExit":"Salir del modo invitado","loading":"Conectando con la nube.","pending":"Guardado en este dispositivo. Sincronización pendiente.","conflictPending":"Existe otra versión en la nube. Toca Sincronizar ahora para comparar.","saving":"Guardando en la nube.","saved":"Granja guardada en la nube.","offline":"Pendiente de sincronizar. Los cambios se guardaron en este dispositivo.","failed":"No pudimos acceder a la nube. Tu partida local sigue a salvo.","popup":"Permite la ventana de inicio de sesión e inténtalo otra vez.","tooLarge":"La partida supera el límite de la nube. La copia local se conservó.","badSave":"La partida en la nube no es compatible. No reemplazamos ninguna copia.","conflict":"Hay dos versiones de tu granja.","conflictNote":"Elige qué versión usar. Si eliges la nube, conservaremos una copia de respaldo local.","keep":"Conservar la de este dispositivo","cloud":"Cargar la de la nube","cancel":"Ahora no","first":"Comenzar con tu cuenta","firstNote":"Puedes copiar la granja de invitado o empezar de cero. No borraremos la partida de invitado.","copy":"Copiar mi granja","fresh":"Crear una granja nueva","signout":"¿Cerrar sesión y guardar los cambios en este dispositivo?","signoutNote":"Aún hay cambios sin subir. Estarán disponibles al volver a iniciar sesión en esta misma cuenta.","local":"No se pudo guardar en este dispositivo. Deja el juego abierto e inténtalo otra vez."};
text.ja={"publicNote":"ログイン中のプレイヤーには、名前、農場、レベル、コイン数、最高コンボが表示されます。持ち物、セーブ全体、メールアドレスは公開されません。","account":"農場アカウント","login":"Googleでログイン","facebookLogin":"Facebookでログイン","facebookLink":"Facebookを連携","logout":"ログアウト","sync":"今すぐ同期","facebookLinked":"Facebookを連携しました。どちらの方法でも同じ農場を開けます。","facebookUnavailable":"現在Facebookログインは利用できません。農場は保存されています。","collision":"このメールは別のログイン方法に登録されています。これまでの方法で入ってから設定でFacebookを連携してください。","linkConflict":"このFacebookは別のアカウントに登録されています。農場は変更していません。","otherSession":"この端末では別の方法でログイン中です。切り替える前に設定でログアウトしてください。","signedOut":"","disabled":"ログインはまだ設定されていません。","gateIntro":"Googleでログインするか、ゲストで遊べます。インターネット接続が必要です。","gateOffline":"オフラインです。ゲームを一時停止しています。","gateRetry":"もう一度試す","guest":"ゲストで遊ぶ","guestNote":"進行状況はクラウドにバックアップされますが、アクセスできるのはこの端末だけです。別の端末で復元するにはGoogleを連携してください。","guestExit":"ゲストモードを終了","loading":"クラウドに接続中。","pending":"端末に保存済み。同期を待っています。","conflictPending":"クラウドに別のデータがあります。「今すぐ同期」で比較できます。","saving":"クラウドに保存中。","saved":"農場をクラウドに保存しました。","offline":"未同期です。変更はこの端末に保存されています。","failed":"クラウドに接続できませんでした。端末のセーブはそのままです。","popup":"ログイン画面を許可して、もう一度お試しください。","tooLarge":"セーブがクラウドの容量上限を超えています。端末のコピーは保持されています。","badSave":"クラウドのセーブに互換性がありません。上書きは行われませんでした。","conflict":"農場のセーブが2つあります。","conflictNote":"使用するセーブを選択してください。クラウド版を選ぶと、端末版のバックアップを残します。","keep":"この端末の農場を使う","cloud":"クラウドの農場を開く","cancel":"今はしない","first":"アカウントで始める","firstNote":"ゲストの農場をコピーするか、新しい農場で始められます。ゲストのセーブは削除しません。","copy":"今の農場をコピー","fresh":"新しい農場を作る","signout":"変更を端末に残してログアウトしますか？","signoutNote":"クラウドに未同期の変更があります。同じアカウントで再ログインすると利用できます。","local":"この端末に保存できませんでした。ゲームを閉じずにもう一度お試しください。"};
const tr=key=>(text[language]||text["pt-BR"])[key];
const worldKey="littleFarm.spriteWorld.v1",metaKey="cloud-revision",recoveryKey="cloud-recovery";
const SYNC_RETRY_MS=60000,PUBLIC_SYNC_MS=300000;
const online=()=>navigator.onLine!==false;
const store=window.FarmSaveStore,guestProfile="local-guest";
const matchScreen=document.getElementById("puzzleScreen"),matchResult=document.getElementById("overlay");
const matchRunning=()=>!!matchScreen&&!matchScreen.classList.contains("screen-hidden")&&!matchResult?.classList.contains("show");
const settings=document.getElementById("farmAccountSettings");
const loginGate=document.getElementById("farmLoginGate"),gate=loginGate.querySelector(".guest-card");
loginGate.addEventListener("cancel",event=>event.preventDefault());
let api=null,active=null,guest=false,epoch=0,attaching=false,writing=null,timer=0,publicTimer=0,paused=false;
let resetting=false,publicWriting=null,rewardWriting=false,guestStarting=false,guestReminder=null;
const guestResumeKey="littleFarm.resumeGuest.v1",guestMovedKey="littleFarm.movedGuest.v1";
const deviceGuestValue=key=>{try{return localStorage.getItem(key);}catch(_){return null;}};
const setDeviceGuestValue=(key,value)=>{try{localStorage.setItem(key,value);}catch(_){}};
let hydrating=false,reconnect=false,resuming=false;
let pendingSignIn=null,linking=false,providerNotice=null;
let status=cloudConfigured?"loading":"disabled",choice=null;

const add=(tag,parent,cls)=>{
  const node=document.createElement(tag);if(cls)node.className=cls;parent.append(node);return node;
};
const button=(parent,cls,fn)=>{
  const node=add("button",parent,cls);node.type="button";node.addEventListener("click",fn);return node;
};
const heading=add("strong",settings);
const settingsStatus=add("p",settings,"farm-account-status");settingsStatus.setAttribute("role","status");
const buttons=add("div",settings,"farm-account-buttons");
const settingsLogin=button(buttons,"farm-account-google",()=>login("google"));
const settingsFacebook=facebookConfigured&&button(buttons,"farm-account-google farm-account-facebook",()=>login("facebook"));
const facebookLink=facebookConfigured&&button(buttons,"farm-account-google farm-account-facebook-link",()=>void linkFacebook());
const syncButton=button(buttons,"farm-account-sync",()=>void flush(true));
const resetButton=button(buttons,"farm-account-reset",()=>{
  if(!canPlay()||guest||!active||attaching||writing||resetting)return;
  resetUi.open({owner:active,name:resetName(active),email:active.user.email});
});
const resetName=account=>farmState.playerName||(account.user.displayName||farmPublicName(account.uid));
const resetUi=mountFarmReset({locale:()=>language,start:performReset});
const guestExitUi=mountFarmGuestExit({locale:()=>language,isCurrent:()=>!!(guest&&active?.anonymous),link:()=>void preserveGuestWithGoogle(),exit:()=>void leave(),resume:maybeStartFarmTutorial});
const logoutButton=button(document.getElementById("farmLogoutSetting")||buttons,"farm-account-logout",()=>guest?guestExitUi.open():void leave());
logoutButton.id="farmLogoutButton";
const termsUi=mountFarmTerms({host:document.getElementById("farmTermsSetting")||buttons,locale:()=>language,authenticated:canPlay,isAccepted:()=>acceptedTerms(farmState.termsAccepted),accept:acceptFarmTerms,leave});
const linkStatus=facebookConfigured&&add("p",settings,"farm-account-status");
if(linkStatus)linkStatus.setAttribute("role","status");
const playerNameUi=mountFarmPlayerName(buttons,()=>canPlay()&&!attaching&&!pendingSignIn&&!linking);
const initialLogin=gate&&button(gate,"farm-account-google farm-account-initial",()=>login("google"));
const initialFacebook=facebookConfigured&&gate&&button(gate,"farm-account-google farm-account-initial farm-account-facebook",()=>login("facebook"));
const initialGuest=button(gate,"farm-account-google farm-account-guest",enterGuest);
const guestNotice=add("p",gate,"farm-account-status");
const loginLanguageRow=gate.querySelector(".farm-login-language");if(loginLanguageRow)gate.append(loginLanguageRow);
const initialStatus=document.getElementById("farmLoginStatus");
// Disclose what others can see without interrupting sign-in with a mode choice.
const publicNotice=visitsConfigured&&add("p",gate,"farm-account-status");
const initialRetry=button(gate,"farm-account-google",()=>void retryGate());
const initialLogout=button(gate,"farm-account-google",()=>void leave());
const dialog=add("dialog",document.body,"farm-account-dialog");
dialog.setAttribute("aria-labelledby","farmAccountChoiceTitle");
const title=add("h2",dialog);title.id="farmAccountChoiceTitle";
const detail=add("p",dialog);
const options=add("div",dialog,"farm-account-buttons");
let localizeChoice=null;
const memory=new Map();
const parse=raw=>{try{return JSON.parse(raw);}catch(_){return null;}};
const object=value=>!!value&&typeof value==="object"&&!Array.isArray(value);
const safeSnapshot=raw=>{
  const value=typeof raw==="string"?parse(raw):raw;
  if(!object(value)||!object(value.progress)||
     !Number.isSafeInteger(value.progress.schemaVersion||1)||value.progress.schemaVersion>FARM_SAVE_VERSION||
     (value.world!==null&&(!object(value.world)||!Array.isArray(value.world.tiles)||!Array.isArray(value.world.objects))))return null;
  return value;
};
const remoteValue=remote=>{
  if(remote===null)return null;
  const value=remote?.version===1&&Number.isSafeInteger(remote.revision)&&remote.revision>0&&safeSnapshot(remote.snapshot);
  if(!value)throw Object.assign(new Error("Bad remote save"),{code:"bad-save"});
  return value;
};
const fallback=()=>({progress:{},world:null});
const cached=uid=>{
  const progress=parse(store.get(FARM_SAVE_KEY,uid))||parse(store.get(FARM_BACKUP_KEY,uid));
  return progress?safeSnapshot({progress,world:parse(store.get(worldKey,uid))}):null;
};
const live=()=>({progress:farmState,world:window.LittleFarmWorld.getState()});
function canPlay(){return online()&&!!active&&!reconnect&&active.backend?.user()?.uid===active.uid;}
async function enterGuest(){
  if(guestStarting||guest||active||api?.user()||attaching||pendingSignIn||resuming||!online())return;
  guestStarting=true;setStatus("loading");
  try{
    const backend=await connectGuestFarmFirebase(),user=backend.user();
    if(!user?.isAnonymous||!online()||api?.user()||active)throw new Error("Guest session unavailable");
    if(!await attach(user,{backend,anonymous:true}))throw new Error("Guest save unavailable");
    setDeviceGuestValue(guestResumeKey,"1");
  }catch(_){if(!active)setStatus("failed");}
  finally{guestStarting=false;update();}
}
window.LittleFarmCanPlay=()=>canPlay()&&acceptedTerms(farmState.termsAccepted);
window.LittleFarmCanAutomate=()=>window.LittleFarmCanPlay()&&!paused&&!attaching&&!resuming&&!resetting&&!rewardWriting&&!pendingSignIn;
window.LittleFarmCanPurchaseWithGoogle=()=>!!(!guest&&active&&canPlay()&&active.user.providerData?.some(p=>p.providerId==="google.com"));
function maybeStartFarmTutorial(){
  if(guest&&window.LittleFarmCanPlay()&&active?.uid!==guestReminder){
    guestReminder=active.uid;
    if(guestExitUi.openReminder())return;
  }
  if(window.LittleFarmCanPlay()&&farmState.missions.tutorial==="pending")window.openFarmTutorial?.({
    initial:true,onDone:outcome=>{if(outcome==="skip"||outcome==="finish")FarmMissionState.finishTutorial();}
  });
}
window.addEventListener("littlefarm-missions-ready",maybeStartFarmTutorial);
function acceptFarmTerms(){
  if(!canPlay()||attaching||hydrating)return false;
  if(acceptedTerms(farmState.termsAccepted))return true;
  const previous=farmState.termsAccepted;
  farmState.termsAccepted={version:FARM_TERMS_VERSION,at:Date.now()};
  if(!persistFarmState()){if(previous)farmState.termsAccepted=previous;else delete farmState.termsAccepted;return false;}
  update();maybeStartFarmTutorial();return true;
}
function updateGate(){
  if(canPlay()){if(loginGate.open)loginGate.close();termsUi.refresh();return;}
  termsUi.refresh();
  if(!loginGate.open)loginGate.showModal();
  document.getElementById("farmLoginIntro").textContent=tr("gateIntro");
  initialStatus.textContent=!online()?tr("gateOffline"):tr(status);
  const busy=attaching||!!pendingSignIn||resuming||guestStarting;
  const user=api?.user();
  initialGuest.textContent=tr("guest");initialGuest.hidden=!!user||!!active||guest;
  initialGuest.disabled=busy||!online();
  guestNotice.textContent=tr("guestNote");guestNotice.hidden=initialGuest.hidden;
  if(publicNotice){
    publicNotice.textContent=tr("publicNote");
    publicNotice.hidden=!!user||!online();
  }
  initialRetry.textContent=tr("gateRetry");initialRetry.hidden=(!user&&!!api)||status==="disabled";
  initialRetry.disabled=busy||!online()||(!api&&status==="loading");
  initialLogout.textContent=tr("logout");initialLogout.hidden=!user;
  initialLogout.disabled=busy;
  initialLogin.hidden=!!user;
  initialLogin.disabled=!api||busy||!online();
  if(initialFacebook){initialFacebook.hidden=!!user;initialFacebook.disabled=!api||busy||!online();}
}
function update(){
  heading.textContent=tr("account");playerNameUi.refresh();
  window.dispatchEvent(new Event("littlefarm-login-reward-account"));
  const authBusy=attaching||!!pendingSignIn||linking||resetting;
  resetButton.textContent=resetButtonText(language);resetButton.hidden=!active||guest;resetButton.disabled=authBusy||!!writing||!canPlay();
  settingsLogin.textContent=tr("login");settingsLogin.hidden=!!active||guest;
  settingsLogin.disabled=!api||authBusy;
  if(settingsFacebook){
    settingsFacebook.textContent=tr("facebookLogin");settingsFacebook.hidden=!!active||guest;
    settingsFacebook.disabled=!api||authBusy;
  }
  if(facebookLink){
    facebookLink.textContent=tr("facebookLink");
    facebookLink.hidden=!active||!!active.user.providerData?.some(provider=>provider.providerId==="facebook.com");
    facebookLink.disabled=!api||authBusy;
  }
  if(linkStatus)linkStatus.textContent=providerNotice?tr(providerNotice):"";
  syncButton.textContent=tr("sync");syncButton.hidden=!active;syncButton.disabled=attaching||!!writing||resetting;
  logoutButton.textContent=tr("logout");logoutButton.hidden=!guest&&!active&&!api?.user();logoutButton.disabled=authBusy;
  if(initialLogin){initialLogin.textContent=tr("login");initialLogin.disabled=!api||authBusy;}
  if(initialFacebook){initialFacebook.textContent=tr("facebookLogin");initialFacebook.disabled=!api||authBusy;}
  settingsStatus.textContent=tr(guest&&status!=="local"?"guestNote":status);updateGate();
}
const setStatus=value=>{status=value;update();};
document.getElementById("languageSelect").addEventListener("change",()=>{update();localizeChoice?.();});
function decide(titleKey,detailKey,buttons){
  if(choice)choice("cancel");
  options.replaceChildren();
  return new Promise(resolve=>{
    const finish=value=>{choice=null;localizeChoice=null;dialog.close();resolve(value);};
    choice=finish;
    const actions=buttons.map(([label,value])=>[label,button(options,"",()=>finish(value))]);
    localizeChoice=()=>{
      title.textContent=tr(titleKey);detail.textContent=tr(detailKey);
      for(const [label,action] of actions)action.textContent=tr(label);
    };
    localizeChoice();
    if(!dialog.open)dialog.showModal();
  });
}
dialog.addEventListener("cancel",event=>{event.preventDefault();choice?.("cancel");});
function loginError(error,provider){
  switch(error?.code){
    case "auth/account-exists-with-different-credential":
    case "auth/email-already-in-use":return "collision";
    case "auth/popup-blocked":return "popup";
    case "auth/cancelled-popup-request":
    case "auth/popup-closed-by-user":return "signedOut";
    case "auth/operation-not-allowed":return provider==="facebook"?"facebookUnavailable":"failed";
    default:return "failed";
  }
}
function login(provider){
  if(!api||!online()||attaching||pendingSignIn||linking||active||guest)return;
  providerNotice=null;
  const user=api.user();
  if(user){
    if(user.providerData?.some(entry=>entry.providerId===provider+".com"))void attach(user);
    else setStatus("otherSession");
    return;
  }
  const attempt={};pendingSignIn=attempt;setStatus("loading");
  // Start the popup directly within the tap; never keep collision credentials.
  api.login(provider).then(result=>{
    if(pendingSignIn!==attempt)return;
    pendingSignIn=null;
    if(!active&&!attaching)void attach(result.user);
    else update();
  },error=>{
    if(pendingSignIn!==attempt)return;
    pendingSignIn=null;
    if(!active&&!attaching)setStatus(loginError(error,provider));
    else update();
  });
}
function notifyGuestLink(key){
  const copy={
    "pt-BR":{existing:"O Google já tem uma fazenda. Nada foi substituído; sua fazenda de convidado continua aqui.",failed:"Não deu para vincular ao Google. Sua fazenda continua salva neste aparelho.",done:"Fazenda vinculada ao Google.",syncing:"Google conectado. O progresso ainda está pendente de sincronização."},
    en:{existing:"Google already has a farm. Nothing was replaced; your guest farm is still on this device.",failed:"Could not link Google. Your farm is still saved on this device.",done:"Farm linked to Google.",syncing:"Google connected. Your progress is still awaiting sync."},
    zh:{existing:"此 Google 账号已有农场。未覆盖任何存档，访客农场仍保存在本设备。",failed:"无法关联 Google。农场仍保存在本设备。",done:"农场已关联 Google。",syncing:"Google 已连接，游戏进度正在等待同步。"}
  };
  window.showFarmToast?.((copy[language]||copy["pt-BR"])[key]);
}
function preserveGuestWithGoogle(){
  if(!guest)return;
  if(!api||!online()||attaching||pendingSignIn||linking||!active?.anonymous||api.user()){notifyGuestLink("failed");return;}
  if(!persistFarmState()){notifyGuestLink("failed");return;}
  const attempt={};pendingSignIn=attempt;setStatus("loading");
  api.login("google").then(async result=>{
    if(pendingSignIn!==attempt||!guest)return;
    const snapshot=safeSnapshot(live());
    if(snapshot&&await attach(result.user,{guestSave:snapshot,backend:api})){
      setDeviceGuestValue(guestResumeKey,"0");
      const saved=await flush(false);notifyGuestLink(saved?"done":"syncing");return;
    }
    if(guest){try{await api.logout();}catch(_){}}
  }).catch(()=>{if(guest)notifyGuestLink("failed");}).finally(()=>{
    if(pendingSignIn===attempt){pendingSignIn=null;update();maybeStartFarmTutorial();}
  });
}
async function linkFacebook(){
  const user=api?.user(),account=active;
  if(!facebookConfigured||!account||user?.uid!==account.uid||attaching||pendingSignIn||linking)return;
  // Link explicitly as the current owner: a successful link does not switch UID.
  linking=true;providerNotice=null;update();
  try{
    const result=await api.linkFacebook(user);
    if(active===account&&result.user.uid===account.uid){
      account.user=result.user;providerNotice="facebookLinked";
    }
  }catch(error){
    if(active===account){
      switch(error?.code){
        case "auth/credential-already-in-use":
        case "auth/email-already-in-use":
        case "auth/account-exists-with-different-credential":providerNotice="linkConflict";break;
        case "auth/provider-already-linked":account.user=api.user()||account.user;providerNotice="facebookLinked";break;
        case "auth/popup-closed-by-user":
        case "auth/cancelled-popup-request":break;
        case "auth/popup-blocked":providerNotice="popup";break;
        default:providerNotice="facebookUnavailable";
      }
    }
  }finally{linking=false;update();}
}
function persistMeta(account){
  const meta={revision:account.revision,dirty:account.dirty,resetId:account.resetId||null};
  memory.set(account.uid,meta);
  store.set(metaKey,JSON.stringify(meta),{uid:account.uid,quiet:true});
}
function stageLocal(account,snapshot=live()){
  // Write the coherent pair before acknowledging offline progress.
  store.set(FARM_SAVE_KEY,JSON.stringify(snapshot.progress),{uid:account.uid,quiet:true});
  if(snapshot.world)store.set(worldKey,JSON.stringify(snapshot.world),{uid:account.uid,quiet:true});
  else store.remove(worldKey,account.uid);
  persistMeta(account);
}
function hydrate(user,snapshot,{guestMode=false}={}){
  const uid=user?.uid||null;store.use(guestMode?store.guestScope:uid);
  window.LittleFarmProfileUid=guestMode?guestProfile:uid;
  hydrating=true;
  try{window.applyFarmAccountSave(snapshot);applyLanguage();}
  finally{hydrating=false;}
}
function clearSyncTimer(){clearTimeout(timer);timer=0;}
function queue(){
  clearSyncTimer();
  if(resetting||!active?.dirty||paused||writing||reconnect||!online()||document.hidden||matchRunning())return;
  const account=active;
  // Allow the synchronous parts of one action to finish before taking its snapshot.
  // If an upload is already running, the next confirmed snapshot follows it.
  const wait=Math.max(0,account.retryAt-Date.now());
  timer=setTimeout(()=>{
    timer=0;
    if(active===account&&!matchRunning())void flush(false);
  },wait);
}
function clearPublicTimer(){clearTimeout(publicTimer);publicTimer=0;}
function queuePublic(){
  const account=active;
  if(account?.anonymous||resetting||!visitsConfigured||!canPlay()||!account?.publicPending||account.dirty||document.hidden||publicTimer)return;
  publicTimer=setTimeout(()=>{
    publicTimer=0;
    if(active!==account||account.dirty||!canPlay()||document.hidden)return;
    account.publicPending=false;
    account.nextPublicAt=Date.now()+PUBLIC_SYNC_MS;
    const job=visitUi.publish(account.uid,account.revision);
    publicWriting=job;
    void job.finally(()=>{if(publicWriting===job)publicWriting=null;});
  },Math.max(0,account.nextPublicAt-Date.now()));
}
function clearResetCache(uid){
  for(const key of [FARM_SAVE_KEY,FARM_BACKUP_KEY,worldKey,recoveryKey,metaKey,"visit-checkpoint-v1"])store.remove(key,uid);
  for(const field of ["xp","coins","bestCombo"])localStorage.removeItem("littleFarm.frozenRanking.1."+field);
  memory.delete(uid);
}
async function performReset(target){
  const account=target.owner;
  if(!active||active!==account||!canPlay()||guest||resetting||account.user.email!==target.email||resetName(account)!==target.name)throw new Error("Account changed");
  resetting=true;clearSyncTimer();clearPublicTimer();update();
  await Promise.allSettled([writing,publicWriting]);
  if(active!==account||!canPlay()){resetting=false;update();throw new Error("Account changed");}
  const fresh={progress:normalizeFarmSave({missions:{tutorial:"pending"},loginRewards:farmState.loginRewards,termsAccepted:farmState.termsAccepted}),world:null};
  try{await resetFarmProgress(api,account.uid,account.revision,fresh,crypto.randomUUID());clearResetCache(account.uid);}
  catch(_){ /* Reload from the cloud before any retry: a timed-out write may have committed. */ }
  location.reload();
}
async function attach(user,{guestSave=null,backend=api,anonymous=false}={}){
  if((guest&&!guestSave)||active?.uid===user.uid||attaching||!online()){update();return;}
  if(active&&!guestSave)signedOut();
  const op=++epoch;attaching=true;setStatus("loading");
  const uid=user.uid;
  let local,meta;
  try{local=cached(uid);meta=memory.get(uid)||parse(store.get(metaKey,uid));}
  catch(_){attaching=false;setStatus("local");return;}
  let remote=null,loaded=false;
  try{if(online()){remote=await sleepLimit(backend.read(uid),8500);if(remote?.resetPending&&!anonymous)remote=await finishFarmReset(backend,uid,remote);loaded=remote!==false;}}
  catch(_){}
  if(op!==epoch)return;
  try{
    let snapshot,revision=0,dirty=false;
    if(!loaded||!online()){setStatus(online()?"failed":"offline");return;}
    if(guestSave&&(remote||local)){notifyGuestLink("existing");return false;}
    if(guestSave){snapshot=guestSave;dirty=true;}
    else if(remote){
      const cloud=remoteValue(remote);revision=remote.revision;
      if(remote.resetId&&(meta?.resetId!==remote.resetId)){clearResetCache(uid);local=null;meta=null;}
      if(local&&meta?.dirty&&JSON.stringify(local)!==remote.snapshot){
        if(meta.revision===revision){snapshot=local;dirty=true;}
        else {
          const result=await decide("conflict","conflictNote",[["keep","local"],["cloud","cloud"],["cancel","cancel"]]);
          if(op!==epoch)return;
          if(result==="cancel"){setStatus("offline");return;}
          if(result==="local"){snapshot=local;dirty=true;}
          else{store.set(recoveryKey,JSON.stringify(local),{uid,quiet:true});snapshot=cloud;}
        }
      }else snapshot=cloud;
      if(snapshot!==cloud)snapshot={...snapshot,progress:{...snapshot.progress,loginRewards:cloud.progress.loginRewards,termsAccepted:latestAcceptance(cloud.progress.termsAccepted,snapshot.progress.termsAccepted)||undefined}};
    }else if(local&&meta?.dirty){snapshot=local;dirty=true;}
    else if(anonymous){
      const previous=deviceGuestValue(guestMovedKey)?null:cached(store.guestScope);
      snapshot=previous||fallback();dirty=true;
    }
    else{
      const legacy=cached(null);
      if(legacy){
        const result=await decide("first","firstNote",[["copy","copy"],["fresh","fresh"],["cancel","cancel"]]);
        if(op!==epoch)return;
        if(result==="cancel"){setStatus("signedOut");return;}
        snapshot=result==="copy"?legacy:fallback();
      }else snapshot=fallback();
      dirty=true;
    }
    if(!guestSave&&!remote&&!local?.progress?.missions?.tutorial&&!(anonymous&&snapshot.progress.missions?.tutorial)){
      const progress=snapshot.progress;
      snapshot={...snapshot,progress:{...progress,missions:{...FarmMissionState.normalize(progress.missions,progress),tutorial:"pending"}}};
    }
    const account={uid,user,backend,anonymous,revision,dirty,legacyGuest:anonymous&&!remote&&!local&&!deviceGuestValue(guestMovedKey),resetId:remote?.resetId||null,syncedSnapshot:null,retryAt:0,publicPending:true,nextPublicAt:0};
    // Persist before changing identity; JavaScript failures never delete the guest save.
    stageLocal(account,snapshot);
    guest=anonymous;guestReminder=null;
    hydrate(user,snapshot);
    if(!dirty&&(loaded||revision>0))account.syncedSnapshot=JSON.stringify(live());
    active=account;paused=false;reconnect=false;visitUi.resetPublication();visitUi.refresh();
    if(!dirty)queuePublic();
    setStatus(dirty?"pending":"saved");
    maybeStartFarmTutorial();
    if(dirty)queue();
    return true;
  }catch(error){if(guestSave&&active?.anonymous){guest=true;hydrate(active.user,guestSave);}setStatus(error?.code==="bad-save"?"badSave":"local");}
  finally{if(op===epoch){attaching=false;update();}}
}
async function resolveConflict(account,remote){
  const fromCloud=remoteValue(remote),revision=remote?.revision||0;
  const result=await decide("conflict","conflictNote",[
    ["keep","local"],...(fromCloud?[["cloud","cloud"]]:[]),["cancel","cancel"]
  ]);
  if(active!==account)return false;
  if(result==="cancel"){paused=true;setStatus("offline");return false;}
  if(result==="cloud"){
    store.set(recoveryKey,JSON.stringify(live()),{uid:account.uid,quiet:true});
    account.revision=revision;account.dirty=false;
    stageLocal(account,fromCloud);hydrate(account.user,fromCloud);
    visitUi.resetPublication();account.publicPending=true;
    account.syncedSnapshot=JSON.stringify(live());account.retryAt=0;
    paused=false;setStatus("saved");return false;
  }
  const acceptance=latestAcceptance(fromCloud?.progress.termsAccepted,farmState.termsAccepted);
  if(acceptance)farmState.termsAccepted=acceptance;
  if(fromCloud?.progress.loginRewards)farmState.loginRewards=fromCloud.progress.loginRewards;
  else delete farmState.loginRewards;
  account.revision=revision;account.syncedSnapshot=null;persistMeta(account);return true;
}
function flush(interactive,{signout=false,backgroundHarvest=false}={}){
  if(writing)return writing;
  if(resetting)return Promise.resolve(false);
  if(!active?.dirty||(!interactive&&paused))return Promise.resolve(!active?.dirty);
  if(!online()||(!interactive&&!signout&&!backgroundHarvest&&document.hidden)){
    if(!online())setStatus("offline");
    return Promise.resolve(false);
  }
  const account=active;
  paused=false;clearSyncTimer();
  let followup=false;
  // Defer the local fast path until "writing" holds this promise.
  writing=Promise.resolve().then(async()=>{
    try{
      do{
        if(active!==account)return false;
        const snapshot=JSON.stringify(live());
        if(snapshot===account.syncedSnapshot){
          // The edits were undone before sync. No network request is needed.
          account.dirty=false;account.retryAt=0;
          persistMeta(account);setStatus("saved");return true;
        }
        if(new TextEncoder().encode(snapshot).length>900000){setStatus("tooLarge");return false;}
        stageLocal(account,JSON.parse(snapshot));
        setStatus("saving");
        // The database requires this exact next revision; no offline overwrites.
        const result=await account.backend.write(account.uid,account.revision,snapshot);
        if(active!==account)return false;
        if("conflict" in result){
          const remote=result.conflict;
          if(remote?.resetPending||(remote?.resetId&&(remote.resetId!==account.resetId))){
            resetting=true;clearSyncTimer();clearPublicTimer();
            location.reload();return false;
          }
          // Do not treat restored local content as synced after a remote conflict.
          account.syncedSnapshot=null;
          if(!interactive){paused=true;setStatus("conflictPending");return false;}
          if(!await resolveConflict(account,result.conflict))return !account.dirty;
          continue;
        }
        account.revision=result.revision;account.syncedSnapshot=snapshot;account.retryAt=0;
        if(account.legacyGuest){setDeviceGuestValue(guestMovedKey,account.uid);account.legacyGuest=false;}
        account.publicPending=true;
        account.dirty=JSON.stringify(live())!==snapshot;
        followup=account.dirty;
        persistMeta(account);
        if(!account.dirty&&!account.anonymous)void visitUi.noteSaved(account.uid,account.revision);
        setStatus(account.dirty?"pending":"saved");
        return !account.dirty;
      }while(true);
    }catch(error){
      if(active===account){
        // Don't loop on network errors. A later edit, return, or reconnect may requeue.
        account.retryAt=Date.now()+SYNC_RETRY_MS;
        setStatus(error?.code==="bad-save"?"badSave":error?.name==="QuotaExceededError"?"local":"offline");
      }
      return false;
    }
  }).finally(()=>{writing=null;update();if(followup&&active===account)queue();queuePublic();});
  update();return writing;
}
function rewardAvailability(){
  if(!active)return "guest";
  if(!online()||!canPlay())return "offline";
  if(!acceptedTerms(farmState.termsAccepted))return "sync";
  if(resetting||attaching||resuming||paused||writing||pendingSignIn||guestStarting||matchRunning()||
    document.querySelector("#farmTrainingDialog[open],#overlay.show"))return "sync";
  return "ready";
}
window.littleFarmRewardAvailability=rewardAvailability;
window.littleFarmRewardGuestMode=()=>guest;
window.claimLittleFarmLoginReward=async()=>{
  const access=rewardAvailability();
  if(access!=="ready")return {error:access};
  const account=active,reward=FarmLoginRewards.claim(farmState.loginRewards);
  if(!reward)return {error:FarmLoginRewards.assess(farmState.loginRewards).status};
  if(reward.item&&inventorySpaceFor(reward.item.kind,reward.item.id)<reward.item.amount)return {error:"full"};
  const current=live(),credited=FarmLoginRewards.credit(current.progress,reward.item);
  const medalBalance=FarmLoginRewards.medalBalance(current.progress.friendshipMedals,reward.medals);
  if(!credited||medalBalance===null)return {error:"error"};
  const next={...current,progress:{...credited,loginRewards:reward.state,coins:current.progress.coins+reward.coins,...(reward.medals?{friendshipMedals:medalBalance}:{})}};
  const snapshot=JSON.stringify(next);
  if(!Number.isSafeInteger(next.progress.coins)||new TextEncoder().encode(snapshot).length>900000)return {error:"error"};
  clearSyncTimer();
  const startRevision=account.revision;
  rewardWriting=true;
  writing=Promise.resolve().then(async()=>{
    let result;
    try{result=await account.backend.write(account.uid,startRevision,snapshot);}
    catch(error){
      // A lost response can follow a successful commit. Read only on this exceptional path.
      const remote=await account.backend.read(account.uid).catch(()=>null);
      const compare=(a,b)=>a===b||!!a&&!!b&&typeof a==="object"&&typeof b==="object"&&
        Array.isArray(a)===Array.isArray(b)&&Object.keys(a).length===Object.keys(b).length&&
        Object.keys(a).every(k=>Object.hasOwn(b,k)&&compare(a[k],b[k]));
      const acknowledged=remote?.snapshot&&compare(JSON.parse(remote.snapshot),next);
      if(remote?.revision>startRevision)result=acknowledged&&!remote.resetPending&&(remote.resetId||null)===account.resetId?
        {revision:remote.revision}:{conflict:remote};
      else throw error;
    }
    if(active!==account)return {error:"guest"};
    if("conflict" in result){
      const remote=result.conflict,cloud=remoteValue(remote);
      if(remote?.resetPending||(remote?.resetId&&(remote.resetId!==account.resetId))){
        location.reload();return {error:"sync"};
      }
      // A clean device can adopt the winning copy. Never discard pending gameplay.
      if(cloud&&!account.dirty){
        account.revision=remote.revision;
        stageLocal(account,cloud);hydrate(account.user,cloud);
        account.syncedSnapshot=JSON.stringify(live());account.publicPending=true;
      }else{
        paused=true;setStatus("conflictPending");
      }
      const remoteStatus=FarmLoginRewards.assess(cloud?.progress?.loginRewards).status;
      return {error:paused?"sync":remoteStatus!=="ready"?remoteStatus:"error"};
    }
    // Preserve gameplay that may have changed while the request was pending.
    // Credit exactly once only after the server acknowledged this revision.
    if(reward.item){
      const bucket=FarmLoginRewards.bucket(reward.item);
      farmState[bucket]=FarmLoginRewards.credit(farmState,reward.item)?.[bucket]??next.progress[bucket];
    }
    farmState.loginRewards=reward.state;farmState.coins+=reward.coins;
    if(reward.medals)farmState.friendshipMedals=FarmLoginRewards.medalBalance(farmState.friendshipMedals,reward.medals)??medalBalance;
    account.revision=result.revision;account.syncedSnapshot=snapshot;account.retryAt=0;
    account.dirty=JSON.stringify(live())!==snapshot;account.publicPending=true;
    try{stageLocal(account);}catch(_){setStatus("local");}
    updateFarmScreen();
    if(!account.dirty&&!account.anonymous)void visitUi.noteSaved(account.uid,account.revision);
    return {reward};
  }).catch(()=>({error:"error"})).finally(()=>{
    rewardWriting=false;writing=null;update();
    if(active===account){if(account.dirty)queue();queuePublic();}
  });
  update();return writing;
};
function sleepLimit(promise,ms){
  let timeout;return Promise.race([promise,new Promise(resolve=>{timeout=setTimeout(()=>resolve(false),ms);})]).finally(()=>clearTimeout(timeout));
}
async function leave(){
  if(guest){
    if(active?.dirty)await sleepLimit(flush(false,{signout:true}),4000);
    setDeviceGuestValue(guestResumeKey,"0");guest=false;guestReminder=null;signedOut();
    if(api?.user())void retryGate();
    return;
  }
  if(!api||attaching||pendingSignIn||linking||resetting)return;
  if(active?.dirty){
    await sleepLimit(flush(false,{signout:true}),4000);
    if(active?.dirty){
      const result=await decide("signout","signoutNote",[["logout","logout"],["cancel","cancel"]]);
      if(result!=="logout")return;
    }
  }
  try{await api.logout();}catch(_){setStatus("failed");}
}
function signedOut(){
  resetUi.cancel();resetting=false;
  ++epoch;clearSyncTimer();clearPublicTimer();paused=false;attaching=false;reconnect=false;resuming=false;providerNotice=null;choice?.("cancel");
  window.closeFarmMissions?.();
  if(active){
    active=null;visitUi.resetPublication();visitUi.refresh();
    hydrate(null,fallback());
  }
  setStatus("signedOut");
}
const socialAccount=()=>window.LittleFarmCanPlay()&&active?active.backend.user():null;
let directoryKey="",directoryFlight=false,directoryRetry=0;
function refreshDirectory(){
  const u=socialAccount();
  if(!u||document.hidden)return;
  const name=farmPublicName(u.uid),key=u.uid+":"+name;
  if(directoryFlight||directoryKey===key||Date.now()<directoryRetry)return;
  directoryFlight=true;
  void connectFarmSocialRtdb(u.uid).then(api=>api.publishPlayer(name)).then(()=>{
    if(socialAccount()?.uid===u.uid)directoryKey=key;
  }).catch(()=>{directoryRetry=Date.now()+60000;}).finally(()=>{
    directoryFlight=false;
    const live=socialAccount();
    if(live?.uid===u.uid&&farmPublicName(u.uid)!==name)refreshDirectory();
  });
}
window.addEventListener("littlefarm-login-reward-account",refreshDirectory);
startFarmMailboxInvites({account:socialAccount,publicName:farmPublicName});
document.addEventListener("visibilitychange",refreshDirectory);
const friendHarvestCopy={
  "pt-BR":["Um amigo","{name} colheu {crop} para você!","{name} ajudou na sua colheita."],
  en:["A friend","{name} harvested {crop} for you!","{name} helped harvest your crops."],
  es:["Un amigo","¡{name} cosechó {crop} para ti!","{name} ayudó con tu cosecha."],
  ja:["フレンド","{name}があなたのために{crop}を収穫しました！","{name}が収穫を手伝いました。"],
  zh:["一位好友","{name}帮你收获了{crop}！","{name}帮你收获了作物。"]
};
async function notifyFriendHarvest(jobs,uid,still){
  // A confirmed friend harvest changes the public scene; don't leave its ready bubble there
  // for the ordinary five-minute publication window.
  if(active?.uid===uid&&active.publicPending){clearPublicTimer();active.nextPublicAt=0;queuePublic();}
  const helpers=[...new Set(jobs.map(job=>job.helperUid))];
  const social=await connectFarmSocialRtdb(uid).catch(()=>null);
  const names=await Promise.all(helpers.map(id=>social?.playerName(id).catch(()=>null)));
  if(!still())return;
  const local=friendHarvestCopy[language]?language:"pt-BR";
  const [fallback,single,multiple]=friendHarvestCopy[local];
  const joined=new Intl.ListFormat(local).format([...new Set(names.map(name=>name||fallback))]);
  const crop=jobs.length===1?cropName(jobs[0].crop):null;
  const message=(crop?single:multiple).replace(/\{(name|crop)\}/g,(_,key)=>key==="name"?joined:crop);
  const totals=new Map();
  for(const job of jobs)for(const [i,count] of (job.items||[]).entries()){
    if(!count)continue;
    const key=job.crop+":"+i,entry=totals.get(key);
    const meta=i===1?farmGoldItemInfo("produce",job.crop):{name:cropName(job.crop),art:cropRasterSprite(job.crop)};
    if(meta)totals.set(key,{name:meta.name,art:meta.art,amount:(entry?.amount||0)+count,golden:i===1,
      paint:img=>frameFarmReceiptCrop(img,meta.art)});
  }
  const titles={"pt-BR":"Colheita dos amigos",en:"Friends’ harvest",es:"Cosecha de amigos",ja:"フレンドの収穫",zh:"好友帮忙收获"};
  if(totals.size&&window.LittleFarmRewardReceipt?.queue({title:titles[local],description:message,rows:[...totals.values()],still}))return;
  // Old queued requests lacked exact counts; don't guess how much they collected.
  if(document.hidden){
    function onReturn(){
      if(document.hidden)return;
      document.removeEventListener("visibilitychange",onReturn);
      if(still())window.showFarmToast?.(message,4500);
    }
    document.addEventListener("visibilitychange",onReturn);
  }else window.showFarmToast?.(message,4500);
}
const harvestSync=mountFarmHarvestSync({
  account:socialAccount,
  mailbox:setFarmHarvestMailbox,
  onHarvest:notifyFriendHarvest,
  ready:()=>window.LittleFarmCanAutomate()&&!writing&&!matchRunning()&&farmState.phase>CLEANUP_PHASES&&
    !window.LittleFarmTrainingActive&&!window.LittleFarmPracticeTimers&&
    !document.querySelector("dialog[open]:not(#farmVisitsDialog):not(#farmFriendsDialog):not(#farmMailboxDialog),#overlay.show,#seedShop.show,#farmInventory.show,.is-world-editing,.farm-interior-view"),
  save:async()=>{
    const before=active;
    try{await flush(false,{backgroundHarvest:true});}catch(_){return null;}
    if(!before||before!==active||paused||!before.syncedSnapshot)return null;
    try{return FarmFriendHarvest.normalize(JSON.parse(before.syncedSnapshot)?.progress?.friendHarvest);}
    catch(_){return null;}
  }
});
const visitUi=mountFarmVisits({enabled:visitsConfigured,access:()=>window.LittleFarmCanPlay()?active.backend.visits:null,
  helpAccess:harvestSync.transport,
  helpAllowed:()=>{const user=socialAccount();return !!user&&!user.isAnonymous&&user.emailVerified===true;}});
mountFarmFriends({
  account:socialAccount,
  publicName:()=>active?farmPublicName(active.uid):"",
  prepareSocial:(api,user)=>api.publishPlayer(farmPublicName(user.uid)),
  visit:visitUi.openFriend
});
store.onWrite(()=>{
  if(!active||attaching||hydrating||resetting)return;
  active.dirty=true;
  // The store skips identical local writes. Always retry this marker if storage previously failed.
  try{persistMeta(active);}
  catch(_){setStatus("local");return;}
  if(paused)return;
  if(!writing)setStatus(online()?"pending":"offline");
  queue();
});
window.addEventListener("littlefarm-local-save-failed",()=>{if(active){active.dirty=true;setStatus("local");}else if(guest)setStatus("local");});
async function retryGate(){
  if(!online()||attaching||pendingSignIn||resuming)return;
  const backend=active?.backend||api;
  if(!backend){location.reload();return;}
  const user=backend.user();
  if(!user){update();return;}
  if(!active||active.uid!==user.uid){void attach(user);return;}
  if(!reconnect){update();return;}
  const account=active,op=epoch;
  resuming=true;setStatus("loading");
  try{
    const result=await sleepLimit(account.backend.read(account.uid),8500);
    if(active!==account||op!==epoch)return;
    if(result===false||!online()){setStatus(online()?"failed":"offline");return;}
    reconnect=false;account.retryAt=0;
    setStatus(account.dirty?(paused?"conflictPending":"pending"):"saved");
    maybeStartFarmTutorial();
    if(account.dirty&&!paused)queue();
    queuePublic();
  }catch(_){if(active===account&&op===epoch)setStatus(online()?"failed":"offline");}
  finally{if(active===account&&op===epoch){resuming=false;update();}}
}
window.addEventListener("offline",()=>{
  clearSyncTimer();clearPublicTimer();++epoch;attaching=false;resuming=false;reconnect=!!active;
  resetUi.cancel();choice?.("cancel");window.closeFarmMissions?.();visitUi.refresh();setStatus("offline");
});
window.addEventListener("online",()=>{
  if(guest){void retryGate();return;}
  update();
  if(api?.user())void retryGate();
  else if(!api&&status==="offline")location.reload();
  else if(api)setStatus("signedOut");
});
// Cascades still save XP locally. Release their pending cloud snapshot only
// after the result (or after leaving the puzzle), together with its reward.
if(matchScreen&&matchResult){
  const observer=new MutationObserver(()=>{if(!matchRunning())queue();});
  for(const node of [matchScreen,matchResult])observer.observe(node,{attributes:true,attributeFilter:["class"]});
}
document.addEventListener("visibilitychange",()=>{
  if(document.hidden){clearSyncTimer();clearPublicTimer();}
  else{queue();queuePublic();}
});
update();
if(cloudConfigured){
  try{
    api=await connectFarmFirebase();update();
    api.watch(user=>{
      if(guest||guestStarting)return;
      if(user)void attach(user);
      else if(!active&&deviceGuestValue(guestResumeKey)==="1")void enterGuest();
      else signedOut();
    },()=>{if(!guest)signedOut();});
  }catch(_){setStatus("failed");}
}
