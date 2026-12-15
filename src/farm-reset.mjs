import {createRealtimeFarmStore} from "./farm-realtime.mjs?v=mission-ranking-1";
const ui={
  "pt-BR":{button:"Reiniciar progresso",account:"Conta",title:["Reiniciar esta conta?","Confirme escrevendo","ÚLTIMO AVISO: EXCLUSÃO PERMANENTE"],step:"Confirmação",first:"Se excluir o progresso desta conta, tudo será perdido para sempre.",type:"Digite EXCLUIR para continuar.",word:"EXCLUIR",last:"Toda a fazenda, moedas, nível, itens, construções, habilidades, missões e recordes serão apagados. A conta vai começar do zero, e o progresso nunca poderá ser recuperado. Seu login continua o mesmo.",next:"Continuar",cancel:"Cancelar",confirm:"Apagar progresso e recomeçar",busy:"Reiniciando a conta…",changed:"A conta ou o save mudou. Abra as configurações novamente antes de confirmar."},
  en:{button:"Reset progress",account:"Account",title:["Reset this account?","Type to confirm","FINAL WARNING: PERMANENT RESET"],step:"Confirmation",first:"If you delete this account’s progress, everything will be lost forever.",type:"Type DELETE to continue.",word:"DELETE",last:"Your farm, coins, level, items, buildings, skills, missions and records will be erased. The account will start from scratch, and your progress can never be recovered. Your sign-in stays the same.",next:"Continue",cancel:"Cancel",confirm:"Erase progress and start over",busy:"Resetting the account…",changed:"The account or save changed. Open Settings again before confirming."},
  es:{"button":"Reiniciar progreso","account":"Cuenta","title":["¿Reiniciar esta cuenta?","Escribe para confirmar","AVISO FINAL: ELIMINACIÓN PERMANENTE"],"step":"Confirmación","first":"Si borras el progreso de esta cuenta, se perderá para siempre.","type":"Escribe BORRAR para continuar.","word":"BORRAR","last":"Se eliminarán la granja, las monedas, el nivel, los artículos, los edificios, las habilidades, las misiones y los récords. Empezarás de cero y no podrás recuperar tu progreso. Tu inicio de sesión no cambia.","next":"Continuar","cancel":"Cancelar","confirm":"Borrar progreso y comenzar de nuevo","busy":"Reiniciando la cuenta…","changed":"La cuenta o la partida cambió. Vuelve a abrir Configuración antes de confirmar."},
  ja:{"button":"進行状況をリセット","account":"アカウント","title":["このアカウントをリセットしますか？","入力して確認","最終警告：完全に削除されます"],"step":"確認","first":"このアカウントの進行状況を削除すると、二度と元に戻せません。","type":"続けるには「削除」と入力してください。","word":"削除","last":"農場、コイン、レベル、持ち物、建物、スキル、ミッション、記録がすべて消去されます。最初からやり直すことになり、進行状況は元に戻せません。ログイン方法は変わりません。","next":"続ける","cancel":"キャンセル","confirm":"進行状況を削除してやり直す","busy":"リセット中…","changed":"アカウントまたはセーブデータが変わりました。設定を開き直してから確認してください。"},
  zh:{button:"重置进度",account:"账号",title:["重置此账号？","输入文字确认","最后警告：永久删除"],step:"确认",first:"删除此账号的进度后，所有进度将永久丢失。",type:"请输入“删除”以继续。",word:"删除",last:"农场、金币、等级、物品、建筑、技能、任务和纪录都将被删除。账号将从零开始，进度永远无法恢复。登录方式保持不变。",next:"继续",cancel:"取消",confirm:"删除进度并重新开始",busy:"正在重置账号…",changed:"账号或存档已变更，请重新打开设置后再确认。"}
};
const copy=locale=>ui[locale]||ui["pt-BR"];
export const resetButtonText=locale=>copy(locale).button;
export function mountFarmReset({start,locale}){
  const el=(tag,parent)=>parent.appendChild(document.createElement(tag));
  const dialog=el("dialog",document.body);dialog.className="farm-account-dialog farm-reset-dialog";
  const count=el("small",dialog),title=el("h2",dialog);title.id="farmResetTitle";dialog.setAttribute("aria-labelledby",title.id);
  const identity=el("p",dialog),label=el("strong",identity),mail=el("span",identity),info=el("p",dialog);
  const form=el("form",dialog),input=el("input",form),actions=el("div",form);actions.className="farm-account-buttons";
  input.autocomplete="off";input.spellcheck=false;input.autocapitalize="characters";
  const stop=el("button",actions),next=el("button",actions);stop.type="button";next.type="submit";
  const feedback=el("p",dialog);feedback.setAttribute("role","status");
  let target,step=0,pending=false,t;
  const valid=()=>input.value.normalize("NFKC").trim().toLocaleUpperCase()===t.word;
  function draw(){
    dialog.dataset.step=String(step);count.textContent=t.step+" "+(step+1)+"/3";title.textContent=t.title[step];
    label.textContent=t.account+": "+target.name;mail.textContent=target.email||"";
    info.textContent=[t.first,t.type,t.last][step];input.hidden=step!==1;input.disabled=input.hidden;
    input.setAttribute("aria-label",t.type);input.value="";next.textContent=step===2?t.confirm:t.next;stop.textContent=t.cancel;
    next.disabled=step===1;stop.disabled=false;feedback.textContent="";
    (step===1?input:stop).focus();
  }
  stop.onclick=()=>dialog.close();
  input.oninput=()=>{next.disabled=!valid();};
  dialog.addEventListener("cancel",event=>{if(pending)event.preventDefault();});
  form.onsubmit=async event=>{
    event.preventDefault();if(pending||!target||(step===1&&!valid()))return;
    if(step<2){step++;draw();return;}
    pending=true;next.disabled=stop.disabled=true;feedback.textContent=t.busy;
    try{await start(target);}catch(_){feedback.textContent=t.changed;stop.disabled=false;stop.focus();}
    finally{pending=false;}
  };
  dialog.addEventListener("close",()=>{target=null;});
  return {open(account){if(dialog.open||pending)return;target=account;step=0;t=copy(locale());dialog.showModal();draw();},
    cancel(){if(dialog.open&&!pending)dialog.close();}};
}
let service;
async function getService(api){
  if(service?.api===api)return service;
  const [apps,db]=await Promise.all([import("https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js"),import("https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js")]);
  const app=apps.getApp();
  return service={api,db,fire:db.getFirestore(app),saves:createRealtimeFarmStore({url:app.options.databaseURL,user:api.user,readLegacy:async()=>null})};
}
export async function resetFarmProgress(api,uid,revision,snapshot,resetId){
  const {saves}=await getService(api);
  const result=await saves.reset(uid,revision,JSON.stringify(snapshot),resetId);
  if(result?.resetId!==resetId)throw new Error("Reset not confirmed");
  return finishFarmReset(api,uid,result);
}
export async function finishFarmReset(api,uid,value){
  if(!value?.resetPending)return value;
  const {saves,db,fire}=await getService(api);
  const live=await saves.read(uid);
  if(live?.resetId!==value.resetId)throw new Error("Reset changed");
  if(!live.resetPending)return live;
  const marker=db.doc(fire,"farmResetReceipts",uid);
  await db.runTransaction(fire,async tx=>{
    const receipt=await tx.get(marker);
    if(api.user()?.uid!==uid)throw new Error("Account changed");
    if(receipt.data()?.resetId===value.resetId)return;
    for(const collection of ["farmSaves","farmVisitDirectory","farmVisitScenes","farmCasualRanks"])tx.delete(db.doc(fire,collection,uid));
    tx.set(marker,{resetId:value.resetId,at:db.serverTimestamp()});
  });
  return saves.completeReset(uid,live);
}
