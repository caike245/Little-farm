// Guide only: navigation never plays a move, buys an item, or changes the farm.
const guideCopy={
  "pt-BR":{
    intro:"Aprenda o básico em seis passos. Você pode voltar a este guia em Missões.",
    progress:"Passo {current} de {total}",back:"Voltar",next:"Próximo",skip:"Pular tutorial",finish:"Concluir tutorial",replay:"Rever tutorial",
    tip:"Dica",steps:[
      {title:"Jogar Match-3",icon:"play",lines:[
        "Toque na engrenagem ao lado das moedas e escolha Limpar área para abrir a primeira partida.",
        "Toque em duas peças vizinhas ou arraste uma sobre a outra para alinhar três iguais. Veja o objetivo no topo e complete-o antes de acabar os movimentos."
      ],tip:"O botão Dica mostra uma troca possível. Termine a limpeza inicial para liberar o primeiro canteiro."},
      {title:"Comprar sementes",icon:"shop",lines:[
        "Abra Loja → Comprar. Escolha uma semente liberada e use moedas para comprar um pacote.",
        "Os pacotes ficam no Inventário. Novos cultivos são liberados conforme seu nível sobe."
      ],tip:"Se estiver sem espaço para o pacote, venda alguns itens ou reforme a casa para aumentar o inventário."},
      {title:"Plantar no canteiro",icon:"seed",lines:[
        "Toque em um canteiro vazio e escolha uma semente que você tem no inventário.",
        "Complete os objetivos da partida de plantio. A semente só é usada se o plantio der certo; depois, aguarde o tempo de crescimento."
      ],tip:"Você pode voltar ao mapa e tocar no canteiro para ver quanto tempo falta."},
      {title:"Colher e guardar",icon:"crop",lines:[
        "Quando aparecer Colher, toque no cultivo e vença a partida de colheita.",
        "Os produtos vão para o Inventário. Evite combinar as peças de bichos na colheita: isso encerra a partida."
      ],tip:"Com o inventário cheio, venda ou entregue itens para abrir espaço."},
      {title:"Editar o cenário",icon:"edit",lines:[
        "Depois da limpeza inicial, toque na engrenagem ao lado das moedas e escolha Editar cenário.",
        "Em Terreno, escolha grama, trilha ou água e pinte tocando ou arrastando. Em Natureza ou Detalhes, escolha uma decoração e toque para colocá-la; arraste para mover."
      ],tip:"Use Concluir para voltar à fazenda. A opção só aparece depois que o cenário é liberado."},
      {title:"Escolher seu nome (opcional)",icon:"settings",lines:[
        "Na engrenagem, toque em Alterar nome de jogador. O nome escolhido aparece no ranking depois de sincronizar.",
        "A primeira troca é grátis. Cada troca seguinte custa 10.000 moedas."
      ],tip:"Você pode manter o nome atual. Não precisa trocar para concluir o tutorial ou jogar."}
    ]
  },
  en:{
    intro:"Learn the basics in six steps. You can revisit this guide in Missions.",
    progress:"Step {current} of {total}",back:"Back",next:"Next",skip:"Skip tutorial",finish:"Finish tutorial",replay:"Review tutorial",
    tip:"Tip",steps:[
      {title:"Play Match-3",icon:"play",lines:[
        "Tap the gear next to your coins and choose Clear land to start your first puzzle.",
        "Tap two neighboring pieces or drag one onto the other to line up three identical pieces. Check the goal at the top and finish before you run out of moves."
      ],tip:"The Hint button shows a possible swap. Complete the initial cleanup to unlock your first garden bed."},
      {title:"Buy seeds",icon:"shop",lines:[
        "Open Shop → Buy. Choose an unlocked seed and spend coins to buy a pack.",
        "Packs go in your Inventory. More crops unlock as you level up."
      ],tip:"If there is no room for a pack, sell a few items or renovate the house for more storage."},
      {title:"Plant a garden bed",icon:"seed",lines:[
        "Tap an empty garden bed and choose a seed from your Inventory.",
        "Complete the planting puzzle objectives. The seed is only used if planting succeeds. Then wait for the crop to grow."
      ],tip:"Return to the map and tap the bed to check how much time is left."},
      {title:"Harvest and store",icon:"crop",lines:[
        "When Harvest appears, tap the crop and win the harvest puzzle.",
        "Produce goes into your Inventory. Avoid matching pests during harvest: a pest match ends the run."
      ],tip:"If your Inventory is full, sell or deliver items to make room."},
      {title:"Edit your farm scene",icon:"edit",lines:[
        "After clearing the land, tap the gear next to your coins and choose Edit scene.",
        "Under Ground, choose grass, a path, or water and tap or drag to paint. Under Nature or Details, choose a decoration, tap to place it, and drag to move it."
      ],tip:"Choose Done to return to the farm. The editor only appears after you unlock it."},
      {title:"Choose a name (optional)",icon:"settings",lines:[
        "Open the gear menu and choose Change player name. The chosen name appears on the leaderboard after syncing.",
        "Your first change is free. Each later change costs 10,000 coins."
      ],tip:"You can keep your current name. Changing it is not required to finish the tutorial or play."}
    ]
  },
  zh:{
    intro:"六步了解基础玩法。你可以在任务菜单里随时重看。",
    progress:"第 {current} 步，共 {total} 步",back:"上一步",next:"下一步",skip:"跳过教程",finish:"完成教程",replay:"重看教程",
    tip:"提示",steps:[
      {title:"玩三消",icon:"play",lines:[
        "点击金币旁的齿轮，再选择“清理土地”，开始第一局。",
        "点击两个相邻的棋子，或将一个拖到另一个上，让三个相同棋子排成一行。查看顶部目标，并在步数用完前完成。"
      ],tip:"提示按钮可以显示一种可行交换。完成初始清理后将解锁第一个菜床。"},
      {title:"购买种子",icon:"shop",lines:[
        "打开商店 → 购买。选择已解锁的种子，用金币购买一包。",
        "种子包会放入背包。升级后可以解锁更多作物。"
      ],tip:"如果空间不足，可以出售物品，或翻新农舍增加背包容量。"},
      {title:"在菜床里种植",icon:"seed",lines:[
        "点击空菜床，再选择背包里的种子。",
        "完成种植关卡目标。只有种植成功才会消耗种子，之后耐心等待作物长大。"
      ],tip:"返回地图并点击菜床，可以查看剩余时间。"},
      {title:"收获并存放",icon:"crop",lines:[
        "显示“收获”时，点击作物并赢得收获关卡。",
        "农产品会放入背包。收获时别把害虫连在一起，否则关卡会结束。"
      ],tip:"背包满了，可以出售或交付物品来腾出空间。"},
      {title:"编辑农场场景",icon:"edit",lines:[
        "完成初始清理后，点击金币旁的齿轮，再选择“编辑场景”。",
        "在“地面”里选择草地、道路或水面，点击或拖动即可绘制。在“自然”或“细节”里选择装饰，点击放置，拖动调整位置。"
      ],tip:"点击“完成”返回农场。功能解锁后才会显示编辑选项。"},
      {title:"选择名称（可选）",icon:"settings",lines:[
        "打开齿轮菜单，选择“更改玩家名称”。同步后，排行榜会显示新名称。",
        "第一次更改免费，以后每次需支付 10,000 金币。"
      ],tip:"你可以保留当前名称，不更改也能完成教程和游玩。"}
    ]
  }
};

