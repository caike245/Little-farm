/* A lesson loads a demo save; all of the buttons and rules it points at are the real game's. */
const chapters=[
 ["basic","cleanup","Primeiros passos","Getting started","初来乍到",[
  ["clean","Uma trilha até a porta","Toque no lixo perto da cabana e conclua a limpeza no Match-3. Combine três peças iguais; as que caem podem formar um combo.","A path to the door","Tap the debris near the cabin and finish the cleanup in Match-3. Match three of a kind; falling pieces can start a combo.","清出一条小路","点击小屋旁的垃圾并完成三消清理。三个相同棋子即可消除；落下的棋子还能形成连击。"],
  ["seed","Nossa primeira semente","Abra Loja → Sementes, compre cenoura e confirme. As moedas aqui são só de treino.","Our first seed","Open Shop → Seeds, buy carrots, and confirm. These coins are only for practice.","第一颗种子","打开商店 → 种子，购买胡萝卜种子并确认。这里的金币仅供练习。"],
  ["plant","Uma horta para chamar de nossa","Toque no canteiro vazio, escolha a semente e vença o Match-3 usando as metas de plantio no topo.","A garden of our own","Tap the empty bed, pick a seed, and beat the Match-3 using the planting goals shown at the top.","自己的菜园","点击空菜床，选一颗种子，按屏幕顶部的种植目标赢得三消。"],
  ["harvest","A primeira colheita","Quando estiver pronta, toque na cenoura e vença. No Match-3 da colheita, combinar três insetos faz perder a tentativa; a plantação fica para tentar de novo.","Our first harvest","When the carrot is ready, tap it and win. Matching three pests loses the round, but leaves your crop to try again.","第一次收获","胡萝卜成熟后点按并赢得三消。消除三只害虫会输掉本轮，但作物会保留，可以再试。"],
  ["inside","Vamos entrar?","Toque na casa e escolha Entrar na casa. As reformas melhoram o interior e aumentam o espaço no inventário.","Shall we go in?","Tap the house and choose Enter the house. Renovations improve the interior and give you more inventory space.","进屋看看","点击小屋并选择进入。翻修会改善室内环境并增加背包空间。"]
 ]],
 ["harvest","harvest","Colheita, clima e venda","Harvest, weather, and selling","收获、天气与出售",[
  ["weather","Olhe o tempo e o relógio","O clima aparece na fazenda e a hora fica em … → Hora da fazenda. Chuva ajuda a crescer, neve atrasa e reduz a produção, e ventania e calor também podem reduzir a colheita. Toque num canteiro imaturo para ver o tempo restante ou remover a planta.","Check weather and time","The farm shows the weather; More → Farm time shows the clock. Rain speeds growth, snow slows it and cuts yield, and wind and heat can also reduce yield. Tap a growing bed to see its timer or remove the crop.","查看天气与时间","农场会显示天气。在更多 → 农场时间查看时钟。下雨加速生长，下雪会减速并减产，大风和酷热也会减产。点按未成熟菜床可以查看时间或移除作物。"],
  ["batch","Colha mais de uma cultura","Toque em Colher tudo. Cada cultura tem a própria meta. Se só houver uma jogada segura de ferramentas, use-a para abrir novas chances: o tabuleiro não se rearranja só para mostrar a fruta certa.","Harvest more than one crop","Tap Harvest All. Each crop has its own goal. A safe tool match can open more moves; the board won’t reshuffle just to show the right crop.","一次收获多种作物","点按全部收获。每种作物有独立目标。若只有工具能安全消除，就靠它创造新机会；棋盘不会为了目标作物而重排。"],
  ["sell","Venda sem perder sementes","Abra Inventário → Vender itens. Toque num item para ajustar a quantidade na barra ou use Vender todas as colheitas. Confira o total antes de confirmar. Madeira não é vendida.","Sell without losing seeds","Open Inventory → Sell Items. Tap an item to choose an amount on the slider or select Sell All Crops. Check the total before confirming. Wood cannot be sold.","出售时保留种子","打开背包 → 出售物品，点按物品并拖动滑块选择数量，或出售全部作物。确认前查看合计。木材不能出售。"]
 ]],
 ["yard","house","Edição e expansão","Editing and expansion","装饰与扩建",[
  ["edit","Arrume o quintal","Segure um objeto para editar. Arraste-o para uma área livre; verde indica que cabe e vermelho indica colisão. Use a câmera para navegar sem mover objetos.","Arrange the yard","Hold an object to edit. Drag it to a free spot; green means it fits and red marks a collision. Use camera mode to move without moving objects.","整理院子","长按物体进入编辑。拖到空地，绿色表示可摆放，红色表示冲突。用镜头模式移动画面而不搬动物体。"],
  ["land","Abra espaço além da cerca","Toque no preço junto à cerca e confirme a expansão. Você pode expandir por vários lados; o próximo preço dobra e a câmera passa a alcançar a nova área.","Make room beyond the fence","Tap a price by the fence and confirm an expansion. You can expand in several directions; the next price doubles and the camera reaches the new land.","扩展围栏外的土地","点按围栏旁的价格并确认。可以向多个方向扩建；下一块地价格翻倍，镜头可进入新区。"]
 ]],
 ["cooking","cook","Fogueira, fogão e ouro","Cooking and gold","烹饪与黄金",[
  ["fire","Acenda a primeira fogueira","Na Loja → Construções, compre a fogueira com panela por 500 moedas. Abra a fogueira para ver receitas: verde indica que você tem os materiais.","Light the campfire","Under Shop → Buildings, buy the campfire for 500 coins. Open it to see recipes; green means you have the ingredients.","点燃篝火","在商店 → 建筑中用 500 金币购买篝火。点击查看食谱，绿色表示材料齐全。"],
  ["cook","Da colheita ao prato","Escolha uma receita e vença o Match-3 sem juntar três gororobas roxas. Cada porção usa uma madeira. Espere pelo aviso e recolha o prato.","From crop to dinner","Choose a recipe and win Match-3 without matching three purple slops. Each serving uses one wood. Wait for the notice and collect.","从作物到菜肴","选择食谱，赢得三消，不要消除三份紫色糊糊。每份菜需要一份木材。出现提示后领取。"],
  ["stove","Cozinhe quatro porções","Entre na casa e toque no fogão. Uma fornada usa os ingredientes e a lenha de quatro pratos e começa com Match-3. Quando a chama apagar, recolha as quatro porções.","Cook four servings","Enter the house and tap the stove. Each batch needs four servings’ ingredients and fuel, and starts with Match-3. Collect the four servings when the flame goes out.","一炉做四份","进屋点击炉灶。每炉消耗四份材料和燃料，并需先赢得三消。火熄灭后领取四份菜。"],
  ["gold","Quando a produção sai dourada","Itens dourados são raros e em geral valem 10×; madeira não é vendida. Madeira dourada soma 9 pontos percentuais à chance do prato dourado. Alguns ingredientes dourados entram em receitas especiais; pratos dourados podem ir para missões, não para outras receitas.","When production turns golden","Golden items are rare and generally worth 10×; wood isn't sold. Golden wood adds 9 percentage points to the golden-dish chance. Some golden ingredients have special recipes; golden dishes can go to missions, not into other recipes.","遇见黄金产物","黄金物品稀有，售价通常为普通品的十倍，但木材不出售。金木材让黄金菜肴概率增加 9 个百分点。某些黄金食材可做特殊菜肴；黄金菜肴可交付任务，但不能再入菜。"]
 ]],
 ["animals","animals","Moinho, animais e chocadeira","Mill, animals, and incubator","磨坊、动物与孵化器",[
  ["mill","Produza ração no moinho","Toque no moinho e processe milho em ração com Match-3. Também dá para fazer açúcar com cana e farinha com trigo, conforme os ingredientes liberam.","Make feed at the mill","Tap the mill and process corn into feed in Match-3. As ingredients unlock, you can also make sugar from cane and flour from wheat.","用磨坊做饲料","点按磨坊，通过三消把玉米做成饲料。材料解锁后也能把甘蔗做成糖、小麦做成面粉。"],
  ["feed","Alimente o abrigo","No galinheiro, use ração e vença o Match-3. O curral e o aprisco usam feno. O pedido é por abrigo, não por animal.","Feed the whole shelter","Use feed in the chicken coop and win Match-3. Cows and sheep use hay. One feed action covers the shelter, not just one animal.","给整间动物屋喂食","在鸡舍用饲料并通过三消。牛棚和羊圈用干草。一次喂食面向整间动物屋。"],
  ["eggs","Recolha tudo do abrigo","Quando aparecer o aviso, uma rodada recolhe todos os ovos prontos do galinheiro. No curral também é preciso jogar para recolher o leite; o aprisco produz lã.","Collect the shelter’s yield","One round collects all ready eggs in the coop. The barn also needs a round to collect milk; the sheepfold produces wool.","领取整间动物屋的产出","提示出现后，一局可领取鸡舍内的所有就绪鸡蛋。牛奶也需玩一局领取；羊圈产羊毛。"],
  ["incubate","Choque um ovo","Na chocadeira, escolha ovo comum ou dourado, vença sem juntar três ovos rachados e espere. Se o galinheiro estiver cheio, o pintinho usa um espaço livre no inventário. Ovo dourado tem 50% de chance de pintinho dourado; galinha dourada tem 10% de ovo dourado.","Hatch an egg","At the incubator, choose a regular or golden egg, win without matching three cracked eggs, and wait. If the coop is full, a chick uses a free inventory slot. Golden eggs have a 50% chance of a golden chick; golden hens have a 10% gold-egg chance.","孵化一只小鸡","在孵化器选择普通蛋或金蛋，赢得三消且不要消除三个裂蛋，然后等待。鸡舍满时，小鸡占一个背包空位。金蛋有 50% 概率孵出金小鸡，金母鸡有 10% 概率产金蛋。"],
  ["store","Transfira um animal","Retirar uma galinha ou vaca custa 50 moedas e exige espaço. Animais não empilham. No inventário, toque no animal para recolocá-lo num abrigo com vaga.","Move an animal to storage","Moving a hen or cow out costs 50 coins and requires space. Animals don't stack. Tap one in inventory to return it to a shelter with room.","把动物移入背包","移出鸡或牛需 50 金币和一个空位。动物不能堆叠。点按背包里的动物可放回有空位的动物屋。"]
 ]],
 ["fishing","fish","Pesca e minhocas","Fishing and worms","钓鱼与蚯蚓",[
  ["worm","Prepare isca no criadouro","O criadouro libera no nível 5. Coloque uma fruta ou legume e vença o Match-3. Quando as 10 minhocas estiverem prontas, recolha com outro Match-3.","Raise bait","The worm farm unlocks at level 5. Add a fruit or vegetable and win Match-3. Once 10 worms are ready, collect them with another round.","培育鱼饵","5 级解锁蚯蚓场。放入水果或蔬菜并赢得三消。10 条蚯蚓就绪后，再玩一局来领取。"],
  ["fish","Jogue a linha no rio","Toque para pescar. Uma minhoca é gasta mesmo se perder, salvo habilidade. Não junte três sapatos velhos. Rio seco ou congelado bloqueia a pesca; na chuva você pesca, mas eu não.","Cast a line","Tap to fish. One worm is spent even on a loss unless a skill saves it. Don't match three old shoes. Dry or frozen rivers block fishing; you can fish in rain, but I can't.","在河边甩竿","点按钓鱼。无技能时，即使失败也消耗一条蚯蚓。不要消除三只旧鞋。河道干涸或结冰时不能钓；下雨时你能钓，我不能。"],
  ["fishOdds","Veja o que o rio trouxe","Traíra, tilápia, atum e salmão podem empilhar e ter versões douradas. Também viram pratos. As habilidades de pesca podem melhorar o preço ou poupar isca.","See what the river brought","Trahira, tilapia, tuna and salmon stack, have golden versions, and can be cooked. Fishing skills can raise prices or save bait.","看看钓上了什么","狼鱼、罗非鱼、金枪鱼和鲑鱼可以堆叠，各有黄金版，也能入菜。钓鱼技能可提高售价或节省鱼饵。"]
 ]],
 ["textiles","textiles","Lã, tintura e roupas","Wool, dye, and clothes","羊毛、染色与衣服",[
  ["wool","Da ovelha para o tear","No aprisco de nível 25, feno inicia a produção de lã. Dentro de casa, use lã no tear, vença o Match-3 e recolha a linha. Lã de ouro vira linha de ouro.","From sheep to loom","In the level-25 sheepfold, hay starts wool production. Inside the house, use wool at the loom, win Match-3, and collect the thread. Golden wool makes golden thread.","从羊圈到织布机","25 级羊圈用干草开始产羊毛。在屋内用羊毛启动织布机、赢得三消并领取线。黄金羊毛织出黄金线。"],
  ["dye","Dê cor à linha","Na bacia, linha branca e uma fruta ou legume viram linha da cor do ingrediente. Morango dá vermelho; melancia, rosa. Um cultivo dourado transforma a linha branca em dourada.","Give thread some color","In the dye basin, white thread and a crop give thread its color. Strawberry makes red; watermelon makes pink. A golden crop turns white thread gold.","给线染色","染色盆用白线和一份作物染出其颜色。草莓染红色，西瓜染粉色。黄金作物把白线染成金线。"],
  ["sew","Costure um vestido","Com Costureira, máquina e material, escolha uma roupa. Um fio azul faz o vestido azul; o traje de Mamãe Noel custa duas linhas vermelhas e só é costurado em dezembro (Brasília).","Sew a dress","With the Sewing skill, machine and materials, pick an outfit. One blue thread makes the blue dress; the Christmas outfit uses two red threads and is sewn only in December (Brasília time).","缝一件连衣裙","有缝纫技能、缝纫机和材料就能选衣服。一份蓝线做蓝裙；圣诞装需要两份红线，只能在巴西利亚时间的十二月制作。"],
  ["wear","Abra o meu guarda-roupa","O traje pronto vai para o guarda-roupa. Toque nele para vestir. As roupas das reformas não usam espaço; roupas novas usam espaços de roupas costuradas.","Open my wardrobe","Finished clothes go into the wardrobe. Tap one to wear it. Renovation outfits are free; new clothes use sewn-outfit slots.","打开我的衣柜","成衣自动放进衣柜。点按即可换上。翻修赠送的服装不占位，新缝制的服装占衣柜空位。"]
 ]],
 ["home","house","O interior que virou lar","Make the cabin a home","把小屋变成家",[
  ["inside","Entre para ver as reformas","Toque na casa e escolha Entrar. Reformar pela loja ou pelo cartão da casa conserta o piso; cada reforma também aumenta o inventário.","See the renovations from inside","Tap the house and choose Enter. Renovating via the shop or house card repairs the floor and expands the inventory.","进屋看看翻修效果","点击小屋进入。通过商店或房屋卡翻修，可修复地板并扩大背包。"],
  ["arrange","Arrume os cantinhos","Em Editar interior → Organizar móveis, o guarda-roupa encosta na parede e a passagem fica livre. Você pode mover cada móvel de novo; chão danificado e móveis não podem se sobrepor.","Arrange the rooms","Edit Interior → Arrange Furniture fits the wardrobe against the wall and keeps the walkway clear. Move each piece freely again; broken tiles and occupied footprints are blocked.","布置每个角落","编辑室内 → 整理家具，让衣柜靠墙并留出过道。之后还能逐件拖动；破损地板和重叠区域不可放置。"],
  ["bed","Comece um novo dia","Toque na cama e escolha colocar a Ellie para dormir. Isso abre uma manhã ensolarada; à noite ela dorme sozinha. A cama usa 10 lãs e 12 madeiras e tem recarga de uma hora na fazenda normal.","Start a new day","Tap the bed and put Ellie to sleep to start a sunny morning. At night she sleeps automatically. It costs 10 wool and 12 wood to craft, and the live farm has a one-hour cooldown.","迎接新的一天","点击床并让艾莉睡觉，农场迎来晴朗早晨。夜晚她会自行睡觉。床需 10 份羊毛和 12 份木材，正式农场冷却一小时。"]
 ]],
 ["ellie","skills","Diário e habilidades da Ellie","Ellie’s diary and skills","艾莉的日记与技能",[
  ["diary","Leia o meu diário","Toque em mim na fazenda ou abra … → Ellie. O diário conta a história conforme a casa melhora. Ele abre mesmo quando eu estiver dormindo.","Read my diary","Tap me on the farm or open More → Ellie. The diary tells our story as the house improves. It opens even when I’m asleep.","读我的日记","在农场点我，或打开更多 → 艾莉。房屋翻修会解锁故事，即使我睡着也能读。"],
  ["ellieSkill","Aprenda um trabalho comigo","Na aba Habilidades do diário, Cozinheira libera a cozinha automática; eu escolho o prato comum mais caro que cabe com os materiais disponíveis, sem usar dourados. Com slot livre, eu recolho o prato.","Learn a job with me","In the diary's Skills tab, Cook unlocks automatic cooking. I choose the priciest ordinary dish I can afford in ingredients, never using gold. I collect it when there’s room.","和我一起学门手艺","日记的技能页可解锁自动做饭。我会选用现有材料能做的最贵普通菜，不用黄金材料，有空位才领取。"],
  ["ellieAfk","Ative só o que quiser","As habilidades de minhocas, pesca e moagem exigem sua construção ou recurso. Só crio minhocas se estiverem zeradas. Pesca exige clima e espaço, e as habilidades AFK específicas liberam trabalho após sair. Moedora AFK trabalha por até 8 horas na fazenda normal.","Enable only what you want","Worm raising, fishing and milling need their building or input. I raise worms only when there are none left. Fishing checks weather and space. Separate AFK skills allow specific jobs while away; AFK Milling can run for up to 8 live hours.","只启用你想要的工作","养蚯蚓、钓鱼和磨坊工作都需要相应建筑或原料。蚯蚓用完才补。钓鱼要看天气和空间。单独的离线技能允许特定工作，正式农场离线磨坊最多工作八小时。"]
 ]],
 ["skills","skills","Árvore de habilidades","Player skill tree","玩家技能树",[
  ["skill","Compre o primeiro nó","Abra … → Habilidades. O primeiro nó de inventário custa 200 moedas. Comprar um nó revela o seguinte; o tipo pode variar entre pessoas.","Buy your first node","Open More → Skills. The first inventory node costs 200 coins. Buying a node reveals the next; its type can differ between players.","购买第一个节点","打开更多 → 技能。第一个背包节点需 200 金币。购买后揭示下一个，节点类型因玩家而异。"],
  ["skillUpgrade","Melhore um nó sem confundir os preços","Aprimorar o mesmo nó custa 10% a mais que seu último preço. Comprar outro nó do mesmo tipo dobra o custo. Leia a descrição: vários bônus vão até o nível 10 e alguns têm incrementos próprios.","Upgrade a node without mixing up costs","Upgrading the same node costs 10% more than its last price. Buying another of the same type doubles its cost. Read the description: many nodes reach level 10, and some use their own increments.","区分强化与购买","强化同一节点比上次贵 10%，购买同类新节点则价格翻倍。请读说明：很多节点可升到 10 级，有些加成规则不同。"],
  ["shortcuts","Atalhos não fabricam recursos","Plantio direto vale para culturas de colheita única e não poupa semente. Alimentação direta ainda usa ração ou feno. Empilhar mais vale só para itens empilháveis, não para animais.","Shortcuts don't create resources","Direct Planting affects single-harvest crops and still uses a seed. Direct Feeding still spends feed or hay. Stack-size bonuses apply only to stackable items, not animals.","快捷技能不会凭空产生资源","直接播种适用于一次性作物，仍消耗种子。直接喂食仍消耗饲料或干草。堆叠加成不适用于动物。"]
 ]],
 ["town","missions","Missões, ranking e visitas","Missions, rankings, and visits","任务、排行榜与拜访",[
  ["mission","Resgate uma missão","Em Missões, a bolinha vermelha avisa que há prêmio para resgatar. A porcentagem conta o que você já resgatou. Diárias viram às 21h de Brasília; missões da conta são permanentes.","Claim a mission","The red badge means a reward is ready. The percentage counts rewards already claimed. Dailies reset at 9 p.m. Brasília time; account missions are permanent.","领取任务奖励","红点提示有可领取奖励。百分比按已领奖计。每日任务在巴西利亚时间 21 点更新，账号任务永久保留。"],
  ["rank","Visite sem mexer na outra fazenda","Abra … → Ranking. Toque no olho para visitar em modo somente leitura. Existem rankings de nível, moedas, maior combo e missões resgatadas, incluindo diárias. Aqui os vizinhos são fictícios.","Visit without changing the other farm","Open More → Ranking. Tap an eye to visit read-only. Rankings track level, coins, highest combo and claimed missions, including dailies. Neighbors here are fictional.","拜访但不改动他人农场","打开更多 → 排行榜，点眼睛进入只读农场。榜单包括等级、金币、最高连击和已领奖任务（含每日任务）。练习中的邻居是虚构的。"],
  ["name","Escolha seu nome, se quiser","Em Configurações → Alterar nome de jogador, a primeira troca é grátis e as seguintes custam 10.000. Não use dados pessoais. Para repetir o treino, abra Missões → Tutorial na sua fazenda.","Choose your name if you like","In Settings → Change player name, the first change is free; later changes cost 10,000. Don't use personal data. Replay via Missions → Tutorial on your farm.","可以选择玩家名","设置 → 更改玩家名称：第一次免费，之后每次需 10,000 金币。不要输入个人隐私。可从正式农场的任务 → 教程重玩。"]
 ]]
];
const expandedCopy={
 es:{
  basic:["Primeros pasos",
   ["Un camino hasta la puerta","Toca los escombros cerca de la cabaña y limpia el área en Combina 3. Une tres piezas iguales; las piezas que caen pueden iniciar un combo."],
   ["Nuestra primera semilla","Abre Tienda → Semillas, compra zanahorias y confirma. Estas monedas son solo para practicar."],
   ["Nuestro primer cantero","Toca el cantero vacío, elige una semilla y gana Combina 3 cumpliendo los objetivos de siembra que aparecen arriba."],
   ["Nuestra primera cosecha","Cuando la zanahoria esté lista, tócala y gana la partida. Juntar tres plagas termina la ronda, pero la planta queda para volver a intentarlo."],
   ["¿Entramos?","Toca la casa y elige Entrar. Las renovaciones mejoran el interior y amplían el inventario."]],
  harvest:["Cosecha, clima y ventas",
   ["Consulta el clima y la hora","La granja muestra el clima. En Más → Hora de la granja puedes ver el reloj. La lluvia acelera el crecimiento; la nieve lo retrasa y reduce la producción, y el viento y el calor también pueden reducirla. Toca un cantero ocupado para ver cuánto falta o retirar la planta."],
   ["Cosecha más de un cultivo","Toca Cosechar todo. Cada cultivo tiene su propio objetivo. Combinar herramientas seguras puede abrir nuevas jugadas; el tablero no se reorganiza solo para mostrar el cultivo que necesitas."],
   ["Vende sin perder semillas","Abre Inventario → Vender objetos. Toca un objeto y elige la cantidad con el control deslizante o selecciona Vender toda la cosecha. Revisa el total antes de confirmar. La madera no se vende."]],
  yard:["Edición y expansión",
   ["Organiza el patio","Mantén pulsado un objeto para editar. Arrástralo a un espacio libre: el verde indica que cabe; el rojo, que algo lo bloquea. Usa el modo cámara para mirar alrededor sin mover objetos."],
   ["Abre espacio más allá de la cerca","Toca un precio junto a la cerca y confirma la expansión. Puedes expandirte en varias direcciones. El siguiente precio se duplica y la cámara se extiende al terreno nuevo."]],
  cooking:["Cocina y objetos dorados",
   ["Enciende la fogata","En Tienda → Construcciones, compra la fogata por 500 monedas. Ábrela para ver las recetas: en verde se indican las que puedes preparar."],
   ["De la cosecha a la cena","Elige una receta y gana Combina 3 sin juntar tres platillos morados. Cada porción usa una madera. Espera el aviso y recógela."],
   ["Cocina cuatro porciones","Entra a la casa y toca la estufa. Cada tanda requiere ingredientes y combustible para cuatro porciones y comienza con Combina 3. Recógelas cuando se apague la llama."],
   ["Cuando la producción se vuelve dorada","Los objetos dorados son escasos y suelen valer diez veces más; la madera no se vende. La madera dorada suma 9 puntos porcentuales a la probabilidad de obtener un plato dorado. Algunos ingredientes dorados tienen recetas especiales. Los platos dorados pueden entregarse en misiones, pero no sirven como ingredientes."]],
  animals:["Molino, animales e incubadora",
   ["Prepara alimento en el molino","Toca el molino y convierte el maíz en alimento en Combina 3. Al desbloquear los ingredientes necesarios, podrás hacer azúcar de caña y harina de trigo."],
   ["Alimenta a todo el corral","Usa alimento en el gallinero y gana Combina 3. Las vacas y las ovejas comen heno. Cada acción alimenta a todo el refugio."],
   ["Recoge lo que producen los animales","Una ronda recoge todos los huevos listos del gallinero. Recoger leche también requiere una ronda; el redil produce lana."],
   ["Incuba un huevo","Elige un huevo común o dorado en la incubadora. Gana sin juntar tres huevos agrietados y espera. Si el gallinero está lleno, el pollito ocupa un espacio libre del inventario. Los huevos dorados tienen un 50 % de probabilidad de dar un pollito dorado; las gallinas doradas tienen un 10 % de probabilidad de poner un huevo dorado."],
   ["Manda un animal al inventario","Retirar una gallina o una vaca cuesta 50 monedas y requiere espacio. Los animales no se apilan. Toca uno en el inventario para devolverlo a un refugio con espacio."]],
  fishing:["Pesca y lombrices",
   ["Cría carnada","El criadero de lombrices se desbloquea en el nivel 5. Añade una fruta o verdura y gana Combina 3. Cuando estén listas las diez lombrices, recógelas con otra ronda."],
   ["Lanza el anzuelo","Toca para pescar. Se gasta una lombriz aunque pierdas, a menos que una habilidad la conserve. No juntes tres zapatos viejos. No se puede pescar en un río seco o congelado. Tú puedes pescar bajo la lluvia, pero yo no."],
   ["Mira lo que trajo el río","La tararira, la tilapia, el atún y el salmón se apilan, tienen versiones doradas y se pueden cocinar. Las habilidades de pesca pueden aumentar el precio de venta o ahorrar carnada."]],
  textiles:["Lana, tintes y ropa",
   ["De la oveja al telar","En el redil de nivel 25, usa heno para iniciar la producción de lana. Dentro de la casa, lleva la lana al telar, gana Combina 3 y recoge el hilo. La lana dorada da hilo dorado."],
   ["Dale color al hilo","En el recipiente de teñido, añade un cultivo al hilo blanco. La fresa da rojo y la sandía, rosa. Un cultivo dorado convierte el hilo blanco en dorado."],
   ["Cose un vestido","Con la habilidad de Costura, la máquina y los materiales, elige un atuendo. Un hilo azul sirve para el vestido azul. El atuendo navideño requiere dos hilos rojos y solo se cose en diciembre, hora de Brasilia."],
   ["Abre mi armario","La ropa terminada va al armario. Toca una prenda para ponértela. La ropa de renovación no ocupa espacio de prendas cosidas."]],
  home:["Convierte la cabaña en un hogar",
   ["Mira las renovaciones desde dentro","Toca la casa y elige Entrar. Puedes renovar desde la tienda o desde el menú de la casa. Cada mejora repara el suelo y amplía el inventario."],
   ["Acomoda los muebles","Editar interior → Acomodar muebles coloca el armario junto a la pared y despeja el paso. Luego puedes volver a mover cada mueble. No se pueden usar las baldosas rotas ni los espacios ocupados."],
   ["Empieza un nuevo día","Toca la cama y acuesta a Ellie para iniciar una mañana soleada. Por la noche se acuesta sola. Construir la cama cuesta 10 de lana y 12 de madera; en la granja real se usa una vez por hora."]],
  ellie:["Diario y habilidades de Ellie",
   ["Lee mi diario","Tócame en la granja o abre Más → Ellie. Mi diario cuenta nuestra historia conforme mejora la casa. Puedes abrirlo incluso cuando duermo."],
   ["Aprende un oficio conmigo","En Habilidades de mi diario, Cocinera activa la cocina automática. Preparo el plato común más caro para el que tenga ingredientes. No uso ingredientes dorados. Lo recojo cuando hay espacio."],
   ["Activa solo lo que quieras","La cría de lombrices, la pesca y el molino necesitan sus recursos o construcciones. Solo crío lombrices cuando no quedan. Para pescar, reviso el clima y el espacio. Hay habilidades AFK por separado; el Molino AFK puede trabajar hasta 8 horas en la granja real."]],
  skills:["Árbol de habilidades",
   ["Compra tu primer nodo","Abre Más → Habilidades. El primer nodo de inventario cuesta 200 monedas. Cada compra revela el siguiente nodo; el tipo puede variar entre jugadores."],
   ["Mejora un nodo sin confundir los costos","Mejorar el mismo nodo cuesta un 10 % más que la vez anterior. Comprar otro de su tipo duplica el precio. Lee cada descripción: muchos nodos llegan al nivel 10, pero no todos aumentan igual."],
   ["Los atajos no generan recursos","Siembra directa evita Combina 3 en cultivos de una sola cosecha, pero sigue usando una semilla. Alimentación directa usa alimento o heno. Los aumentos de capacidad por pila no afectan a los animales."]],
  town:["Misiones, clasificaciones y visitas",
   ["Reclama una misión","El indicador rojo significa que hay una recompensa lista. El porcentaje solo cuenta las que ya reclamaste. Las misiones diarias cambian a las 21:00, hora de Brasilia; las de la cuenta son permanentes."],
   ["Visita sin cambiar la otra granja","Abre Más → Clasificación. Toca el ojo para visitar una granja en modo de solo lectura. Las clasificaciones muestran nivel, monedas, mejor combo y misiones reclamadas, incluidas las diarias. Aquí los vecinos son ficticios."],
   ["Elige tu nombre si quieres","En Configuración → Cambiar nombre de jugador, el primer cambio es gratis; los siguientes cuestan 10.000 monedas. No uses datos personales. Para repetir la práctica, abre Misiones → Tutorial."]]
 },
 ja:{
  basic:["はじめの一歩",
   ["玄関までの道","小屋のそばのガラクタをタップし、マッチ3で片付けよう。同じピースを3つそろえると消えます。落ちてきたピースで連鎖が起きることもあります。"],
   ["最初の種","「ショップ → 種」を開き、ニンジンの種を買って確定しましょう。ここで使うコインは練習用です。"],
   ["自分たちの畑","空いている畑をタップして種を選び、画面上部の目標を達成してマッチ3に勝ちましょう。"],
   ["初めての収穫","ニンジンが育ったらタップしてマッチ3に勝ちましょう。害虫を3つそろえると失敗しますが、作物は残るのでやり直せます。"],
   ["家の中へ","家をタップして「家に入る」を選びます。改装すると内装が良くなり、持ち物の枠が増えます。"]],
  harvest:["収穫・天気・販売",
   ["天気と時刻を確認","農場には天気が表示されます。「その他 → 農場の時刻」で時計を確認できます。雨の日は作物が早く育ちます。雪は成長を遅らせ、収穫量を減らします。強風や猛暑で収穫量が減ることもあります。栽培中の畑をタップして残り時間を確認したり、作物を取り除いたりできます。"],
   ["複数の作物を一度に収穫","「まとめて収穫」をタップしましょう。作物ごとに目標があります。道具ピースを安全にそろえると次の手が作れます。必要な作物を出すためだけに盤面が入れ替わることはありません。"],
   ["種を残して作物を売る","「持ち物 → アイテムを売る」を開きます。アイテムをタップしてスライダーで数量を選ぶか、「収穫物をすべて売る」を選びます。合計を確認して確定しましょう。木材は売れません。"]],
  yard:["模様替えと拡張",
   ["庭を整える","物を長押しすると編集できます。空きスペースへドラッグしましょう。緑なら置けますが、赤は何かに重なっています。物を動かさずに見回すにはカメラモードを使います。"],
   ["柵の向こうに土地を広げる","柵のそばの価格をタップして拡張を確定します。複数の方向に広げられます。次の価格は2倍になり、新しい土地までカメラを動かせるようになります。"]],
  cooking:["料理と金色のアイテム",
   ["焚き火を使う","「ショップ → 建物」で焚き火を500コインで買いましょう。タップするとレシピが表示され、材料がそろったものは緑色になります。"],
   ["作物から食卓へ","レシピを選び、紫の失敗料理を3つそろえずにマッチ3に勝ちましょう。1人前につき木材を1個使います。できあがりのお知らせが出たら回収します。"],
   ["料理を4人前作る","家に入ってコンロをタップします。1回につき4人前の材料と燃料が必要で、最初にマッチ3をプレイします。火が消えたら4人前を回収しましょう。"],
   ["金色のものができたら","金色のアイテムは珍しく、一般には通常の10倍の価値があります。木材は売れません。金色の木材を使うと金色の料理ができる確率が9ポイント上がります。金色の食材専用のレシピもあります。金色の料理はミッションに納品できますが、別の料理の材料にはできません。"]],
  animals:["風車・動物・ふ卵器",
   ["風車でエサを作る","風車をタップし、マッチ3でトウモロコシをエサに加工します。必要な作物を解放すれば、サトウキビから砂糖、小麦から小麦粉も作れます。"],
   ["小屋の動物たちにエサをやる","鶏小屋でエサを使い、マッチ3に勝ちます。牛と羊には干し草を使います。1回のエサやりで、小屋の動物すべてに行き渡ります。"],
   ["動物の生産物を回収","マッチ3を1回クリアすると、鶏小屋で準備のできた卵をすべて回収できます。牛舎のミルクの回収にも1回必要です。羊小屋では羊毛がとれます。"],
   ["卵をふ化させる","ふ卵器で普通の卵か金色の卵を選び、ひびの入った卵を3つそろえずにマッチ3に勝って待ちます。鶏小屋がいっぱいなら、ひよこは持ち物の空き枠に入ります。金色の卵から金色のひよこが生まれる確率は50%、金色のニワトリが金色の卵を産む確率は10%です。"],
   ["動物を持ち物に移す","ニワトリや牛を小屋から出すには50コインと空き枠が必要です。動物は重ねて持てません。持ち物で動物をタップすると、空きのある小屋に戻せます。"]],
  fishing:["釣りとミミズ",
   ["釣り餌を育てる","レベル5でミミズの飼育場が解放されます。果物か野菜を入れてマッチ3に勝ち、ミミズが10匹できたらもう一度マッチ3に勝って回収します。"],
   ["糸を垂らす","タップして釣りをします。失敗してもミミズを1匹使いますが、スキルで温存できる場合があります。古い靴を3つそろえないようにしましょう。川が干上がったり凍ったりすると釣れません。あなたは雨でも釣れるけど、私は釣れないよ。"],
   ["釣れた魚を確認","タライーラ、ティラピア、マグロ、サケは重ねて持てます。金色のものもいて、料理に使えます。釣りスキルを覚えると売値が上がったり、釣り餌を節約できたりします。"]],
  textiles:["羊毛・染色・服",
   ["羊毛を糸にする","レベル25の羊小屋では、干し草を与えると羊毛の生産が始まります。家の織り機に羊毛を入れ、マッチ3に勝って糸を回収しましょう。金色の羊毛からは金色の糸ができます。"],
   ["糸を染める","染色桶に白い糸と作物を入れて染めます。イチゴなら赤、スイカならピンク。金色の作物を使うと白い糸が金色になります。"],
   ["ドレスを縫う","裁縫スキル、ミシン、材料がそろったら服を選びます。青い糸1本で青いドレスを作れます。クリスマスの服は赤い糸2本を使い、ブラジリア時間の12月だけ作れます。"],
   ["私のクローゼットを開く","できた服はクローゼットに入ります。タップして着替えましょう。改装でもらえる服は、裁縫で作った服用の枠を使いません。"]],
  home:["小屋を居心地のよい家に",
   ["改装した家の中を見る","家をタップして「家に入る」を選びます。ショップか家のメニューから改装すると、床が修繕され、持ち物の枠が増えます。"],
   ["家具を配置する","「室内を編集 → 家具を配置」を使えば、クローゼットが壁際に収まり、通り道が空きます。家具は後から自由に移動できます。壊れた床や、物のある場所には置けません。"],
   ["新しい一日を始める","ベッドをタップしてエリーを寝かせると、晴れた朝になります。夜は自分からベッドで眠ります。ベッドには羊毛10個と木材12個が必要で、本番の農場では使用後1時間待ちます。"]],
  ellie:["エリーの日記とスキル",
   ["私の日記を読んで","農場で私をタップするか、「その他 → エリー」を開いてね。家を直すたびに日記の話が進むよ。私が寝ているときも読めるよ。"],
   ["私と仕事を覚えよう","日記のスキルタブで「料理」を解放すると、材料で作れる普通の料理のうち一番高く売れるものを私が作るよ。金色の材料は使わない。持ち物に空きがあれば回収するよ。"],
   ["好きな仕事だけ有効にする","ミミズの飼育、釣り、風車での加工には建物や材料が必要です。ミミズがなくなったら育てます。釣りには天気と持ち物の空きが関係します。各仕事には個別の放置スキルがあり、放置での風車加工は本番で最大8時間続きます。"]],
  skills:["プレイヤーのスキルツリー",
   ["最初のノードを買う","「その他 → スキル」を開きます。最初の持ち物ノードは200コイン。購入すると次のノードが表示され、種類はプレイヤーによって異なることがあります。"],
   ["ノードの強化費用を確認","同じノードの強化は直前の価格より10%高くなります。同じ種類の新しいノードの購入は価格が2倍になります。多くのノードはレベル10まで強化できますが、上がり幅は説明を確認してください。"],
   ["近道でも材料は必要","直接種まきの対象は1回しか収穫できない作物です。種は消費します。直接エサやりでもエサや干し草は使います。スタック数の増加は重ねられる物だけが対象で、動物には適用されません。"]],
  town:["ミッション・ランキング・訪問",
   ["ミッションの報酬を受け取る","赤い印は受け取れる報酬がある合図です。達成率には受け取り済みの報酬が反映されます。デイリーはブラジリア時間の21時に更新されます。アカウントミッションに期限はありません。"],
   ["ほかの農場を見学する","「その他 → ランキング」を開き、目のアイコンをタップすると、見学専用で農場を訪問できます。ランキングにはレベル、コイン、最高コンボ、報酬を受け取ったミッション数（デイリーを含む）が表示されます。練習では架空のプレイヤーが表示されます。"],
   ["好きな名前を選ぶ","「設定 → プレイヤー名を変更」で、最初の変更は無料。2回目からは10,000コインかかります。個人情報は使わないでください。本番の農場では「ミッション → チュートリアル」からまた練習できます。"]]
 }
};

const localeIndexes={"pt-BR":[2,1],en:[3,3],zh:[4,5]};
export function tutorialChapters(locale){
  const [titleIndex,stepIndex]=localeIndexes[locale]||localeIndexes["pt-BR"];
  return chapters.map(row=>{
    const copy=expandedCopy[locale]?.[row[0]];
    return {id:row[0],beat:row[1],title:copy?.[0]??row[titleIndex],steps:row[5].map((step,index)=>{
      const translated=copy?.[index+1];
      return {id:step[0],title:translated?.[0]??step[stepIndex],detail:translated?.[1]??step[stepIndex+1]};
    })};
  });
}
export const tutorialChapterIds=Object.freeze(chapters.map(row=>row[0]).concat("free"));
/* Ungated pages are explanations; gated pages watch actions performed in the real sandbox. */
export const tutorialActionIds=Object.freeze(["clean","seed","plant","harvest","inside","batch","sell","edit","land","fire","cook","stove","mill","feed","eggs","incubate","store","worm","fish","wool","dye","sew","wear","arrange","bed","diary","ellieSkill","skill","skillUpgrade","mission","rank","name"]);
