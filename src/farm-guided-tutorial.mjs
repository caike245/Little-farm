const words={
  "pt-BR":{title:"Guias da fazenda",close:"Fechar",next:"Continuar",hold:"Segure a árvore"},
  en:{title:"Farm guides",close:"Close",next:"Continue",hold:"Hold the tree"},
  zh:{title:"农场指南",close:"关闭",next:"继续",hold:"长按树木"}
};

const lessons=[
  {id:"skills",steps:[["more","assets/ui-painted/star.webp"],["skillMap","assets/ui-painted/star.webp"],
    ["skillNodes","assets/ui-painted/star.webp"],["skillCosts","assets/puzzle-items/coin.webp"],
    ["skillBag","assets/ui-painted/inventory.webp"],["skillShortcuts","assets/game-sprites/seeds/carrot.webp"]]},
  {id:"harvest",steps:[["inspectBed","assets/crops/bed-raised.webp"],["weather","assets/farm-painted/terrain-water.webp"],
    ["gatherAll","assets/field-crops/carrot-ready.webp"],["sellCrops","assets/ui-painted/inventory.webp"]]},
  {id:"cooking",steps:[["fire","assets/farm-painted/campfire-pot.webp"],["fuel","assets/farm-painted/wood-item.webp"],
    ["recipes","assets/farm-painted/cooking-dish.webp"],["gold","assets/game-sprites/golden/tomato.webp"]]},
  {id:"animals",steps:[["mill","assets/farm-livestock/mill.webp"],["feed","assets/farm-livestock/feed.webp"],
    ["animalProducts","assets/farm-poultry/egg.webp"],["animalStorage","assets/farm-poultry/hen.webp"]]},
  {id:"farm",steps:[["missions","assets/ui-painted/star.webp"],["rank","assets/ui-painted/ranking.webp"],
    ["edit","assets/farm-painted/tree-pine.png"],["nickname","assets/ui-painted/star.webp"]]}
];
const chapterWords={
  "pt-BR":{
    menu:["Conheça outros recursos","Quer aprender o básico na prática? Abra a Fazenda de treino na aba Tutorial. Estes guias são para consulta."],
    skills:"Habilidades e aprimoramentos",harvest:"Cultivo, clima e colheita",cooking:"Cozinha e itens de ouro",
    animals:"Moinho e animais",farm:"Missões, ranking e editor",done:["Guia concluído!","Nada mudou na sua fazenda. Escolha outro guia ou volte a jogar."],
    back:"Voltar aos guias",steps:"Passo {n} de {total}",
    more:["Abra Mais → Habilidades","No menu inferior da fazenda, toque em … (Mais) e depois em Habilidades. Aqui você só está treinando."],
    skillMap:["Explore o mapa de habilidades","Arraste o mapa e toque num nó para ver seu efeito e preço. Os caminhos são sorteados e ficam salvos; comprar um nó revela o próximo naquele caminho."],
    skillNodes:["Melhore um nó que você já comprou","Um nó aprimorável vai do nível 1 ao 10. Cada nível acima do 1 acrescenta 5% do bônus-base daquele nó: um bônus-base de 1% vira 1,05% no nível 2."],
    skillCosts:["Comprar um nó não é o mesmo que aprimorar","Adquirir o próximo nó do mesmo tipo custa o dobro. Aprimorar um nó já comprado aumenta em 10% sobre seu último preço, com arredondamento para cima."],
    skillBag:["Os espaços fracionários se somam","Um nó de inventário começa com +1 espaço. As frações se somam entre nós; +1,45 e +1,30 somam +2,75, mas abrem só 2 espaços até completar o terceiro."],
    skillShortcuts:["Conheça os dois atalhos","Plantio direto pula o Match-3 das culturas de colheita única, mas usa sementes. Depois dele, Alimentação direta pula o Match-3 de alimentar galinhas e vacas, mas usa ração ou feno. A coleta continua como antes."],
    inspectBed:["Confira o que está crescendo","Toque num canteiro ocupado para conferir a cultura, quanto falta e as colheitas. Para liberar o canteiro sem esperar, use Remover plantação e confirme."],
    weather:["Olhe o clima antes de colher","A chuva acelera o crescimento. Neve, calor forte e ventania podem atrasar a produção ou reduzir o rendimento. A proteção climática diminui as perdas do mau tempo."],
    gatherAll:["Escolha como colher","Toque numa plantação pronta para colher. Com várias prontas, Colher tudo junta as culturas no Match-3. Cada tipo precisa cumprir sua própria meta; mais variedade torna a partida mais difícil."],
    sellCrops:["Separe a colheita na venda","Em Inventário → Vender itens, selecione o que deseja vender. Vender todas as colheitas não vende sementes. Reformar a casa ou comprar habilidades abre mais espaços."],
    fire:["Monte sua cozinha","Na Loja → Construções você pode comprar uma fogueira com panela. Toque nela para ver receitas e ingredientes. O fogão da casa prepara mais porções."],
    fuel:["Prepare combustível","A semente de árvore para madeira libera no nível 10. Ela cresce em 10 minutos e rende de 10 a 20 madeiras. Cada porção preparada usa uma madeira."],
    recipes:["Desbloqueie receitas e recolha os pratos","Os pratos dependem do nível e dos ingredientes. Escolha a receita, vença o Match-3, aguarde o preparo e toque em Recolher. Confira também se há espaço no inventário."],
    gold:["Separe os itens de ouro","Algumas receitas especiais pedem um ingrediente dourado. Madeira de ouro melhora a chance de sair um prato dourado. Pratos dourados podem ser entregues em missões, mas não viram ingredientes."],
    mill:["Transforme cultivos no moinho","A partir do nível 18, a cana pode virar açúcar no moinho. Lá você também produz ração de milho e farinha de trigo quando esses cultivos forem liberados. A habilidade do moinho aumenta o rendimento sem gastar mais ingredientes."],
    feed:["Alimente seus animais","Depois de comprar o galinheiro ou o curral, compre os animais na Loja. Ofereça ração às galinhas e feno às vacas e aguarde o próximo ciclo de produção."],
    animalProducts:["Recolha ovos e leite","Quando houver produção pronta, toque no abrigo e conclua a coleta. Se tiver uma chocadeira, você pode escolher um ovo para tentar chocar um pintinho."],
    animalStorage:["Guarde ou venda um animal","Com o galinheiro cheio, o pintinho pode ir para um espaço livre no inventário. Retirar um animal do abrigo custa 50 moedas. Toque nele no inventário para colocá-lo de volta, ou venda pelo menu da Loja."],
    missions:["Missões diárias e da conta","As diárias mudam às 21h de Brasília. As missões da conta são permanentes e incluem pratos e aprimoramentos. Em missões de entrega, confira o item antes de confirmar."],
    rank:["Visite uma fazenda pelo ranking","Abra Mais → Ranking. Toque no olho ao lado de um jogador para visitar a fazenda dele. Você pode olhar o cenário, mas não editar nem colher."],
    edit:["Edite a aparência da sua fazenda","Depois da limpeza, toque e segure um objeto do seu mapa ou abra Configurações → Editar cenário. Para mover algo, confira a área que ele ocupa. Use a árvore abaixo para treinar o gesto."],
    nickname:["Escolha seu nome no ranking","O nome do jogador pode ser alterado em Configurações. A primeira troca é grátis; as seguintes custam 10.000 moedas. Você pode manter seu nome atual."]
  },
  en:{
    menu:["Explore more features","For hands-on basics, open the Practice farm in the Tutorial tab. These guides are here for reference."],
    skills:"Skills and upgrades",harvest:"Growing, weather, and harvesting",cooking:"Cooking and golden items",
    animals:"The windmill and animals",farm:"Missions, rankings, and editing",done:["Guide complete!","Nothing changed on your farm. Try another guide or return to the game."],
    back:"Back to guides",steps:"Step {n} of {total}",
    more:["Open More → Skills","Tap … (More) in the farm’s bottom menu, then Skills. This guide is practice only."],
    skillMap:["Explore the skill map","Drag the map and tap a node to see what it does and what it costs. Paths are randomized and saved. Buying a node reveals the next one on its path."],
    skillNodes:["Upgrade a node you already bought","An upgradeable node goes from level 1 to 10. Each level above 1 adds 5% of that node’s base bonus: a 1% base bonus becomes 1.05% at level 2."],
    skillCosts:["Buying and upgrading are different","Each new node of the same type costs twice as much as the previous one. Upgrading a node increases its last price by 10%, rounded up."],
    skillBag:["Fractional slots add up","A storage node starts at +1 slot. Fractions add up: +1.45 and +1.30 give +2.75, but only 2 slots open until you reach 3."],
    skillShortcuts:["Learn the two shortcuts","Direct Planting skips Match-3 for single-harvest crops but still uses seeds. After that, Direct Feeding skips Match-3 when feeding hens or cows, but still uses feed or hay. Collecting is unchanged."],
    inspectBed:["Check a growing crop","Tap an occupied bed to see the crop, remaining time, and harvests. To free the bed early, choose Remove Crop and confirm."],
    weather:["Check the weather before harvest","Rain speeds growth. Snow, extreme heat, and wind can slow production or reduce output. Weather protection cuts the penalties from bad weather."],
    gatherAll:["Choose how to harvest","Tap a ripe crop to harvest it. If several are ready, Harvest All combines them in one Match-3. Each crop has its own goal, so more varieties make it harder."],
    sellCrops:["Keep seeds when selling produce","In Inventory → Sell Items, choose what to sell. Sell All Crops leaves your seeds alone. Renovating the farmhouse or buying skills adds storage."],
    fire:["Set up your kitchen","Buy a campfire with a pot under Shop → Buildings. Tap it to see recipes and their ingredients. The farmhouse stove cooks more portions."],
    fuel:["Get cooking fuel","Lumber tree seeds unlock at level 10. They grow in 10 minutes and yield 10 to 20 wood. Each cooked portion uses one wood."],
    recipes:["Unlock recipes and collect meals","Recipes depend on your level and ingredients. Pick a recipe, win the Match-3, wait for it to cook, then tap Collect. Make sure you have inventory space."],
    gold:["Keep track of golden items","Some special recipes use a golden ingredient. Golden wood raises the odds of a golden dish. Golden dishes can be delivered for missions but are not ingredients."],
    mill:["Process crops at the windmill","From level 18, you can turn sugarcane into sugar. The windmill also makes corn feed and wheat flour once those crops unlock. The windmill skill increases output without using more ingredients."],
    feed:["Feed your animals","After building the coop or barn, buy animals in the shop. Give hens feed and cows hay, then wait for the next production cycle."],
    animalProducts:["Collect eggs and milk","When products are ready, tap the animal building and complete collection. If you have an incubator, choose an egg and try to hatch a chick."],
    animalStorage:["Store or sell an animal","When the coop is full, a chick can use one free inventory slot. It costs 50 coins to move an animal out of its shelter. Tap it in the inventory to place it back, or sell it through the shop."],
    missions:["Daily and account missions","Daily missions reset at 21:00 Brasília time. Account missions are permanent and include dishes and upgrades. Check the item before confirming a delivery."],
    rank:["Visit a farm from the rankings","Open More → Rankings. Tap the eye by a player to visit their farm. You can look around, but cannot edit or harvest."],
    edit:["Redecorate your farm","After clearing the farm, press and hold an object or open Settings → Edit Scene. Check an object’s footprint before moving it. Practice holding the tree below."],
    nickname:["Choose your ranking name","Change your player name in Settings. Your first change is free; later changes cost 10,000 coins. Keeping your current name is fine."]
  },
  zh:{
    menu:["了解更多功能","想动手练习基础操作，请在教程页打开练习农场。本指南用于查阅。"],
    skills:"技能与强化",harvest:"种植、天气与收获",cooking:"烹饪与黄金物品",animals:"磨坊与动物",farm:"任务、排行榜与编辑",
    done:["指南完成！","你的农场没有变化。可以选择其他指南或返回游戏。"],back:"返回指南",steps:"第 {n} 步，共 {total} 步",
    more:["打开更多 → 技能","点击农场底部菜单中的 …（更多），然后选择技能。本指南仅供练习。"],
    skillMap:["探索技能地图","拖动地图，点击节点查看效果和价格。路径随机生成并保存。购买节点后会显示该路径的下一个节点。"],
    skillNodes:["强化已经购买的节点","可强化节点有 1 至 10 级。高于 1 级后每升一级增加基础加成的 5%，例如基础加成 1% 的节点升到 2 级后是 1.05%。"],
    skillCosts:["购买节点与强化节点不同","每购买一个同类新节点，价格是上一节点的两倍。强化已购买的节点，费用在该节点上一次价格的基础上加 10%，向上取整。"],
    skillBag:["小数仓位会累加","每个背包节点从增加 1 个仓位开始。各节点的小数可以累加。+1.45 和 +1.30 合计 +2.75，但满 3 之前只能使用 2 个仓位。"],
    skillShortcuts:["了解两项快捷技能","直接播种可跳过单次收获作物的三消，仍会消耗种子。之后可用直接喂养，跳过喂鸡或奶牛的三消，仍消耗饲料或干草。收集方式不变。"],
    inspectBed:["查看正在生长的作物","点击已种植的菜床，查看作物、剩余时间和收获情况。如需提前腾出菜床，选择移除作物并确认。"],
    weather:["收获前查看天气","下雨会加快生长。下雪、酷热或大风可能拖慢生产或减少产量。天气防护可以减轻恶劣天气的影响。"],
    gatherAll:["选择收获方式","点击成熟作物即可收获。多种作物同时成熟时，可以全部收获，在一局三消中完成各作物的目标；品种越多越难。"],
    sellCrops:["出售收获物时保留种子","在背包 → 出售物品中选择要卖的物品。出售全部作物不会卖掉种子。翻修农舍或购买技能可以增加仓位。"],
    fire:["布置你的厨房","在商店 → 建筑购买带锅的篝火。点击篝火可查看食谱和食材。农舍的炉灶可以一次烹饪更多份。"],
    fuel:["准备燃料","10 级解锁木材树种子。树木在 10 分钟内成熟，可产出 10 至 20 份木材。每份菜肴消耗一份木材。"],
    recipes:["解锁食谱并领取菜肴","食谱取决于等级和食材。选择食谱，赢得三消，等待烹饪完成后点击领取。领取前记得检查背包空间。"],
    gold:["留意黄金物品","有些特殊食谱需要黄金食材。黄金木材会提高产出黄金菜肴的概率。黄金菜肴可交付任务，但不能用作食材。"],
    mill:["在磨坊加工农作物","18 级起可将甘蔗制成糖。解锁相应作物后，还可用玉米做饲料、用小麦做面粉。磨坊技能可在不增加原料消耗的情况下提高产量。"],
    feed:["喂养动物","建好鸡舍或牛棚后，在商店购买动物。给鸡喂饲料、给奶牛喂干草，然后等待下一次生产。"],
    animalProducts:["收集鸡蛋和牛奶","产物就绪后，点击动物建筑并完成收集。如果有孵化器，可选择鸡蛋尝试孵化小鸡。"],
    animalStorage:["存放或出售动物","鸡舍满时，小鸡可占用背包的一个空位。花费 50 金币可将动物移出住所。在背包中点按即可放回，也可通过商店出售。"],
    missions:["每日任务和账号任务","每日任务在巴西利亚时间 21:00 刷新。账号任务永久有效，包含菜肴和技能强化。确认交付前，请先核对物品。"],
    rank:["从排行榜参观农场","打开更多 → 排行榜，点击玩家旁的眼睛即可参观。可以查看，但不可编辑或收获。"],
    edit:["装扮你的农场","清理完成后，长按场景物体，或打开设置 → 编辑场景。移动物体前请确认占地范围。长按下方树木练习。"],
    nickname:["选择排行榜显示名称","在设置中可以更改玩家名称。首次免费，之后每次花费 10,000 金币。也可以保留当前名称。"]
  }
};

