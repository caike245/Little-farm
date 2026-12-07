/* Each chapter receives only simulated UI and resources of the opaque-origin farm. */
const FarmTrainingChapters=Object.create(null);
const FarmTrainingGuideWords={
  "pt-BR":{
    book:"Aulas",bookTitle:"Aprenda na fazenda de treino",bookText:"Escolha uma aula ou faça o treino completo. As ações, moedas e itens daqui são só de treino.",
    basicEnd:"Terminar primeiros passos",complete:"Começar treino completo",next:"Próxima aula",choose:"Escolher outra aula",finish:"Voltar à minha fazenda",done:"Concluída neste treino",
    basic:"Primeiros passos",harvest:"Cultivo, clima e colheita",cooking:"Cozinha e itens de ouro",animals:"Moinho e animais",
    skills:"Habilidades e aprimoramentos",farm:"Edição, missões e ranking",replay:"Como voltar ao tutorial",
    more:"Mais",missions:"Missões",settings:"Configurações",shop:"Loja",bag:"Inventário",
    warning:"Não combine 3 peças de {name}. Isso encerra a partida.",lossTitle:"A partida terminou",lossDanger:"Você combinou três peças de {name}. Os ingredientes ou a colheita continuam disponíveis para tentar de novo.",
    replayA:["Abra Missões na sua fazenda","Esta é a última aula. Treine o caminho que você vai usar para reabrir qualquer tutorial."],
    replayB:["Escolha a aba Tutorial","É a terceira aba, ao lado de Diárias e Da conta. Toque em Tutorial."],
    replayC:["Abra a fazenda de treino","Toque em Jogar na fazenda de treino. No jogo, esse botão reabre o seletor de aulas."],
    replayTabs:["Diárias","Da conta","Tutorial"],replayLaunch:"Jogar na fazenda de treino",
    replayDone:["Agora você sabe como voltar","Na sua fazenda: Missões → Tutorial → Jogar na fazenda de treino. Escolha a aula que quiser repetir. Nada do treino é cobrado nem levado para a conta."],
    basicDone:["Primeiros passos concluídos","Você já praticou limpar, plantar, colher e usar a casa. Continue nas próximas aulas ou volte a esta quando quiser."]
  },
  en:{
    book:"Lessons",bookTitle:"Learn on the practice farm",bookText:"Pick a lesson or take the full course. All actions, coins and items here are for practice only.",
    basicEnd:"Finish getting started",complete:"Start full course",next:"Next lesson",choose:"Choose another lesson",finish:"Return to my farm",done:"Completed in this session",
    basic:"Getting started",harvest:"Growing, weather, and harvesting",cooking:"Cooking and golden items",animals:"Windmill and animals",
    skills:"Skills and upgrades",farm:"Editing, missions, and rankings",replay:"How to reopen the tutorial",
    more:"More",missions:"Missions",settings:"Settings",shop:"Shop",bag:"Inventory",
    warning:"Don't match 3 {name} tiles. It ends the round.",lossTitle:"Round ended",lossDanger:"Matching three {name} tiles ended the round. Your ingredients or crops are still available for another try.",
    replayA:["Open Missions on your farm","This is the last lesson. Practice the path to any tutorial."],
    replayB:["Choose the Tutorial tab","It’s the third tab, after Daily and Account. Tap Tutorial."],
    replayC:["Open the practice farm","Tap Play on the practice farm. In the game, this button opens the lesson picker."],
    replayTabs:["Daily","Account","Tutorial"],replayLaunch:"Play on the practice farm",
    replayDone:["You know how to come back","On your farm: Missions → Tutorial → Play on the practice farm. Choose any lesson to replay. Practice never charges or changes your account."],
    basicDone:["Getting started complete","You've learned clearing, planting, harvesting, and entering the house. Try the next lesson or replay this one anytime."]
  },
  zh:{
    book:"课程",bookTitle:"在练习农场中学习",bookText:"选择一课或开始完整教程。这里的操作、金币和物品都仅供练习。",
    basicEnd:"完成入门练习",complete:"开始完整教程",next:"下一课",choose:"选择其他课程",finish:"返回我的农场",done:"本次练习已完成",
    basic:"入门操作",harvest:"种植、天气与收获",cooking:"烹饪与黄金物品",animals:"磨坊与动物",
    skills:"技能与强化",farm:"编辑、任务与排行榜",replay:"如何重新打开教程",
    more:"更多",missions:"任务",settings:"设置",shop:"商店",bag:"背包",
    warning:"不要消除 3 个{name}，否则本轮结束。",lossTitle:"本轮结束",lossDanger:"消除三个{name}导致失败。食材或作物将保留，可再次尝试。",
    replayA:["在农场打开任务","这是最后一课。练习重新打开任意教程。"],
    replayB:["选择教程标签","它是每日任务和账号任务后的第三个标签。点按教程。"],
    replayC:["打开练习农场","点按进入练习农场。正式游戏中，这个按钮会打开课程列表。"],
    replayTabs:["每日","账号","教程"],replayLaunch:"进入练习农场",
    replayDone:["你已经知道如何返回","在农场依次打开任务 → 教程 → 进入练习农场，然后选择任意课程。练习不会扣除或更改账号物品。"],
    basicDone:["入门练习完成","你已练习清理、种植、收获和进屋。可以继续下一课，也能随时重练。"]
  }
};
function createFarmTrainingCourse(ui){
  const words=FarmTrainingGuideWords[ui.locale];
  const order=["basic","harvest","cooking","animals","skills","farm","replay"],finished=new Set();
  const images={
    basic:"game-sprites/seeds/carrot.webp",harvest:"field-crops/strawberry-ready.webp",cooking:"farm-painted/campfire-pot.webp",
    animals:"farm-livestock/mill.webp",skills:"ui-painted/star.webp",farm:"ui-painted/settings.webp",replay:"ui-painted/farm.webp"
  };
  let current=null,course=false,scope=new AbortController();
  const label=document.getElementById("trainingLessons");
  label.textContent=words.book;label.onclick=()=>home();
  function prepare(id){
    scope.abort();
    scope=new AbortController();
    current=id;ui.reset();ui.root.dataset.chapter=id||"menu";label.hidden=!id;
  }
  function home(){
    course=false;prepare(null);ui.step(0,0,words.bookTitle,words.bookText);
    const scene=ui.scene();
    ui.object(scene,{asset:"house-upgrades/stage-01.webp",x:34,y:4,w:29,label:words.basic});
    ui.object(scene,{asset:"farm-painted/campfire-pot.webp",x:64,y:55,w:13,label:words.cooking});
    ui.object(scene,{asset:"crops/bed-raised.webp",x:30,y:65,w:26,label:words.harvest});
    scene.classList.add("lesson-menu-scene");
    const panel=ui.panel();
    ui.action(panel,words.complete,()=>{course=true;open("basic");},"trainingCourseStart");
    const list=ui.add(panel,"div","lesson-grid");
    for(const id of order){
      const b=ui.button(list,"lesson-choice",null,()=>open(id),"trainingLesson-"+id);
      ui.img(b,images[id]);ui.add(b,"span",null,words[id]);
      if(finished.has(id))ui.add(b,"small",null,"✓ "+words.done);
    }
  }
  function open(id){
    if(!order.includes(id))return;
    prepare(id);
    if(id==="basic"){ui.startBasic();return;}
    if(id==="replay"){replay();return;}
    const token=scope;
    const api={...ui,signal:token.signal,finish:(title,detail)=>{
      if(scope===token)complete(title,detail);
    }};
    FarmTrainingChapters[id](api);
  }
  function complete(title,detail){
    const id=current;if(!id)return;
    finished.add(id);
    ui.step(0,0,title,detail);
    const stage=ui.root;stage.dataset.stage="chapter-done";
    const panel=ui.panel();
    const next=order[order.indexOf(id)+1];
    if(next)ui.action(panel,words.next+": "+words[next],()=>open(next),"trainingNextLesson");
    if(id==="replay"||!course)ui.button(panel,"action",words.finish,()=>ui.exit("finish"),"trainingLeaveFarm");
    ui.button(panel,"action",words.choose,()=>home(),"trainingLessonMenu");
  }
  function replay(){
    function screen(index){
      ui.step(index,3,...[words.replayA,words.replayB,words.replayC][index-1]);
      const scene=ui.scene();
      ui.object(scene,{asset:"house-upgrades/stage-01.webp",x:33,y:2,w:34,label:ui.copy.house});
      ui.object(scene,{asset:"crops/bed-raised.webp",x:28,y:60,w:28,label:ui.copy.bed});
      ui.dock(index===1?{missions:()=>screen(2)}:{});
      if(index>1){
        const panel=ui.sheet(scene,words.missions);
        const bar=ui.add(panel,"nav","lesson-replay-tabs");
        words.replayTabs.forEach((name,i)=>{
          if(i===2&&index===2)ui.action(bar,name,()=>screen(3),"trainingReplayTutorial");
          else ui.button(bar,"action",name,null);
        });
        if(index===3)ui.action(panel,words.replayLaunch,()=>complete(...words.replayDone),"trainingReplayOpen");
      }
    }
    screen(1);
  }
  return {open,home,complete,basicDone:()=>complete(...words.basicDone),startFull:()=>{course=true;open("basic");}};
}
