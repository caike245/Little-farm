/* The tutorial iframe has an opaque origin and never receives account data. */
const labels={
  "pt-BR":{title:"Fazenda de treino",loading:"Abrindo a fazenda de treino…",failed:"O treino não carregou. Tente abrir de novo ou pule por agora.",retry:"Recarregar treino",skip:"Pular tutorial"},
  en:{title:"Practice farm",loading:"Opening your practice farm…",failed:"The tutorial didn’t load. Try again or skip it for now.",retry:"Reload tutorial",skip:"Skip tutorial"},
  zh:{title:"练习农场",loading:"正在打开练习农场…",failed:"教程无法加载，请重试或暂时跳过。",retry:"重新加载教程",skip:"跳过教程"}
};
let playing=null;
export function stopFarmTraining(outcome="interrupted"){playing?.(outcome);}
export function startFarmTraining({onDone,initial=false}={}){
  if(playing||window.LittleFarmCanPlay?.()!==true||document.querySelector("dialog[open]")||
    !document.getElementById("puzzleScreen")?.classList.contains("screen-hidden"))return false;
  const locale=typeof language==="string"&&Object.hasOwn(labels,language)?language:"pt-BR",words=labels[locale];
  const previous=document.activeElement,uid=window.LittleFarmProfileUid;
  const ac=new AbortController(),{signal}=ac;
  const dialog=document.createElement("dialog");dialog.id="farmTrainingDialog";dialog.className="farm-training-dialog";
  dialog.setAttribute("aria-label",words.title);
  const fallback=document.createElement("section");fallback.className="farm-training-fallback";
  const status=document.createElement("p");status.setAttribute("role","status");fallback.append(status);
  let frame,timer=0,ready=false,done=false;
  function fallbackButton(key,action){
    const button=document.createElement("button");button.type="button";button.textContent=words[key];
    button.className="seed-buy";button.onclick=action;fallback.append(button);return button;
  }
  const retry=fallbackButton("retry",load);
  const skip=fallbackButton("skip",()=>stop("skip"));
  skip.autofocus=true;dialog.append(fallback);document.body.append(dialog);
  function stop(outcome){
    if(done)return;
    done=true;clearTimeout(timer);ac.abort();playing=null;
    if(dialog.open)dialog.close();
    dialog.remove();
    if(window.LittleFarmCanPlay?.()===true&&!document.querySelector("dialog[open]")){
      const focus=previous?.isConnected&&previous.getClientRects().length?previous:document.getElementById("farmMissionsButton");
      focus?.focus({preventScroll:true});
    }
    if(uid===window.LittleFarmProfileUid)onDone?.(outcome);
  }
  function load(){
    clearTimeout(timer);frame?.remove();ready=false;status.textContent=words.loading;retry.hidden=true;fallback.hidden=false;
    frame=document.createElement("iframe");frame.setAttribute("sandbox","allow-scripts");frame.title=words.title;frame.hidden=true;
    const url=new URL("../training/?v=chapters-1",import.meta.url);url.searchParams.set("lang",locale);
    if(initial)url.searchParams.set("start","basic");
    frame.src=url.href;dialog.append(frame);
    timer=setTimeout(()=>{if(!ready&&!done){status.textContent=words.failed;retry.hidden=false;}},7500);
  }
  window.addEventListener("message",event=>{
    if(event.source!==frame?.contentWindow||event.origin!=="null"||event.data?.type!=="littlefarm-training")return;
    const {outcome}=event.data;
    if(outcome==="ready"&&!ready){
      ready=true;clearTimeout(timer);fallback.hidden=true;frame.hidden=false;frame.focus();
    }else if(ready&&(outcome==="finish"||outcome==="skip"))stop(outcome);
  },{signal});
  dialog.addEventListener("cancel",event=>{event.preventDefault();stop("skip");},{signal});
  dialog.addEventListener("close",()=>stop("interrupted"),{signal});
  window.addEventListener("pagehide",()=>stop("interrupted"),{signal});
  window.addEventListener("offline",()=>stop("interrupted"),{signal});
  playing=stop;dialog.showModal();load();
  return true;
}
