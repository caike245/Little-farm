/* Guided, sandbox-only sample of the skill tree. */
FarmTrainingChapters.skills=function(api){
  "use strict";
  const W={
    "pt-BR":{
      enter:["Abra o menu Mais (…)","As habilidades ficam no último botão do menu da fazenda. Toque em … para abrir."],
      open:["Abra Habilidades","O mapa mostra compras, níveis de cada nó e os bônus que você já tem. Abra Habilidades para praticar."],
      first:["Compre o primeiro nó","Toque no nó Inventário. Confira o preço e o bônus, depois confirme a compra."],
      upgrade:["Melhore o mesmo nó","Toque de novo no nó que você comprou. Melhorar custa 220 e aumenta só o bônus desse nó, de +1 para +1,05."],
      climate:["Siga uma ramificação","Compre o nó de Clima para abrir uma rota. Na sua fazenda, os nós que aparecem podem ser diferentes dos do treino."],
      second:["Compre outro nó do mesmo tipo","O segundo nó de Inventário custa 400: o dobro da primeira compra. A melhoria que você acabou de fazer não mudou esse preço."],
      plant:["Desbloqueie o Plantio Direto","Compre o atalho de Plantio Direto. Ele gasta a semente normalmente e pula o Match-3 só no plantio de culturas de uma colheita."],
      feed:["Desbloqueie a Alimentação Direta","O atalho só apareceu depois de comprar Plantio Direto. Ele gasta ração ou feno. Para recolher produtos, o Match-3 continua sendo necessário."],
      testPlant:["Use o Plantio Direto no canteiro","Volte para a fazenda, toque no canteiro e use a semente de cenoura. A muda deve aparecer sem precisar jogar."],
      testFeed:["Use a Alimentação Direta no galinheiro","Toque no galinheiro e gaste uma ração de treino. A produção começa sem abrir um Match-3."],
      done:"Você treinou as habilidades!",summary:"Comprou e melhorou nós, aumentou o espaço da bolsa e usou os dois atalhos. Seu saldo e suas habilidades da conta não mudaram.",
      more:"Mais opções",skills:"Habilidades",ranking:"Ranking",map:"Mapa de habilidades",bag:"Inventário",climateName:"Clima",plantName:"Plantio Direto",feedName:"Alimentação Direta",
      slots:"Espaços da bolsa",fraction:"Bônus de inventário acumulado",level:"Nível",owned:"Comprado",locked:"Ainda bloqueado",
      buy:"Comprar por {n} moedas",improve:"Melhorar por {n} moedas",confirm:"Confirmar",cancel:"Cancelar",enough:"Você não tem moedas de treino suficientes.",
      bag1:"Adiciona 1 espaço inteiro ao inventário.",bag2:"Adiciona 1 ao bônus da bolsa. O espaço só aumenta quando o bônus acumulado chega a outro inteiro.",
      better:"Bônus deste nó: +1 → +1,05. A parte fracionária fica acumulada.",weather:"Reduz os efeitos negativos do clima.",directPlant:"Planta cenoura e outras culturas de colheita única sem Match-3. Não pula o Match-3 da colheita.",
      directFeed:"Alimenta sem Match-3. A coleta ainda usa Match-3.",back:"Voltar à fazenda",bed:"Canteiro",coop:"Galinheiro",carrot:"Semente de cenoura × 1",feedStock:"Ração de treino × 1",
      sow:"Plantar cenoura direto",give:"Alimentar direto",growing:"Cenoura crescendo",fed:"Galinhas alimentadas",end:"Concluir treino"
    },
    en:{
      enter:["Open the More menu (…)","Skills are in the last button of the farm menu. Tap … to open it."],
      open:["Open Skills","The map shows purchases, node levels and active bonuses. Open Skills to practice."],
      first:["Buy the first node","Tap the Inventory node. Review the price and bonus, then confirm the purchase."],
      upgrade:["Upgrade the same node","Tap the node you bought again. The upgrade costs 220 and increases this node's bonus from +1 to +1.05."],
      climate:["Follow a branch","Buy the Weather node to open a path. Your real farm may offer different nodes."],
      second:["Buy another node of the same type","The second Inventory node costs 400, twice the first purchase. Upgrading the first node did not change this price."],
      plant:["Unlock Direct Planting","Buy the shortcut. It still spends a seed and only skips planting Match-3 for single-harvest crops."],
      feed:["Unlock Direct Feeding","This shortcut appears after Direct Planting. It still spends feed or hay. Collecting products still requires Match-3."],
      testPlant:["Use Direct Planting in a bed","Return to the farm, tap the bed and use a carrot seed. The sprout should appear without a Match-3."],
      testFeed:["Use Direct Feeding in the coop","Tap the coop and spend one practice feed. Production starts without opening a Match-3."],
      done:"Skills practice complete!",summary:"You bought and upgraded nodes, expanded your bag and used both shortcuts. Your real balance and skills did not change.",
      more:"More options",skills:"Skills",ranking:"Rankings",map:"Skill map",bag:"Inventory",climateName:"Weather",plantName:"Direct Planting",feedName:"Direct Feeding",
      slots:"Bag slots",fraction:"Accumulated inventory bonus",level:"Level",owned:"Purchased",locked:"Still locked",buy:"Buy for {n} coins",improve:"Upgrade for {n} coins",confirm:"Confirm",cancel:"Cancel",
      enough:"You do not have enough practice coins.",bag1:"Adds one whole inventory slot.",bag2:"Adds 1 to the bag bonus. Another slot opens only once the total bonus reaches a whole number.",
      better:"This node's bonus: +1 → +1.05. The fractional bonus is carried over.",weather:"Reduces negative weather effects.",directPlant:"Plant carrots and other single-harvest crops without Match-3. Harvests still use Match-3.",
      directFeed:"Feed without Match-3. Collection still uses Match-3.",back:"Back to the farm",bed:"Garden bed",coop:"Coop",carrot:"Carrot seed × 1",feedStock:"Practice feed × 1",
      sow:"Plant carrot directly",give:"Feed directly",growing:"Carrot growing",fed:"Hens are fed",end:"Finish practice"
    },
    zh:{
      enter:["打开更多菜单（…）","技能在农场底栏的最后一个按钮。点击 … 打开菜单。"],
      open:["打开技能","在地图上可以查看节点的购买状态、等级和已激活加成。打开技能开始练习。"],
      first:["购买第一个节点","点击背包节点，检查价格和加成，再确认购买。"],
      upgrade:["升级同一个节点","再次点击已买的节点。花费 220 金币，将这个节点的加成从 +1 提高到 +1.05。"],
      climate:["沿一条分支前进","购买天气节点来开启新路径。实际农场出现的节点可能和练习不同。"],
      second:["购买同一种技能的新节点","第二个背包节点售价 400，是首次购买的两倍。升级第一个节点不会改变这个价格。"],
      plant:["解锁直接播种","购买快捷技能，播种仍会消耗种子；只有单次收获作物可跳过播种三消。"],
      feed:["解锁直接喂养","购买直接播种后才显示这个快捷技能。仍会消耗饲料或干草，收取产物仍需三消。"],
      testPlant:["在菜床使用直接播种","回到农场，点按菜床并使用胡萝卜种子。不玩三消，幼苗也会出现。"],
      testFeed:["在鸡舍使用直接喂养","点按鸡舍并用掉一份练习饲料，无需打开三消就能开始生产。"],
      done:"技能练习完成！",summary:"你购买并升级了节点、扩大了背包并使用了两个快捷技能。实际账号的余额和技能没有变化。",
      more:"更多选项",skills:"技能",ranking:"排行榜",map:"技能地图",bag:"背包",climateName:"天气",plantName:"直接播种",feedName:"直接喂养",
      slots:"背包格数",fraction:"累计背包加成",level:"等级",owned:"已购买",locked:"仍未解锁",buy:"花费 {n} 金币购买",improve:"花费 {n} 金币升级",confirm:"确认",cancel:"取消",
      enough:"练习金币不足。",bag1:"增加一个完整的背包格。",bag2:"背包加成增加 1。累计加成达到下一个整数时才会解锁新格。",
      better:"本节点加成：+1 → +1.05。小数部分会保留。",weather:"减少恶劣天气的影响。",directPlant:"胡萝卜等单次收获作物播种无需三消。收获仍需三消。",
      directFeed:"喂养无需三消，收取产物仍需三消。",back:"返回农场",bed:"菜床",coop:"鸡舍",carrot:"胡萝卜种子 × 1",feedStock:"练习饲料 × 1",
      sow:"直接种植胡萝卜",give:"直接喂养",growing:"胡萝卜正在生长",fed:"已喂养鸡群",end:"完成练习"
    }
  }[api.locale]||null;
  // The host passes one of the three supported locales.
  if(!W)return;
  const coinsFmt=new Intl.NumberFormat(api.locale);
  const image={root:"ui-painted/inventory.webp",climate:"farm-painted/terrain-water.webp",extra:"ui-painted/inventory.webp",
    plant:"game-sprites/seeds/carrot.webp",feed:"farm-livestock/feed.webp",skill:"ui-painted/star.webp"};
  const route=[
    {instruction:"first",key:"root",cost:200,detail:"bag1",next:"upgrade"},
    {instruction:"upgrade",key:"root",cost:220,detail:"better",next:"climate"},
    {instruction:"climate",key:"climate",cost:350,detail:"weather",next:"second"},
    {instruction:"second",key:"extra",cost:400,detail:"bag2",next:"plant"},
    {instruction:"plant",key:"plant",cost:10000,detail:"directPlant",next:"feed"},
    {instruction:"feed",key:"feed",cost:20000,detail:"directFeed",next:"testPlant"}
  ];
  const labels={root:W.bag,extra:W.bag,climate:W.climateName,plant:W.plantName,feed:W.feedName};
  const ordered=["enter","open",...route.map(r=>r.instruction),"testPlant","testFeed"];
  const owned={};
  let balance=32000,seeds=1,feed=1,planted=false,fed=false;
  const format=n=>coinsFmt.format(n);
  const bonus=()=>((owned.root||0)?(20+(owned.root-1))+20*(owned.extra||0):0)/20;
  function prep(key){
    api.step(ordered.indexOf(key)+1,ordered.length,...W[key]);
    api.wallet({coins:balance,seeds,crops:0});
  }
  function paintStart(key){
    prep(key);
    const scene=api.scene();
    const options=key==="open";
    api.object(scene,{asset:"house-upgrades/stage-01.webp",label:W.back,x:30,y:8,w:35});
    api.object(scene,{asset:"crops/bed-raised.webp",label:W.bed,x:36,y:62,w:24});
    if(options){
      const sheet=api.sheet(scene,W.more);
      api.button(sheet,"action",W.ranking,null);
      api.action(sheet,W.skills,()=>paintTree(0),"skill-open-tree");
    }
    api.dock({more:options?null:()=>paintStart("open")});
  }
  function paintTree(index,selection=null,confirm=false){
    const info=route[index],name=info.instruction;
    prep(name);
    const panel=api.panel(W.map);
    const totals=api.add(panel,"p","farm-practice-skill-totals");
    api.add(totals,"strong","",W.slots+": "+(10+Math.floor(bonus())));
    api.add(totals,"span","",W.fraction+": +"+format(bonus()));
    const tree=api.add(panel,"div","farm-practice-skill-map");
    tree.setAttribute("aria-label",W.map);
    tree.classList.toggle("route-climate",!!owned.root);
    tree.classList.toggle("route-bag",!!owned.climate);
    tree.classList.toggle("route-feed",!!owned.plant);
    const visible=["root","plant"];
    if(owned.root)visible.push("climate");
    if(owned.climate)visible.push("extra");
    if(owned.plant)visible.push("feed");
    for(const k of visible){
      const n=api.button(tree,"farm-practice-skill-node",null,
        k===info.key?()=>paintTree(index,k):undefined,"skill-node-"+k);
      n.dataset.skill=k;
      n.classList.toggle("owned",!!owned[k]);n.classList.toggle("highlight",k===info.key&&!selection);
      n.classList.toggle("picked",k===selection);n.setAttribute("aria-pressed",String(k===selection));
      api.img(n,image[k]);
      api.add(n,"strong","",labels[k]);if(owned[k])api.add(n,"small","",W.level+" "+owned[k]);
    }
    const detail=api.add(panel,"section","farm-practice-skill-detail");
    if(selection!==info.key)return;
    api.add(detail,"h3","",labels[info.key]);
    api.add(detail,"p","",W[info.detail]);
    api.add(detail,"strong","",(name==="upgrade"?W.improve:W.buy).replace("{n}",format(info.cost)));
    if(!confirm){
      api.action(detail,(name==="upgrade"?W.improve:W.buy).replace("{n}",format(info.cost)),()=>paintTree(index,selection,true),"skill-purchase");
      return;
    }
    const controls=api.add(detail,"div","farm-practice-skill-actions");
    api.button(controls,"action",W.cancel,()=>paintTree(index,selection),"skill-cancel");
    if(balance<info.cost){api.add(detail,"p","",W.enough);return;}
    api.action(controls,W.confirm,()=>{
      balance-=info.cost;
      owned[info.key]=(owned[info.key]||0)+1;
      if(index+1<route.length)paintTree(index+1);
      else toFarm(false);
    },"skill-confirm");
  }
  function toFarm(inFarm){
    prep("testPlant");
    if(!inFarm){
      const panel=api.panel(W.skills);
      api.add(panel,"p","",W.plantName+" ✓ · "+W.feedName+" ✓");
      api.action(panel,W.back,()=>practice("testPlant"),"skill-return-farm");
    }else practice("testPlant");
  }
  function practice(key,open=false){
    prep(key);
    const scene=api.scene();
    const usePlant=key==="testPlant";
    api.object(scene,{asset:"house-upgrades/stage-01.webp",label:W.back,x:25,y:4,w:26});
    const bed=api.object(scene,{id:"skill-practice-bed",asset:"crops/bed-raised.webp",label:planted?W.growing:W.bed,
      x:15,y:60,w:28,action:usePlant&&!open&&!planted?()=>practice(key,true):undefined});
    if(planted)api.img(bed,"field-crops/sprout.webp","farm-practice-skill-sprout");
    api.object(scene,{id:"skill-practice-coop",asset:"farm-poultry/coop.webp",label:fed?W.fed:W.coop,
      x:52,y:35,w:35,action:!usePlant&&!open&&!fed?()=>practice(key,true):undefined});
    if(open){
      const sheet=api.sheet(scene,usePlant?W.bed:W.coop);
      api.img(sheet,usePlant?image.plant:image.feed,"sheet-art");
      api.add(sheet,"p","",usePlant?W.carrot:W.feedStock);
      api.action(sheet,usePlant?W.sow:W.give,()=>{
        if(usePlant&&seeds>0&&owned.plant){seeds--;planted=true;practice("testFeed");}
        else if(!usePlant&&feed>0&&owned.feed){feed--;fed=true;practice("testFeed");}
      },usePlant?"skill-sow-direct":"skill-feed-direct");
    }
    if(fed){
      const sheet=api.sheet(scene,W.fed);
      api.img(sheet,"farm-poultry/hen.webp","sheet-art");
      api.action(sheet,W.end,()=>api.finish(W.done,W.summary),"skill-practice-done");
    }
    api.dock({});
  }
  paintStart("enter");
};
