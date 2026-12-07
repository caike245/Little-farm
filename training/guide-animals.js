/* The mill, barns, and animals in this chapter exist only for the current practice run. */
FarmTrainingChapters.animals=function(api){
  const {locale,step,scene,add,img,button,action,object,dock,sheet,wallet,play,later,finish}=api;
  const text={
    "pt-BR":{
      mill:"Moinho",coop:"Galinheiro",barn:"Curral",incubator:"Incubadora",bag:"Inventário",back:"Voltar à fazenda",corn:"Milho",feed:"Ração",hay:"Feno",eggs:"Ovos",milk:"Leite",
      commonEgg:"Ovo comum · 1% de chance de pintinho dourado",goldEgg:"Ovo de ouro · 50% de chance de pintinho dourado",goldChick:"Pintinho dourado",chick:"Pintinho",hen:"Galinha",goldHen:"Galinha dourada",
      grind:"Moer milho",storeFeed:"Guardar a ração e voltar",feedHens:"Alimentar galinhas",collectEggs:"Recolher todos os ovos",feedCows:"Alimentar vaca",collectMilk:"Recolher o leite",startEgg:"Jogar para incubar",hatch:"Chocar e guardar",manage:"Escolher galinha para retirar",remove:"Retirar por 50 moedas",confirm:"Confirmar retirada",put:"Colocar no galinheiro",finish:"Ver resultado",
      millRecipes:"Açúcar: 1 cana → 1–2 sacos. Farinha: 4 trigos → 4–6 sacos (nível 25).",
      readyEgg:"Ovos prontos!",readyMilk:"Leite pronto!",inventoryFull:"Galinheiro cheio (5/5). O pintinho vai para o inventário se houver uma vaga; sem espaço, ele espera na incubadora.",
      timerEgg:"Produzindo… 24 minutos no jogo.",timerMilk:"Produzindo… 25 minutos no jogo.",timerChick:"Incubando… 21 minutos no jogo.",
      loss:"Não deu desta vez",lossDetail:"Nada foi gasto. Volte ao mesmo exercício e tente uma combinação segura.",retry:"Tentar de novo",
      stages:[
        ["Use o moinho","Toque no moinho da fazenda. Você já tem milho colhido para preparar a primeira ração."],
        ["Faça ração de milho","Escolha Moer milho. O moinho usa 1 milho e rende de 3 a 5 sacos quando você vence o Match-3."],
        ["A ração ficou pronta","Moagem instantânea: a ração já está no inventário. Vá ao galinheiro para usar um saco."],
        ["Alimente as galinhas","Abra o galinheiro e vença o Match-3 de alimentação. Um saco alimenta todo o galinheiro."],
        ["Recolha os ovos","Quando o aviso aparecer, toque no galinheiro e recolha. Juntar três galinhas no tabuleiro encerra a partida."],
        ["Alimente a vaca","Abra o curral e use um feno para alimentar o curral. Vença o Match-3 para começar a produção."],
        ["Recolha o leite","Abra o curral quando o leite estiver pronto. Uma vitória recolhe todos os baldes prontos."],
        ["Escolha um ovo para incubar","Abra a incubadora, escolha ovo comum ou de ouro e vença o Match-3. Evite juntar três ovos rachados."],
        ["Chocar não exige vaga no galinheiro","O relógio foi acelerado. Toque na incubadora para chocar; como o galinheiro está cheio, o pintinho ficará no inventário."],
        ["Abra uma vaga no galinheiro","Escolha uma galinha para retirar. Custa 50 moedas de treino e ela vai para um espaço livre no inventário."],
        ["Coloque o pintinho no galinheiro","Abra o inventário, selecione o pintinho guardado e coloque-o na vaga livre. Cada animal guardado ocupa um espaço, sem empilhar."]
      ],
      tasks:{
        mill:["Match-3 do moinho","Combine três sacos de ração para terminar a moagem."],
        hens:["Match-3 de alimentação","Combine três sacos de ração. A ração do estoque só é usada se vencer."],
        eggs:["Match-3 dos ovos","Combine três ovos sem alinhar três galinhas."],
        cows:["Match-3 do curral","Combine três fenos. Só uma unidade é gasta para alimentar o curral."],
        milk:["Match-3 do leite","Combine três baldes de leite para recolher toda a produção pronta."],
        egg:["Match-3 da incubadora","Combine três ovos inteiros. Se alinhar três rachados, terá de tentar outra vez."]
      },
      hatchDemo:"Neste treino, o ovo de ouro sempre dá um pintinho dourado para mostrar a diferença. Na fazenda real, vale a chance indicada.",
      complete:["Animais e moinho: treino concluído!","Você fez ração, alimentou os animais, recolheu ovos e leite, chocou um ovo e colocou o pintinho no galinheiro. Nada foi gasto na sua fazenda real."]
    },
    en:{
      mill:"Mill",coop:"Coop",barn:"Barn",incubator:"Incubator",bag:"Inventory",back:"Back to farm",corn:"Corn",feed:"Feed",hay:"Hay",eggs:"Eggs",milk:"Milk",
      commonEgg:"Common egg · 1% golden chick chance",goldEgg:"Golden egg · 50% golden chick chance",goldChick:"Golden chick",chick:"Chick",hen:"Hen",goldHen:"Golden hen",
      grind:"Grind corn",storeFeed:"Keep the feed and return",feedHens:"Feed the hens",collectEggs:"Collect all eggs",feedCows:"Feed the cow",collectMilk:"Collect milk",startEgg:"Play to incubate",hatch:"Hatch and store",manage:"Choose a hen to move",remove:"Move for 50 coins",confirm:"Confirm move",put:"Place in coop",finish:"See result",
      millRecipes:"Sugar: 1 sugarcane → 1–2 bags. Flour: 4 wheat → 4–6 bags (level 25).",
      readyEgg:"Eggs are ready!",readyMilk:"Milk is ready!",inventoryFull:"The coop is full (5/5). The chick goes to a free inventory slot, or stays in the incubator if there is no space.",
      timerEgg:"Producing… 24 minutes in the game.",timerMilk:"Producing… 25 minutes in the game.",timerChick:"Incubating… 21 minutes in the game.",
      loss:"Not quite",lossDetail:"Nothing was spent. Return to the same exercise and try a safe match.",retry:"Try again",
      stages:[
        ["Use the mill","Tap the farm’s mill. Your inventory already has harvested corn to make your first bag of feed."],
        ["Make corn feed","Choose Grind corn. Win Match-3 to turn 1 corn into 3 to 5 bags of feed."],
        ["Your feed is ready","Grinding is instant: the feed is already in your inventory. Go to the coop to use a bag."],
        ["Feed the hens","Open the coop and win the feeding Match-3. One bag feeds the whole coop."],
        ["Collect eggs","When you see the ready sign, tap the coop to collect. Matching three hens ends the round."],
        ["Feed the cow","Open the barn and use one hay to feed it. Win the Match-3 to start production."],
        ["Collect milk","Open the barn when the milk is ready. One win collects all the ready buckets."],
        ["Choose an egg to incubate","Open the incubator, choose a common or golden egg and win Match-3. Do not match three cracked eggs."],
        ["A full coop doesn’t prevent hatching","The clock is sped up here. Tap the incubator to hatch; the chick goes to the inventory because the coop is full."],
        ["Free up a place in the coop","Choose a hen to move. It costs 50 practice coins, and the hen takes a free inventory slot."],
        ["Put the chick in the coop","Open Inventory, select the stored chick and use the free coop place. Stored animals each occupy one slot and don’t stack."]
      ],
      tasks:{
        mill:["Mill Match-3","Match three feed bags to finish grinding."],hens:["Feeding Match-3","Match three feed bags. You only use feed from stock if you win."],
        eggs:["Egg collection Match-3","Match three eggs without lining up three hens."],cows:["Barn Match-3","Match three hay pieces. Only one hay is used to feed the barn."],
        milk:["Milk collection Match-3","Match three milk buckets to collect all ready milk."],egg:["Incubator Match-3","Match three whole eggs. Matching three cracked eggs ends the round."]
      },
      hatchDemo:"The golden egg always hatches a golden chick in this exercise to show the difference. On your real farm, the listed odds apply.",
      complete:["Animals and mill: practice complete!","You made feed, fed your animals, collected eggs and milk, hatched an egg, and put the chick into the coop. Nothing was spent on your real farm."]
    },
    zh:{
      mill:"磨坊",coop:"鸡舍",barn:"牛棚",incubator:"孵化器",bag:"背包",back:"返回农场",corn:"玉米",feed:"饲料",hay:"干草",eggs:"鸡蛋",milk:"牛奶",
      commonEgg:"普通鸡蛋 · 1% 黄金小鸡概率",goldEgg:"金蛋 · 50% 黄金小鸡概率",goldChick:"黄金小鸡",chick:"小鸡",hen:"母鸡",goldHen:"黄金母鸡",
      grind:"研磨玉米",storeFeed:"保存饲料并返回",feedHens:"喂养母鸡",collectEggs:"收取所有鸡蛋",feedCows:"喂养奶牛",collectMilk:"收取牛奶",startEgg:"玩三消开始孵化",hatch:"孵化并存放",manage:"选择要移出的母鸡",remove:"花费 50 金币移出",confirm:"确认移出",put:"放入鸡舍",finish:"查看结果",
      millRecipes:"糖：1 份甘蔗 → 1–2 袋。面粉：4 份小麦 → 4–6 袋（25 级）。",
      readyEgg:"鸡蛋已就绪！",readyMilk:"牛奶已就绪！",inventoryFull:"鸡舍已满（5/5）。若背包有空位，小鸡会进入背包；背包满时则留在孵化器。",
      timerEgg:"正在产蛋，正式游戏需要 24 分钟。",timerMilk:"正在产奶，正式游戏需要 25 分钟。",timerChick:"正在孵化，正式游戏需要 21 分钟。",
      loss:"差一点！",lossDetail:"没有消耗任何物品。返回同一练习，再尝试安全的组合。",retry:"再试一次",
      stages:[
        ["使用磨坊","点按农场上的磨坊。背包里已经有制作饲料的玉米。"],["制作玉米饲料","选择研磨玉米。赢得三消，将 1 份玉米变成 3 到 5 袋饲料。"],
        ["饲料已做好","研磨不需要等待。饲料已放入背包，前往鸡舍使用一袋。"],["喂养母鸡","打开鸡舍，赢得喂养三消。只需一袋饲料即可喂养整个鸡舍。"],
        ["收取鸡蛋","看到鸡蛋就绪提示后，点按鸡舍收取。消除三只母鸡会结束本局。"],["喂养奶牛","打开牛棚，用一份干草喂养。赢得三消后开始产奶。"],
        ["收取牛奶","牛奶就绪后打开牛棚。赢一局即可收取所有备好的牛奶。"],["选择要孵化的蛋","打开孵化器，选择普通鸡蛋或金蛋并赢得三消。避免消除三个破蛋。"],
        ["鸡舍满了也能孵化","本练习已加速计时。点按孵化器孵化，鸡舍满时小鸡会进入背包。"],["腾出一个鸡舍位置","选一只母鸡移出。花费 50 练习金币后，它会占用背包的一个空位。"],
        ["把小鸡放进鸡舍","打开背包，选择小鸡，再放入腾出的鸡舍位置。每只动物占一格，不可堆叠。"]
      ],
      tasks:{
        mill:["磨坊三消","消除三袋饲料，完成研磨。"],hens:["喂养三消","消除三袋饲料；获胜才消耗背包里的饲料。"],eggs:["收蛋三消","消除三个鸡蛋，不要把三只母鸡排在一起。"],
        cows:["牛棚三消","消除三份干草；喂养牛棚只消耗一份。"],milk:["收奶三消","消除三桶牛奶，收取所有已就绪的牛奶。"],egg:["孵化三消","消除三个完整鸡蛋。消除三个破蛋就得重来。"]
      },
      hatchDemo:"本练习中的金蛋必定孵出黄金小鸡以展示差别。正式农场以标明的概率为准。",
      complete:["动物和磨坊练习完成！","你制作了饲料，喂养动物，收取蛋和奶，孵出了小鸡并放入鸡舍。实际农场没有消耗任何资源。"]
    }
  }[locale];
  const icons={mill:"farm-painted/windmill.png",coop:"farm-poultry/coop.webp",barn:"farm-livestock/barn.webp",incubator:"farm-poultry/incubator.webp",
    corn:"farm-poultry/corn.webp",feed:"farm-livestock/feed.webp",hay:"farm-livestock/hay.webp",eggs:"farm-poultry/egg.webp",milk:"farm-livestock/milk.webp",
    chick:"farm-poultry/chick.webp",hen:"farm-poultry/hen.webp",cow:"farm-livestock/cow.webp"};
  const stock={corn:1,feed:0,hay:1,eggs:0,gold:1,milk:0,coins:200,coop:5,chick:null,held:false};
  let eggChoice="";
  const id=s=>"practiceAnimals-"+s;
  function walletStats(){wallet({coins:stock.coins,seeds:0,crops:0});}
  function counters(panel){
    const list=add(panel,"div","practice-animal-stock");
    for(const key of ["corn","feed","hay","eggs","milk"]){
      const item=add(list,"span",null);
      img(item,icons[key]);add(item,"span",null,stock[key]+" "+text[key]);
      item.dataset.animalStock=key;
    }
  }
  function map(n,hot,onOpen=()=>{},overlay=null){
    step(n,11,...text.stages[n-1]);walletStats();
    const outdoor=scene();
    const buildings=[
      ["mill",8,9,29],["coop",58,8,29],["barn",57,50,34],["incubator",10,57,31]
    ];
    for(const [key,x,y,w] of buildings){
      const b=object(outdoor,{id:id(key),asset:icons[key],label:text[key],x,y,w,action:hot===key?onOpen:null});
      if(hot===key&&(n===5||n===7))b.dataset.animalsReady=n===5?text.readyEgg:text.readyMilk;
    }
    dock(hot==="bag"?{bag:onOpen}:{});
    if(overlay){
      const [name,render]=overlay;
      const panel=sheet(outdoor,name);
      panel.classList.add("practice-animal-sheet");
      render(panel);
    }
  }
  function menu(n,key,render){map(n,null,null,[text[key],render]);}
  function puzzle(which,mode,target,onWin,danger){
    const [title,detail]=text.tasks[which];
    play({mode,target,total:3,danger,title,detail,onWin,onLose:()=>{
      const n={mill:2,hens:4,eggs:5,cows:6,milk:7,egg:8}[which];
      map(n,null,null,[text.loss,p=>{
        add(p,"p",null,text.lossDetail);
        action(p,text.retry,()=>puzzle(which,mode,target,onWin,danger),id("retry"));
      }]);
    }});
  }
  const active=(p,textKey,fn,key)=>action(p,text[textKey],fn,id(key));
  const wait=(n,key,label,next)=>{
    menu(n,key,p=>{counters(p);add(p,"p",null,label).setAttribute("role","status");});
    later(next,1500);
  };
  function readyFeed(){
    menu(3,"mill",p=>{
      img(p,icons.feed,"sheet-art");counters(p);active(p,"storeFeed",hens,"store-feed");
    });
  }
  function mill(){
    map(1,"mill",()=>menu(2,"mill",p=>{
      img(p,icons.mill,"sheet-art");counters(p);
      active(p,"grind",()=>puzzle("mill","mill","feed",()=>{stock.corn--;stock.feed+=4;readyFeed();}),"grind");
      add(p,"p",null,text.millRecipes);
    }));
  }
  function hens(){
    map(4,"coop",()=>menu(4,"coop",p=>{
      img(p,icons.hen,"sheet-art");counters(p);
      active(p,"feedHens",()=>puzzle("hens","feed","feed",()=>{stock.feed--;wait(4,"coop",text.timerEgg,eggs);}),"feed-hens");
    }));
  }
  function eggs(){
    map(5,"coop",()=>menu(5,"coop",p=>{
      img(p,icons.eggs,"sheet-art");add(p,"p",null,text.readyEgg);counters(p);
      active(p,"collectEggs",()=>puzzle("eggs","eggs","egg",()=>{stock.eggs+=5;cows();},"hen"),"collect-eggs");
    }));
  }
  function cows(){
    map(6,"barn",()=>menu(6,"barn",p=>{
      img(p,icons.cow,"sheet-art");counters(p);
      active(p,"feedCows",()=>puzzle("cows","feed","hay",()=>{stock.hay--;wait(6,"barn",text.timerMilk,milk);}),"feed-cow");
    }));
  }
  function milk(){
    map(7,"barn",()=>menu(7,"barn",p=>{
      img(p,icons.milk,"sheet-art");add(p,"p",null,text.readyMilk);counters(p);
      active(p,"collectMilk",()=>puzzle("milk","milk","milk",()=>{stock.milk+=2;incubation();}),"collect-milk");
    }));
  }
  function eggMenu(){
    menu(8,"incubator",p=>{
      const options=add(p,"div","practice-egg");
      const selected=key=>{eggChoice=key;eggMenu();};
      for(const [key,caption,n] of [["common",text.commonEgg,stock.eggs],["gold",text.goldEgg,stock.gold]]){
        const pick=button(options,"action",caption+" (×"+n+")",n?()=>selected(key):null,id("egg-"+key));
        pick.setAttribute("aria-pressed",String(eggChoice===key));
        img(pick,icons.eggs,key==="gold"?"practice-egg-gold":"");
      }
      const start=eggChoice?()=>puzzle("egg","incubate","egg",()=>{
        if(eggChoice==="gold")stock.gold--;else stock.eggs--;
        wait(8,"incubator",text.timerChick,hatch);
      },"cracked"):null;
      button(p,"action"+(start?" highlight":""),text.startEgg,start,id("incubate"));
      add(p,"p",null,text.hatchDemo);
    });
  }
  function incubation(){map(8,"incubator",eggMenu);}
  function hatch(){
    map(9,"incubator",()=>menu(9,"incubator",p=>{
      const golden=eggChoice==="gold";
      img(p,icons.chick,"sheet-art"+(golden?" practice-egg-gold":""));add(p,"p",null,text.inventoryFull);
      active(p,"hatch",()=>{stock.chick=golden?"goldChick":"chick";manage();},"hatch");
    }));
  }
  function manage(){
    map(10,"coop",()=>menu(10,"coop",p=>{
      add(p,"p",null,stock.coop+"/5");img(p,icons.hen,"sheet-art");
      active(p,"manage",()=>menu(10,"coop",q=>{
        img(q,icons.hen,"sheet-art");add(q,"p",null,text.hen+" 1");
        active(q,"remove",()=>menu(10,"coop",r=>{
          add(r,"p",null,text.remove);
          active(r,"confirm",()=>{stock.coins-=50;stock.coop--;stock.held=true;bag();},"confirm-removal");
        }),"remove-hen");
      }),"choose-hen");
    }));
  }
  function bag(){
    map(11,"bag",()=>menu(11,"bag",p=>{
      counters(p);const slots=add(p,"div","inventory");
      const bird=button(slots,"bag-slot highlight","",()=>menu(11,"bag",q=>{
        img(q,icons.chick,"sheet-art"+(stock.chick==="goldChick"?" practice-egg-gold":""));
        add(q,"p",null,text[stock.chick]+" · "+stock.coop+"/5");
        active(q,"put",()=>{
          stock.chick=null;stock.coop++;
          menu(11,"coop",s=>{
            img(s,icons.coop,"sheet-art");add(s,"p",null,stock.coop+"/5");
            active(s,"finish",()=>finish(...text.complete),"finish");
          });
        },"place-chick");
      }),id("bag-chick"));
      bird.setAttribute("aria-label",text[stock.chick]);
      img(bird,icons.chick,stock.chick==="goldChick"?"practice-egg-gold":"");
      if(stock.held){const hen=button(slots,"bag-slot","",null,id("bag-hen"));img(hen,icons.hen);hen.setAttribute("aria-label",text.hen);}
      for(let i=0;i<6;i++)add(slots,"span","bag-slot");
    }));
  }
  mill();
};
