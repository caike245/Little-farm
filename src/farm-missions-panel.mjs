import {startFarmTraining,stopFarmTraining} from "./farm-training-launch.mjs?v=es-ja-1";

const text = {
  "pt-BR": {
    missions:"Missões",badgeAria:"{n} missões prontas para resgatar",badgeAriaOne:"1 missão pronta para resgatar",daily:"Diárias",account:"Da conta",tutorial:"Tutorial",close:"Fechar",guide:"Jogar na fazenda de treino",guideHelp:"Escolha uma aula prática ou faça o curso completo. Nada muda na sua fazenda real.",
    goldGoals:"Dourados",goldSearch:"Buscar item dourado",goldNoResults:"Nenhum item dourado corresponde à busca.",goldEmpty:"As entregas douradas aparecem conforme você desbloqueia os itens e pratos.",
    generalGoals:"Gerais",skillGoals:"Aprimoramentos",skillInfo:"Compre ou melhore nós em Mais → Habilidades. O que você já fez conta, e resgatar a recompensa não gasta moedas.",skillNodes:"Compre {n} nós de habilidade",skillNodesOne:"Compre seu primeiro nó de habilidade",skillUpgrades:"Faça {n} melhorias de nó",skillUpgradesOne:"Melhore um nó pela primeira vez",skillNodeLevel:"Leve um nó ao nível {n}",skillDirectPlant:"Desbloqueie Plantio Direto",skillDirectFeed:"Desbloqueie Alimentação Direta",dishGoals:"Pratos",dishSearch:"Buscar prato",dishMore:"Mostrar mais missões",dishNoResults:"Nenhum prato corresponde à busca.",dishEmpty:"As missões de pratos aparecem conforme você desbloqueia as receitas e monta uma fogueira ou fogão.",dishShown:"{shown} de {total} missões",cookDish:"Prepare {n} unid. de {recipe}",cookDishOne:"Prepare 1 unid. de {recipe}",accountCookInfo:"Contam as porções recolhidas na fogueira ou no fogão. Resgatar não gasta o prato.",
    sections:"Seções das missões",completedSummary:"{done} de {total} missões resgatadas ({percent})",refresh:"Novas missões às {time} (horário de Brasília)",dailyInfo:"Complete as metas e resgate suas recompensas.",
    accountInfo:"Estas metas são permanentes e ajudam a evoluir sua fazenda.",
    empty:"Nenhuma missão disponível.",offline:"Entre na sua conta para ver suas missões.",
    claim:"Resgatar",deliverAction:"Entregar {n}",claimed:"Resgatada",waiting:"Em andamento",working:"Resgatando…",
    deliverGold:"Entregue {n} unid. de {goldItem}",goldDeliveryInfo:"Só aceita a versão de ouro. A versão comum não será usada.",
    goldDeliveryConfirm:"Você vai entregar {n} unid. de {goldItem} por {coins} moedas e {xp} XP.",confirmGoldDelivery:"Confirmar entrega",cancelGoldDelivery:"Cancelar",goldItem:"Item de ouro",
    deliverInfo:"A entrega retira {n} do seu inventário.",harvestInfo:"Só contam colheitas feitas enquanto esta missão estiver ativa.",
    earned:"Recompensa resgatada!",expired:"O dia virou. As novas missões já estão disponíveis.",save:"Não foi possível salvar. Nenhum item foi descontado.",error:"Não foi possível resgatar. Confira o progresso e tente novamente.",
    deliver:"Entregue {n} unid. de {crop}",harvest:"Colha {n} unid. de {crop}",earn:"Ganhe {n} moedas",
    match:"Vença {n} partidas de Combinar 3",matchOne:"Vença 1 partida de Combinar 3",clear:"Conclua {n} fases de limpeza",clearOne:"Conclua 1 fase de limpeza",
    seed:"Compre {n} pacotes de sementes",seedOne:"Compre 1 pacote de sementes",plant:"Plante {n} sementes",plantOne:"Plante 1 semente",harvestAny:"Colha {n} produtos",harvestAnyOne:"Colha 1 produto",
    level:"Alcance o nível {n}",expand:"Compre {n} expansões",expandOne:"Compre 1 expansão",house:"Reforme a casa {n} vezes",houseOne:"Reforme a casa 1 vez",decorate:"Salve {n} alterações no cenário",decorateOne:"Salve 1 alteração no cenário",
    cook:"Prepare {n} unid. de {recipe}",deliverFood:"Entregue {n} unid. de {recipe}",
    cookAny:"Prepare {n} pratos",cookAnyOne:"Prepare seu primeiro prato",deliverFoodAny:"Entregue {n} pratos em missões diárias",
    cookInfo:"Só contam pratos preparados na fogueira ou no fogão enquanto esta missão estiver ativa.",
    progress:"{current} de {target}",reward:"Recompensa: {coins} moedas, {xp} XP."
  },
  en: {
    missions:"Missions",badgeAria:"{n} missions ready to claim",badgeAriaOne:"1 mission ready to claim",daily:"Daily",account:"Account",tutorial:"Tutorial",close:"Close",guide:"Play on the practice farm",guideHelp:"Pick a hands-on lesson or take the full course. Nothing changes on your real farm.",
    goldGoals:"Golden",goldSearch:"Search golden items",goldNoResults:"No golden items match your search.",goldEmpty:"Golden deliveries appear as you unlock items and dishes.",
    generalGoals:"General",skillGoals:"Upgrades",skillInfo:"Buy or upgrade nodes in More → Skills. Previous progress counts, and claiming rewards costs no coins.",skillNodes:"Buy {n} skill nodes",skillNodesOne:"Buy your first skill node",skillUpgrades:"Upgrade nodes {n} times",skillUpgradesOne:"Upgrade a node for the first time",skillNodeLevel:"Get one node to level {n}",skillDirectPlant:"Unlock Direct Planting",skillDirectFeed:"Unlock Direct Feeding",dishGoals:"Dishes",dishSearch:"Search dishes",dishMore:"Show more missions",dishNoResults:"No dishes match your search.",dishEmpty:"Dish missions appear as you unlock recipes and build a campfire or stove.",dishShown:"{shown} of {total} missions",cookDish:"Cook {n}: {recipe}",cookDishOne:"Cook 1: {recipe}",accountCookInfo:"Portions collected from the campfire or stove count. Claiming does not spend a dish.",
    sections:"Mission sections",completedSummary:"{done} of {total} missions claimed ({percent})",refresh:"New missions at {time} Brasília time",dailyInfo:"Complete goals and claim your rewards.",
    accountInfo:"These permanent goals help you build up your farm.",
    empty:"No missions available.",offline:"Sign in to see your missions.",
    claim:"Claim",deliverAction:"Deliver {n}",claimed:"Claimed",waiting:"In progress",working:"Claiming…",
    deliverGold:"Deliver {n}: {goldItem}",goldDeliveryInfo:"Only the golden version is accepted. The regular version won't be used.",
    goldDeliveryConfirm:"Deliver {n}: {goldItem} for {coins} coins and {xp} XP.",confirmGoldDelivery:"Confirm delivery",cancelGoldDelivery:"Cancel",goldItem:"Golden item",
    deliverInfo:"Delivery uses {n} items from your inventory.",harvestInfo:"Only produce harvested while this mission is active counts.",
    earned:"Reward claimed!",expired:"A new day has started. New missions are now available.",save:"Could not save. No items were deducted.",error:"Could not claim the reward. Check your progress and try again.",
    deliver:"Deliver {n}: {crop}",harvest:"Harvest {n}: {crop}",earn:"Earn {n} coins",
    match:"Win {n} Match-3 games",matchOne:"Win 1 Match-3 game",clear:"Complete {n} cleanup stages",clearOne:"Complete 1 cleanup stage",
    seed:"Buy {n} seed packs",seedOne:"Buy 1 seed pack",plant:"Plant {n} seeds",plantOne:"Plant 1 seed",harvestAny:"Harvest {n} items",harvestAnyOne:"Harvest 1 item",
    level:"Reach level {n}",expand:"Buy {n} expansions",expandOne:"Buy 1 expansion",house:"Upgrade your home {n} times",houseOne:"Upgrade your home once",decorate:"Save {n} edits to your farm",decorateOne:"Save 1 edit to your farm",
    cook:"Cook {n}: {recipe}",deliverFood:"Deliver {n}: {recipe}",
    cookAny:"Cook {n} dishes",cookAnyOne:"Cook your first dish",deliverFoodAny:"Deliver {n} dishes through daily missions",
    cookInfo:"Only dishes cooked at the campfire or stove while this mission is active count.",
    progress:"{current} of {target}",reward:"Reward: {coins} coins, {xp} XP."
  },
  es:{
    missions:"Misiones",badgeAria:"{n} misiones con recompensa disponible",badgeAriaOne:"1 misión con recompensa disponible",daily:"Diarias",account:"De la cuenta",tutorial:"Tutorial",close:"Cerrar",guide:"Jugar en la granja de práctica",guideHelp:"Elige una lección práctica o haz el curso completo. Tu granja real no cambiará.",
    goldGoals:"Objetos dorados",goldSearch:"Buscar objeto dorado",goldNoResults:"No hay objetos dorados que coincidan con la búsqueda.",goldEmpty:"Las entregas doradas aparecen al desbloquear objetos y platos.",
    generalGoals:"Generales",skillGoals:"Mejoras",skillInfo:"Compra o mejora nodos en Más → Habilidades. El progreso anterior cuenta y reclamar recompensas no cuesta monedas.",skillNodes:"Compra {n} nodos de habilidad",skillNodesOne:"Compra tu primer nodo de habilidad",skillUpgrades:"Mejora nodos {n} veces",skillUpgradesOne:"Mejora un nodo por primera vez",skillNodeLevel:"Sube un nodo al nivel {n}",skillDirectPlant:"Desbloquea Siembra directa",skillDirectFeed:"Desbloquea Alimentación directa",dishGoals:"Platos",dishSearch:"Buscar plato",dishMore:"Mostrar más misiones",dishNoResults:"No hay platos que coincidan con la búsqueda.",dishEmpty:"Las misiones de cocina aparecen al desbloquear recetas y construir una fogata o una estufa.",dishShown:"{shown} de {total} misiones",cookDish:"Prepara {n} porciones de {recipe}",cookDishOne:"Prepara 1 porción de {recipe}",accountCookInfo:"Cuentan las porciones recogidas de la fogata o de la estufa. Reclamar la recompensa no consume el plato.",
    sections:"Secciones de misiones",completedSummary:"{done} de {total} recompensas reclamadas ({percent})",refresh:"Nuevas misiones a las {time} (hora de Brasilia)",dailyInfo:"Completa los objetivos y reclama tus recompensas.",accountInfo:"Estos objetivos permanentes te ayudan a mejorar tu granja.",empty:"No hay misiones disponibles.",offline:"Inicia sesión para ver tus misiones.",
    claim:"Reclamar",deliverAction:"Entregar {n}",claimed:"Reclamada",waiting:"En progreso",working:"Reclamando…",deliverGold:"Entrega {n} unidades de {goldItem}",goldDeliveryInfo:"Solo se acepta la versión dorada. No se usará la versión común.",goldDeliveryConfirm:"Entregarás {n} unidades de {goldItem} por {coins} monedas y {xp} XP.",confirmGoldDelivery:"Confirmar entrega",cancelGoldDelivery:"Cancelar",goldItem:"Objeto dorado",
    deliverInfo:"La entrega retira {n} objetos de tu inventario.",harvestInfo:"Solo cuentan las cosechas realizadas mientras esta misión está activa.",earned:"¡Recompensa reclamada!",expired:"Comenzó un nuevo día. Las nuevas misiones ya están disponibles.",save:"No se pudo guardar. No se descontó ningún objeto.",error:"No se pudo reclamar la recompensa. Revisa el progreso e inténtalo de nuevo.",
    deliver:"Entrega {n} unidades de {crop}",harvest:"Cosecha {n} unidades de {crop}",earn:"Gana {n} monedas",match:"Gana {n} partidas de Combina 3",matchOne:"Gana 1 partida de Combina 3",clear:"Completa {n} etapas de limpieza",clearOne:"Completa 1 etapa de limpieza",
    seed:"Compra {n} paquetes de semillas",seedOne:"Compra 1 paquete de semillas",plant:"Siembra {n} semillas",plantOne:"Siembra 1 semilla",harvestAny:"Cosecha {n} productos",harvestAnyOne:"Cosecha 1 producto",level:"Alcanza el nivel {n}",expand:"Compra {n} expansiones",expandOne:"Compra 1 expansión",house:"Renueva la casa {n} veces",houseOne:"Renueva la casa 1 vez",decorate:"Guarda {n} cambios en la granja",decorateOne:"Guarda 1 cambio en la granja",
    cook:"Prepara {n} porciones de {recipe}",deliverFood:"Entrega {n} porciones de {recipe}",cookAny:"Prepara {n} platos",cookAnyOne:"Prepara tu primer plato",deliverFoodAny:"Entrega {n} platos en misiones diarias",cookInfo:"Solo cuentan los platos preparados en la fogata o la estufa mientras esta misión está activa.",progress:"{current} de {target}",reward:"Recompensa: {coins} monedas y {xp} XP."
  },
  ja:{
    missions:"ミッション",badgeAria:"報酬を受け取れるミッションが {n} 件あります",badgeAriaOne:"報酬を受け取れるミッションが1件あります",daily:"デイリー",account:"アカウント",tutorial:"チュートリアル",close:"閉じる",guide:"練習農場でプレイ",guideHelp:"実践レッスンを選ぶか、すべて受講できます。本番の農場には影響しません。",
    goldGoals:"金色のアイテム",goldSearch:"金色のアイテムを検索",goldNoResults:"条件に合う金色のアイテムがありません。",goldEmpty:"アイテムや料理を解放すると、金色のアイテムの納品ミッションが表示されます。",
    generalGoals:"全般",skillGoals:"強化",skillInfo:"「その他 → スキル」でノードを購入または強化します。これまでの進捗も反映され、報酬の受け取りにコインはかかりません。",skillNodes:"スキルノードを {n} 個購入",skillNodesOne:"最初のスキルノードを購入",skillUpgrades:"ノードを {n} 回強化",skillUpgradesOne:"初めてノードを強化",skillNodeLevel:"ノードをレベル {n} にする",skillDirectPlant:"直接種まきを解放",skillDirectFeed:"直接エサやりを解放",dishGoals:"料理",dishSearch:"料理を検索",dishMore:"ミッションをさらに表示",dishNoResults:"条件に合う料理がありません。",dishEmpty:"レシピを解放して焚き火かコンロを設置すると、料理ミッションが表示されます。",dishShown:"全 {total} 件中 {shown} 件",cookDish:"{recipe}を {n} 人前作る",cookDishOne:"{recipe}を1人前作る",accountCookInfo:"焚き火またはコンロから回収した分が対象です。報酬を受け取る際に料理は消費しません。",
    sections:"ミッションの分類",completedSummary:"全 {total} 件中 {done} 件受け取り済み（{percent}）",refresh:"新しいミッションは {time}（ブラジリア時間）に更新",dailyInfo:"目標を達成して報酬を受け取ろう。",accountInfo:"期限のない目標を達成して農場を発展させましょう。",empty:"利用できるミッションはありません。",offline:"ミッションを見るにはログインしてください。",
    claim:"受け取る",deliverAction:"{n} 個納品",claimed:"受け取り済み",waiting:"進行中",working:"受け取り中…",deliverGold:"{goldItem}を {n} 個納品",goldDeliveryInfo:"金色のものだけが対象です。通常のものは使いません。",goldDeliveryConfirm:"{goldItem}を {n} 個納品し、{coins} コインと {xp} XP を受け取ります。",confirmGoldDelivery:"納品を確定",cancelGoldDelivery:"キャンセル",goldItem:"金色のアイテム",
    deliverInfo:"納品すると持ち物から {n} 個消費します。",harvestInfo:"このミッションの期間中に収穫した分だけが対象です。",earned:"報酬を受け取りました！",expired:"日付が変わり、新しいミッションが追加されました。",save:"保存できませんでした。アイテムは消費されていません。",error:"報酬を受け取れませんでした。進捗を確認してもう一度お試しください。",
    deliver:"{crop}を {n} 個納品",harvest:"{crop}を {n} 個収穫",earn:"{n} コイン獲得",match:"マッチ3で {n} 回勝つ",matchOne:"マッチ3で1回勝つ",clear:"片付けを {n} ステージクリア",clearOne:"片付けを1ステージクリア",
    seed:"種を {n} 袋購入",seedOne:"種を1袋購入",plant:"種を {n} 個まく",plantOne:"種を1個まく",harvestAny:"作物を {n} 個収穫",harvestAnyOne:"作物を1個収穫",level:"レベル {n} に到達",expand:"土地を {n} か所拡張",expandOne:"土地を1か所拡張",house:"家を {n} 回改装",houseOne:"家を1回改装",decorate:"農場の配置を {n} 回保存",decorateOne:"農場の配置を1回保存",
    cook:"{recipe}を {n} 人前作る",deliverFood:"{recipe}を {n} 人前納品",cookAny:"料理を {n} 人前作る",cookAnyOne:"初めて料理を作る",deliverFoodAny:"デイリーで料理を {n} 人前納品",cookInfo:"このミッションの期間中に焚き火やコンロで作った料理だけが対象です。",progress:"{current} / {target}",reward:"報酬：{coins} コイン、{xp} XP"
  },
  zh: {
    missions:"任务",badgeAria:"有 {n} 个任务可领取",badgeAriaOne:"有 1 个任务可领取",daily:"每日",account:"账号",tutorial:"教程",close:"关闭",guide:"进入练习农场",guideHelp:"选择动手课程或完整教程。不改变实际农场。",
    goldGoals:"黄金物品",goldSearch:"搜索黄金物品",goldNoResults:"没有符合搜索的黄金物品。",goldEmpty:"解锁物品和菜肴后，即可查看黄金交付任务。",
    generalGoals:"通用",skillGoals:"技能升级",skillInfo:"在更多 → 技能中购买或升级节点。此前的进度也有效，领取奖励不消耗金币。",skillNodes:"购买 {n} 个技能节点",skillNodesOne:"购买第一个技能节点",skillUpgrades:"升级节点 {n} 次",skillUpgradesOne:"首次升级节点",skillNodeLevel:"让一个节点达到 {n} 级",skillDirectPlant:"解锁直接播种",skillDirectFeed:"解锁直接喂养",dishGoals:"菜肴",dishSearch:"搜索菜肴",dishMore:"显示更多任务",dishNoResults:"没有符合搜索的菜肴。",dishEmpty:"解锁食谱并建造篝火或炉灶后，即可查看菜肴任务。",dishShown:"已显示 {shown} / {total} 个任务",cookDish:"烹制 {n} 份{recipe}",cookDishOne:"烹制 1 份{recipe}",accountCookInfo:"统计从篝火或炉灶领取的份数。领取奖励不会消耗菜肴。",
    sections:"任务分类",completedSummary:"已领取 {done}/{total} 个任务奖励（{percent}）",refresh:"新任务刷新时间：{time}（巴西利亚时间）",dailyInfo:"完成目标即可领取奖励。",
    accountInfo:"完成这些长期目标，让农场不断成长。",
    empty:"暂时没有可用任务。",offline:"请登录后查看任务。",
    claim:"领取",deliverAction:"交付 {n} 件",claimed:"已领取",waiting:"进行中",working:"正在领取…",
    deliverGold:"交付 {n} 件{goldItem}",goldDeliveryInfo:"仅接受黄金品质。不会消耗普通物品。",
    goldDeliveryConfirm:"将交付 {n} 件{goldItem}，获得 {coins} 金币和 {xp} 经验。",confirmGoldDelivery:"确认交付",cancelGoldDelivery:"取消",goldItem:"黄金物品",
    deliverInfo:"交付会扣除库存中的 {n} 件物品。",harvestInfo:"仅统计本任务期间的收获。",
    earned:"已领取奖励！",expired:"新的一天开始了，新任务已更新。",save:"无法保存，物品未被扣除。",error:"暂时无法领取。请检查进度后重试。",
    deliver:"交付 {n} 个{crop}",harvest:"收获 {n} 个{crop}",earn:"赚取 {n} 金币",
    match:"赢得 {n} 局三消",matchOne:"赢得 1 局三消",clear:"完成 {n} 个清理关卡",clearOne:"完成 1 个清理关卡",
    seed:"购买 {n} 包种子",seedOne:"购买 1 包种子",plant:"种植 {n} 颗种子",plantOne:"种植 1 颗种子",harvestAny:"收获 {n} 件农产品",harvestAnyOne:"收获 1 件农产品",
    level:"达到 {n} 级",expand:"购买 {n} 块扩展地",expandOne:"购买 1 块扩展地",house:"升级房屋 {n} 次",houseOne:"升级房屋 1 次",decorate:"保存 {n} 次农场布置",decorateOne:"保存 1 次农场布置",
    cook:"烹制 {n} 份{recipe}",deliverFood:"交付 {n} 份{recipe}",
    cookAny:"烹制 {n} 份菜肴",cookAnyOne:"烹制你的第一份菜肴",deliverFoodAny:"在每日任务中交付 {n} 份菜肴",
    cookInfo:"仅统计本任务期间在篝火或炉灶上烹制的菜肴。",
    progress:"{current} / {target}",reward:"奖励：{coins} 金币，{xp} 经验。"
  }
};

