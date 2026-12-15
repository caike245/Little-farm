import {tutorialChapters,tutorialActionIds} from "../training/practice-curriculum.mjs?v=es-ja-1";
import {mountEllieNarrator} from "../training/ellie-guide.mjs?v=es-ja-1";

const labels={
 "pt-BR":{title:"Fazenda de treino",loading:"Abrindo a fazenda de treino…",failed:"O treino não carregou. Você pode tentar de novo.",retry:"Recarregar",skip:"Pular tutorial",menus:"Aulas",choose:"Escolha uma aula com a Ellie",explain:"Cada aula abre os menus e o Match-3 da fazenda normal, com recursos de demonstração e esperas bem mais rápidas. Nada vai para sua conta.",story:"Jogar a história da Ellie",full:"Fazer todas as aulas",free:"Explorar livremente",next:"Continuar",nextChapter:"Próxima aula",finish:"Concluir aula",omit:"Pular passo",done:"Ação concluída",waiting:"Toque nos controles destacados ou pule o passo.",ending:"Primeiros passos concluídos"},
 en:{title:"Practice farm",loading:"Opening your practice farm…",failed:"Practice did not load. You can try again.",retry:"Reload",skip:"Skip tutorial",menus:"Lessons",choose:"Choose a lesson with Ellie",explain:"Each lesson opens the real farm menus and Match-3 with demo resources and much shorter waits. Nothing goes to your account.",story:"Play Ellie’s story",full:"Take all lessons",free:"Explore freely",next:"Continue",nextChapter:"Next lesson",finish:"Finish lesson",omit:"Skip step",done:"Action complete",waiting:"Tap the highlighted controls, or skip this step.",ending:"Getting started complete"},
 es:{title:"Granja de práctica",loading:"Abriendo la granja de práctica…",failed:"No se pudo cargar la práctica. Puedes intentarlo de nuevo.",retry:"Volver a cargar",skip:"Saltar tutorial",menus:"Lecciones",choose:"Elige una lección con Ellie",explain:"Cada lección usa los menús y el Combina 3 del juego, con recursos de demostración y tiempos de espera más cortos. Nada se guarda en tu cuenta.",story:"Jugar la historia de Ellie",full:"Hacer todas las lecciones",free:"Explorar libremente",next:"Continuar",nextChapter:"Siguiente lección",finish:"Finalizar lección",omit:"Saltar este paso",done:"Acción completada",waiting:"Toca los controles resaltados o salta este paso.",ending:"Primeros pasos completados"},
 ja:{title:"練習農場",loading:"練習農場を開いています…",failed:"練習を読み込めませんでした。もう一度お試しください。",retry:"再読み込み",skip:"チュートリアルをスキップ",menus:"レッスン",choose:"エリーとレッスンを選ぼう",explain:"各レッスンでは本番のメニューとマッチ3を使います。練習用のアイテムがあり、待ち時間は短くなります。アカウントには何も保存されません。",story:"エリーの物語をプレイ",full:"すべてのレッスンを受ける",free:"自由に探索",next:"続ける",nextChapter:"次のレッスン",finish:"レッスンを終了",omit:"この手順をスキップ",done:"操作完了",waiting:"強調表示された操作を行うか、この手順をスキップしてください。",ending:"最初のレッスンをクリア"},
 zh:{title:"练习农场",loading:"正在打开练习农场…",failed:"练习无法加载，可以重试。",retry:"重新加载",skip:"跳过教程",menus:"课程",choose:"和艾莉一起选一课",explain:"每课都使用正式农场的菜单与三消，但提供示范资源，等待时间更短。练习不会写入账号。",story:"体验艾莉的故事",full:"学习所有课程",free:"自由探索",next:"继续",nextChapter:"下一课",finish:"完成本课",omit:"跳过此步",done:"操作完成",waiting:"请点击高亮的控件，或跳过此步。",ending:"入门课程完成"}
};
const base=new URL("../",import.meta.url);
const gameURL=new URL("index.html",base);
let sourcePromise=null;
const add=(parent,tag,cls,text)=>{
 const node=document.createElement(tag);node.className=cls;
 if(text)node.textContent=text;parent.append(node);return node;
};
const button=(parent,text,action,id)=>{
 const node=add(parent,"button","",text);node.type="button";node.onclick=action;if(id)node.id=id;return node;
};
function markup(){
 return sourcePromise??=(fetch(gameURL,{credentials:"omit",cache:"no-cache"}).then(r=>{
   if(!r.ok)throw new Error("Farm markup unavailable");return r.text();
 }).catch(error=>{sourcePromise=null;throw error;}));
}
function practiceDocument(text,chapter,locale,key){
 const doc=new DOMParser().parseFromString(text,"text/html");
 const html=doc.documentElement;
 html.lang=locale;
  html.dataset.practiceChapter=chapter;html.dataset.practiceLocale=locale;html.dataset.practiceKey=key;
 // Explicitly omit the production account entry and all other module entries.
 // The practice entry mounts only local missions, name editing and fictional visits.
 doc.querySelectorAll("script[type=module],script:not([src]),base").forEach(node=>node.remove());
 const seedAt=doc.querySelector('script[src^="src/farm-save-store.js"]');
 if(!seedAt||!doc.getElementById("puzzleScreen"))throw Error("Invalid farm document");
 const from=(file,mode)=>{
   const script=doc.createElement("script");script.src=file;if(mode)script.type=mode;return script;
 };
 seedAt.before(from("training/practice-bootstrap.js?v=es-ja-1"),from("src/farm-practice-timing.js?v=1"));
 doc.body.append(from("training/practice-runtime.mjs?v=es-ja-1","module"));
 const allow=base.origin;
 const csp=doc.createElement("meta");
 csp.httpEquiv="Content-Security-Policy";
 csp.content="default-src 'none'; script-src "+allow+"; style-src "+allow+" 'unsafe-inline'; img-src "+allow+" data: blob:; media-src "+allow+"; font-src "+allow+"; connect-src 'none'; base-uri "+allow+"; form-action 'none'";
 const anchor=doc.createElement("base");anchor.href=base.href;
 doc.head.prepend(csp,anchor);
 // Opaque origin plus no connect-src keeps the actual account inaccessible.
 return "<!doctype html>"+html.outerHTML;
}

