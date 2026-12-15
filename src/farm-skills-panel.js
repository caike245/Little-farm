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
      stats:["{n} espaço(s) a mais","{n}% de redução","{n}% mais curto","+{n}% em moedas","+{n}% de XP","+{n} p.p. de chance","+{n}% de chance","Sem Match-3","+{n}% de produção","+{n} itens por pilha","+{n} lã por ovelha","+{n} espaço(s) no guarda-roupa"],
      bag:["Inventário","Espaço no inventário","Começa com 1 espaço extra por nó. Os bônus fracionários se somam; só o total inteiro vira espaço disponível."],
      directPlant:["Plantio","Plantio sem Match-3","Planta direto as culturas de colheita única, como cenoura e árvore para madeira. O plantio consome sementes normalmente."],
      directFeed:["Alimentar","Alimentação direta","Alimenta o galinheiro ou o curral sem Match-3. Continua gastando uma ração ou um feno por ciclo. O minijogo de coleta não muda."],
      directWormStart:["Criação direta","Iniciar criação de minhocas sem Match-3","Coloque o alimento no criadouro e comece a digestão sem jogar Match-3. Continua gastando o alimento e aguardando o tempo de digestão."],
      directWormCollect:["Coleta direta","Recolher minhocas sem Match-3","Recolha direto as minhocas que já ficaram prontas no criadouro, desde que haja espaço no inventário."],
      wormTime:["Digestão","Digestão mais rápida","Reduz em 1% o tempo de digestão no criadouro por nó. Cada melhoria no nó soma 0,5 ponto percentual."],
      extraWool:["Mais lã","Mais lã por ovelha","Começa com uma lã extra por ovelha. Cada melhoria no nó soma 0,1 unidade ao bônus."],
      woolTime:["Lã mais rápida","Lã mais rápida","Começa reduzindo em 1% o tempo de produção de lã. Cada melhoria no nó soma 0,2 ponto percentual."],
      threadTime:["Fiação rápida","Fiação mais rápida","Começa reduzindo em 1% o tempo de produção de linha no tear. Cada melhoria no nó soma 0,2 ponto percentual."],
      threadDouble:["Linha em dobro","Chance de produzir linha em dobro","Começa com 1% de chance de dobrar a quantidade de linha produzida. Cada melhoria no nó soma 0,1 ponto percentual."],
      wardrobeSlots:["Guarda-roupa","Mais espaço no guarda-roupa","Ganha um espaço extra no guarda-roupa por nível deste nó. Não aumenta o inventário comum."],
      sewingTime:["Costura rápida","Costura mais rápida","Começa reduzindo em 1% o tempo de costura. Cada melhoria no nó soma 0,5 ponto percentual."],
      sewingThreadSave:["Poupar linha","Chance de poupar linha na costura","Começa com 1% de chance de poupar linha ao costurar. Cada melhoria no nó soma 0,1 ponto percentual."],
      bedCooldown:["Descanso","Descansar com mais frequência","Começa reduzindo em 1% o tempo de espera para voltar a usar a cama. Cada melhoria soma 0,2 ponto percentual."],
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
      stats:["{n} extra slot(s)","{n}% reduction","{n}% less time","+{n}% coins","+{n}% XP","+{n} pp chance","+{n}% chance","No Match-3","+{n}% output","+{n} items per stack","+{n} wool per sheep","+{n} wardrobe slot(s)"],
      bag:["Inventory","Inventory space","Each node starts at one extra slot. Fractional bonuses add up; only whole slots become usable."],
      directPlant:["Sowing","Plant without Match-3","Sow single-harvest crops like carrots and lumber trees directly. Planting still uses seeds."],
      directFeed:["Feeding","Direct feeding","Feed the coop or barn without Match-3. Each cycle still costs one feed or hay. Collection still uses Match-3."],
      directWormStart:["Direct breeding","Start breeding worms without Match-3","Add food to the worm farm and start digestion without playing Match-3. You still spend the food and wait for digestion."],
      directWormCollect:["Direct collection","Collect worms without Match-3","Collect worms that are ready in the worm farm without Match-3, as long as you have room in your inventory."],
      wormTime:["Digestion","Faster digestion","Reduces worm farm digestion time by 1% per node. Each upgrade adds 0.5 percentage points."],
      extraWool:["More wool","More wool per sheep","Starts with one extra wool per sheep. Each upgrade adds 0.1 unit to the bonus."],
      woolTime:["Faster wool","Faster wool production","Starts with a 1% wool time reduction. Each upgrade adds 0.2 percentage points."],
      threadTime:["Fast spinning","Faster spinning","Starts with a 1% reduction in thread production time at the loom. Each upgrade adds 0.2 percentage points."],
      threadDouble:["Double thread","Chance to make double thread","Starts with a 1% chance to double thread output. Each upgrade adds 0.1 percentage points."],
      wardrobeSlots:["Wardrobe","More wardrobe space","Gain one extra wardrobe slot per level of this node. Does not change the regular inventory."],
      sewingTime:["Fast sewing","Faster sewing","Starts with a 1% sewing time reduction. Each upgrade adds 0.5 percentage points."],
      sewingThreadSave:["Save thread","Chance to save thread when sewing","Starts with a 1% chance to save thread when sewing. Each upgrade adds 0.1 percentage points."],
      bedCooldown:["Rest","Rest more often","Starts by reducing the wait before using the bed again by 1%. Each upgrade adds 0.2 percentage points."],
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
      stats:["额外 {n} 格","减少 {n}%","缩短 {n}%","+{n}% 金币","+{n}% 经验","+{n} 个百分点","+{n}% 概率","无需三消","+{n}% 产量","每叠额外 {n} 件","每只羊额外 {n} 份羊毛","衣柜额外 {n} 格"],
      bag:["背包","背包空间","每个节点初始增加一格。小数加成可累计，凑满一格后才可使用。"],
      directPlant:["直接播种","无需三消即可种植","胡萝卜、木材树等单次收获作物可以直接播种，仍然消耗种子。"],
      directFeed:["直接喂养","直接喂养","喂养鸡舍或牛棚无需三消。每个周期仍消耗一份饲料或干草，收集方式不变。"],
      directWormStart:["直接投喂","无需三消即可开始养蚯蚓","直接向蚯蚓养殖箱投喂并开始消化。仍会消耗食物，也需要等待消化完成。"],
      directWormCollect:["直接收取","无需三消即可收取蚯蚓","背包有空间时，可以直接收取蚯蚓养殖箱里已准备好的蚯蚓。"],
      wormTime:["消化","加快消化","每个节点将蚯蚓养殖箱的消化时间缩短 1%。每次升级增加 0.5 个百分点。"],
      extraWool:["更多羊毛","每只羊产更多羊毛","每只羊初始额外产出 1 份羊毛，每次升级增加 0.1 份。"],
      woolTime:["加快产毛","更快获得羊毛","初始缩短羊毛生产时间 1%，每次升级增加 0.2 个百分点。"],
      threadTime:["加快纺线","更快纺线","初始缩短织机纺线时间 1%，每次升级增加 0.2 个百分点。"],
      threadDouble:["双倍线","有概率纺出双倍线","初始有 1% 概率获得双倍线，每次升级增加 0.1 个百分点。"],
      wardrobeSlots:["衣柜","更大的衣柜容量","此节点每升一级增加一个衣柜格，不影响常用背包。"],
      sewingTime:["加快缝纫","更快缝纫","初始缩短缝纫时间 1%，每次升级增加 0.5 个百分点。"],
      sewingThreadSave:["节省缝线","缝纫时有概率节省线","缝纫时初始有 1% 概率节省线，每次升级增加 0.1 个百分点。"],
      bedCooldown:["休息","更频繁地休息","初始缩短再次使用床的等待时间 1%，每次升级增加 0.2 个百分点。"],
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
  words.es={
    title:"Habilidades",
    close:"Cerrar habilidades",
    intro:"Arrastra el mapa y toca un cuadro. Solo se muestra el siguiente paso de cada ruta.",
    board:"Árbol de habilidades",
    center:"Volver al inicio",
    bonuses:"Bonificaciones activas",
    empty:"Aún no has comprado habilidades.",
    available:"Nodo disponible",
    purchased:"Nodo adquirido",
    nodeStatus:"Este nodo",
    balance:"Tus monedas",
    current:"Actual",
    next:"Siguiente",
    level:"Nv.",
    owned:"Activo",
    unowned:"No adquirido",
    limit:"Nivel máximo",
    buy:"Comprar por",
    confirm:"Confirmar compra",
    cancel:"Cancelar",
    missing:"Te faltan {n} monedas.",
    success:"Habilidad comprada.",
    upgrade:"Mejorar por",
    confirmUpgrade:"Confirmar mejora",
    upgraded:"Nodo mejorado.",
    changed:"No se completó la compra. Revisa tu saldo y vuelve a intentarlo.",
    stats:["{n} espacio(s) extra","{n}% de reducción","{n}% menos tiempo","+{n}% de monedas","+{n}% de XP","+{n} puntos porcentuales","+{n}% de probabilidad","Sin Combina 3","+{n}% de producción","+{n} objetos por pila","+{n} de lana por oveja","+{n} espacio(s) en el armario"],
    bag:["Inventario","Espacio en el inventario","Cada nodo empieza con un espacio extra. Las fracciones se acumulan hasta completar un espacio."],
    directPlant:["Siembra","Siembra sin Combina 3","Siembra directamente cultivos de una sola cosecha, como zanahorias y árboles para madera. Las semillas se gastan igual."],
    directFeed:["Alimentación","Alimentación directa","Alimenta el gallinero o el establo sin Combina 3. Cada ciclo sigue usando una ración o una unidad de heno. Para recoger, todavía hay que jugar."],
    directWormStart:["Cría directa","Iniciar la cría de lombrices sin Combina 3","Pon la comida en el criadero para iniciar la digestión sin jugar. Todavía gastas la comida y debes esperar a que termine."],
    directWormCollect:["Recogida directa","Recoger lombrices sin Combina 3","Recoge directamente las lombrices que ya estén listas si hay espacio en el inventario."],
    wormTime:["Digestión","Digestión más rápida","Reduce un 1% el tiempo de digestión del criadero por nodo. Cada mejora añade 0,5 puntos porcentuales."],
    extraWool:["Más lana","Más lana por oveja","Empieza con una unidad extra de lana por oveja. Cada mejora aumenta la bonificación en 0,1 unidades."],
    woolTime:["Lana más rápida","Producción de lana más rápida","Empieza con una reducción del 1% en el tiempo de producción de lana. Cada mejora añade 0,2 puntos porcentuales."],
    threadTime:["Hilado rápido","Acelerar el hilado","Empieza con una reducción del 1% en el tiempo de producción de hilo en el telar. Cada mejora añade 0,2 puntos porcentuales."],
    threadDouble:["Hilo doble","Probabilidad de producir el doble de hilo","Empieza con un 1% de probabilidad de duplicar el hilo producido. Cada mejora añade 0,1 puntos porcentuales."],
    wardrobeSlots:["Armario","Más espacio en el armario","Gana un espacio extra en el armario por cada nivel de este nodo. No amplía el inventario común."],
    sewingTime:["Costura rápida","Acelerar la costura","Empieza con una reducción del 1% en el tiempo de costura. Cada mejora añade 0,5 puntos porcentuales."],
    sewingThreadSave:["Ahorrar hilo","Probabilidad de ahorrar hilo al coser","Empieza con un 1% de probabilidad de ahorrar hilo al coser. Cada mejora añade 0,1 puntos porcentuales."],
    bedCooldown:["Descanso","Descansa con más frecuencia","Empieza con una reducción del 1% en la espera para volver a usar la cama. Cada mejora añade 0,2 puntos porcentuales."],
    climate:["Clima","Protección contra el clima","Reduce las pérdidas y los retrasos que causa el mal tiempo. La bonificación de la lluvia no cambia."],
    itemTime:["Producción","Producción más rápida","Acorta el crecimiento de los cultivos, la producción de huevos y leche y la incubación."],
    sale:["Ventas","Más monedas por venta","Gana más monedas al vender objetos del inventario. Las fracciones se guardan para próximas ventas."],
    xp:["XP","Más experiencia","Gana más XP con cada recompensa de experiencia. Las fracciones se guardan para la próxima recompensa."],
    gold:["Dorados","Más objetos dorados","Aumenta la probabilidad de que cada unidad que produzcas sea dorada. No cambia la probabilidad de que nazca un pollito dorado."],
    cookTime:["Cocina","Preparación más rápida","Acorta el tiempo de preparación de platos en la fogata y en la estufa."],
    spareIngredient:["Ahorro","Ahorrar un ingrediente","Probabilidad de ahorrar una unidad de ingrediente por porción. No ahorra la madera usada como combustible."],
    extraCrop:["Cosecha","Cosecha extra","Probabilidad de obtener una unidad extra cada vez que cosechas un cultivo."],
    extraDish:["Platos","Porción extra","Probabilidad de preparar una porción extra sin gastar más ingredientes."],
    extraEgg:["Huevos","Huevo extra","Probabilidad de que cada gallina ponga un huevo extra al completar el ciclo."],
    extraMilk:["Leche","Leche extra","Probabilidad de recoger un cubo extra de leche por vaca."],
    millYield:["Molino","Mayor rendimiento del molino","Produce más pienso, harina y azúcar sin gastar ingredientes extra. Las fracciones se acumulan hasta obtener un saco adicional."],
    stackSize:["Pilas","Pilas más grandes","Aumenta el límite de los objetos apilables en el inventario. Empieza con +5 por nodo y llega a +15 en el nivel 10. Cada animal sigue ocupando un espacio."],
    fishSale:["Pescado","Más monedas por pescado","Gana un 1% más vendiendo peces normales o dorados. Cada mejora añade 0,5 puntos porcentuales. Las fracciones se acumulan entre ventas."],
    fishBaitLoss:["Cebo al perder","Conservar el cebo al perder","Empieza con un 1% de probabilidad de conservar la lombriz si pierdes al pescar. Cada mejora añade 1 punto porcentual."],
    fishBaitWin:["Cebo al ganar","Conservar el cebo al ganar","Empieza con un 1% de probabilidad de conservar la lombriz al atrapar un pez. Cada mejora añade 0,2 puntos porcentuales."]
  };
  words.ja={
    title:"スキル",
    close:"スキルを閉じる",
    intro:"マップをドラッグしてマスをタップします。各ルートの次のマスだけが表示されます。",
    board:"スキルツリー",
    center:"開始地点に戻る",
    bonuses:"有効なボーナス",
    empty:"まだスキルを購入していません。",
    available:"購入できるノード",
    purchased:"購入済みのノード",
    nodeStatus:"このノード",
    balance:"所持コイン",
    current:"現在",
    next:"次のレベル",
    level:"Lv.",
    owned:"有効",
    unowned:"未購入",
    limit:"最高レベル",
    buy:"購入：",
    confirm:"購入を確定",
    cancel:"キャンセル",
    missing:"あと {n} コイン必要です。",
    success:"スキルを購入しました。",
    upgrade:"強化：",
    confirmUpgrade:"強化を確定",
    upgraded:"ノードを強化しました。",
    changed:"購入できませんでした。所持コインを確認してもう一度お試しください。",
    stats:["枠が {n} 個増加","{n}% 減少","時間が {n}% 短縮","コイン +{n}%","XP +{n}%","確率 +{n} ポイント","確率 +{n}%","マッチ3不要","生産量 +{n}%","1スタックあたり +{n} 個","羊1頭あたり羊毛 +{n} 個","クローゼット枠 +{n} 個"],
    bag:["持ち物","持ち物枠","ノードごとに最初は1枠増えます。端数は合算され、1枠分になると使えます。"],
    directPlant:["種まき","マッチ3なしで種まき","ニンジンや木材用の木など、一度だけ収穫する作物を直接植えられます。種は通常どおり消費します。"],
    directFeed:["えさやり","直接えさやり","マッチ3なしで鶏小屋や牛小屋の動物にえさをやれます。1サイクルにつき飼料または干し草を1つ消費します。回収にはマッチ3が必要です。"],
    directWormStart:["直接飼育","マッチ3なしでミミズの飼育を開始","飼育箱にえさを入れ、マッチ3なしで消化を始めます。えさは消費し、消化の待ち時間もあります。"],
    directWormCollect:["直接回収","マッチ3なしでミミズを回収","持ち物に空きがあれば、準備のできたミミズを飼育箱から直接回収できます。"],
    wormTime:["消化","消化時間の短縮","ノードごとにミミズの消化時間を1%短縮します。強化1回につき短縮率が0.5ポイント増えます。"],
    extraWool:["羊毛の増量","羊1頭あたりの羊毛を増量","最初は羊1頭につき羊毛が1つ増えます。強化1回につき増量分が0.1増えます。"],
    woolTime:["羊毛の時短","羊毛の生産を短縮","最初は羊毛の生産時間を1%短縮します。強化1回につき短縮率が0.2ポイント増えます。"],
    threadTime:["糸紡ぎの時短","糸の生産を短縮","最初は織り機で糸を作る時間を1%短縮します。強化1回につき短縮率が0.2ポイント増えます。"],
    threadDouble:["糸が2倍","糸の生産量が2倍になる確率","最初は1%の確率で糸の生産量が2倍になります。強化1回につき確率が0.1ポイント増えます。"],
    wardrobeSlots:["クローゼット","クローゼット枠を追加","このノードのレベルごとにクローゼットが1枠増えます。通常の持ち物枠は増えません。"],
    sewingTime:["裁縫の時短","裁縫時間を短縮","最初は裁縫時間を1%短縮します。強化1回につき短縮率が0.5ポイント増えます。"],
    sewingThreadSave:["糸の節約","裁縫で糸を節約する確率","最初は1%の確率で裁縫に使う糸を節約します。強化1回につき確率が0.1ポイント増えます。"],
    bedCooldown:["休憩","休憩できる頻度を上げる","最初はベッドを再度使うまでの時間を1%短縮します。強化1回につき短縮率が0.2ポイント増えます。"],
    climate:["天候","悪天候の被害を軽減","悪天候による生産量の減少や遅れを抑えます。雨のボーナスは変わりません。"],
    itemTime:["生産","生産時間の短縮","作物の成長、卵や牛乳の生産、孵化にかかる時間を短縮します。"],
    sale:["販売","売却で得るコインを増量","持ち物を売却するときのコインが増えます。ボーナスの端数は次の売却に持ち越されます。"],
    xp:["XP","経験値を増量","経験値を得るたびに獲得XPが増えます。ボーナスの端数は次回に持ち越されます。"],
    gold:["金色アイテム","金色アイテムの確率アップ","生産したアイテムが金色になる確率が上がります。金色のひよこの孵化率は変わりません。"],
    cookTime:["料理","調理時間の短縮","焚き火やコンロで料理を作る時間を短縮します。"],
    spareIngredient:["節約","食材を節約","料理1食分につき、食材を1つ節約できることがあります。燃料用の木材は対象外です。"],
    extraCrop:["収穫","追加収穫","作物を収穫するたびに、収穫物が1つ増えることがあります。"],
    extraDish:["料理の増量","1食分を追加","追加の食材を使わずに料理を1食分多く作れることがあります。"],
    extraEgg:["卵","卵を追加","鶏が産卵サイクルを終えたときに、卵を1つ多く産むことがあります。"],
    extraMilk:["牛乳","牛乳を追加","牛1頭から牛乳を1バケツ多く回収できることがあります。"],
    millYield:["風車小屋","風車小屋の生産量アップ","材料を追加せずに飼料、小麦粉、砂糖を多く作れます。ボーナスの端数は1袋になるまで累積します。"],
    stackSize:["スタック","スタック上限アップ","持ち物の重ねられるアイテムの上限を上げます。ノードごとに最初は+5、レベル10で+15。動物は引き続き1匹につき1枠を使います。"],
    fishSale:["魚","魚の売却で得るコインを増量","通常の魚や金色の魚を売ると、最初はコインが1%増えます。強化1回につき0.5ポイント増え、端数は次回に持ち越されます。"],
    fishBaitLoss:["釣り失敗時のえさ","釣りに失敗してもえさを残す","釣りに失敗したとき、最初は1%の確率でミミズが残ります。強化1回につき確率が1ポイント増えます。"],
    fishBaitWin:["釣り成功時のえさ","釣りに成功してもえさを残す","魚を釣ったとき、最初は1%の確率でミミズが残ります。強化1回につき確率が0.2ポイント増えます。"]
  };
  const art={
    extraWool:["assets/farm-painted/wool.webp",10],woolTime:["assets/farm-painted/sheep.webp",2],
    threadTime:["assets/farm-painted/loom.webp",2],threadDouble:["assets/farm-painted/thread-white.webp",6],
    wardrobeSlots:["assets/farm-interior/wardrobe.webp",11],sewingTime:["assets/farm-interior/sewing-machine.webp",2],
    sewingThreadSave:["assets/farm-painted/thread-white.webp",6],bedCooldown:["assets/farm-interior/ellie-bed.webp",2],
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
  let selected=null,rootKey=null,quote=null;
  const stopMapMotion=mountFarmSkillBoardPan(viewport,{host:dialog,active:()=>dialog.open,centerBoard,stepSize:CELL});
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