const kinds={deliver:"inventory",deliverGold:"star",harvest:"crop",earn:"coin",match:"play",clear:"trash",seed:"seed",plant:"seed",harvestAny:"crop",level:"star",expand:"plus",house:"home",decorate:"edit",skillNodes:"star",skillUpgrades:"plus",skillNodeLevel:"ranking",skillDirectPlant:"seed",skillDirectFeed:"farm"};
const sections={daily:"dice",account:"star",tutorial:"play"};
const dishPageSize=12;
const readyCount=goals=>goals.filter(goal=>goal.ready&&!goal.claimed).length;
export function missionProgress(goals){
  const total=goals.length,done=goals.reduce((n,goal)=>n+Number(goal.claimed===true),0);
  // Show a tenth of a percent without rounding an unfinished list up to 100%.
  return {total,done,share:total?Math.floor(done*1000/total)/1000:0};
}
const inProgressFirst=(a,b)=>Number(a.claimed)-Number(b.claimed)||Number(b.ready)-Number(a.ready);
const searchForm=value=>value.normalize("NFD").replace(/\p{M}/gu,"").toLocaleLowerCase(lang()).trim();
const lang=()=>typeof language!=="undefined"&&text[language]?language:"pt-BR";
const t=(key,values={})=>(text[lang()][key]||"").replace(/\{(\w+)\}/g,(_,name)=>values[name]??"");
const format=n=>new Intl.NumberFormat(lang()).format(n);
const uint=value=>{const n=Number(value);return Number.isFinite(n)?Math.max(0,Math.min(Number.MAX_SAFE_INTEGER,Math.trunc(n))):0;};
const add=(parent,tag,cls,value)=>{
  const el=document.createElement(tag);
  if(cls) el.className=cls;
  if(value!==undefined) el.textContent=value;
  parent.append(el);
  return el;
};
const icon=(parent,id,cls="farm-ui-sprite")=>{
  const src=typeof farmSpriteData!=="undefined"?farmSpriteData[id]:null;
  if(!src)return;
  const img=add(parent,"img",cls);img.src=src;img.alt="";img.draggable=false;img.setAttribute("aria-hidden","true");
};
const button=(parent,cls,label,fn)=>{
  const result=add(parent,"button",cls);result.type="button";if(label)result.textContent=label;
  result.addEventListener("click",fn);
  return result;
};
let mounted=null;

