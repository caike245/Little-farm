const copy={
 "pt-BR":{
  protectTitle:"Quer proteger sua fazenda?",protectBody:"Vincule sua fazenda de convidado ao Google para recuperar o acesso se trocar ou perder este aparelho.",
  link:"Vincular ao Google",anyway:"Sair sem vincular",cancel:"Cancelar",warningTitle:"Sair do modo convidado?",
  warningBody:"Seu progresso tem backup na nuvem, mas só este app ou navegador guarda a chave para acessá-lo. Você pode voltar como convidado aqui usando os mesmos dados.",
  loss:"Sem vincular o Google, desinstalar o aplicativo ou apagar seus dados pode fazer você perder o acesso à fazenda permanentemente.",
  confirm:"Sair da conta", later:"Agora não"
 },
 en:{
  protectTitle:"Protect your farm?",protectBody:"Link your guest farm to Google so you can recover access if you replace or lose this device.",
  link:"Link to Google",anyway:"Leave without linking",cancel:"Cancel",warningTitle:"Leave guest mode?",
  warningBody:"Your farm is backed up in the cloud, but only this app or browser holds the key to access it. You can play as a guest here again while its data stays intact.",
  loss:"If you uninstall the app or clear its data without linking Google, you can permanently lose access to the farm.",
  confirm:"Sign out", later:"Not now"
 },
 es:{
  protectTitle:"¿Quieres proteger tu granja?",protectBody:"Vincula tu granja de invitado a Google para recuperar el acceso si cambias o pierdes este dispositivo.",
  link:"Vincular a Google",anyway:"Salir sin vincular",cancel:"Cancelar",warningTitle:"¿Salir del modo invitado?",
  warningBody:"Tu granja tiene una copia en la nube, pero solo esta aplicación o este navegador conserva la clave de acceso. Puedes volver a jugar como invitado aquí mientras no borres sus datos.",
  loss:"Si desinstalas la aplicación o borras sus datos sin vincular tu granja a Google, podrías perder el acceso de forma permanente.",
  confirm:"Cerrar sesión",later:"Ahora no"
 },
 ja:{
  protectTitle:"農場を保護しますか？",protectBody:"ゲストの農場を Google に連携すると、端末を買い替えたり紛失したりしてもアクセスを取り戻せます。",
  link:"Google に連携",anyway:"連携せずに退出",cancel:"キャンセル",warningTitle:"ゲストモードを終了しますか？",
  warningBody:"農場はクラウドにバックアップされていますが、アクセスキーはこのアプリまたはブラウザにだけ保存されています。データが残っていれば、ここで再びゲストとしてプレイできます。",
  loss:"Google に連携せずにアプリをアンインストールしたりデータを消したりすると、農場に二度とアクセスできなくなる場合があります。",
  confirm:"ログアウト",later:"今はしない"
 },
 zh:{
  protectTitle:"要保护你的农场吗？",protectBody:"将访客农场关联到 Google 账号，把进度保存到云端，以后便可恢复农场。",
  link:"关联 Google 账号",anyway:"不关联并退出",cancel:"取消",warningTitle:"退出访客模式？",
  warningBody:"进度已备份到云端，但只有本设备上的应用或浏览器保留访问权限。只要数据仍在，您可以在此设备上以访客身份重新进入。",
  loss:"未关联 Google 时，卸载应用或清除数据可能导致永久无法访问农场。",
  confirm:"退出账号", later:"暂不关联"
 }
};
const create=(parent,tag,className,value)=>{
 const node=document.createElement(tag);
 if(className)node.className=className;
 if(value!==undefined)node.textContent=value;
 parent.append(node);return node;
};
export function mountFarmGuestExit({locale,link,exit,isCurrent,resume}){
 const dialog=create(document.body,"dialog","farm-guest-exit");
 dialog.id="farmGuestExitDialog";
 dialog.setAttribute("aria-labelledby","farmGuestExitTitle");
 dialog.setAttribute("aria-describedby","farmGuestExitDescription");
 let step=1,origin=null,shouldRestore=true;
 const current=()=>isCurrent?.()===true;
 function close(restore=true){
  shouldRestore=restore;
  if(dialog.open)dialog.close();
 }
 function perform(action){
  if(!current()){close();return;}
  close(false);
  // Act directly from the player's tap, including Google popup activation.
  action();
 }
 function render(){
  dialog.replaceChildren();
  const t=copy[locale?.()]||copy["pt-BR"];
  const title=create(dialog,"h2",null,step!==2?t.protectTitle:t.warningTitle);
  title.id="farmGuestExitTitle";
  const body=create(dialog,"div","farm-guest-exit-description");body.id="farmGuestExitDescription";
  create(body,"p",null,step!==2?t.protectBody:t.warningBody);
  if(step===2)create(body,"p","farm-guest-exit-loss",t.loss);
  const actions=create(dialog,"div","farm-guest-exit-actions");
  function action(key,cls,event){
   const b=create(actions,"button",cls,t[key]);b.type="button";b.addEventListener("click",event);return b;
  }
  if(step===0){
   action("link","farm-guest-exit-link",()=>perform(link));
   return action("later","farm-guest-exit-cancel",()=>close());
  }
  if(step===1){
   action("link","farm-guest-exit-link",()=>perform(link));
   action("anyway","farm-guest-exit-danger",()=>{
    if(!current()){close();return;}
    step=2;render().focus();
   });
  }else action("confirm","farm-guest-exit-danger",()=>perform(exit));
  return action("cancel","farm-guest-exit-cancel",()=>close());
 }
 function open(mode=1){
  if(!current()||dialog.open||typeof dialog.showModal!=="function")return false;
  origin=document.activeElement;shouldRestore=true;step=mode;
  const cancel=render();
  dialog.showModal();cancel.focus();
  return true;
 }
 dialog.addEventListener("cancel",e=>{e.preventDefault();close();});
 dialog.addEventListener("click",e=>{if(e.target===dialog)close();});
 dialog.addEventListener("close",()=>{
  if(shouldRestore&&origin?.isConnected&&origin.getClientRects().length)origin.focus({preventScroll:true});
  const remind=step===0&&shouldRestore;step=1;origin=null;dialog.replaceChildren();if(remind)resume?.();
 });
 return Object.freeze({open:()=>open(),openReminder:()=>open(0)});
}
