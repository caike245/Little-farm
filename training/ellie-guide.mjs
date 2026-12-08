/* Ellie's voice is shown outside the practice iframe, even over in-game dialogs. */
const story={
 "pt-BR":{
  intro:[["Uma luz na floresta","Eu sou a Ellie. Meus pais me deixaram na floresta dizendo que iam buscar lenha. Esperei até escurecer. Quando entendi que não voltariam, segui a luz da lua e encontrei esta cabana."],
   ["O primeiro degrau","O telhado pingava, mas aqui dava para fugir do frio. De manhã, achei sementes embrulhadas num pano, debaixo de uma lata. Se tirarmos o entulho da porta e abrirmos espaço na terra, podemos plantá-las."],
   ["Uma cadeira a mais","Quero consertar o telhado e deixar uma cadeira a mais à mesa. Se alguém chegar aqui com frio, como eu cheguei, quero ter o que oferecer. Me ajuda a limpar o primeiro monte?"]],
  outro:["O que nasce daqui","Um dia quero olhar pela janela da casa reformada e ainda ver o degrau que limpamos primeiro. Quero chegar ao topo do ranking de moedas, mas não preciso chegar lá hoje. A gente começa com uma semente. O próximo capítulo está no meu diário."],
  next:"Continuar", start:"Limpar com a Ellie", finish:"Ir para minha fazenda", skip:"Pular tutorial", hint:"Fala da Ellie"
 },
 en:{
  intro:[["A light in the woods","I’m Ellie. My parents left me in the woods and said they’d fetch firewood. I waited until dark. When I realized they weren’t coming back, I followed the moonlight and found this cabin."],
   ["The first doorstep","The roof leaked, but at least I could get out of the cold. In the morning I found seeds wrapped in cloth under a tin. If we clear the doorstep and make some room in the soil, we can plant them."],
   ["An extra chair","I want to fix the roof and leave an extra chair at the table. If someone turns up cold, like I did, I want to have something to offer. Will you help me clear the first pile?"]],
  outro:["What grows here","One day I want to look out of our repaired house and still see the doorstep we cleared first. I dream of topping the coin rankings, but it doesn’t have to happen today. We’ll start with a seed. The next chapter is in my diary."],
  next:"Continue",start:"Clear the yard with Ellie",finish:"Go to my farm",skip:"Skip tutorial",hint:"Ellie’s dialogue"
 },
 zh:{
  intro:[["森林里的微光","我叫艾莉。爸妈把我留在森林里，说要去找柴。我等到天黑，才明白他们不会再回来。我循着月光，找到了这间木屋。"],
   ["第一级台阶","屋顶漏雨，但至少能躲开寒风。天亮后，我在铁罐下面找到一包用布裹着的种子。把门口的杂物清掉，再腾出一块地，就能播种了。"],
   ["多留一把椅子","我想修好屋顶，再在桌旁多留一把椅子。以后若有人像我一样冻着走到这里，我想请他们进屋吃顿饭。你愿意和我一起清理第一堆杂物吗？"]],
  outro:["从这里长出来的故事","总有一天，我想从修好的房子里望出去，还能看到我们最先清理的那级台阶。我的梦想是登上金币榜首，但不必今天就实现。我们从一颗种子开始。下一章在我的日记里。"],
  next:"继续",start:"和艾莉一起清理",finish:"前往我的农场",skip:"跳过教程",hint:"艾莉的对话"
 }
};
const add=(parent,tag,cls,text)=>{const e=document.createElement(tag);e.className=cls;if(text)e.textContent=text;parent.append(e);return e;};
const button=(parent,cls,text,fn)=>{const b=add(parent,"button",cls,text);b.type="button";b.onclick=fn;return b;};
export function mountEllieNarrator(host,locale,skip){
 const copy=story[locale]||story["pt-BR"];
 const image=parent=>{const img=add(parent,"img","training-ellie-portrait");img.src=new URL("../assets/farm-ellie/ellie-tutorial-portrait.webp",import.meta.url);img.alt="";img.draggable=false;return img;};
 const card=add(host,"aside","training-ellie-card"),toggle=button(card,"training-ellie-toggle","",()=>{
   body.hidden=!body.hidden;toggle.setAttribute("aria-expanded",String(!body.hidden));
 });
 image(toggle);const nameBox=add(toggle,"span","training-ellie-heading");
 add(nameBox,"strong","","Ellie");const title=add(nameBox,"span","training-ellie-title");
 add(toggle,"span","training-ellie-arrow","⌄").setAttribute("aria-hidden","true");
 const body=add(card,"div","training-ellie-body");body.id="trainingEllieSpeech";toggle.setAttribute("aria-controls",body.id);toggle.setAttribute("aria-expanded","true");
 const text=add(body,"p","");text.setAttribute("aria-live","polite");card.hidden=true;
 let modal=null;
 function closeStory(){if(modal){modal.close();modal.remove();modal=null;}}
 function scene(frames,end,nextLabel,allowSkip){
   closeStory();const d=modal=add(document.body,"dialog","training-ellie-story");
   image(add(d,"div","training-ellie-story-visual"));const content=add(d,"div","training-ellie-story-content");
   add(content,"small","","Ellie");const h=add(content,"h2","");h.id="trainingStoryTitle";d.setAttribute("aria-labelledby",h.id);
   const p=add(content,"p","");p.setAttribute("aria-live","polite");
   const actions=add(content,"div","training-ellie-actions");let index=0;
   const next=button(actions,"training-ellie-action","",()=>{
     if(++index===frames.length){closeStory();end();}else draw();
   });
   if(allowSkip)button(actions,"training-ellie-skip",copy.skip,()=>{closeStory();skip();});
   const draw=()=>{[h.textContent,p.textContent]=frames[index];next.textContent=index+1<frames.length?copy.next:nextLabel;};
   d.addEventListener("cancel",e=>{e.preventDefault();closeStory();(allowSkip?skip:end)();});
   draw();d.showModal();next.focus();
 }
 return {speak(label,detail){title.textContent=label;text.textContent=detail;card.hidden=false;},hide(){card.hidden=true;},
  intro:done=>scene(copy.intro,done,copy.start,true),outro:done=>scene([copy.outro],done,copy.finish,false),destroy(){closeStory();card.remove();}};
}
