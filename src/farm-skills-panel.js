/* UI only: buying and applying the skills are handled by the farm state. */
(() => {
  "use strict";
  const launch=document.getElementById("farmSkillsButton");
  const more=document.getElementById("farmMoreButton");
  if(!launch)return;

  const words={
    "pt-BR":{
      title:"Habilidades",close:"Fechar habilidades",intro:"Arraste o mapa e toque em um quadrado. Só o próximo passo de cada caminho aparece.",
      board:"Árvore de habilidades",center:"Voltar ao início",bonuses:"Bônus ativos",empty:"Você ainda não comprou habilidades.",available:"Nó disponível",purchased:"Nó adquirido",nodeStatus:"Este nó",balance:"Suas moedas",current:"Atual",next:"Próximo",level:"Nv.",owned:"Ativo",unowned:"Não adquirido",limit:"Nível máximo",buy:"Comprar por",confirm:"Confirmar compra",cancel:"Cancelar",missing:"Faltam {n} moedas.",success:"Habilidade comprada.",upgrade:"Melhorar por",confirmUpgrade:"Confirmar melhoria",upgraded:"Nó melhorado.",changed:"A compra não foi concluída. Confira seu saldo e tente novamente.",
      stats:["{n} espaço(s) a mais","{n}% de redução","{n}% mais curto","+{n}% em moedas","+{n}% de XP","+{n} p.p. de chance","+{n}% de chance","Sem Match-3","+{n}% de produção","+{n} itens por pilha"],
      bag:["Inventário","Espaço no inventário","Começa com 1 espaço extra por nó. Os bônus fracionários se somam; só o total inteiro vira espaço disponível."],
      directPlant:["Plantio","Plantio sem Match-3","Planta direto as culturas de colheita única, como cenoura e árvore para madeira. O plantio consome sementes normalmente."],
      directFeed:["Alimentar","Alimentação direta","Alimenta o galinheiro ou o curral sem Match-3. Continua gastando uma ração ou um feno por ciclo. O minijogo de coleta não muda."],
      directWormStart:["Criação direta","Iniciar criação de minhocas sem Match-3","Coloque o alimento no criadouro e comece a digestão sem jogar Match-3. Continua gastando o alimento e aguardando o tempo de digestão."],
      directWormCollect:["Coleta direta","Recolher minhocas sem Match-3","Recolha direto as minhocas que já ficaram prontas no criadouro, desde que haja espaço no inventário."],
      wormTime:["Digestão","Digestão mais rápida","Reduz em 1% o tempo de digestão no criadouro por nó. Cada melhoria no nó soma 0,5 ponto percentual."],
      climate:["Clima","Proteção climática","Reduz as perdas e os atrasos causados pelo clima ruim. O efeito positivo da chuva continua igual."],
      itemTime:["Produção","Produção mais rápida","Encurta o tempo de crescimento das plantas, produção de ovos e leite e incubação."],
      sale:["Vendas","Mais moedas nas vendas","Ganha mais moedas vendendo itens do inventário. A parte fracionária do bônus fica para as próximas vendas."],
      xp:["XP","Mais experiência","Ganha mais XP a cada recompensa de experiência. A parte fracionária do bônus fica para o próximo ganho."],
      gold:["Dourados","Mais itens dourados","Aumenta a chance de cada unidade produzida sair dourada. Não altera a chance de nascer pintinho dourado."],
      cookTime:["Cozinha","Preparo mais rápido","Encurta o tempo de preparo dos pratos na fogueira e no fogão."],
      spareIngredient:["Economia","Poupar ingrediente","Chance de poupar uma unidade de ingrediente por porção. Não poupa a madeira usada como combustível."],
      extraCrop:["Colheita","Colheita extra","Chance de obter uma unidade a mais em cada plantação colhida."],
      extraDish:["Pratos","Porção extra","Chance de preparar uma porção a mais de um prato, sem gastar outros ingredientes."],
      extraEgg:["Ovos","Ovo extra","Chance de cada galinha produzir um ovo a mais quando completa um ciclo."],
      extraMilk:["Leite","Leite extra","Chance de cada vaca render um balde a mais na coleta de leite."],
      millYield:["Moinho","Maior rendimento do moinho","Produz mais ração, farinha e açúcar sem gastar ingredientes extras. As frações do bônus se acumulam até render outro saco."],
      stackSize:["Pilhas","Pilhas maiores","Aumenta o limite de itens que já empilham no inventário. Começa com +5 por nó e chega a +15 no nível 10. Animais continuam ocupando um espaço por unidade."],
      fishSale:["Peixes","Mais moedas por peixe","Ganha 1% a mais vendendo peixes comuns ou dourados. Cada melhoria no nó soma 0,5 ponto percentual. As frações se acumulam entre vendas."],
      fishBaitLoss:["Isca na derrota","Poupar minhoca na derrota","Começa com 1% de chance de poupar a minhoca quando perde na pesca. Cada melhoria no nó soma 1 ponto percentual."],
      fishBaitWin:["Isca na vitória","Poupar minhoca na vitória","Começa com 1% de chance de poupar a minhoca ao pegar um peixe. Cada melhoria no nó soma 0,2 ponto percentual."]
    },
    en:{
      title:"Skills",close:"Close skills",intro:"Drag the map and tap a square. Only the next step on each path is shown.",
      board:"Skill tree",center:"Back to the start",bonuses:"Active bonuses",empty:"You haven’t purchased any skills yet.",available:"Available node",purchased:"Purchased node",nodeStatus:"This node",balance:"Your coins",current:"Current",next:"Next",level:"Lv.",owned:"Active",unowned:"Not purchased",limit:"Maximum level",buy:"Buy for",confirm:"Confirm purchase",cancel:"Cancel",missing:"You need {n} more coins.",success:"Skill purchased.",upgrade:"Upgrade for",confirmUpgrade:"Confirm upgrade",upgraded:"Node upgraded.",changed:"The purchase did not go through. Check your balance and try again.",
      stats:["{n} extra slot(s)","{n}% reduction","{n}% less time","+{n}% coins","+{n}% XP","+{n} pp chance","+{n}% chance","No Match-3","+{n}% output","+{n} items per stack"],
      bag:["Inventory","Inventory space","Each node starts at one extra slot. Fractional bonuses add up; only whole slots become usable."],
      directPlant:["Sowing","Plant without Match-3","Sow single-harvest crops like carrots and lumber trees directly. Planting still uses seeds."],
      directFeed:["Feeding","Direct feeding","Feed the coop or barn without Match-3. Each cycle still costs one feed or hay. Collection still uses Match-3."],
      directWormStart:["Direct breeding","Start breeding worms without Match-3","Add food to the worm farm and start digestion without playing Match-3. You still spend the food and wait for digestion."],
      directWormCollect:["Direct collection","Collect worms without Match-3","Collect worms that are ready in the worm farm without Match-3, as long as you have room in your inventory."],
      wormTime:["Digestion","Faster digestion","Reduces worm farm digestion time by 1% per node. Each upgrade adds 0.5 percentage points."],
      climate:["Weather","Weather protection","Reduces losses and slowdowns caused by bad weather. The rain bonus is unchanged."],
      itemTime:["Production","Faster production","Shortens crop growth, egg and milk production, and incubation."],
      sale:["Sales","More coins from sales","Earn more coins from inventory sales. Fractional bonuses carry over to future sales."],
      xp:["XP","More experience","Earn more XP whenever you receive experience. Fractional bonuses carry over to your next XP reward."],
      gold:["Golden items","More golden items","Increases the chance for each unit produced to be golden. Does not change golden chick odds."],
      cookTime:["Cooking","Faster cooking","Shortens dish preparation time at the campfire and stove."],
      spareIngredient:["Savings","Save an ingredient","Chance to save one ingredient unit per serving. Does not save wood used as fuel."],
      extraCrop:["Harvest","Extra harvest","Chance to get one extra unit from each harvested crop."],
      extraDish:["Dishes","Extra serving","Chance to make one extra serving without using more ingredients."],
      extraEgg:["Eggs","Extra egg","Chance for each hen to produce one extra egg after a cycle."],
      extraMilk:["Milk","Extra milk","Chance to collect one extra bucket of milk from each cow."],
      millYield:["Windmill","Higher mill yield","Make more feed, flour and sugar without spending extra ingredients. Fractional bonuses add up until you earn another bag."],
      stackSize:["Stacks","Larger stacks","Raises the limit for items that already stack in the inventory. Starts at +5 per node and reaches +15 at level 10. Animals still take one slot each."],
      fishSale:["Fish","More coins for fish","Earn 1% more on ordinary and golden fish sales. Upgrades add 0.5 percentage points each. Fractions carry over to the next sale."],
      fishBaitLoss:["Bait on defeat","Save bait on defeat","Starts at a 1% chance to save the worm when you lose a fishing round. Upgrades add 1 percentage point each."],
      fishBaitWin:["Bait on victory","Save bait on victory","Starts at a 1% chance to save the worm when you catch a fish. Upgrades add 0.2 percentage points each."]
    },
    zh:{
      title:"技能",close:"关闭技能",intro:"拖动地图并点按方格。每条路径只显示下一步。",
      board:"技能树",center:"返回起点",bonuses:"已激活加成",empty:"你还没有购买技能。",available:"可购买节点",purchased:"已购买节点",nodeStatus:"此节点",balance:"你的金币",current:"当前",next:"下一级",level:"等级",owned:"已激活",unowned:"未购买",limit:"最高等级",buy:"购买：",confirm:"确认购买",cancel:"取消",missing:"还差 {n} 金币。",success:"技能已购买。",upgrade:"升级：",confirmUpgrade:"确认升级",upgraded:"节点已升级。",changed:"购买未完成。请检查余额后重试。",
      stats:["额外 {n} 格","减少 {n}%","缩短 {n}%","+{n}% 金币","+{n}% 经验","+{n} 个百分点","+{n}% 概率","无需三消","+{n}% 产量","每叠额外 {n} 件"],
      bag:["背包","背包空间","每个节点初始增加一格。小数加成可累计，凑满一格后才可使用。"],
      directPlant:["直接播种","无需三消即可种植","胡萝卜、木材树等单次收获作物可以直接播种，仍然消耗种子。"],
      directFeed:["直接喂养","直接喂养","喂养鸡舍或牛棚无需三消。每个周期仍消耗一份饲料或干草，收集方式不变。"],
      directWormStart:["直接投喂","无需三消即可开始养蚯蚓","直接向蚯蚓养殖箱投喂并开始消化。仍会消耗食物，也需要等待消化完成。"],
      directWormCollect:["直接收取","无需三消即可收取蚯蚓","背包有空间时，可以直接收取蚯蚓养殖箱里已准备好的蚯蚓。"],
      wormTime:["消化","加快消化","每个节点将蚯蚓养殖箱的消化时间缩短 1%。每次升级增加 0.5 个百分点。"],
      climate:["天气","天气防护","减少恶劣天气造成的损失和减速，不改变雨天带来的增益。"],
      itemTime:["生产","加快生产","缩短作物生长、产蛋、产奶和孵化时间。"],
      sale:["出售","出售获得更多金币","出售背包物品时获得额外金币；不足一枚的部分会累积到之后的出售。"],
      xp:["经验","获得更多经验","每次获得经验时增加经验奖励；不足一点的部分会保留到之后。"],
      gold:["金色物品","更多金色产出","提高每个产出单位变成金色的概率，不改变金色小鸡的孵化概率。"],
      cookTime:["烹饪","加快烹饪","缩短篝火与炉灶的菜品制作时间。"],
      spareIngredient:["节省","节省一种食材","每份菜品有机会节省一单位食材，不包括作为燃料的木材。"],
      extraCrop:["收获","额外收获","每次收割作物时有机会多获得一份产出。"],
      extraDish:["菜品","额外份量","有机会额外制作一份菜品，无需更多食材。"],
      extraEgg:["鸡蛋","额外鸡蛋","每只母鸡每完成一个周期均有机会额外产一枚蛋。"],
      extraMilk:["牛奶","额外牛奶","每头牛在收集牛奶时均有机会额外提供一桶。"],
      millYield:["磨坊","提高磨坊产量","不增加原料消耗，即可生产更多饲料、面粉及糖。不足一袋的加成会持续累积。"],
      stackSize:["堆叠","更大的物品堆叠","只提高可堆叠物品的上限。每个节点初始增加 5 件，10 级时增加 15 件。动物仍各占一格。"],
      fishSale:["卖鱼","卖鱼获得更多金币","出售普通鱼和金色鱼时可多赚 1% 金币。每次升级增加 0.5 个百分点，小数收益会累积到下次出售。"],
      fishBaitLoss:["失败保留鱼饵","钓鱼失败时保留蚯蚓","钓鱼失败时，初始有 1% 概率保留蚯蚓。每次升级增加 1 个百分点。"],
      fishBaitWin:["成功保留鱼饵","钓到鱼时保留蚯蚓","钓到鱼时，初始有 1% 概率保留蚯蚓。每次升级增加 0.2 个百分点。"]
    }
  };
  const art={
    bag:["inventory",0],stackSize:["shop",9],fishSale:["assets/farm-painted/wildlife-fish.webp",3],
    directWormStart:["assets/farm-fishing/worm-farm.webp",7],directWormCollect:["assets/farm-fishing/worm.webp",7],
    wormTime:["assets/farm-fishing/worm-farm.webp",2],fishBaitLoss:["assets/farm-poultry/worm.webp",6],fishBaitWin:["assets/game-sprites/tools/worm.webp",6],directPlant:["seed",7],directFeed:["assets/farm-livestock/feed.webp",7],climate:["globe",1],itemTime:["farm",2],sale:["coin",3],
    xp:["star",4],gold:["combo",5],cookTime:["assets/farm-painted/campfire-pot.webp",2],spareIngredient:["shop",6],
    extraCrop:["assets/field-crops/carrot-ready.webp",6],extraDish:["construction",6],extraEgg:["assets/farm-poultry/egg.webp",6],extraMilk:["assets/farm-livestock/milk.webp",6],millYield:["assets/farm-livestock/mill.webp",8]
  };
  const defaults=()=>words[language]||words["pt-BR"];
  const format=n=>new Intl.NumberFormat(language==="zh"?"zh-CN":language).format(n);
  const add=(parent,tag,cls,text)=>{
    const el=document.createElement(tag);
    if(cls)el.className=cls;
    if(text)el.textContent=text;
    parent.append(el);return el;
  };
  const button=(parent,cls,fn)=>{
    const el=add(parent,"button",cls);el.type="button";el.addEventListener("click",fn);return el;
  };
  const image=(parent,key,cls)=>{
    const el=add(parent,"img",cls||"farm-ui-sprite");
    el.alt="";el.draggable=false;el.src=farmSpriteData[key]||key;return el;
  };
  const paint=()=>window.dispatchEvent(new Event("littlefarm-more-visibility"));
  const dialog=add(document.body,"dialog","farm-visits-dialog farm-skills-dialog");
  dialog.id="farmSkillsDialog";dialog.setAttribute("aria-labelledby","farmSkillsTitle");
  const panel=add(dialog,"section","seed-shop-card farm-visits-panel farm-skills-panel");
  const header=add(panel,"header","seed-shop-head");
  image(header,"star","farm-ui-sprite panel-title-sprite");
  const heading=add(header,"h2");heading.id="farmSkillsTitle";
  const close=button(header,"seed-shop-close",()=>dialog.close());close.autofocus=true;image(close,"close");
  const balance=add(header,"div","farm-skill-balance");
  header.insertBefore(balance,close);
  image(balance,"coin");const coinsLabel=add(balance,"span"),coins=add(balance,"strong");
  const layout=add(panel,"div","farm-skill-layout");
  const map=add(layout,"section","farm-skill-map");
  const toolbar=add(map,"div","farm-skill-toolbar"),intro=add(toolbar,"p","farm-skill-intro");
  const center=button(toolbar,"farm-skill-center",centerBoard);image(center,"home");
  const viewport=add(map,"div","farm-skill-board-viewport");
  viewport.setAttribute("role","region");viewport.tabIndex=0;
  const board=add(viewport,"div","farm-skill-board");
  const sidebar=add(layout,"aside","farm-skill-sidebar");
  const detail=add(sidebar,"section","farm-skill-detail");
  const title=add(detail,"h3","farm-skill-name"),description=add(detail,"p","farm-skill-description");
  const stats=add(detail,"div","farm-skill-stats");
  const controls=add(detail,"div","farm-skill-actions");
  const hint=add(detail,"p","farm-skill-hint");hint.setAttribute("role","status");
  const bonuses=add(sidebar,"details","farm-skill-bonuses");
  const bonusesLabel=add(bonuses,"summary"),bonusesList=add(bonuses,"ul");
  const CELL=70,SVG="http://www.w3.org/2000/svg";
  let selected=null,rootKey=null,quote=null,pan=null,suppressClickUntil=0;
  let panFrame=0,coastFrame=0;
  const reducedMotion=matchMedia("(prefers-reduced-motion: reduce)");
  let nodes=new Map(),positions=new Map(),layoutOrigin=null;

  function stat(id,level){
    const t=defaults(),i=art[id][1];
    if(i===7)return level?t.stats[i]:t.unowned;
    if(i===5)level*=.1;
    return t.stats[i].replace("{n}",format(level));
  }
  function select(key){
    if(!nodes.has(key))return;
    selected=key;quote=null;drawDetail();
    for(const node of board.querySelectorAll("button"))node.setAttribute("aria-pressed",String(node.dataset.nodeKey===key));
    for(const edge of board.querySelectorAll("svg path"))edge.classList.toggle("chosen",edge.getAttribute("data-node-key")===key);
  }
  function drawBoard({preserve=false}={}){
    const currentOrigin=layoutOrigin,oldLeft=viewport.scrollLeft,oldTop=viewport.scrollTop;
    const visible=farmSkillMap(),defs=new Map(FarmSkillTree.defs.map(def=>[def.id,def]));
    nodes=new Map(visible.filter(node=>defs.has(node.id)).map(node=>[String(node.key),node]));
    const root=[...nodes.entries()].find(([,node])=>node.id==="bag"&&node.parent==null)||nodes.entries().next().value;
    rootKey=root?.[0]??null;
    if(!nodes.has(selected))selected=rootKey;
    const extents=[...nodes.values()];
    const x1=Math.min(-7,...extents.map(n=>n.x-3)),x2=Math.max(7,...extents.map(n=>n.x+3));
    const y1=Math.min(-6,...extents.map(n=>n.y-3)),y2=Math.max(6,...extents.map(n=>n.y+3));
    const width=(x2-x1+1)*CELL,height=(y2-y1+1)*CELL;
    layoutOrigin={x:(.5-x1)*CELL,y:(.5-y1)*CELL};
    positions=new Map([...nodes].map(([key,node])=>[key,{x:layoutOrigin.x+node.x*CELL,y:layoutOrigin.y+node.y*CELL}]));
    board.replaceChildren();
    board.style.width=width+"px";board.style.height=height+"px";
    board.style.setProperty("--farm-skill-grid",CELL+"px");
    const svg=document.createElementNS(SVG,"svg");
    svg.setAttribute("viewBox","0 0 "+width+" "+height);svg.setAttribute("aria-hidden","true");board.append(svg);
    for(const [key,node] of nodes){
      if(node.parent==null)continue;
      const from=positions.get(String(node.parent)),to=positions.get(key);
      if(!from)continue;
      const path=document.createElementNS(SVG,"path");
      const dx=to.x-from.x,dy=to.y-from.y;
      const divide=Math.min(Math.abs(dx),Math.abs(dy),CELL);
      const cutX=divide*Math.sign(dx),cutY=divide*Math.sign(dy);
      const d="M"+from.x+" "+from.y+" L"+(from.x+cutX/2)+" "+(from.y+cutY/2)
        +" L"+(to.x-cutX/2)+" "+(to.y-cutY/2)+" L"+to.x+" "+to.y;
      path.setAttribute("d",d);path.setAttribute("data-node-key",key);path.classList.toggle("grown",node.bought);
      path.classList.toggle("chosen",key===selected);svg.append(path);
    }
    for(const [key,node] of nodes){
      const p=positions.get(key),def=defs.get(node.id),t=defaults(),label=t[def.id][0];
      const element=button(board,"farm-skill-node",()=>select(key));
      element.dataset.skill=def.id;element.dataset.nodeKey=key;element.dataset.branch=def.group;
      element.style.left=p.x+"px";element.style.top=p.y+"px";
      element.setAttribute("aria-pressed",String(selected===key));
      element.classList.toggle("unlocked",node.bought);element.classList.toggle("map-origin",key===rootKey);
      element.setAttribute("aria-label",t[def.id][1]+" · "+(node.bought?(def.max>1?t.level+" "+node.nodeLevel:t.purchased):t.available));
      image(element,art[def.id][0]);add(element,"span","farm-skill-label",label);
      if(node.bought)add(element,"b","farm-skill-level",def.max>1?String(node.nodeLevel):"✓");
    }
    if(preserve&&currentOrigin){
      viewport.scrollLeft=oldLeft+layoutOrigin.x-currentOrigin.x;
      viewport.scrollTop=oldTop+layoutOrigin.y-currentOrigin.y;
    }
    bonusesList.replaceChildren();
    for(const def of defs.values()){
      const level=farmSkillLevel(def.id);if(!level)continue;
      const line=add(bonusesList,"li");image(line,art[def.id][0]);add(line,"span",null,defaults()[def.id][0]);add(line,"b",null,stat(def.id,level));
    }
    if(!bonusesList.children.length)add(bonusesList,"li","farm-skill-bonuses-empty",defaults().empty);
  }
  function centerBoard(){
    stopMapMotion();
    const point=positions.get(rootKey);if(!point)return;
    viewport.scrollLeft=point.x-viewport.clientWidth/2;viewport.scrollTop=point.y-viewport.clientHeight/2;
  }
  function drawDetail(message=""){
    const picked=nodes.get(selected),def=FarmSkillTree.defs.find(d=>d.id===picked?.id);
    if(!def)return;
    const t=defaults(),n=picked.nodeLevel,updating=picked.bought,cost=updating?picked.upgradePrice:farmSkillPrice(def.id);
    title.textContent=t[def.id][1];description.textContent=t[def.id][2];
    coins.textContent=format(farmState.coins);hint.textContent=message;
    stats.replaceChildren();controls.replaceChildren();
    const field=(label,value)=>{
      const cell=add(stats,"div","farm-skill-stat");
      add(cell,"span",null,label);add(cell,"b",null,value);
    };
    const binary=def.max===1;
    const contribution=level=>FarmSkillTree.contributionUnits(def.id,level)/FarmSkillTree.bonusUnits;
    const line=level=>t.level+" "+level+" · "+stat(def.id,contribution(level));
    field(t.current,binary?(updating?t.owned:t.unowned):n?line(n):t.unowned);
    if(cost===null){field(t.nodeStatus,binary?t.purchased:t.limit);return;}
    field(t.next,binary?stat(def.id,1):line(n+1));
    function costButton(cls,caption,onClick){
      const b=button(controls,cls,onClick);
      add(b,"span",null,caption);image(b,"coin");add(b,"b",null,format(cost));return b;
    }
    const short=Math.max(0,cost-farmState.coins);
    if(quote&&quote.key===selected&&quote.price===cost&&!short){
      const cancel=button(controls,"farm-skill-cancel",()=>{quote=null;drawDetail();controls.querySelector("button")?.focus();});
      cancel.textContent=t.cancel;
      const confirm=costButton("farm-skill-buy",updating?t.confirmUpgrade:t.confirm,()=>{
        const pending=quote;quote=null;
        const ok=!!pending&&window.LittleFarmCanPlay?.()===true&&buyFarmSkillNode(pending.key,pending.price);
        drawBoard({preserve:true});drawDetail(ok?(updating?t.upgraded:t.success):t.changed);title.focus({preventScroll:true});
      });
      confirm.focus({preventScroll:true});
    }else{
      quote=null;
      const buy=costButton("farm-skill-buy",updating?t.upgrade:t.buy,()=>{quote={key:selected,price:cost};drawDetail();});
      buy.disabled=short>0||window.LittleFarmCanPlay?.()!==true;
      if(short&&!message)hint.textContent=t.missing.replace("{n}",format(short));
    }
  }
  title.tabIndex=-1;
  function localize(){
    const t=defaults();
    heading.textContent=t.title;intro.textContent=t.intro;coinsLabel.textContent=t.balance;
    launch.querySelector("span").textContent=t.title;
    close.setAttribute("aria-label",t.close);close.title=t.close;
    viewport.setAttribute("aria-label",t.board);bonusesLabel.textContent=t.bonuses;
    center.setAttribute("aria-label",t.center);center.title=t.center;
  }
  function open(){
    if(dialog.open||window.LittleFarmCanPlay?.()!==true||typeof farmSkillMap!=="function")return;
    closeOtherMenus();closeFarmMore();selected=null;quote=null;bonuses.open=false;localize();drawBoard();drawDetail();
    dialog.showModal();centerBoard();paint();
  }
  function stopCoast(){
    if(coastFrame)cancelAnimationFrame(coastFrame);
    coastFrame=0;
  }
  function stopMapMotion(){
    stopCoast();
    if(panFrame)cancelAnimationFrame(panFrame);
    panFrame=0;
    const drag=pan;pan=null;viewport.classList.remove("is-panning");
    if(drag?.capture?.hasPointerCapture(drag.id))drag.capture.releasePointerCapture(drag.id);
  }
  function flushPan(){
    panFrame=0;
    if(!pan||(!pan.dx&&!pan.dy))return;
    // Move by frame deltas, not the original drag anchor. At an edge, turning
    // back immediately moves the map instead of consuming earlier overshoot.
    viewport.scrollBy(pan.dx,pan.dy);pan.dx=0;pan.dy=0;
  }
  function recordMove(event,drag){
    drag.dx+=drag.x-event.clientX;drag.dy+=drag.y-event.clientY;
    drag.x=event.clientX;drag.y=event.clientY;
    const stamp=event.timeStamp,last=drag.samples.at(-1);
    if(stamp===last.t)drag.samples[drag.samples.length-1]={x:drag.x,y:drag.y,t:stamp};
    else drag.samples.push({x:drag.x,y:drag.y,t:stamp});
    while(drag.samples.length>2&&stamp-drag.samples[0].t>100)drag.samples.shift();
  }
  function startCoast(drag,stamp){
    if(reducedMotion.matches)return;
    const tail=drag.samples.at(-1);
    const head=drag.samples.find(s=>stamp-s.t<=120&&tail.t-s.t>=8);
    if(!head||stamp-tail.t>65)return;
    const cap=n=>Math.max(-1.45,Math.min(1.45,n));
    let vx=cap((head.x-tail.x)/(tail.t-head.t)),vy=cap((head.y-tail.y)/(tail.t-head.t));
    if(Math.hypot(vx,vy)<.13)return;
    let x=viewport.scrollLeft,y=viewport.scrollTop,prev=performance.now(),elapsed=0;
    const drift=now=>{
      coastFrame=0;
      if(!dialog.open||pan||reducedMotion.matches)return;
      const dt=Math.min(32,Math.max(0,now-prev));prev=now;elapsed+=dt;
      const retention=Math.exp(-dt/124),distance=124*(1-retention);
      const xmax=viewport.scrollWidth-viewport.clientWidth,ymax=viewport.scrollHeight-viewport.clientHeight;
      x+=vx*distance;y+=vy*distance;vx*=retention;vy*=retention;
      if(x<=0||x>=xmax){x=Math.max(0,Math.min(xmax,x));vx=0;}
      if(y<=0||y>=ymax){y=Math.max(0,Math.min(ymax,y));vy=0;}
      viewport.scrollTo(x,y);
      if(elapsed<420&&Math.hypot(vx,vy)>.028)coastFrame=requestAnimationFrame(drift);
    };
    coastFrame=requestAnimationFrame(drift);
  }
  dialog.addEventListener("pointerdown",stopCoast,{capture:true});
  viewport.addEventListener("pointerdown",event=>{
    if(!event.isPrimary||event.button!==0||pan)return;
    suppressClickUntil=0;
    const rect=viewport.getBoundingClientRect();
    const x=event.clientX-rect.left-viewport.clientLeft,y=event.clientY-rect.top-viewport.clientTop;
    if(x<0||y<0||x>=viewport.clientWidth||y>=viewport.clientHeight)return;
    // Capture on the pressed button when there is one: a simple tap retains
    // that target. A real drag suppresses its resulting click.
    const capture=event.target.closest("button")||viewport;
    pan={id:event.pointerId,x:event.clientX,y:event.clientY,dx:0,dy:0,moved:false,capture,
      samples:[{x:event.clientX,y:event.clientY,t:event.timeStamp}]};
    try{capture.setPointerCapture(event.pointerId);}catch(_){pan.capture=null;}
  });
  viewport.addEventListener("pointermove",event=>{
    if(pan?.id!==event.pointerId)return;
    if(!pan.moved){
      if(Math.hypot(event.clientX-pan.x,event.clientY-pan.y)<5)return;
      pan.moved=true;viewport.classList.add("is-panning");
    }
    event.preventDefault();recordMove(event,pan);
    if(!panFrame)panFrame=requestAnimationFrame(flushPan);
  });
  function releasePan(event){
    if(pan?.id!==event.pointerId)return;
    const drag=pan;
    if(drag.moved){
      suppressClickUntil=performance.now()+300;
      if(event.type==="pointerup"&&(drag.x!==event.clientX||drag.y!==event.clientY))recordMove(event,drag);
      if(panFrame)cancelAnimationFrame(panFrame);
      flushPan();
    }
    pan=null;viewport.classList.remove("is-panning");
    if(drag.moved&&event.type==="pointerup")startCoast(drag,event.timeStamp);
  }
  for(const event of ["pointerup","pointercancel","lostpointercapture"])viewport.addEventListener(event,releasePan);
  viewport.addEventListener("pointerleave",event=>{if(!pan?.capture)releasePan(event);});
  viewport.addEventListener("wheel",stopCoast,{passive:true});
  viewport.addEventListener("click",event=>{
    if(event.detail&&performance.now()<suppressClickUntil){event.preventDefault();event.stopPropagation();}
  },true);
  viewport.addEventListener("keydown",event=>{
    if(event.target!==viewport)return;
    if(event.key==="Home"){centerBoard();event.preventDefault();return;}
    const step=({ArrowLeft:[-CELL,0],ArrowRight:[CELL,0],ArrowUp:[0,-CELL],ArrowDown:[0,CELL]})[event.key];
    if(step){stopMapMotion();viewport.scrollBy(...step);event.preventDefault();}
  });
  launch.addEventListener("click",open);
  dialog.addEventListener("click",event=>{if(event.target===dialog)dialog.close();});
  dialog.addEventListener("close",()=>{
    stopMapMotion();board.replaceChildren();quote=null;paint();more?.focus({preventScroll:true});
  });
  document.getElementById("languageSelect").addEventListener("change",()=>{
    if(dialog.open)dialog.close();
    localize();
  });
  window.closeFarmSkills=()=>{if(dialog.open)dialog.close();};
  localize();
})();
