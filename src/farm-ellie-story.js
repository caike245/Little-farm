/* Ellie is derived from farm progress only. Dialogue and exploration never write to saves. */
(function(root){
  "use strict";
  const COPY={
    "pt-BR":{
      open:"História da Ellie",dismiss:"Dispensar dica",close:"Fechar",eyebrow:"Diário da fazenda",next:"Próximo capítulo",prev:"Capítulo anterior",locked:"O próximo capítulo se abre com a fazenda.",chapter:"Capítulo {n} de {total}",wealth:"Ver ranking de moedas",
      intro:"Eu sou a Ellie! Vamos limpar o lixo inteiro? Toque em cada monte.",
      cleanup:"Ainda tem lixo na fazenda. Toque num monte para limpar.",
      seeds:"Tem canteiro livre! As sementes ficam em Loja → Sementes.",
      plant:"Tem canteiro livre! Toque na terra e escolha uma semente.",
      harvest:"Tem colheita pronta! Vamos colher antes de plantar mais?",
      batch:"Tem mais de uma colheita pronta! Dá para usar Colher tudo.",
      wood:"Uma árvore já cresceu! Podemos cortar e guardar a madeira.",
      eggs:"Ouvi as galinhas! Tem ovo esperando no galinheiro.",
      feed:"As galinhas estão com fome. Toque no galinheiro para dar ração.",
      noFeed:"As galinhas precisam de ração. Dá para fazer no moinho com milho.",
      milk:"Tem leite pronto! Vamos recolher no curral.",
      hay:"As vaquinhas esperam por feno. Abra o curral para alimentar o rebanho.",
      hatch:"Tem pintinho pronto para nascer! Olha na incubadora.",
      save:"Vamos vender o que sobrar e juntar moedas para reformar a cabana.",
      upgrade:"Já temos moedas para a próxima reforma! Toque na casa para ver.",
      bed:"Quer plantar mais? Na loja dá para comprar um novo canteiro.",
      dream:"Um dia quero ser a mais rica do país: 1º lugar no ranking de moedas!",
      home:"O telhado já não pinga. Você me ajudou a fazer desta casa um lar.",
      chapters:[
        ["Uma luz na floresta","Eu tinha dezesseis anos quando aceitei que meus pais não voltariam. Eles me deixaram na floresta com um casaco fino e a promessa de buscar lenha. Chamei por eles até minha voz falhar. Quando escureceu, segui um fio de luar e encontrei esta cabana. Havia lixo até a porta, mas pelo menos a chuva não caía em todos os cantos. Dormi com a vassoura ao lado. De manhã, decidi limpar o degrau: se eu podia fazer caber um pé ali, talvez um dia coubesse uma vida inteira."],
        ["A primeira semente","Debaixo de uma lata amassada, encontrei um punhado de sementes embrulhado num pano. A primeira coisa que plantei foi pensando no dia seguinte. Parece pouco, mas fazia tempo que eu não conseguia imaginar um amanhã. Agora, a cada colheita, separo o que preciso e vendo o que sobra. Quero que a primeira moeda da nossa reforma venha de algo que eu mesma ajudei a crescer."],
        ["Quando a chuva mudou de som","Na primeira reforma, usei as sobras de pano do telhado para remendar meu macacão e prendi o cabelo numa trança. Naquela noite choveu. Acordei procurando a bacia de sempre, mas o som vinha todo de fora. Sentei à mesa até amanhecer, só ouvindo. Foi a primeira vez que me senti em casa sem precisar dizer isso em voz alta."],
        ["Um lugar à mesa","Agora levanto cedo para ouvir o quintal acordar. Quando penteio minhas duas tranças, nem sempre reconheço a menina do casaco fino. Também não quero esquecê-la. Deixei uma cadeira a mais à mesa. Se um dia alguém chegar aqui com frio e sem saber para onde ir, quero poder dizer: senta, primeiro a gente come."],
        ["O livro de contas","Hoje amarrei uma fita no cabelo e fiz uma promessa diferente: vou chegar ao 1º lugar no ranking de moedas e ser a fazendeira mais rica do país. Não é para provar que eles deviam ter voltado. É para nunca mais medir o futuro pela lenha que cabe nas minhas mãos. Quando meu nome chegar ao topo, quero olhar pela janela e ainda ver o degrau que limpei primeiro. Você se lembra dele?"]
      ]
    },
    en:{
      open:"Ellie’s story",dismiss:"Dismiss hint",close:"Close",eyebrow:"Farm diary",next:"Next chapter",prev:"Previous chapter",locked:"The next chapter unlocks as the farm grows.",chapter:"Chapter {n} of {total}",wealth:"See the coin leaderboard",
      intro:"I’m Ellie! Shall we clear all this rubbish? Tap each pile.",cleanup:"There’s still rubbish on the farm. Tap a pile to clean it up.",seeds:"We have a free bed! Check Shop → Seeds.",plant:"There’s an empty bed! Tap the soil and pick a seed.",harvest:"A crop is ready! Shall we harvest before planting more?",batch:"Several crops are ready! You can use Harvest all.",wood:"A tree has grown! We can cut it and save the wood.",eggs:"I heard the hens! Eggs are waiting in the coop.",feed:"The hens are hungry. Open the coop to give them feed.",noFeed:"The hens need feed. The mill can make it from corn.",milk:"Milk is ready! Let’s collect it at the barn.",hay:"The cows are waiting for hay. Feed them at the barn.",hatch:"A chick is ready to hatch! Check the incubator.",save:"Let’s sell what we can spare and save for the cabin repairs.",upgrade:"We have enough coins for the next renovation! Tap the house to see.",bed:"Want to plant more? You can buy another bed at the shop.",dream:"Someday I’ll be the richest farmer in the country. Number one on the coin leaderboard!",home:"The roof doesn’t leak anymore. You helped make this place a home.",
      chapters:[
        ["A light in the woods","I was sixteen when I accepted that my parents weren’t coming back. They left me in the woods in a thin coat, saying they’d fetch firewood. I called until my voice gave out. After dark I followed a strip of moonlight and found this cabin. Rubbish blocked the door, but the rain didn’t reach every corner. I slept beside a broom. In the morning I cleared the doorstep. If I could make room for one foot, maybe one day there’d be room for a whole life."],
        ["The first seed","Under a dented tin I found a handful of seeds wrapped in cloth. The first thing I planted was for tomorrow. It sounds small, but I hadn’t been able to picture a tomorrow in quite a while. Now I keep what we need and sell what we can spare. I want the first coin for our repairs to come from something I helped grow."],
        ["When rain sounded different","After the first repairs, I patched my overalls with leftover cloth and tied my hair in a braid. It rained that night. I woke and reached for the usual basin, but all the noise was outside. I sat at the table until dawn and just listened. For the first time I felt at home without having to say it out loud."],
        ["A place at the table","I get up early now to hear the yard wake. When I fix my two braids, I hardly recognize the girl in the thin coat. But I don’t want to forget her. I put an extra chair at the table. If somebody ever shows up cold, with nowhere to go, I want to say: sit down, we eat first."],
        ["The ledger","Today I tied a ribbon in my hair and made a new promise. I’ll reach the top of the coin leaderboard and become the richest farmer in the country. Not to prove my parents should’ve come back. I never want to measure the future in how much firewood I can carry again. When my name gets to the top, I want to look out the window and still see the doorstep we cleared. Do you remember it?"]
      ]
    },
    zh:{
      open:"艾莉的故事",dismiss:"关闭提示",close:"关闭",eyebrow:"农场日记",next:"下一章",prev:"上一章",locked:"随着农场发展解锁下一章。",chapter:"第 {n} 章，共 {total} 章",wealth:"查看金币排行榜",
      intro:"我叫艾莉！先把垃圾清理干净吧，点一下每堆垃圾。",cleanup:"农场里还有杂物，点一下就能开始清理。",seeds:"有空菜地！去商店的种子页看看吧。",plant:"有空菜地！点一下土地，选一颗种子。",harvest:"作物成熟啦！要不要先收获再播种？",batch:"好几块地都熟了！可以一次全部收获。",wood:"有棵树长好了！可以砍下它，留下木材。",eggs:"我听见母鸡叫了！鸡舍里有蛋等着收。",feed:"母鸡饿了。打开鸡舍喂些饲料吧。",noFeed:"母鸡需要饲料。磨坊可以用玉米制作饲料。",milk:"牛奶准备好了！去牛栏收取吧。",hay:"奶牛在等干草呢，去牛栏喂它们吧。",hatch:"小鸡快出壳了！去看看孵化器。",save:"把多余的东西卖掉，攒钱修木屋吧。",upgrade:"金币够下一次翻修了！点房子看看吧。",bed:"想多种一些？可以去商店买新菜地。",dream:"总有一天，我要成为全国最富有的农场主，登上金币榜第一名！",home:"屋顶不漏雨了。谢谢你帮我把这里变成了家。",
      chapters:[
        ["森林里的微光","十六岁那年，我终于明白爸妈不会回来了。他们把穿着薄外套的我留在森林，说要去找柴。我喊到声音沙哑。天黑后，我循着月光找到了这间木屋。垃圾挡住了门，好在屋里还有不漏雨的角落。我抱着扫帚睡了一夜。清晨，我扫干净了门前的台阶。这里先容得下一只脚，也许有一天能容下我的一生。"],
        ["第一颗种子","我在压扁的铁罐下找到一把用布包好的种子。第一次播种时，我想到了明天。听着很普通，可我已经很久不敢想明天了。以后每次收获，我们留下需要的，再卖掉多余的。我希望修屋子的第一枚金币，来自我们亲手种出的作物。"],
        ["不一样的雨声","第一次翻修后，我用剩下的布补了背带裤，给头发编了一条辫子。那夜下雨了。我醒来伸手找接雨的盆，却发现雨声都在屋外。我坐在桌前听到天亮。第一次，我不用说出口，也知道这里是家。"],
        ["桌边的一把椅子","现在我早起听院子醒来。梳好两条辫子时，我有时认不出那个穿薄外套的女孩，却不想忘记她。我在桌旁多留了把椅子。如果有一天有人又冷又累，走到这里却无处可去，我想说：坐下吧，先吃饭。"],
        ["账本","今天，我在发间系上丝带，许下一个新的愿望：成为全国最富有的农场主，登上金币排行榜第一名。不是为了证明谁当初不该离开。只是我再也不想用手上抱得动的柴来衡量未来。等我的名字登顶时，我还想隔着窗看到最初扫干净的那级台阶。你还记得吗？"]
      ]
    },
    es: {
      "open": "Historia de Ellie",
      "dismiss": "Ocultar consejo",
      "close": "Cerrar",
      "eyebrow": "Diario de la granja",
      "next": "Capítulo siguiente",
      "prev": "Capítulo anterior",
      "locked": "El próximo capítulo se desbloquea a medida que crece la granja.",
      "chapter": "Capítulo {n} de {total}",
      "wealth": "Ver la clasificación de monedas",
      "intro": "¡Soy Ellie! ¿Limpiamos toda esta basura? Toca cada montón.",
      "cleanup": "Todavía queda basura en la granja. Toca un montón para retirarlo.",
      "seeds": "¡Hay un bancal libre! Encontrarás semillas en Tienda → Semillas.",
      "plant": "¡Hay un bancal libre! Toca la tierra y elige una semilla.",
      "harvest": "¡Hay una cosecha lista! ¿La recogemos antes de sembrar más?",
      "batch": "¡Hay varias cosechas listas! Puedes usar Cosechar todo.",
      "wood": "¡Ya creció un árbol! Podemos talarlo y guardar la madera.",
      "eggs": "¡Oí a las gallinas! Hay huevos en el gallinero.",
      "feed": "Las gallinas tienen hambre. Toca el gallinero para darles pienso.",
      "noFeed": "A las gallinas les falta pienso. Podemos hacerlo con maíz en el molino.",
      "milk": "¡Ya hay leche! Vamos a recogerla al establo.",
      "hay": "Las vacas esperan su heno. Abre el establo para alimentarlas.",
      "hatch": "¡Hay un pollito a punto de salir! Mira en la incubadora.",
      "save": "Vendamos lo que sobre y ahorremos para arreglar la cabaña.",
      "upgrade": "¡Ya nos alcanzan las monedas para la próxima reforma! Toca la casa para verla.",
      "bed": "¿Quieres sembrar más? En la tienda puedes comprar otro bancal.",
      "dream": "¡Algún día seré la granjera más rica del país y estaré en el primer puesto de la clasificación de monedas!",
      "home": "Ya no hay goteras. Me ayudaste a convertir esta casa en un hogar.",
      "chapters": [
        [
          "Una luz en el bosque",
          "Tenía dieciséis años cuando acepté que mis padres no volverían. Me dejaron en el bosque con un abrigo fino y la promesa de ir a buscar leña. Los llamé hasta quedarme sin voz. Cuando oscureció, seguí un hilo de luz de luna y encontré esta cabaña. La basura llegaba hasta la puerta, pero al menos había rincones donde no entraba la lluvia. Dormí con la escoba al lado. Por la mañana decidí limpiar el escalón: si podía hacer sitio para un pie, quizá algún día cabría aquí una vida entera."
        ],
        [
          "La primera semilla",
          "Debajo de una lata abollada encontré un puñado de semillas envuelto en un trapo. Sembré por primera vez pensando en el día siguiente. Parece poca cosa, pero hacía mucho que no podía imaginar un mañana. Ahora, en cada cosecha, guardo lo que nos hace falta y vendo el resto. Quiero que la primera moneda para la reforma salga de algo que yo haya ayudado a crecer."
        ],
        [
          "Cuando la lluvia empezó a sonar distinto",
          "Con la tela que sobró de la primera reparación del tejado, remendé mi peto y me hice una trenza. Esa noche llovió. Me desperté buscando la palangana de siempre, pero el ruido venía de fuera. Me senté a la mesa hasta el amanecer, solo para escuchar. Por primera vez me sentí en casa sin tener que decirlo en voz alta."
        ],
        [
          "Un sitio en la mesa",
          "Ahora me levanto temprano para oír cómo despierta el patio. Al hacerme las dos trenzas, a veces no reconozco a la niña del abrigo fino. Tampoco quiero olvidarla. Dejé una silla más en la mesa. Si algún día llega alguien con frío y sin saber adónde ir, quiero poder decirle: siéntate, primero comemos."
        ],
        [
          "El libro de cuentas",
          "Hoy me até un lazo en el pelo y me hice una promesa distinta: llegar al primer puesto de la clasificación de monedas y ser la granjera más rica del país. No para demostrar que mis padres debieron volver. Es porque ya no quiero medir el futuro por la leña que me cabe en las manos. Cuando mi nombre llegue arriba del todo, quiero mirar por la ventana y seguir viendo el primer escalón que limpié. ¿Te acuerdas?"
        ]
      ]
    },
    ja: {
      "open": "エリーの物語",
      "dismiss": "ヒントを閉じる",
      "close": "閉じる",
      "eyebrow": "農場日記",
      "next": "次の章",
      "prev": "前の章",
      "locked": "農場を発展させると次の章が読めます。",
      "chapter": "第{n}章（全{total}章）",
      "wealth": "コインランキングを見る",
      "intro": "私はエリー！ まずはゴミを片づけよう。ゴミの山を一つずつタップしてね。",
      "cleanup": "農場にまだゴミが残ってるよ。ゴミの山をタップして片づけよう。",
      "seeds": "空いてる畑があるよ！ 種はショップの「種」から買えるよ。",
      "plant": "空いてる畑があるよ！ 土をタップして、植える種を選ぼう。",
      "harvest": "作物が実ったよ！ 次の種をまく前に収穫しようか？",
      "batch": "収穫できる作物がいくつかあるよ！「一括収穫」が使えるよ。",
      "wood": "木が育ったよ！ 切って木材を取っておこう。",
      "eggs": "ニワトリの声がしたよ！ 鶏小屋に卵があるみたい。",
      "feed": "ニワトリがおなかをすかせてるよ。鶏小屋をタップしてエサをあげよう。",
      "noFeed": "ニワトリのエサが足りないね。トウモロコシを風車小屋で加工すれば作れるよ。",
      "milk": "牛乳ができたよ！ 牛舎に取りに行こう。",
      "hay": "牛たちがおなかをすかせてるよ。牛舎を開いて干し草をあげよう。",
      "hatch": "ヒヨコがもうすぐかえるよ！ ふ卵器を見てみよう。",
      "save": "余ったものを売って、小屋の修理に使うコインを貯めよう。",
      "upgrade": "次の改装に必要なコインが貯まったよ！ 家をタップして確かめてみて。",
      "bed": "もっと作物を育てたい？ ショップで畑を増やせるよ。",
      "dream": "いつかこの国で一番のお金持ちの農場主になって、コインランキングで1位を取るんだ！",
      "home": "もう雨漏りしないね。ここが私の家になったのは、あなたのおかげだよ。",
      "chapters": [
        [
          "森の中の小さな光",
          "両親はもう戻ってこない。そう受け入れたのは、十六歳のときだった。二人は薪を取りに行くと言って、薄い上着を着た私を森に置いていった。声がかれるまで呼び続けた。日が暮れて、細い月明かりをたどると、この小屋に行き着いた。戸口までゴミだらけだったけど、雨のしのげる場所もあった。ほうきをそばに置いて眠った。朝になって、まず玄関の段を掃いた。片足分の場所を作れたなら、いつかここで暮らしていけるかもしれない。"
        ],
        [
          "はじめての種",
          "へこんだ缶の下から、布に包まれたひと握りの種が出てきた。はじめて種をまいたとき、明日のことを考えた。それだけのことだけど、明日を思い描けたのは久しぶりだった。今は収穫するたび、必要な分を残して余りを売る。小屋を直すための最初の一枚は、自分の手で育てたものから得たい。"
        ],
        [
          "雨音が変わった夜",
          "はじめて屋根を直したとき、余った布で作業着をつくろい、髪を三つ編みにした。その夜、雨が降った。目を覚ましていつものたらいを探したけど、雨音は全部、外から聞こえていた。夜が明けるまで、テーブルに座ってただ耳を澄ませた。何も言わなくても、ここは私の家なんだと、初めて思えた。"
        ],
        [
          "テーブルにもう一脚",
          "今は早起きして、庭が目を覚ます音を聞いている。髪を二つに編みながら、薄い上着を着ていたあの子が自分だったなんて、信じられないことがある。でも、忘れたくはない。テーブルに椅子をもう一脚置いた。いつか寒さに震えて、行くあてもなくここに来る人がいたら、こう言いたい。座って。まずはごはんにしよう。"
        ],
        [
          "帳簿",
          "今日は髪にリボンを結んで、新しい誓いを立てた。コインランキングで1位になって、この国で一番裕福な農場主になる。両親に、戻ってくるべきだったと思わせたいからじゃない。腕に抱えられる薪の量で、もう自分の未来を測りたくないんだ。私の名前が一番上に載ったら、窓の外に、最初に掃いたあの玄関の段が見えるといいな。覚えてる？"
        ]
      ]
    }
  };
  const languageCopy=code=>COPY[code]||COPY["pt-BR"];
  const stage=(level=0)=>level>=7?3:level>=4?2:level>=1?1:0;
  const unlocked=(clean,level=0)=>clean?2+stage(level):1;
  function tips(f){
    if(!f.clean)return ["cleanup"];
    const list=[];
    if(f.harvest>0)list.push(f.harvest>1?"batch":"harvest");
    if(f.wood)list.push("wood");
    if(f.eggs)list.push("eggs");
    if(f.hungryHens)list.push(f.feed?"feed":"noFeed");
    if(f.milk)list.push("milk");
    if(f.hungryCows)list.push("hay");
    if(f.chicks)list.push("hatch");
    if(f.freeBeds)list.push(f.seeds?"plant":"seeds");
    if(f.canUpgrade)list.push("upgrade");
    if(!list.length&&!f.beds)list.push("bed");
    if(f.moreUpgrades&&!f.canUpgrade)list.push("save");
    if(list.length===0&&f.level>=1)list.push("home");
    list.push("dream");
    return list;
  }
  const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  function route(a,b,allowed){
    const n=Math.ceil(distance(a,b)/.025);
    for(let i=0;i<=n;i++){
      const t=n?i/n:0;
      if(!allowed(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t))return false;
    }
    return true;
  }
  function findDrySpot(anchor,allowed){
    for(const r of [.72,1,1.4,1.8,2.25,2.8,3.5,4.3,5.2,6.3,8])
      for(let i=0;i<16;i++){
        const t=Math.PI/2+i*Math.PI/8,p={x:anchor.x+Math.cos(t)*r,y:anchor.y+Math.sin(t)*r};
        if(allowed(p.x,p.y))return p;
      }
    return null;
  }
  function nextStep(point,anchor,allowed,random=Math.random,previous=null){
    for(let i=0;i<28;i++){
      const angle=random()*Math.PI*2,r=.48+random()*.92;
      const p={x:point.x+Math.cos(angle)*r,y:point.y+Math.sin(angle)*r};
      if(previous){
        const dx=point.x-previous.x,dy=point.y-previous.y;
        const cosine=(dx*(p.x-point.x)+dy*(p.y-point.y))/(Math.hypot(dx,dy)*r);
        if(cosine<.12)continue; // Don't bounce back on the same track.
      }
      if(distance(p,anchor)<=4.1&&route(point,p,allowed))return p;
    }
    return null;
  }
  const lerp=(a,b,t)=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t});
  function buildWalk(point,anchor,allowed,random=Math.random){
    const way=[point];
    for(let j=0;j<3;j++){
      const candidate=nextStep(way.at(-1),anchor,allowed,random,way.at(-2));
      if(!candidate)break;
      way.push(candidate);
    }
    if(way.length<2)return null;
    return roundedWalk(way,allowed);
  }
  function roundedWalk(way,allowed){
    const samples=[way[0]];
    for(let i=1;i<way.length-1;i++){
      const a=way[i-1],corner=way[i],b=way[i+1];
      const entry=lerp(a,corner,.69),exit=lerp(corner,b,.31);
      const arc=[entry];
      for(let j=1;j<=8;j++){
        const t=j/8;arc.push(lerp(lerp(entry,corner,t),lerp(corner,exit,t),t));
      }
      let last=samples.at(-1);
      if(arc.every(p=>{const ok=route(last,p,allowed);last=p;return ok;})&&route(last,b,allowed))samples.push(...arc);
      else samples.push(corner);
    }
    samples.push(way.at(-1));
    const distances=[0];
    for(let i=1;i<samples.length;i++)distances.push(distances.at(-1)+distance(samples[i-1],samples[i]));
    return {samples,distances,total:distances.at(-1)};
  }
  function campfirePath(start,fire,allowed){
    const cx=fire.x+fire.w/2,cy=fire.y+fire.h/2;
    const destinations=[];
    for(const p of [.20,.37]){
      const left=fire.x-p,right=fire.x+fire.w+p,top=fire.y-p,bottom=fire.y+fire.h+p;
      destinations.push({x:cx,y:bottom},{x:left,y:cy},{x:right,y:cy},{x:cx,y:top},
        {x:left,y:bottom},{x:right,y:bottom},{x:left,y:top},{x:right,y:top});
    }
    return walkToGoals(start,destinations,allowed);
  }
  function walkToGoals(start,destinations,allowed){
    const goals=destinations.filter(({x,y})=>allowed(x,y)).sort((a,b)=>distance(start,a)-distance(start,b));
    if(!goals.length||!allowed(start.x,start.y))return null;
    for(const goal of goals)if(route(start,goal,allowed))return roundedWalk([start,goal],allowed);
    // Fast direct paths are common. On crowded terrain, search a small graph of dry ground.
    const step=.36,dirs=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]];
    const estimate=node=>Math.min(...goals.map(g=>distance(g,node)));
    const memo=new Map(),canWalk=(x,y)=>{
      const key=x.toFixed(4)+","+y.toFixed(4);
      if(!memo.has(key))memo.set(key,allowed(x,y));
      return memo.get(key);
    };
    const origin={...start,col:0,row:0,g:0};
    const open=[{...origin,f:estimate(origin)}],seen=new Map([["0,0",0]]);
    for(let budget=0;open.length&&budget<1600;budget++){
      let index=0;
      for(let i=1;i<open.length;i++)if(open[i].f<open[index].f)index=i;
      const node=open.splice(index,1)[0];
      if(node.g>seen.get(node.col+","+node.row)+1e-6)continue;
      const goal=goals.find(g=>distance(g,node)<.57&&route(node,g,canWalk));
      if(goal){
        const points=[goal];
        for(let at=node;at;at=at.parent)points.push({x:at.x,y:at.y});
        points.reverse();
        const short=[points[0]];
        for(let j=0;j<points.length-1;){
          let next=Math.min(points.length-1,j+16);
          while(next>j+1&&!route(points[j],points[next],canWalk))next--;
          short.push(points[next]);j=next;
        }
        return roundedWalk(short,canWalk);
      }
      for(const [dx,dy] of dirs){
        const col=node.col+dx,row=node.row+dy,key=col+","+row;
        const x=start.x+col*step,y=start.y+row*step,g=node.g+step*Math.hypot(dx,dy);
        if((seen.get(key)??Infinity)<=g+1e-6||!canWalk(x,y)||!route(node,{x,y},canWalk))continue;
        const n={x,y,col,row,g,parent:node};n.f=g+estimate(n);
        seen.set(key,g);open.push(n);
      }
    }
    return null;
  }
  // The porch tread may be inside the house collision mask. Approach from
  // the front on dry ground, then animate the final short stair segment.
  function porchFeet(seat,allowed){
    const feet=[];
    for(const dy of [.16,.24,.34,.46,.62,.80,1.02,1.24,1.46]){
      for(const dx of [0,-.12,.12,-.27,.27,-.40,.40]){
        const point={x:seat.x+dx,y:seat.y+dy};
        if(allowed(point.x,point.y))feet.push(point);
      }
      if(feet.length)break;
    }
    return feet;
  }
  function onPorchSteps(point,seat){
    return Math.abs(point.x-seat.x)<=.40&&point.y>=seat.y-.04&&point.y<=seat.y+1.46;
  }
  function porchPath(start,seat,allowed,leaving=false,stairAllowed=()=>true){
    const feet=porchFeet(seat,(x,y)=>allowed(x,y)&&route({x,y},seat,stairAllowed));
    if(!feet.length)return null;
    if(leaving){
      const end=feet.find(foot=>route(start,foot,stairAllowed));
      return end?roundedWalk([start,end],stairAllowed):null;
    }
    if(!allowed(start.x,start.y)){
      // A menu can interrupt the last stair steps. Resume from that exact point.
      return onPorchSteps(start,seat)&&route(start,seat,stairAllowed)?roundedWalk([start,seat],stairAllowed):null;
    }
    const approach=walkToGoals(start,feet,allowed);
    if(!approach)return null;
    const end=approach.samples.at(-1);
    const total=approach.total+distance(end,seat);
    return {samples:[...approach.samples,seat],distances:[...approach.distances,total],total};
  }
  // Ease just the first and last fractions, with a steady pace through the path.
  function walkProgress(t){
    const ramp=.17;
    t=Math.max(0,Math.min(1,t));
    if(t<ramp)return t*t/(2*ramp*(1-ramp));
    if(t>1-ramp)return 1-walkProgress(1-t);
    return (t-ramp/2)/(1-ramp);
  }
  function walkPoint(walk,progress){
    const length=Math.max(0,Math.min(1,progress))*walk.total;
    let i=1;
    while(i<walk.distances.length-1&&walk.distances[i]<length)i++;
    const a=walk.distances[i-1],b=walk.distances[i];
    return lerp(walk.samples[i-1],walk.samples[i],b>a?(length-a)/(b-a):0);
  }
  const shelterWeather=kind=>kind==="rain"||kind==="snow";
  // Upper stair tread in each painted house image. The porch changes sides as the house grows.
  const PORCH_TREADS=[
    [.660,.858],[.654,.856],[.659,.858],[.656,.858],[.665,.858],[.665,.859],
    [.673,.858],[.699,.856],[.676,.856],[.592,.849],[.650,.847]
  ];
  function porchTread(level){
    const [x,y]=PORCH_TREADS[Math.min(10,Math.max(0,Math.trunc(Number(level)||0)))];
    return {x,y};
  }
  function claimIntroduction(storage,uid,{phase,phaseProgress,houseLevel}){
    if(!uid||phase!==1||phaseProgress>0||houseLevel>0)return false;
    const key="littleFarmEllieIntro:"+uid;
    try{
      if(storage.getItem(key)==="seen")return false;
      storage.setItem(key,"seen");
      return true;
    }catch(_){return false;} // No greeting if we cannot remember that it was shown.
  }
  const api=Object.freeze({languageCopy,stage,unlocked,tips,route,findDrySpot,nextStep,buildWalk,campfirePath,porchPath,walkProgress,walkPoint,shelterWeather,porchTread,claimIntroduction});
  if(typeof module!=="undefined"&&module.exports)module.exports=api;
  else root.FarmEllieStory=api;
})(globalThis);
