/* Cooking and gold lesson. Its counters and jobs live only inside this practice chapter. */
FarmTrainingChapters.cooking=function(api){
  const copy={
    "pt-BR":{
      titles:["Recolha madeira","Encontre a fogueira na Loja","Construa a fogueira","Escolha uma receita","Experimente lenha de ouro","Prepare o prato","Conheça receitas de ouro","Veja os pratos no inventário"],
      tips:[
        "Toque na árvore madura e depois em Cortar árvore. A semente de árvore libera no nível 10; a árvore de treino já está pronta.",
        "Abra Loja → Construções. É lá que você encontra a Fogueira com panela.",
        "A fogueira custa 500 moedas. Confirme a compra de treino, depois volte à fazenda e toque nela.",
        "Na fogueira, toque em Sopa de cenoura. Veja as quantidades de ingredientes antes de iniciar o preparo.",
        "Marque Priorizar madeira de ouro. Ela aumenta a chance de um prato sair dourado, de 1% para 10% antes dos bônus. No treino, vamos demonstrar o resultado dourado.",
        "Ao vencer o Match-3, o preparo começa e aí os ingredientes são usados. Espere o aviso de que está pronto e recolha na fogueira.",
        "Abra a aba Receitas de ouro. O creme especial pede uma cenoura dourada como ingrediente; a lenha de ouro é combustível, não substitui essa cenoura.",
        "Abra o Inventário, toque na sopa dourada e confira a descrição. Um prato pronto pode ser entregue numa missão ou vendido, mas não vira ingrediente de outro prato."
      ],
      tree:"Árvore madura",cut:"Cortar árvore",wood:"Madeira",rareWood:"Madeira de ouro",rareCarrot:"Cenoura dourada",inventory:"Inventário",
      shop:"Loja",buildings:"Construções",fire:"Fogueira com panela",buy:"Construir por 500 moedas",confirm:"Confirmar compra",back:"Voltar à fazenda",
      soup:"Sopa de cenoura",goldSoup:"Sopa de cenoura dourada",rare:"Creme de cenoura da colheita nobre",regularRecipes:"Receitas",rareRecipes:"Receitas de ouro",
      normalIngredients:"2 cenouras + 1 madeira",rareIngredients:"1 cenoura dourada + 1 madeira",priority:"Priorizar madeira de ouro",play:"Jogar para preparar",
      puzzle:"Combine 3 peças de prato para começar o preparo. Não junte 3 gororobas roxas: isso encerra a partida.",lost:"A partida terminou. Nenhum ingrediente foi gasto.",
      retry:"Tentar de novo",wait:"Preparando…",ready:"Prato pronto",collect:"Recolher prato",
      note:"O fogão da casa prepara quatro porções de uma vez e usa quatro vezes os recursos. A fogueira deste treino prepara uma porção.",
      inspect:"Confira no estoque os pratos que você fez. A sopa dourada saiu do preparo com lenha de ouro; o creme foi feito com uma cenoura dourada.",
      done:"Cozinha de treino concluída!",doneDetail:"Você colheu madeira, construiu uma fogueira e preparou dois pratos no Match-3, sem gastar nada da sua fazenda."
    },
    en:{
      titles:["Gather firewood","Find the campfire in the shop","Build the campfire","Pick a recipe","Try golden firewood","Cook the dish","Try a golden recipe","Find your dishes in the inventory"],
      tips:[
        "Tap the mature tree and select Cut down tree. The timber seed unlocks at level 10; this practice tree is already grown.",
        "Open Shop → Buildings to find the campfire with a cooking pot.",
        "The campfire costs 500 coins. Confirm the practice purchase, go back to the farm, then tap the campfire.",
        "Tap Carrot soup at the campfire. Check the ingredient amounts before cooking.",
        "Select Use golden wood first. The base chance of a golden dish rises from 1% to 10%. This practice shows a guaranteed golden example.",
        "Win the Match-3 to start cooking and use the ingredients. Wait for the ready notice, then collect the dish at the campfire.",
        "Open Golden recipes. The special cream calls for a golden carrot as an ingredient. Golden firewood cannot replace that carrot.",
        "Open your inventory, tap the golden soup and read its details. A cooked dish can be sold or delivered for a mission, not used as an ingredient in a different dish."
      ],
      tree:"Mature timber tree",cut:"Cut down tree",wood:"Firewood",rareWood:"Golden firewood",rareCarrot:"Golden carrot",inventory:"Inventory",
      shop:"Shop",buildings:"Buildings",fire:"Campfire with pot",buy:"Build for 500 coins",confirm:"Confirm purchase",back:"Back to the farm",
      soup:"Carrot soup",goldSoup:"Golden carrot soup",rare:"Harvest carrot cream",regularRecipes:"Recipes",rareRecipes:"Golden recipes",
      normalIngredients:"2 carrots + 1 wood",rareIngredients:"1 golden carrot + 1 wood",priority:"Use golden wood first",play:"Play to cook",
      puzzle:"Match 3 dishes to start cooking. Matching 3 purple slop tiles immediately ends the round.",lost:"The round ended. No ingredients were spent.",
      retry:"Try again",wait:"Cooking…",ready:"Dish ready",collect:"Collect dish",
      note:"The farmhouse stove cooks four portions at once and uses four times the supplies. This campfire cooks one.",
      inspect:"Look at your finished dishes. The golden soup came from cooking with golden firewood; the cream was made with a golden carrot.",
      done:"Cooking practice complete!",doneDetail:"You gathered wood, built a campfire and prepared two dishes in Match-3 without spending anything on your real farm."
    },
    zh:{
      titles:["收集木材","在商店找到篝火","建造篝火","选择食谱","试用黄金木材","制作菜肴","尝试黄金食谱","在背包中查看菜肴"],
      tips:[
        "点击成熟的木材树，再点击砍树。木材树种子在 10 级解锁，练习树已成熟。",
        "打开商店 → 建筑，找到篝火煮锅。",
        "篝火需要 500 金币。确认练习购买后回到农场，再点击篝火。",
        "在篝火中点击胡萝卜汤。烹饪前查看所需食材数量。",
        "勾选优先使用黄金木材。黄金菜肴的基础概率从 1% 提高到 10%。本练习会展示一次必定成功的例子。",
        "完成三消后才开始烹饪和消耗食材。看到完成提示后，从篝火领取菜肴。",
        "打开黄金食谱。珍品浓汤需要一份黄金胡萝卜；黄金木材只是燃料，不能替代胡萝卜。",
        "打开背包并点击黄金汤查看详情。菜肴可用于任务或出售，不能作为另一道菜的食材。"
      ],
      tree:"成熟木材树",cut:"砍树",wood:"木材",rareWood:"黄金木材",rareCarrot:"黄金胡萝卜",inventory:"背包",
      shop:"商店",buildings:"建筑",fire:"篝火煮锅",buy:"花费 500 金币建造",confirm:"确认购买",back:"返回农场",
      soup:"胡萝卜汤",goldSoup:"黄金胡萝卜汤",rare:"珍品胡萝卜浓汤",regularRecipes:"食谱",rareRecipes:"黄金食谱",
      normalIngredients:"2 份胡萝卜 + 1 根木材",rareIngredients:"1 份黄金胡萝卜 + 1 根木材",priority:"优先使用黄金木材",play:"挑战后烹饪",
      puzzle:"消除 3 个菜肴方块开始制作。消除 3 个紫色糊状方块会立即失败。",lost:"本轮结束，没有消耗食材。",
      retry:"再试一次",wait:"制作中…",ready:"菜肴已完成",collect:"领取菜肴",
      note:"农舍炉灶一次可做四份，需要四倍材料；这个篝火只做一份。",
      inspect:"看看你做的菜：汤使用了黄金木材；浓汤则用了一份黄金胡萝卜。",
      done:"烹饪练习完成！",doneDetail:"你已收集木材、建造篝火，并通过三消完成两道菜，未消耗实际农场的资源。"
    }
  }[api.locale]||null;
  const A={
    wood:"farm-painted/wood-item.webp",tree:"farm-painted/wood-tree.webp",fire:"farm-painted/campfire-pot.webp",
    pot:"farm-painted/campfire-frame.webp",soup:"farm-dishes/carrot-soup.webp",carrot:"game-sprites/crops/carrot.webp",
    goldCarrot:"game-sprites/golden/carrot.webp"
  };
  if(!copy)return;
  const held={coins:650,carrots:4,goldCarrot:1,wood:0,goldWood:0,soup:0,rare:0};
  let built=false,cut=false,prefer=false;
  const msg=(parent,t)=>api.add(parent,"p",null,t);
  const heading=(parent,t)=>api.add(parent,"h2",null,t);
  function enter(n,detail=copy.tips[n-1]){
    api.step(n,copy.titles.length,copy.titles[n-1],detail);
    api.wallet({coins:held.coins,seeds:0,crops:held.carrots});
  }
  function art(p,id,golden=false){
    const el=api.img(p,id,"sheet-art");
    if(golden)el.style.filter="sepia(1) saturate(2.5) hue-rotate(351deg) brightness(1.23)";
    return el;
  }
  function supplies(p){
    const values=[copy.wood+": "+held.wood,copy.rareWood+": "+held.goldWood,copy.rareCarrot+": "+held.goldCarrot];
    const row=api.add(p,"p","farm-practice-stock",values.join(" · "));
    row.id="practiceCookStock";
  }
  function farm({tree=null,fire=null}={}){
    const scene=api.scene("farm");
    if(!cut)api.object(scene,{id:"practiceCookTree",asset:A.tree,label:copy.tree,x:11,y:38,w:26,action:tree});
    if(built)api.object(scene,{id:"practiceCampfire",asset:A.fire,label:copy.fire,x:58,y:56,w:28,action:fire});
    return scene;
  }
  function wood(panel=false){
    enter(1);const scene=farm({tree:panel?null:()=>wood(true)});api.dock({});
    if(!panel)return;
    const card=api.sheet(scene,copy.tree);art(card,A.wood);
    api.action(card,copy.cut,()=>{cut=true;held.wood=9;held.goldWood=1;shop();},"practiceChopWood");
  }
  function shop(panel=""){
    enter(panel==="buy"||panel==="confirm"||panel==="built"?3:2);
    const scene=farm();api.dock({shop:panel?null:()=>shop("shop")});
    if(!panel)return;
    const card=api.sheet(scene,panel==="shop"?copy.shop:copy.fire);
    if(panel==="shop"){api.action(card,copy.buildings,()=>shop("buy"),"practiceCookBuildings");return;}
    art(card,A.fire);supplies(card);
    if(panel==="buy")api.action(card,copy.buy,()=>shop("confirm"),"practiceBuyCampfire");
    if(panel==="confirm"){
      heading(card,copy.buy);
      api.action(card,copy.confirm,()=>{held.coins-=500;built=true;shop("built");},"practiceConfirmCampfire");
    }
    if(panel==="built")api.action(card,copy.back,()=>choose(false),"practiceBackCampfire");
  }
  function choose(open=false,tab="regular"){
    const rare=tab!=="regular";
    enter(rare?7:4);const scene=farm({fire:open?null:()=>choose(true,tab)});api.dock({});
    if(!open)return;
    const card=api.sheet(scene,copy.fire);
    if(tab==="rare-open"){
      api.action(card,copy.rareRecipes,()=>choose(true,"rare"),"practiceRareRecipeTab");
      return;
    }
    heading(card,rare?copy.rareRecipes:copy.regularRecipes);
    art(card,A.soup);supplies(card);
    msg(card,rare?copy.rareIngredients:copy.normalIngredients);
    api.action(card,rare?copy.rare:copy.soup,()=>recipe(rare),"practiceCookingRecipe");
  }
  function recipe(rare,useGold=false,lost=false){
    prefer=!rare&&useGold;
    enter(rare?7:5,lost?copy.lost:copy.tips[rare?6:4]);
    const scene=farm();api.dock({});
    const card=api.sheet(scene,rare?copy.rare:copy.soup);art(card,rare?A.goldCarrot:A.soup);supplies(card);
    msg(card,rare?copy.rareIngredients:copy.normalIngredients);
    if(!rare){
      const pick=(prefer? "✓ " : "")+copy.priority;
      const toggle=api.action(card,pick,()=>recipe(false,!prefer,lost),"practiceGoldenFuel");
      toggle.setAttribute("aria-pressed",String(prefer));
    }
    const label=lost?copy.retry:copy.play;
    if(rare||prefer)api.action(card,label,()=>match(rare,prefer),"practiceCookMatch");
    else api.button(card,"action",label,null,"practiceCookMatch");
  }
  function match(rare,goldenFuel){
    api.play({
      mode:"cook",target:"dish",total:3,danger:"slop",title:rare?copy.rare:copy.soup,detail:copy.puzzle,art:{dish:A.soup},
      onWin:()=>{
        if(rare){held.goldCarrot--;held.wood--;}
        else{held.carrots-=2;if(goldenFuel)held.goldWood--;else held.wood--;}
        prep(rare);
      },
      onLose:()=>recipe(rare,goldenFuel,true)
    });
  }
  function prep(rare,ready=false,open=false){
    enter(rare?7:6);
    const scene=farm({fire:ready&&!open?()=>prep(rare,true,true):null});api.dock({});
    if(ready&&!open){
      const fire=scene.querySelector("#practiceCampfire");
      if(fire){
        const badge=api.add(fire,"span",null,copy.ready);
        badge.className="farm-practice-ready";
      }
      return;
    }
    const card=api.sheet(scene,copy.fire);art(card,A.soup,ready&&!rare);supplies(card);
    const status=msg(card,ready?copy.ready:copy.wait);status.setAttribute("role","status");
    if(!ready){
      api.later(()=>prep(rare,true),2100);
      return;
    }
    api.action(card,copy.collect,()=>{
      if(rare){held.rare=1;bag();}
      else{held.soup=1;choose(false,"rare-open");}
    },"practiceCollectDish");
  }
  function bag(panel=false,detail=false){
    enter(8);const scene=farm();api.dock({bag:panel?null:()=>bag(true)});
    if(!panel)return;
    const card=api.sheet(scene,copy.inventory);supplies(card);
    const soups=api.add(card,"div","inventory");
    const gold=api.button(soups,"bag-slot",null,detail?null:()=>bag(true,true),"practiceGoldenSoup");
    art(gold,A.soup,true);gold.setAttribute("aria-label",copy.goldSoup+" ×"+held.soup);
    if(!detail)gold.classList.add("highlight");
    const cream=api.button(soups,"bag-slot",null,null);
    art(cream,A.soup);cream.setAttribute("aria-label",copy.rare+" ×"+held.rare);
    if(!detail)return;
    msg(card,copy.inspect);msg(card,copy.note);
    api.action(card,copy.done,()=>api.finish(copy.done,copy.doneDetail),"practiceCookingDone");
  }
  wood();
};