export function renderFarmTutorial(container,{language="pt-BR",onSkip,onFinish,initial=false}={}){
  const copy=guideCopy[language]||guideCopy["pt-BR"],doc=container.ownerDocument;
  const add=(parent,tag,className,value)=>{
    const el=doc.createElement(tag);
    if(className)el.className=className;
    if(value)el.textContent=value;
    parent.append(el);
    return el;
  };
  const root=add(container,"section","farm-tutorial");
  add(root,"p","farm-tutorial-intro",copy.intro);
  const progress=add(root,"p","farm-tutorial-progress");
  const step=add(root,"section","farm-tutorial-step");
  step.setAttribute("aria-live","polite");
  step.setAttribute("aria-atomic","true");
  const head=add(step,"header","farm-tutorial-step-head");
  const icon=add(head,"img","farm-tutorial-icon");icon.alt="";icon.draggable=false;
  const title=add(head,"h3");
  const lines=add(step,"ol","farm-tutorial-lines");
  const tip=add(step,"p","farm-tutorial-tip");
  add(tip,"strong",null,copy.tip+": ");
  const tipText=add(tip,"span");
  const actions=add(root,"div","farm-tutorial-actions");
  const button=(name,text,fn)=>{
    const el=add(actions,"button","farm-tutorial-"+name,text);
    el.type="button";el.addEventListener("click",fn);
    return el;
  };
  let index=0;
  const back=button("back",copy.back,()=>{
    if(index===0)return;
    index--;update();
    if(index===0)next.focus();
  });
  const next=button("next",copy.next,()=>{
    if(index<copy.steps.length-1){index++;update();return;}
    if(typeof onFinish==="function")onFinish();
    else{index=0;update();}
  });
  if(initial&&typeof onSkip==="function")button("skip",copy.skip,()=>onSkip());
  function update(){
    const current=copy.steps[index],last=index===copy.steps.length-1;
    progress.textContent=copy.progress.replace("{current}",index+1).replace("{total}",copy.steps.length);
    title.textContent=current.title;
    const artwork=typeof farmSpriteData!=="undefined"&&farmSpriteData[current.icon];
    icon.hidden=!artwork;
    if(artwork)icon.src=artwork;
    lines.replaceChildren();
    for(const line of current.lines)add(lines,"li",null,line);
    tipText.textContent=current.tip;
    back.hidden=index===0;
    next.textContent=last?(typeof onFinish==="function"?copy.finish:copy.replay):copy.next;
  }
  update();
  return root;
}
