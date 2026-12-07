/* UI only: buying and applying the skills are handled by the farm state. */
(() => {
  "use strict";
  const launch=document.getElementById("farmSkillsButton");
  const more=document.getElementById("farmMoreButton");
  if(!launch)return;

  const words={
    "pt-BR":{
      title:"Habilidades",close:"Fechar habilidades",intro:"Escolha um ramo para melhorar sua fazenda. Compre uma habilidade para revelar o próximo passo.",
      board:"Árvore de habilidades",balance:"Suas moedas",current:"Atual",next:"Próximo",level:"Nv.",owned:"Ativo",unowned:"Não adquirido",limit:"Nível máximo",buy:"Comprar por",confirm:"Confirmar compra",cancel:"Cancelar",missing:"Faltam {n} moedas.",success:"Habilidade comprada.",changed:"A compra não foi concluída. Confira seu saldo e tente novamente.",
      stats:["{n} espaço(s) a mais","{n}% de redução","{n}% mais curto","+{n}% em moedas","+{n}% de XP","+{n} p.p. de chance","+{n}% de chance","Sem Match-3"],
      bag:["Inventário","Espaço no inventário","Ganha um espaço adicional por nível, além dos espaços das reformas."],
      directPlant:["Plantio","Plantio sem Match-3","Planta direto as culturas de colheita única, como cenoura e árvore para madeira. O plantio consome sementes normalmente."],
      directFeed:["Alimentar","Alimentação direta","Alimenta o galinheiro ou o curral sem Match-3. Continua gastando uma ração ou um feno por ciclo. O minijogo de coleta não muda."],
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
      extraMilk:["Leite","Leite extra","Chance de cada vaca render um balde a mais na coleta de leite."]
    },
    en:{
      title:"Skills",close:"Close skills",intro:"Choose a branch to improve your farm. Buy a skill to reveal the next step.",
      board:"Skill tree",balance:"Your coins",current:"Current",next:"Next",level:"Lv.",owned:"Active",unowned:"Not purchased",limit:"Maximum level",buy:"Buy for",confirm:"Confirm purchase",cancel:"Cancel",missing:"You need {n} more coins.",success:"Skill purchased.",changed:"The purchase did not go through. Check your balance and try again.",
      stats:["{n} extra slot(s)","{n}% reduction","{n}% less time","+{n}% coins","+{n}% XP","+{n} pp chance","+{n}% chance","No Match-3"],
      bag:["Inventory","Inventory space","Gain one extra slot per level, on top of slots from house upgrades."],
      directPlant:["Sowing","Plant without Match-3","Sow single-harvest crops like carrots and lumber trees directly. Planting still uses seeds."],
      directFeed:["Feeding","Direct feeding","Feed the coop or barn without Match-3. Each cycle still costs one feed or hay. Collection still uses Match-3."],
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
      extraMilk:["Milk","Extra milk","Chance to collect one extra bucket of milk from each cow."]
    },
    zh:{
      title:"技能",close:"关闭技能",intro:"选择一个分支来升级农场。购买技能后将解锁下一步。",
      board:"技能树",balance:"你的金币",current:"当前",next:"下一级",level:"等级",owned:"已激活",unowned:"未购买",limit:"最高等级",buy:"购买：",confirm:"确认购买",cancel:"取消",missing:"还差 {n} 金币。",success:"技能已购买。",changed:"购买未完成。请检查余额后重试。",
      stats:["额外 {n} 格","减少 {n}%","缩短 {n}%","+{n}% 金币","+{n}% 经验","+{n} 个百分点","+{n}% 概率","无需三消"],
      bag:["背包","背包空间","每级增加一格背包空间，不影响房屋翻修提供的空间。"],
      directPlant:["直接播种","无需三消即可种植","胡萝卜、木材树等单次收获作物可以直接播种，仍然消耗种子。"],
      directFeed:["直接喂养","直接喂养","喂养鸡舍或牛棚无需三消。每个周期仍消耗一份饲料或干草，收集方式不变。"],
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
      extraMilk:["牛奶","额外牛奶","每头牛在收集牛奶时均有机会额外提供一桶。"]
    }
  };
  const art={
    bag:["inventory",0],directPlant:["seed",7],directFeed:["assets/farm-livestock/feed.webp",7],climate:["globe",1],itemTime:["farm",2],sale:["coin",3],
    xp:["star",4],gold:["combo",5],cookTime:["assets/farm-painted/campfire-pot.webp",2],spareIngredient:["shop",6],
    extraCrop:["assets/field-crops/carrot-ready.webp",6],extraDish:["construction",6],extraEgg:["assets/farm-poultry/egg.webp",6],extraMilk:["assets/farm-livestock/milk.webp",6]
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
  const summary=add(panel,"div","farm-skill-summary"),intro=add(summary,"p","farm-skill-intro");
  const balance=add(summary,"div","farm-skill-balance");
  image(balance,"coin");const coinsLabel=add(balance,"span"),coins=add(balance,"strong");
  const viewport=add(panel,"div","farm-skill-board-viewport");
  viewport.setAttribute("role","region");viewport.tabIndex=0;
  const board=add(viewport,"div","farm-skill-board");
  const detail=add(panel,"section","farm-skill-detail");
  const title=add(detail,"h3","farm-skill-name"),description=add(detail,"p","farm-skill-description");
  const stats=add(detail,"div","farm-skill-stats");
  const controls=add(detail,"div","farm-skill-actions");
  const hint=add(detail,"p","farm-skill-hint");hint.setAttribute("role","status");
  let selected="bag",quote=null;

  function nodeDefinitions(){return FarmSkillTree.defs;}
  function stat(id,level){
    const t=defaults(),i=art[id][1];
    if(i===7)return level?t.stats[i]:t.unowned;
    if(i===5)level=Math.round(level)*.1;
    return t.stats[i].replace("{n}",format(level));
  }
  function select(id){
    selected=id;quote=null;drawDetail();
    for(const node of board.querySelectorAll("button"))node.setAttribute("aria-pressed",String(node.dataset.skill===id));
  }
  function drawBoard(){
    // Keep the two starting nodes visible. Descendants and their lines appear
    // when their prerequisite is purchased; each branch grows down a column.
    board.replaceChildren();
    const visible=nodeDefinitions().filter(def=>farmSkillAvailable(def.id));
    const data=new Map(visible.map(def=>[def.id,def]));
    const branches=visible.filter(def=>def.requires==="bag");
    const width=Math.max(318,branches.length*84+18);
    const step=80,left=(width-step*(branches.length-1))/2;
    const positions=new Map([["bag",{x:width/2,y:43}],["directPlant",{x:width/2-100,y:43}]]);
    if(data.has("directFeed")){
      positions.set("bag",{x:width/2+78,y:43});
      positions.set("directPlant",{x:width/2-8,y:43});
      positions.set("directFeed",{x:width/2-88,y:43});
    }
    function grow(id,column,row){
      positions.set(id,{x:left+column*step,y:row*78+43});
      for(const child of visible)if(child.requires===id)grow(child.id,column,row+1);
    }
    branches.forEach((def,i)=>grow(def.id,i,1));
    const height=Math.max(...[...positions.values()].map(node=>node.y))+41;
    board.style.setProperty("--skill-board-w",width+"px");board.style.height=height+"px";
    const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");
    svg.setAttribute("viewBox","0 0 "+width+" "+height);svg.setAttribute("aria-hidden","true");board.append(svg);
    for(const [id,point] of positions){
      const def=data.get(id),parent=positions.get(def?.requires);
      if(!parent)continue;
      const mid=(point.y+parent.y)/2,path=document.createElementNS(svg.namespaceURI,"path");
      path.setAttribute("d","M"+parent.x+" "+parent.y+" V"+mid+" H"+point.x+" V"+point.y);
      path.classList.toggle("grown",farmSkillLevel(id)>0);svg.append(path);
    }
    for(const [id,point] of positions){
      const def=data.get(id);if(!def)continue;
      const t=defaults(),label=t[id][0],level=farmSkillLevel(id);
      const node=button(board,"farm-skill-node",()=>select(id));
      node.dataset.skill=id;node.dataset.branch=def.group;
      node.style.left=(point.x/width*100)+"%";node.style.top=point.y+"px";
      node.setAttribute("aria-pressed",String(selected===id));node.classList.toggle("unlocked",level>0);
      node.setAttribute("aria-label",t[id][1]+" · "+(def.max===1?(level?t.owned:t.unowned):t.level+" "+level));
      image(node,art[id][0]);add(node,"span","farm-skill-label",label);
      add(node,"b","farm-skill-level",def.max===1?(level?"✓":"↗"):String(level));
    }
  }
  function drawDetail(message=""){
    const def=nodeDefinitions().find(d=>d.id===selected);
    if(!def)return;
    const t=defaults(),level=farmSkillLevel(def.id),cost=farmSkillPrice(def.id);
    title.textContent=t[def.id][1];description.textContent=t[def.id][2];
    coins.textContent=format(farmState.coins);hint.textContent=message;
    stats.replaceChildren();controls.replaceChildren();
    const field=(label,value)=>{
      const cell=add(stats,"div","farm-skill-stat");
      add(cell,"span",null,label);add(cell,"b",null,value);
    };
    const binary=def.max===1;
    field(t.current,binary?(level?t.owned:t.unowned):t.level+" "+level+" · "+stat(def.id,level));
    if(cost===null){field(t.next,binary?t.owned:t.limit);return;}
    field(t.next,binary?stat(def.id,1):t.level+" "+(level+1)+" · "+stat(def.id,level+1));
    function costButton(cls,caption,onClick){
      const b=button(controls,cls,onClick);
      add(b,"span",null,caption);image(b,"coin");add(b,"b",null,format(cost));return b;
    }
    const short=Math.max(0,cost-farmState.coins);
    if(quote&&quote.id===def.id&&quote.price===cost&&!short){
      const cancel=button(controls,"farm-skill-cancel",()=>{quote=null;drawDetail();controls.querySelector("button")?.focus();});
      cancel.textContent=t.cancel;
      const confirm=costButton("farm-skill-buy",t.confirm,()=>{
        const pending=quote;quote=null;
        const ok=!!pending&&window.LittleFarmCanPlay?.()===true&&buyFarmSkill(pending.id,pending.price);
        drawBoard();drawDetail(ok?t.success:t.changed);title.focus({preventScroll:true});
      });
      confirm.focus({preventScroll:true});
    }else{
      quote=null;
      const buy=costButton("farm-skill-buy",t.buy,()=>{quote={id:def.id,price:cost};drawDetail();});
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
    viewport.setAttribute("aria-label",t.board);
  }
  function open(){
    if(dialog.open||window.LittleFarmCanPlay?.()!==true||typeof FarmSkillTree==="undefined")return;
    closeOtherMenus();closeFarmMore();selected="bag";quote=null;localize();drawBoard();drawDetail();
    dialog.showModal();paint();
  }
  launch.addEventListener("click",open);
  dialog.addEventListener("click",event=>{if(event.target===dialog)dialog.close();});
  dialog.addEventListener("close",()=>{
    board.replaceChildren();quote=null;paint();more?.focus({preventScroll:true});
  });
  document.getElementById("languageSelect").addEventListener("change",()=>{
    if(dialog.open)dialog.close();
    localize();
  });
  window.closeFarmSkills=()=>{if(dialog.open)dialog.close();};
  localize();
})();
