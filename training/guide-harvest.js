/* A fresh set of beds, stock and prices is created for each practice run. */
FarmTrainingChapters.harvest=function(api){
  "use strict";
  const words={
    "pt-BR":{
      name:"Cultivo, clima e colheita",bed:"Canteiro de cenoura",fruit:"Canteiro de morango",ripe:"Pronto para colher",check:"Conferir o clima",
      time:"Tempo restante",yield:"Produção estimada",stage:"Estado",growing:"Crescendo",unique:"Colheita única",repeat:"Produz novamente",
      weather:"Clima no canteiro",sun:"Sol",rain:"Chuva",snow:"Neve",wind:"Ventania",heat:"Calor extremo",climate:{
        sun:"Crescimento e produção normais.",rain:"Cresce 20% mais rápido.",snow:"Cresce 50% mais devagar e perde 50% da produção.",
        wind:"Perde 80% da produção.",heat:"Perde 20% da produção."
      },
      tryRain:"Toque em Chuva e veja o tempo diminuir.",trySnow:"Agora toque em Neve e veja o efeito no tempo e na produção.",
      weatherOK:"Você comparou chuva e neve. Experimente os outros climas ou avance o relógio do treino.",fast:"Avançar relógio do treino",
      harvest:"Colher tudo",readyCount:"2 cultivos prontos",goals:"Metas da colheita",how:"Combine 3 cenouras e 3 morangos. Um mesmo tipo não conta para a meta do outro. Se combinar 3 bichos, perde a rodada e as plantas continuam no canteiro.",
      play:"Jogar para colher tudo",bag:"Inventário",carrot:"Cenoura",strawberry:"Morango",seeds:"Sementes de cenoura",
      sell:"Vender itens",bulk:"Vender todas as colheitas",review:"Confirmar venda das colheitas?",confirm:"Confirmar venda",
      totals:"6 itens por 12 moedas de treino. As sementes ficam no inventário.",checkStock:"Conferir o inventário",
      sold:"Venda concluída: +12 moedas. Suas 3 sementes continuam no inventário.",done:"O que você aprendeu",
      summary:"Você conferiu o tempo e o clima, colheu dois cultivos no Match-3 e vendeu apenas as colheitas. Nada disso gastou moedas ou itens da sua conta.",
      steps:[
        ["Toque no canteiro que ainda está crescendo","Veja o que foi plantado, o tempo restante e quantas colheitas ele pode dar."],
        ["Teste a chuva e a neve","Escolha o clima no cartão e compare o que muda no canteiro. No jogo, o clima muda por conta própria."],
        ["Colha dois cultivos de uma vez","Toque em Colher tudo para conferir as duas metas antes de abrir o Match-3."],
        ["Veja a produção e venda somente as colheitas","Abra o Inventário e use Vender itens → Vender todas as colheitas."]
      ]
    },
    en:{
      name:"Growing, weather and harvesting",bed:"Carrot bed",fruit:"Strawberry bed",ripe:"Ready to harvest",check:"Check the weather",
      time:"Time remaining",yield:"Estimated yield",stage:"Status",growing:"Growing",unique:"One harvest",repeat:"Regrows after harvest",
      weather:"Weather in the garden",sun:"Sun",rain:"Rain",snow:"Snow",wind:"Strong wind",heat:"Extreme heat",climate:{
        sun:"Normal growth and yield.",rain:"Grows 20% faster.",snow:"Grows 50% slower and loses 50% of the yield.",
        wind:"Loses 80% of the yield.",heat:"Loses 20% of the yield."
      },
      tryRain:"Tap Rain and watch the growing time go down.",trySnow:"Now tap Snow and check the effects on time and yield.",
      weatherOK:"You compared rain and snow. Try other weather or advance the practice clock.",fast:"Advance the practice clock",
      harvest:"Harvest all",readyCount:"2 crops ready",goals:"Harvest goals",how:"Match 3 carrots and 3 strawberries. Each crop has its own goal. Matching 3 bugs ends the round without removing the crops.",
      play:"Play to harvest all",bag:"Inventory",carrot:"Carrot",strawberry:"Strawberry",seeds:"Carrot seeds",
      sell:"Sell items",bulk:"Sell all harvests",review:"Confirm harvest sale?",confirm:"Confirm sale",
      totals:"6 items for 12 practice coins. Your seeds stay in the inventory.",checkStock:"Check inventory",
      sold:"Sale complete: +12 coins. Your 3 seeds are still in the inventory.",done:"Practice complete",
      summary:"You checked the weather and timer, harvested two crops in Match-3 and sold just the harvested items. No account coins or items were used.",
      steps:[
        ["Tap the bed that’s still growing","See what you planted, how much time remains and how often the crop can be harvested."],
        ["Try rain and snow","Choose weather on the card to see how it changes the bed. The weather changes on its own in the game."],
        ["Harvest two crops together","Tap Harvest all to review both goals before starting Match-3."],
        ["Check the harvest and sell only produce","Open Inventory and choose Sell items → Sell all harvests."]
      ]
    },
    zh:{
      name:"种植、天气与收获",bed:"胡萝卜菜床",fruit:"草莓菜床",ripe:"可以收获",check:"查看天气",
      time:"剩余时间",yield:"预计产量",stage:"状态",growing:"生长中",unique:"只能收获一次",repeat:"收获后会重新生长",
      weather:"菜床天气",sun:"晴天",rain:"下雨",snow:"下雪",wind:"大风",heat:"酷热",climate:{
        sun:"正常生长与产量。",rain:"生长速度提高 20%。",snow:"生长速度降低 50%，产量减少 50%。",
        wind:"产量减少 80%。",heat:"产量减少 20%。"
      },
      tryRain:"点按下雨，观察剩余时间缩短。",trySnow:"再点按下雪，查看剩余时间和产量变化。",
      weatherOK:"已比较下雨和下雪。可试试其他天气，或加快练习时间。",fast:"加快练习时间",
      harvest:"全部收获",readyCount:"2 种作物已成熟",goals:"收获目标",how:"消除 3 个胡萝卜和 3 个草莓。每种作物都有自己的目标。消除 3 只果虫会失败，但作物会保留。",
      play:"开始三消收获",bag:"背包",carrot:"胡萝卜",strawberry:"草莓",seeds:"胡萝卜种子",
      sell:"出售物品",bulk:"出售所有收成",review:"确认出售收成？",confirm:"确认出售",
      totals:"出售 6 件，获得 12 枚练习金币。种子仍在背包里。",checkStock:"查看背包",
      sold:"出售完成：+12 金币。背包中仍有 3 份种子。",done:"练习完成",
      summary:"你已练习查看天气和剩余时间、用三消收获两种作物以及只出售收获物。没有使用账号的金币或物品。",
      steps:[
        ["点按还在生长的菜床","查看种下的作物、剩余时间和可收获次数。"],
        ["试试下雨和下雪","选择天气并观察菜床的变化。正式游戏的天气会自动变化。"],
        ["一次收获两种作物","点按全部收获，在开始三消前查看两个目标。"],
        ["查看产出，只出售收获物","打开背包，选择出售物品 → 出售所有收成。"]
      ]
    }
  };
  const t=words[api.locale]||words["pt-BR"];
  const assets={bed:"crops/bed-raised.webp",growing:"field-crops/sprout.webp",carrot:"field-crops/carrot-ready.webp",strawberry:"field-crops/strawberry-ready.webp",
    cropCarrot:"game-sprites/crops/carrot.webp",cropStrawberry:"game-sprites/crops/strawberry.webp",seed:"game-sprites/seeds/carrot.webp"};
  const sample={sun:[60,5],rain:[50,5],snow:[120,2],wind:[60,1],heat:[60,4]};
  let coins=20,seeds=3,carrots=0,berries=0,weather="sun",rain=false,snow=false,mature=false,harvested=false;
  function heading(n){api.step(n,4,...t.steps[n-1]);api.wallet({coins,seeds,crops:carrots+berries});}
  function field(onInspect){
    const scene=api.scene("farm");
    for(const [i,name] of [t.bed,t.fruit].entries()){
      const ripe=mature&&(i===0?!harvested:true);
      const bed=api.object(scene,{id:i?"growBerryBed":"growCarrotBed",asset:assets.bed,label:name,x:i?56:18,y:56,w:25,action:i?null:onInspect});
      bed.classList.add("practice-crop-bed");
      if(!harvested||i)api.img(bed,ripe?(i?assets.strawberry:assets.carrot):assets.growing,"practice-crop-top");
      if(ripe&&!harvested)api.add(bed,"span","practice-crop-state",t.ripe);
    }
    scene.dataset.cropWeather=weather;
    return scene;
  }
  function showInitial(isInspect=false){
    heading(1);
    const scene=field(isInspect?null:()=>showInitial(true));
    api.dock({});
    if(!isInspect)return;
    const panel=api.sheet(scene,t.bed);
    api.img(panel,assets.growing,"sheet-art");
    api.add(panel,"p",null,t.stage+": "+t.growing+" · "+t.unique);
    api.add(panel,"p",null,t.time+": 1:00");
    api.action(panel,t.check,climate,"growWeatherOpen");
  }
  function formatTime(s){return Math.floor(s/60)+":"+String(s%60).padStart(2,"0");}
  function climate(){
    heading(2);
    const scene=field(null),panel=api.sheet(scene,t.weather);
    panel.classList.add("practice-weather-panel");
    const toggles=api.add(panel,"div","practice-weather-tabs");
    for(const kind of Object.keys(sample)){
      const select=api.button(toggles,"action",t[kind],()=>{
        weather=kind;
        if(kind==="rain")rain=true;
        if(kind==="snow"&&rain)snow=true;
        climate();
      },"growWeather-"+kind);
      select.setAttribute("aria-pressed",String(kind===weather));
    }
    const [time,yieldCount]=sample[weather];
    api.add(panel,"p","practice-weather-effect",t.climate[weather]).setAttribute("role","status");
    api.add(panel,"strong","practice-weather-sample",t.time+": "+formatTime(time)+" · "+t.yield+": "+yieldCount);
    api.add(panel,"p",null,!rain?t.tryRain:!snow?t.trySnow:t.weatherOK);
    const advance=api.button(panel,"action",t.fast,rain&&snow?()=>{
      weather="sun";mature=true;gather();
    }:null,"growFastForward");
    if(rain&&snow)advance.classList.add("highlight");
  }
  function gather(review=false){
    heading(3);
    const scene=field(null);
    api.dock({});
    if(!review){
      const band=api.add(api.root,"div","room-actions practice-harvest-band");
      const button=api.action(band,t.harvest,()=>gather(true),"growHarvestAll");
      api.add(button,"small",null,t.readyCount);
      return;
    }
    const panel=api.sheet(scene,t.goals),ingredients=api.add(panel,"div","practice-crop-goals");
    for(const [asset,label] of [[assets.cropCarrot,t.carrot],[assets.cropStrawberry,t.strawberry]]){
      const chip=api.add(ingredients,"span","chip");api.img(chip,asset);api.add(chip,"strong",null,label+" ×3");
    }
    api.add(panel,"p",null,t.how);
    api.action(panel,t.play,()=>api.play({mode:"harvest",targets:["carrot","strawberry"],target:"carrot",total:3,
      danger:"bug",title:t.goals,detail:t.how,onWin:()=>{carrots=3;berries=3;harvested=true;inventory("closed");}}),"growHarvestStart");
  }
  function inventory(mode){
    heading(4);
    const scene=field(null);
    api.dock(mode==="closed"?{bag:()=>inventory("bag")}:{});
    if(mode==="closed")return;
    const panel=api.sheet(scene,mode==="confirm"?t.review:t.bag);
    const slots=api.add(panel,"div","inventory");
    for(const [asset,label,stock] of [[assets.cropCarrot,t.carrot,carrots],[assets.cropStrawberry,t.strawberry,berries],[assets.seed,t.seeds,seeds]]){
      const slot=api.add(slots,"span","bag-slot");
      if(stock){api.img(slot,asset);api.add(slot,"b",null,"×"+stock);slot.setAttribute("aria-label",label+": "+stock);slot.title=label;}
    }
    api.add(slots,"span","bag-slot");
    if(mode==="bag")api.action(panel,t.sell,()=>inventory("sell"),"growSellItems");
    if(mode==="sell")api.action(panel,t.bulk,()=>inventory("confirm"),"growSellHarvests");
    if(mode==="confirm"){
      api.add(panel,"p",null,t.totals);
      api.action(panel,t.confirm,()=>{coins+=12;carrots=0;berries=0;inventory("sold");},"growConfirmSale");
    }
    if(mode==="sold"){
      api.add(panel,"strong","practice-harvest-confirmation",t.sold);
      api.action(panel,t.checkStock,()=>api.finish(t.done,t.summary),"growFinish");
    }
  }
  showInitial();
};
