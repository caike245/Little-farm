const copy={
  "pt-BR":{
    title:"Alterar nome de jogador",label:"Novo nome",privacy:"Este nome aparece no ranking e nas visitas. Não use dados pessoais.",
    format:"Use de 3 a 24 caracteres: letras, números, espaços, ponto, hífen, apóstrofo ou sublinhado.",
    free:"A primeira alteração é grátis.",paid:"A alteração custa {cost} moedas.",save:"Salvar nome grátis",buy:"Trocar por {cost} moedas",
    cancel:"Cancelar",invalid:"Digite um nome válido.",same:"Esse já é o seu nome.",poor:"Você não tem moedas suficientes.",
    failed:"Não foi possível salvar no aparelho. Nenhuma moeda foi descontada.",done:"Nome alterado."
  },
  en:{
    title:"Change player name",label:"New name",privacy:"This name appears in rankings and farm visits. Do not use personal information.",
    format:"Use 3 to 24 characters: letters, numbers, spaces, periods, hyphens, apostrophes or underscores.",
    free:"Your first change is free.",paid:"Changing your name costs {cost} coins.",save:"Save name for free",buy:"Change for {cost} coins",
    cancel:"Cancel",invalid:"Enter a valid name.",same:"This is already your name.",poor:"You do not have enough coins.",
    failed:"Could not save on this device. No coins were charged.",done:"Name changed."
  },
  zh:{
    title:"更改玩家名称",label:"新名称",privacy:"此名称会显示在排行榜和农场访问列表中。请勿填写个人信息。",
    format:"请输入 3 至 24 个字符，可使用字母、汉字、数字、空格、句点、连字符、撇号或下划线。",
    free:"首次更改免费。",paid:"更改名称需支付 {cost} 金币。",save:"免费保存",buy:"支付 {cost} 金币更改",
    cancel:"取消",invalid:"请输入有效的名称。",same:"这已是您的名称。",poor:"金币不足。",
    failed:"无法在此设备保存，未扣除金币。",done:"名称已更改。"
  },
    es: {
      "title": "Cambiar nombre de jugador",
      "label": "Nuevo nombre",
      "privacy": "Este nombre aparece en la clasificación y en las visitas a tu granja. No incluyas datos personales.",
      "format": "Usa de 3 a 24 caracteres. Empieza con una letra o un número. Puedes incluir espacios, puntos, guiones, apóstrofos y guiones bajos.",
      "free": "El primer cambio es gratis.",
      "paid": "Cambiar el nombre cuesta {cost} monedas.",
      "save": "Guardar nombre gratis",
      "buy": "Cambiar por {cost} monedas",
      "cancel": "Cancelar",
      "invalid": "Introduce un nombre válido.",
      "same": "Ya estás usando ese nombre.",
      "poor": "No tienes suficientes monedas.",
      "failed": "No se pudo guardar en este dispositivo. No se descontaron monedas.",
      "done": "Nombre cambiado."
    },
    ja: {
      "title": "プレイヤー名を変更",
      "label": "新しい名前",
      "privacy": "この名前はランキングや農場の訪問画面に表示されます。個人情報は入力しないでください。",
      "format": "3〜24文字で入力してください。最初の文字は文字または数字にしてください。スペース、ピリオド、ハイフン、アポストロフィ、アンダースコアも使えます。",
      "free": "初回の変更は無料です。",
      "paid": "名前の変更には{cost}コインかかります。",
      "save": "無料で名前を保存",
      "buy": "{cost}コインで変更",
      "cancel": "キャンセル",
      "invalid": "有効な名前を入力してください。",
      "same": "現在と同じ名前です。",
      "poor": "コインが足りません。",
      "failed": "この端末に保存できませんでした。コインは消費されていません。",
      "done": "名前を変更しました。"
    }
};
export function mountFarmPlayerName(parent,canEdit){
  const add=(host,tag)=>{const el=document.createElement(tag);host.append(el);return el;};
  const entry=add(parent,"button");entry.type="button";entry.className="farm-player-name-button";
  const modal=add(document.body,"dialog");modal.className="farm-account-dialog farm-name-dialog";
  modal.setAttribute("aria-labelledby","farmNameTitle");
  const heading=add(modal,"h2");heading.id="farmNameTitle";
  const privacy=add(modal,"p");
  const form=add(modal,"form");form.noValidate=true;
  const label=add(form,"label");label.className="farm-name-label";
  const labelText=add(label,"span");
  const input=add(label,"input");input.type="text";input.autocomplete="off";input.spellcheck=false;input.maxLength=24;
  input.setAttribute("aria-describedby","farmNameHelp farmNameError");
  const help=add(form,"p");help.id="farmNameHelp";
  const price=add(form,"p");
  const error=add(form,"p");error.id="farmNameError";error.setAttribute("role","status");error.hidden=true;
  const buttons=add(form,"div");buttons.className="farm-account-buttons";
  const submit=add(buttons,"button");submit.type="submit";
  const cancel=add(buttons,"button");cancel.type="button";cancel.addEventListener("click",()=>modal.close());
  const text=(key,cost=FARM_RENAME_COST)=>(copy[language]||copy["pt-BR"])[key].replace("{cost}",new Intl.NumberFormat(language).format(cost));
  let openedFor=null,uidAtOpen=null,shownCost=0;
  function refresh(){
    entry.textContent=text("title");entry.disabled=!canEdit();
    if(modal.open&&(entry.disabled||farmState!==openedFor||uidAtOpen!==window.LittleFarmProfileUid))modal.close();
  }
  function showError(key){
    error.textContent=text(key);error.hidden=false;
    input.setAttribute("aria-invalid",String(key==="invalid"||key==="same"));
  }
  entry.addEventListener("click",()=>{
    if(!canEdit()||modal.open)return;
    openedFor=farmState;uidAtOpen=window.LittleFarmProfileUid;shownCost=farmRenameCost();
    heading.textContent=text("title");privacy.textContent=text("privacy");
    labelText.textContent=text("label");help.textContent=text("format");
    price.textContent=text(shownCost?"paid":"free",shownCost);
    submit.textContent=text(shownCost?"buy":"save",shownCost);cancel.textContent=text("cancel");
    input.value=farmState.playerName;input.removeAttribute("aria-invalid");error.hidden=true;
    modal.showModal();input.select();
  });
  form.addEventListener("submit",event=>{
    event.preventDefault();
    if(!modal.open||!canEdit()||openedFor!==farmState||uidAtOpen!==window.LittleFarmProfileUid||shownCost!==farmRenameCost()){
      if(modal.open)modal.close();
      return;
    }
    const problem=renameFarmPlayer(input.value);
    if(problem){showError(problem);return;}
    updateFarmPlayerLabel();updateFarmScreen();
    modal.close();showFarmToast(text("done"));
  });
  modal.addEventListener("keydown",event=>{if(event.key==="Escape")event.stopPropagation();});
  input.addEventListener("input",()=>{error.hidden=true;input.removeAttribute("aria-invalid");});
  return {refresh};
}