export function mountFarmMissions(){
  if(mounted)return mounted;
  const trigger=document.getElementById("farmMissionsButton");
  if(!trigger)return null;
  const badge=document.getElementById("farmMissionsReadyCount");
  const dialog=add(document.body,"dialog","farm-visits-dialog farm-missions-dialog");
  dialog.id="farmMissionsDialog";dialog.setAttribute("aria-labelledby","farmMissionsTitle");
  const panel=add(dialog,"section","seed-shop-card farm-visits-panel farm-missions-panel");
  const header=add(panel,"header","seed-shop-head");
  icon(header,"check","farm-ui-sprite panel-title-sprite");
  const heading=add(header,"h2",null,t("missions"));heading.id="farmMissionsTitle";
  const dismiss=button(header,"seed-shop-close","",()=>close());
  dismiss.autofocus=true;icon(dismiss,"close");
  const tabs=add(panel,"div","shop-tabs farm-rank-tabs farm-missions-tabs");
  tabs.setAttribute("role","tablist");
  const notice=add(panel,"p","farm-missions-notice");
  notice.setAttribute("role","status");
  const body=add(panel,"div","farm-missions-body");
  body.id="farmMissionsBody";
  const buttons=new Map();
  const pending=new Set();
  let goldConfirmation=null;
  let selected="daily",timer=0,queued=false,run=0,nudgeTimer=0,badgeTimer=0,badgeQueued=false;
  let accountSection="general";
  const browse={dishes:{query:"",limit:dishPageSize},gold:{query:"",limit:dishPageSize}};
  const canOpen=()=>typeof dialog.showModal==="function"&&navigator.onLine!==false&&!document.querySelector("#farmLoginGate[open]")&&
    (typeof window.LittleFarmCanPlay!=="function"||window.LittleFarmCanPlay());
  function setReadyBadge(control,marker,name,count,progressLabel=""){
    if(marker){
      marker.textContent=count?format(count):"";
      marker.hidden=count===0;
    }
    const summary=count?t(count===1?"badgeAriaOne":"badgeAria",{n:format(count)}):"";
    control.setAttribute("aria-label",[name,progressLabel,summary].filter(Boolean).join(" · "));
  }
  function updateProgress(marker,goals){
    const {total,done,share}=missionProgress(goals);
    const percent=new Intl.NumberFormat(lang(),{style:"percent",maximumFractionDigits:1}).format(share);
    const numbers={done:format(done),total:format(total),percent};
    marker.textContent=numbers.done+"/"+numbers.total+" · "+percent;
    return t("completedSummary",numbers);
  }
  function updateTabProgress(key,goals){
    const entry=buttons.get(key);
    entry.progressLabel=updateProgress(entry.progress,goals);
    setReadyBadge(entry.tab,entry.marker,t(key),readyCount(goals),entry.progressLabel);
  }
  function appendReadyBadge(control){
    control.classList.add("farm-mission-badge-host");
    const marker=add(control,"b","farm-mission-tab-badge");
    marker.hidden=true;marker.setAttribute("aria-hidden","true");
    return marker;
  }
  function refreshBadge(){
    clearTimeout(badgeTimer);badgeTimer=0;
    const api=window.LittleFarmMissions;
    const daily=api&&canOpen()&&window.LittleFarmCanPlay?.()===true?api.daily():null;
    const dailyCount=daily?readyCount(daily.goals):0;
    const accountCount=daily?(typeof api.accountReadyCount==="function"?api.accountReadyCount():readyCount(api.account())):0;
    setReadyBadge(trigger,badge,t("missions"),dailyCount+accountCount);
    for(const [key,count] of [["daily",dailyCount],["account",accountCount]]){
      const entry=buttons.get(key);
      if(entry){
        if(key==="daily"&&dialog.open&&daily)entry.progressLabel=updateProgress(entry.progress,daily.goals);
        setReadyBadge(entry.tab,entry.marker,t(key),count,entry.progressLabel);
      }
    }
    if(daily&&Number.isFinite(daily.nextReset)){
      const wait=Math.max(70,Math.min(2147483000,daily.nextReset-Date.now()+70));
      badgeTimer=setTimeout(refreshBadge,wait);
    }
  }
  function queueBadge(){
    if(badgeQueued)return;
    badgeQueued=true;queueMicrotask(()=>{badgeQueued=false;refreshBadge();});
  }
  const afterClose=()=>{
    goldConfirmation=null;
    clearTimeout(timer);clearTimeout(nudgeTimer);timer=0;nudgeTimer=0;
    ++run;
    trigger.setAttribute("aria-expanded","false");notice.textContent="";
    body.replaceChildren();
    window.dispatchEvent(new CustomEvent("littlefarm-missions-visibility",{detail:{open:false}}));
  };
  const close=()=>{if(dialog.open)dialog.close();};
  dialog.addEventListener("close",afterClose);
  dialog.addEventListener("cancel",event=>{event.preventDefault();close();});
  dialog.addEventListener("click",event=>{if(event.target===dialog)close();});
  trigger.setAttribute("aria-haspopup","dialog");
  trigger.setAttribute("aria-controls",dialog.id);
  trigger.setAttribute("aria-expanded","false");

  for(const [key,art] of Object.entries(sections)){
    const tab=button(tabs,"shop-tab","",()=>select(key));
    tab.id="farmMissionTab-"+key;tab.setAttribute("role","tab");tab.setAttribute("aria-controls",body.id);
    icon(tab,art);
    const group=add(tab,"span","farm-mission-tab-text"),label=add(group,"span");
    const progress=key==="tutorial"?null:add(group,"small","farm-mission-tab-progress");
    if(progress)progress.setAttribute("aria-hidden","true");
    const marker=key==="tutorial"?null:appendReadyBadge(tab);
    buttons.set(key,{tab,label,marker,progress,progressLabel:""});
    tab.addEventListener("keydown",event=>{
      const keys=Object.keys(sections);let index=keys.indexOf(key);
      switch(event.key){
        case "ArrowRight": index=(index+1)%keys.length;break;
        case "ArrowLeft": index=(index+keys.length-1)%keys.length;break;
        case "Home": index=0;break;
        case "End": index=keys.length-1;break;
        default:return;
      }
      event.preventDefault();
      select(keys[index]);buttons.get(keys[index]).tab.focus();
    });
  }

  function localize(){
    heading.textContent=t("missions");
    dismiss.setAttribute("aria-label",t("close"));dismiss.title=t("close");
    tabs.setAttribute("aria-label",t("sections"));
    for(const [key,{tab,label}] of buttons){
      label.textContent=t(key);
      tab.tabIndex=selected===key?0:-1;
      tab.setAttribute("aria-selected",String(selected===key));
      tab.classList.toggle("active",selected===key);
    }
    const triggerLabel=trigger.querySelector("span");
    if(triggerLabel) triggerLabel.textContent=t("missions");
    queueBadge();
    body.setAttribute("role","tabpanel");body.setAttribute("aria-labelledby",buttons.get(selected).tab.id);
  }

  function select(key){
    selected=key;goldConfirmation=null;notice.textContent="";panel.scrollTop=0;draw();
  }

  function show(key){
    if(!canOpen()||dialog.open)return false;
    if(typeof closeOtherMenus==="function")closeOtherMenus();
    select(key);
    dialog.showModal();trigger.setAttribute("aria-expanded","true");
    window.dispatchEvent(new CustomEvent("littlefarm-missions-visibility",{detail:{open:true}}));
    return true;
  }

  function openTutorial(options={}){
    if(!canOpen())return false;
    close();
    if(typeof closeOtherMenus==="function")closeOtherMenus();
    if(typeof window.LittleFarmPracticeMenu==="function"){window.LittleFarmPracticeMenu();return true;}
    return startFarmTraining(options);
  }

  function closeMissions(){
    close();
    stopFarmTraining("interrupted");
  }

  function message(key){
    clearTimeout(nudgeTimer);notice.textContent=t(key);
    nudgeTimer=setTimeout(()=>{notice.textContent="";},5000);
  }

  async function claim(goal){
    const api=window.LittleFarmMissions,version=run;
    if(!canOpen()||!api?.claim||pending.has(goal.id))return;
    pending.add(goal.id);draw();
    try{
      const result=await api.claim(goal.id);
      if(dialog.open&&version===run)message(result?.ok?"earned":(["expired","save"].includes(result?.reason)?result.reason:"error"));
    }catch(_){
      if(dialog.open&&version===run)message("error");
    }finally{
      pending.delete(goal.id);
      if(dialog.open&&version===run){draw();if(document.activeElement===document.body)buttons.get(selected)?.tab.focus();}
    }
  }

  function missionCard(parent,goal){
    const target=Math.max(1,uint(goal.target)), count=Math.min(target,uint(goal.progress));
    const n=format(target),crop=goal.crop?(typeof cropName==="function"?cropName(goal.crop,lang()):goal.crop):"";
    const recipe=goal.recipe?(typeof farmCookingName==="function"?farmCookingName(goal.recipe):goal.recipe):"";
    const isGolden=goal.kind==="deliverGold";
    const golden=isGolden&&goal.goldItem&&typeof farmGoldItemInfo==="function"?farmGoldItemInfo(goal.goldItem.kind,goal.goldItem.id,lang()):null;
    const goldItem=isGolden?(golden?.name||t("goldItem")):"";
    const title=t(target===1&&text[lang()][goal.kind+"One"]?goal.kind+"One":goal.kind,{n,crop,recipe,goldItem});
    if(!title)return;
    const card=add(parent,"li","farm-mission-card");
    if(isGolden)card.dataset.variant="gold";
    if(goal.claimed)card.dataset.state="claimed";
    else if(goal.ready)card.dataset.state="ready";
    const art=add(card,"div","farm-mission-art");
    const isFood=["cook","cookDish","cookAny","deliverFood","deliverFoodAny"].includes(goal.kind);
    const dishArt=isFood?((goal.recipe&&typeof farmCookingArt==="function"?farmCookingArt(goal.recipe):null)||"assets/farm-painted/cooking-dish.webp"):null;
    const cropArt=goal.crop&&typeof cropRasterSprite==="function"?cropRasterSprite(goal.crop,"produce"):null;
    const itemArt=golden?.art||dishArt||cropArt;
    if(itemArt){
      const img=add(art,"img","farm-ui-sprite"+(isGolden?" farm-golden-art":""));img.src=itemArt;img.alt="";img.draggable=false;img.setAttribute("aria-hidden","true");
    }else icon(art,kinds[goal.kind]||"star");
    const summary=add(card,"div","farm-mission-summary");
    add(summary,"h3",null,title);
    const delivery=goal.kind==="deliver"||goal.kind==="deliverFood"||isGolden;
    const info=isGolden?"goldDeliveryInfo":delivery?"deliverInfo":goal.kind==="harvest"?"harvestInfo":goal.kind==="cook"?"cookInfo":goal.kind==="cookDish"?"accountCookInfo":null;
    if(info)add(summary,"p","farm-mission-description",t(info,{n}));
    const progressRow=add(card,"div","farm-mission-progress");
    const progress=add(progressRow,"progress");progress.max=target;progress.value=goal.claimed?target:count;
    const value=t("progress",{current:format(progress.value),target:n});
    progress.setAttribute("aria-label",title);progress.setAttribute("aria-valuetext",value);
    add(progressRow,"span",null,value);
    const actions=add(card,"div","farm-mission-footer");
    const reward=add(actions,"div","farm-mission-reward");reward.setAttribute("aria-label",t("reward",{coins:format(uint(goal.coins)),xp:format(uint(goal.xp))}));
    if(goal.coins){const gold=add(reward,"span");icon(gold,"coin");gold.append("+"+format(uint(goal.coins)));}
    if(goal.xp){const xp=add(reward,"span");icon(xp,"star");xp.append("+"+format(uint(goal.xp))+" XP");}
    if(goal.claimed){const done=add(actions,"span","farm-mission-claimed");icon(done,"check");done.append(t("claimed"));}
    else if(goal.ready){
      const busy=pending.has(goal.id);
      const take=button(actions,"seed-buy farm-mission-claim",busy?t("working"):delivery?t("deliverAction",{n}):t("claim"),()=>{
        if(!isGolden){void claim(goal);return;}
        goldConfirmation=goal.id;draw();
        body.querySelector(".farm-gold-delivery-cancel")?.focus({preventScroll:true});
      });
      take.disabled=busy||(isGolden&&goldConfirmation===goal.id);
      if(isGolden&&goldConfirmation===goal.id){
        const confirm=add(card,"div","farm-gold-delivery");
        const msg=t("goldDeliveryConfirm",{n,goldItem,coins:format(uint(goal.coins)),xp:format(uint(goal.xp))});
        add(confirm,"p",null,msg);
        button(confirm,"seed-buy farm-mission-claim farm-gold-delivery-cancel",t("cancelGoldDelivery"),()=>{
          goldConfirmation=null;draw();
          [...body.querySelectorAll("[data-mission-id]")].find(el=>el.dataset.missionId===goal.id)?.focus({preventScroll:true});
        });
        button(confirm,"seed-buy farm-mission-claim",t("confirmGoldDelivery"),()=>{goldConfirmation=null;void claim(goal);});
      }
      take.dataset.missionId=goal.id;
    } else add(actions,"span","farm-mission-waiting",t("waiting"));
  }

  function missionList(parent,goals){
    const list=add(parent,"ul","farm-mission-list");list.setAttribute("role","list");
    goals.forEach(goal=>missionCard(list,goal));
  }
  function drawAccount(goals){
    const gold=[],dishes=[],skills=[],general=[];
    for(const goal of goals)(goal.kind==="deliverGold"?gold:goal.recipe?dishes:goal.group==="skills"?skills:general).push(goal);
    const filters=add(body,"div","farm-account-mission-filters");
    [
      ["general","generalGoals",general],["skills","skillGoals",skills],["dishes","dishGoals",dishes],["gold","goldGoals",gold]
    ].forEach(([key,label,rows])=>{
      const filter=button(filters,"seed-buy farm-mission-category","",()=>{
        if(accountSection===key)return;
        accountSection=key;goldConfirmation=null;draw();
        body.querySelector('[data-mission-filter="'+key+'"]')?.focus({preventScroll:true});
      });
      add(filter,"span",null,t(label));
      const progress=add(filter,"small","farm-mission-tab-progress");
      progress.setAttribute("aria-hidden","true");
      setReadyBadge(filter,appendReadyBadge(filter),t(label),readyCount(rows),updateProgress(progress,rows));
      filter.dataset.missionFilter=key;
      filter.setAttribute("aria-pressed",String(accountSection===key));
    });
    if(accountSection==="general"){
      if(general.length)missionList(body,general.sort(inProgressFirst));
      else add(body,"p","farm-missions-empty",t("empty"));
      return;
    }
    if(accountSection==="skills"){
      add(body,"p","seed-inventory",t("skillInfo"));
      if(skills.length)missionList(body,skills.sort(inProgressFirst));
      else add(body,"p","farm-missions-empty",t("empty"));
      return;
    }
    const isGold=accountSection==="gold",rows=isGold?gold:dishes,state=browse[accountSection];
    if(!rows.length){add(body,"p","farm-missions-empty",t(isGold?"goldEmpty":"dishEmpty"));return;}
    const label=t(isGold?"goldSearch":"dishSearch"),input=add(body,"input","farm-mission-dish-search");
    input.type="search";input.placeholder=label;input.setAttribute("aria-label",label);
    input.value=state.query;
    const results=add(body,"div","farm-mission-dish-results");
    const names=new Map(rows.map(goal=>[goal.id,isGold?
      (typeof farmGoldItemInfo==="function"?farmGoldItemInfo(goal.goldItem.kind,goal.goldItem.id,lang())?.name:null)||goal.goldItem.key:
      typeof farmCookingName==="function"?farmCookingName(goal.recipe,lang()):goal.recipe]));
    const collator=new Intl.Collator(lang()),name=goal=>names.get(goal.id);
    rows.sort((a,b)=>inProgressFirst(a,b)||((a.level||0)-(b.level||0))||collator.compare(name(a),name(b))||a.target-b.target);
    function drawList(){
      results.replaceChildren();
      const q=searchForm(state.query),matching=q?rows.filter(goal=>searchForm(name(goal)).includes(q)):rows;
      if(!matching.length){add(results,"p","farm-missions-empty",t(isGold?"goldNoResults":"dishNoResults"));return;}
      const page=matching.slice(0,state.limit);
      const counter=add(results,"p","farm-mission-dish-count",t("dishShown",{shown:format(page.length),total:format(matching.length)}));
      counter.setAttribute("role","status");counter.tabIndex=-1;
      missionList(results,page);
      if(page.length<matching.length){
        button(results,"seed-buy farm-mission-dish-more",t("dishMore"),()=>{
          state.limit+=dishPageSize;drawList();
          (results.querySelector(".farm-mission-dish-more")||results.querySelector(".farm-mission-dish-count"))?.focus({preventScroll:true});
        });
      }
    }
    input.addEventListener("input",()=>{state.query=input.value;state.limit=dishPageSize;goldConfirmation=null;drawList();});
    drawList();
  }

  function draw(){
    clearTimeout(timer);timer=0;localize();body.replaceChildren();
    const api=window.LittleFarmMissions;
    const day=api?.daily(),account=api?.account();
    if(day&&Array.isArray(day.goals))updateTabProgress("daily",day.goals);
    if(Array.isArray(account))updateTabProgress("account",account);
    if(selected==="tutorial"){
      add(body,"p","seed-inventory",t("guideHelp"));
      const buttons=add(body,"div","farm-tutorial-options");
      button(buttons,"seed-buy farm-mission-claim",t("guide"),()=>openTutorial()).id="farmPracticeStart";
      return;
    }
    if(!api){add(body,"p","seed-inventory",t("offline"));return;}
    const daily=selected==="daily"?day:null;
    const goals=daily?.goals??account;
    const info=add(body,"div","seed-inventory farm-missions-summary");
    add(info,"span",null,t(daily?"dailyInfo":"accountInfo"));
    if(daily&&Number.isFinite(daily.nextReset)){
      const remaining=daily.nextReset-Date.now();
      if(remaining>0){
        const formatted=new Intl.DateTimeFormat(lang(),{timeZone:"America/Sao_Paulo",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).format(new Date(daily.nextReset));
        add(info,"strong",null,t("refresh",{time:formatted}));
        // Refresh once at the rollover without polling the database.
        timer=setTimeout(()=>{if(dialog.open&&selected==="daily")draw();},Math.min(2147483000,remaining+70));
      }
    }
    if(!Array.isArray(goals)||!goals.length){goldConfirmation=null;add(body,"p","farm-missions-empty",t("empty"));return;}
    if(goldConfirmation&&!goals.some(goal=>goal.id===goldConfirmation&&goal.ready))goldConfirmation=null;
    if(daily)missionList(body,goals.slice().sort(inProgressFirst));
    else drawAccount(goals);
  }

  trigger.addEventListener("click",()=>show("daily"));
  window.FarmSaveStore?.onWrite(queueBadge);
  const loginGate=document.getElementById("farmLoginGate");
  if(loginGate)new MutationObserver(queueBadge).observe(loginGate,{attributes:true,attributeFilter:["open"]});
  document.addEventListener("visibilitychange",()=>{if(!document.hidden)queueBadge();});
  window.addEventListener("online",queueBadge);
  function refreshMissions(){
    queueBadge();
    if(queued||!dialog.open||selected==="tutorial")return;
    queued=true;queueMicrotask(()=>{queued=false;if(dialog.open&&selected!=="tutorial")draw();});
  }
  window.addEventListener("littlefarm-missions-change",refreshMissions);
  window.addEventListener("littlefarm-skills-change",refreshMissions);
  document.getElementById("languageSelect")?.addEventListener("change",()=>{
    if(dialog.open)draw();else localize();
  });
  window.addEventListener("offline",()=>{closeMissions();queueBadge();});
  mounted={openTutorial,close:closeMissions};
  window.openFarmTutorial=openTutorial;
  window.closeFarmMissions=closeMissions;
  localize();
  window.dispatchEvent(new Event("littlefarm-missions-ready"));
  return mounted;
}

mountFarmMissions();