const add=(parent,tag,cls,text)=>{
  const el=document.createElement(tag);if(cls)el.className=cls;if(text)el.textContent=text;parent.append(el);return el;
};
let current=null;
export function stopGuidedTutorial(){current?.();}
export function startGuidedTutorial(){
  if(current||window.LittleFarmCanPlay?.()!==true||document.querySelector("dialog[open]")||
    !document.getElementById("puzzleScreen")?.classList.contains("screen-hidden"))return false;
  const locale=typeof language==="string"&&Object.hasOwn(words,language)?language:"pt-BR";
  const copy=words[locale],chapters=chapterWords[locale],ac=new AbortController(),{signal}=ac;
  const previous=document.activeElement,dialog=add(document.body,"dialog","farm-guide-dialog");
  const card=add(dialog,"section","farm-guide-card");
  const header=add(card,"header","farm-guided-header");add(header,"strong","farm-guided-kicker",copy.title);
  const close=add(header,"button","farm-guided-skip",copy.close);close.type="button";
  const title=add(card,"h2","farm-guided-title");title.id="farmGuideTitle";dialog.setAttribute("aria-labelledby",title.id);
  const content=add(card,"div","farm-guide-content"),text=add(content,"p","farm-guided-detail");
  const choices=add(content,"div","farm-guided-chapters");
  const progress=add(content,"p","farm-guided-chapter-progress");
  const wrapper=add(content,"div","farm-guided-practice");
  const next=add(wrapper,"button","farm-guided-action");next.type="button";
  const art=add(next,"img","farm-guided-action-icon");art.alt="";art.draggable=false;
  const label=add(next,"span","farm-guided-action-label");
  let hold=false,advance=()=>{};
  const stop=()=>{
    if(!current)return;
    current=null;ac.abort();if(dialog.open)dialog.close();dialog.remove();
    const target=previous?.isConnected&&previous.getClientRects().length?previous:document.getElementById("farmMissionsButton");
    target?.focus({preventScroll:true});
  };
  current=stop;
  function menu(){
    hold=false;wrapper.hidden=true;progress.hidden=true;choices.hidden=false;choices.replaceChildren();
    [title.textContent,text.textContent]=chapters.menu;
    for(const lesson of lessons){
      const pick=add(choices,"button","farm-guided-chapter",chapters[lesson.id]);pick.type="button";pick.onclick=()=>show(lesson,0);
    }
    choices.firstChild?.focus({preventScroll:true});
  }
  function show(lesson,index){
    const step=lesson.steps[index];hold=step?.[0]==="edit";
    choices.hidden=true;wrapper.hidden=false;progress.hidden=!step;art.hidden=!step;
    [title.textContent,text.textContent]=step?chapters[step[0]]:chapters.done;
    if(step)art.src=step[1];
    progress.textContent=chapters.steps.replace("{n}",String(index+1)).replace("{total}",String(lesson.steps.length));
    label.textContent=!step?chapters.back:hold?copy.hold:copy.next;
    next.classList.toggle("is-farm-hold",hold);next.classList.remove("is-holding");
    advance=step?()=>show(lesson,index+1):menu;
    next.focus({preventScroll:true});
  }
  close.addEventListener("click",stop,{signal});
  dialog.addEventListener("cancel",e=>{e.preventDefault();stop();},{signal});
  dialog.addEventListener("close",stop,{signal});
  window.addEventListener("offline",stop,{signal});
  FarmLongPress.bind(next,{signal,pick:()=>hold,press:active=>next.classList.toggle("is-holding",active),
    hold:()=>{if(!hold)return false;advance();return true;}});
  next.style.setProperty("--farm-hold-time",FarmLongPress.duration+"ms");
  next.addEventListener("click",e=>{if(!hold||(!e.detail&&!e.pointerType))advance();},{signal});
  dialog.showModal();menu();
  return true;
}