let playing=null;
export function stopFarmTraining(outcome="interrupted"){playing?.(outcome);}
export function startFarmTraining({onDone,initial=false}={}){
 if(playing||window.LittleFarmCanPlay?.()!==true||document.querySelector("dialog[open]")||
    !document.getElementById("puzzleScreen")?.classList.contains("screen-hidden"))return false;
 const locale=typeof language==="string"&&Object.hasOwn(labels,language)?language:"pt-BR",words=labels[locale];
 const chapters=tutorialChapters(locale),completed=new Set();
 const previous=document.activeElement,uid=window.LittleFarmProfileUid;
 const ac=new AbortController(),{signal}=ac;
 const dialog=add(document.body,"dialog","farm-training-dialog");dialog.id="farmTrainingDialog";dialog.setAttribute("aria-label",words.title);
 const bar=add(dialog,"header","training-real-toolbar");add(bar,"strong","",words.title);
 const lessons=button(bar,words.menus,()=>menu(),"trainingLessons");
 const advance=button(bar,words.next,()=>next(),"trainingGuideNext");advance.hidden=true;
 const omit=button(bar,words.omit,()=>next(true),"trainingGuideSkipStep");omit.hidden=true;
 const skip=button(bar,words.skip,()=>stop("skip"),"trainingExit");skip.autofocus=true;
 const speech=add(dialog,"div","training-ellie-host");speech.hidden=true;
 const ellie=mountEllieNarrator(speech,locale,()=>stop("skip"));
 const list=add(dialog,"section","training-real-menu");
 const fallback=add(dialog,"section","farm-training-fallback");fallback.hidden=true;
 const status=add(fallback,"p","");status.setAttribute("role","status");
 const retry=button(fallback,words.retry,()=>load(),"trainingRetry");
 let frame=null,timeout=0,key="",generation=0,closed=false,ready=false,active=null,index=0,firstRun=false,course=false;
 function dropFrame(){
   delete dialog.dataset.playing;delete dialog.dataset.guidePlacement;
   generation++;clearTimeout(timeout);timeout=0;ready=false;frame?.remove();frame=null;fallback.hidden=true;
 }
 function stop(outcome){
   if(closed)return;
   closed=true;dropFrame();ac.abort();playing=null;
   ellie.destroy();
   if(dialog.open)dialog.close();dialog.remove();
   if(window.LittleFarmCanPlay?.()===true&&!document.querySelector("dialog[open]")){
     const focus=previous?.isConnected&&previous.getClientRects().length?previous:document.getElementById("farmMissionsButton");
     focus?.focus({preventScroll:true});
   }
   if(uid===window.LittleFarmProfileUid)onDone?.(outcome);
 }
 function menu(){
   dropFrame();firstRun=false;course=false;active=null;index=0;speech.hidden=true;ellie.hide();
   advance.hidden=true;omit.hidden=true;list.hidden=false;list.replaceChildren();
   add(list,"h2","",words.choose);add(list,"p","",words.explain);
   const grid=add(list,"div","training-real-list");
   button(grid,words.story,()=>startStory(),"trainingStoryStart");
   button(grid,words.full,()=>{course=true;ellie.intro(()=>select(chapters[0]));},"trainingCourseStart");
   for(const chapter of chapters){
     button(grid,(completed.has(chapter.id)?"✓ ":"")+chapter.title,()=>select(chapter),"trainingLesson-"+chapter.id);
   }
   button(grid,words.free,()=>select({id:"free",title:words.free,steps:[]}),"trainingLesson-free");
 }
 function startStory(){
   firstRun=true;select(chapters[0]);
   ellie.intro(()=>frame?.focus());
 }
 function select(chapter){
   active=chapter;index=0;list.hidden=true;
   advance.hidden=true;omit.hidden=true;
   ellie.speak(chapter.title,words.explain);speech.hidden=false;
   void load();
 }
 async function load(){
   if(!active||closed)return;
   dropFrame();const run=generation;
   fallback.hidden=false;retry.hidden=true;status.textContent=words.loading;
   const failure=()=>{if(run===generation&&!ready&&!closed){status.textContent=words.failed;retry.hidden=false;}};
   timeout=setTimeout(failure,12000);
   try{
     const text=await markup();if(run!==generation||closed)return;
     key=crypto.randomUUID();
     frame=add(dialog,"iframe","");frame.setAttribute("sandbox","allow-scripts allow-forms");frame.title=words.title;
     frame.style.visibility="hidden";frame.srcdoc=practiceDocument(text,active.id,locale,key);
   }catch(_){clearTimeout(timeout);failure();}
 }
 function showStep(discard=false){
   if(!active||!ready)return;
   const step=active.steps[index];
   if(!step){advance.hidden=true;omit.hidden=true;ellie.speak(active.title,words.explain);return;}
   const gated=tutorialActionIds.includes(step.id);
   ellie.speak((index+1)+"/"+active.steps.length+" · "+step.title,step.detail);
   advance.hidden=gated;advance.removeAttribute("title");advance.textContent=index+1===active.steps.length?words.finish:words.next;
   omit.hidden=!gated;omit.title=words.waiting;
   frame?.contentWindow?.postMessage({type:"littlefarm-practice-step",key,action:gated?step.id:null,discard},"*");
 }
 function next(discard=false){
   if(!active||!ready)return;
   if(++index<active.steps.length){showStep(discard);return;}
   completed.add(active.id);
   // After the first story arc, offer the expanded curriculum rather than requiring it.
   if(active.id==="basic"&&firstRun){firstRun=false;ellie.outro(()=>stop("finish"));return;}
   if(course){
     const following=chapters[chapters.findIndex(chapter=>chapter.id===active.id)+1];
     if(following){select(following);return;}
     ellie.outro(()=>stop("finish"));return;
   }
   menu();
 }
 window.addEventListener("message",event=>{
   if(!frame||event.source!==frame.contentWindow||event.origin!=="null"||event.data?.type!=="littlefarm-training"||event.data.key!==key)return;
   const {outcome,action}=event.data;
   if(outcome==="ready"&&!ready){
     ready=true;clearTimeout(timeout);fallback.hidden=true;dialog.dataset.playing="true";frame.style.visibility="";showStep();if(!document.querySelector(".training-ellie-story[open]"))frame.focus();
   }else if(ready&&outcome==="action"&&action===active?.steps[index]?.id){
     advance.hidden=false;advance.title=words.done;omit.hidden=true;
   }else if(ready&&outcome==="placement"&&(action==="top"||action==="bottom"))dialog.dataset.guidePlacement=action;
   else if(ready&&outcome==="menu")menu();
 },{signal});
 dialog.addEventListener("cancel",event=>{event.preventDefault();stop("skip");},{signal});
 dialog.addEventListener("close",()=>stop("interrupted"),{signal});
 window.addEventListener("pagehide",()=>stop("interrupted"),{signal});
 window.addEventListener("offline",()=>stop("interrupted"),{signal});
 playing=stop;dialog.showModal();
 if(initial)startStory();
 else menu();
 return true;
}
