export const FARM_TERMS_VERSION=1;
export function normalizeAcceptance(value){
 const {version,at}=value||{};
 return Number.isSafeInteger(version)&&version>0&&Number.isSafeInteger(at)&&at>0?{version,at}:null;
}
export function latestAcceptance(a,b){
 const x=normalizeAcceptance(a),y=normalizeAcceptance(b);
 return !x?y:!y?x:x.version!==y.version?(x.version>y.version?x:y):(x.at<=y.at?x:y);
}
export function acceptedTerms(value){return (normalizeAcceptance(value)?.version||0)>=FARM_TERMS_VERSION;}
export const FARM_TERMS_COPY={
 "pt-BR":{
 title:"Termos de Uso do Little Farm", settings:"Termos de Uso", version:"Versão 1 · 15/12/2026", prompt:"Leia os termos e confirme o aceite para continuar jogando.", choose:"Li e aceito os Termos de Uso.", accept:"Aceitar e jogar", leave:"Sair sem aceitar", close:"Fechar", failed:"Não foi possível registrar o aceite neste aparelho. Tente novamente.",
 sections:[
 ["1. Sobre o jogo","O Little Farm é um jogo online de entretenimento. Jogar é gratuito. Compras opcionais, quando disponíveis, têm preço e condições apresentados antes da confirmação. Moedas, fichas e itens são virtuais: não têm valor em dinheiro real e não podem ser sacados, revendidos por dinheiro nem usados em negociações fora do jogo."],
 ["2. Conta e progresso","Use a sua própria conta e proteja os dados de acesso. Não acesse contas de terceiros sem autorização, não se passe por outro jogador ou pela equipe e não venda nem compartilhe credenciais. O progresso depende da conexão e do salvamento. O jogo pode receber ajustes, correções, pausas de manutenção e mudanças em eventos, itens ou regras."],
 ["3. Conduta proibida","São proibidas mensagens, nomes ou outros conteúdos de natureza sexual, bem como racismo, discriminação, discurso de ódio, ameaças, assédio, golpes, fraude, spam, divulgação indevida de dados pessoais, trapaças e manipulação de recompensas, preços ou rankings. Essas regras valem para qualquer área do jogo e para os recursos de comunicação, se estiverem disponíveis."],
 ["4. Banimento e encerramento","As condutas proibidas neste termo podem resultar em remoção de conteúdo, suspensão ou banimento permanente, com encerramento e exclusão da conta e do progresso vinculado, conforme a gravidade, a reincidência e a legislação aplicável. Em casos graves, pode haver banimento direto, sem suspensão prévia. Dados que precisem ser mantidos por obrigação legal poderão ser preservados pelo prazo aplicável."],
 ["5. Mudanças nos termos","Uma nova versão poderá exigir outro aceite. Estes termos não afastam direitos garantidos pela lei. Recusar o aceite impede o acesso ao jogo, mas não apaga automaticamente a conta nem a fazenda."]
 ]},
 en:{
 title:"Little Farm Terms of Use",settings:"Terms of Use",version:"Version 1 · December 15, 2026",prompt:"Read and accept the terms to continue playing.",choose:"I have read and accept the Terms of Use.",accept:"Accept and play",leave:"Leave without accepting",close:"Close",failed:"Could not save your acceptance on this device. Please try again.",
 sections:[
 ["1. About the game","Little Farm is an online game for entertainment. It is free to play. Optional purchases, when available, show their price and terms before confirmation. Virtual coins, tokens and items have no real-world monetary value and cannot be withdrawn, sold for money or traded outside the game."],
 ["2. Account and progress","Use your own account and keep your credentials safe. Do not access another person's account without permission, impersonate a player or the team, or sell or share credentials. Progress depends on connectivity and saving. The game may receive adjustments, fixes, maintenance downtime, and changes to events, items or rules."],
 ["3. Prohibited conduct","Sexual messages, names or other content are prohibited, as are racism, discrimination, hate speech, threats, harassment, scams, fraud, spam, unauthorized sharing of personal data, cheating and manipulation of rewards, prices or rankings. These rules apply throughout the game and to communication features where available."],
 ["4. Bans and account closure","Violations may result in removal of content, suspension or a permanent ban with account closure and deletion of associated progress, depending on severity, repeat offenses and applicable law. Severe violations may be banned without a prior suspension. Data required by law may be retained for the applicable period."],
 ["5. Changes to these terms","A new version may require fresh acceptance. These terms do not waive rights provided by law. Declining prevents access to the game but does not automatically delete the account or farm."]
 ]},
 es:{
 title:"Términos de Uso de Little Farm",settings:"Términos de Uso",version:"Versión 1 · 15 de diciembre de 2026",prompt:"Lee y acepta los términos para seguir jugando.",choose:"Leí y acepto los Términos de Uso.",accept:"Aceptar y jugar",leave:"Salir sin aceptar",close:"Cerrar",failed:"No se pudo guardar tu aceptación en este dispositivo. Inténtalo de nuevo.",
 sections:[
 ["1. Sobre el juego","Little Farm es un juego en línea de entretenimiento. Jugar es gratis. Cuando haya compras opcionales disponibles, su precio y sus condiciones se mostrarán antes de confirmar. Las monedas, las fichas y los objetos son virtuales: no tienen valor monetario real y no se pueden retirar, vender por dinero ni intercambiar fuera del juego."],
 ["2. Cuenta y progreso","Usa tu propia cuenta y protege tus datos de acceso. No accedas a cuentas ajenas sin permiso, no suplantes a otros jugadores ni al equipo del juego y no vendas ni compartas tus credenciales. El progreso depende de la conexión y del guardado. El juego puede recibir ajustes, correcciones, pausas por mantenimiento y cambios en los eventos, los objetos o las reglas."],
 ["3. Conductas prohibidas","Se prohíben los mensajes, los nombres y otros contenidos de carácter sexual, así como el racismo, la discriminación, los discursos de odio, las amenazas, el acoso, las estafas, el fraude, el spam, la divulgación no autorizada de datos personales, las trampas y la manipulación de recompensas, precios o clasificaciones. Estas reglas se aplican en todo el juego y a las funciones de comunicación, si están disponibles."],
 ["4. Bloqueos y cierre de cuenta","Según la gravedad, la reincidencia y la legislación aplicable, las infracciones pueden dar lugar a la eliminación de contenido, la suspensión o el bloqueo permanente, con el cierre y la eliminación de la cuenta y del progreso asociado. Las infracciones graves pueden ocasionar un bloqueo sin suspensión previa. Los datos cuya conservación sea obligatoria por ley podrán mantenerse durante el plazo aplicable."],
 ["5. Cambios en estos términos","Es posible que debas aceptar una nueva versión de los términos. Estos términos no limitan los derechos reconocidos por ley. Si no los aceptas, no podrás acceder al juego, pero tu cuenta y tu granja no se eliminarán automáticamente."]
 ]},
 ja:{
 title:"Little Farm 利用規約",settings:"利用規約",version:"第1版 · 2026年12月15日",prompt:"プレイを続けるには、利用規約を読んで同意してください。",choose:"利用規約を読み、同意します。",accept:"同意してプレイ",leave:"同意せずに退出",close:"閉じる",failed:"この端末に同意情報を保存できませんでした。もう一度お試しください。",
 sections:[
 ["1. ゲームについて","Little Farm は娯楽を目的としたオンラインゲームです。無料でプレイできます。任意の購入が可能な場合は、確定前に価格と条件が表示されます。ゲーム内のコイン、トークン、アイテムに現実の金銭的価値はなく、現金化、金銭との引き換えによる売却、ゲーム外での取引はできません。"],
 ["2. アカウントと進行状況","ご自身のアカウントを使用し、ログイン情報を安全に管理してください。無断で他人のアカウントにアクセスすること、他のプレイヤーや運営チームになりすますこと、ログイン情報を販売または共有することは禁止です。進行状況の記録には接続と保存が必要です。ゲームでは調整、不具合修正、メンテナンスによる一時停止、イベント・アイテム・ルールの変更が行われることがあります。"],
 ["3. 禁止行為","性的な内容を含むメッセージ、名前、その他のコンテンツのほか、人種差別、その他の差別、ヘイトスピーチ、脅迫、嫌がらせ、詐欺、その他の不正行為、スパム、個人情報の無断公開、チート、報酬・価格・ランキングの操作を禁止します。これらの規則はゲーム内のすべての領域と、提供されている場合はコミュニケーション機能にも適用されます。"],
 ["4. 利用禁止とアカウントの終了","違反の重大性、繰り返しの有無、適用法令に応じて、コンテンツの削除、一時的な利用停止、またはアカウントと関連する進行状況の削除を伴う永久的な利用禁止となる場合があります。重大な違反の場合は、事前の利用停止なしに利用が禁止されることがあります。法律上保存が必要なデータは、該当する期間にわたって保持される場合があります。"],
 ["5. 規約の変更","規約の改定後は、改めて同意が必要になる場合があります。本規約は法令で保障される権利を制限しません。同意しない場合はゲームを利用できませんが、アカウントや農場が自動的に削除されることはありません。"]
 ]},
 zh:{
 title:"Little Farm 使用条款",settings:"使用条款",version:"第 1 版 · 2026 年 12 月 15 日",prompt:"请阅读并接受条款后继续游戏。",choose:"我已阅读并接受使用条款。",accept:"接受并开始游戏",leave:"不接受并退出",close:"关闭",failed:"无法在此设备上保存确认记录，请重试。",
 sections:[
 ["1. 关于游戏","Little Farm 是一款免费游玩的在线娱乐游戏。可选购买在提供时会在确认前标明价格及条件。游戏金币、代币和物品仅为虚拟道具，没有现实货币价值，不可提现、换钱或在游戏外交易。"],
 ["2. 账号和进度","请使用自己的账号并妥善保管登录凭证。禁止未经许可使用他人账号、冒充其他玩家或游戏团队，以及出售或分享登录凭证。游戏进度取决于联网与存档。游戏可能进行调整、修复、暂停维护，或更改活动、物品和规则。"],
 ["3. 禁止行为","禁止发布带有性内容的消息、名称或其他内容，也禁止种族歧视、其他歧视、仇恨言论、威胁、骚扰、诈骗、欺诈、垃圾信息、违规披露个人信息、作弊，以及操纵奖励、价格或榜单。规则适用于游戏的所有区域和可用的交流功能。"],
 ["4. 封禁和关闭账号","视违规严重程度、是否屡犯及适用法律而定，违规可能导致内容移除、暂停账号或永久封禁，以及关闭并删除账号和相关游戏进度。严重违规可不经暂停直接封禁。依法需保留的数据可按规定期限保留。"],
 ["5. 条款变更","更新条款后可能需要重新接受。本条款不限制法定权利。拒绝接受后不能进入游戏，但不会自动删除账号或农场。"]
 ]}
};
export function mountFarmTerms({host,locale,authenticated,isAccepted,accept,leave}){
 const make=(parent,tag,text)=>{const el=document.createElement(tag);if(text!==undefined)el.textContent=text;parent.append(el);return el;};
 const button=(parent,fn)=>{const el=make(parent,"button");el.type="button";el.addEventListener("click",fn);return el;};
 const settings=button(host,()=>open(false));settings.id="farmTermsSettings";settings.className="farm-account-sync";
 const dialog=make(document.body,"dialog");dialog.id="farmTermsDialog";dialog.className="farm-terms-dialog";dialog.setAttribute("aria-labelledby","farmTermsTitle");
 const heading=make(dialog,"h2");heading.id="farmTermsTitle";heading.tabIndex=-1;
 const meta=make(dialog,"small"),prompt=make(dialog,"p");
 const article=make(dialog,"article");article.tabIndex=0;
 const error=make(dialog,"p");error.className="farm-terms-error";error.setAttribute("role","alert");
 const agree=make(dialog,"label");const check=make(agree,"input");check.type="checkbox";
 const agreeText=make(agree,"span");
 const actions=make(dialog,"footer");
 const no=button(actions,async()=>{if(!required){dialog.close();return;}if(leaving)return;leaving=true;dialog.close();try{await leave();}finally{leaving=false;refresh();}});
 const yes=button(actions,()=>{if(!required||!check.checked)return;if(!accept()){error.textContent=copy().failed;return;}if(dialog.open)dialog.close();});
 yes.className="farm-terms-primary";
 let required=false,leaving=false;
 const copy=()=>FARM_TERMS_COPY[locale()]||FARM_TERMS_COPY["pt-BR"];
 function localize(){
  const t=copy();settings.textContent=t.settings;heading.textContent=t.title;meta.textContent=t.version;prompt.textContent=t.prompt;
  agreeText.textContent=t.choose;yes.textContent=t.accept;no.textContent=required?t.leave:t.close;
  article.replaceChildren();for(const [name,body] of t.sections){make(article,"h3",name);make(article,"p",body);}
 }
 function open(block){
  required=block;prompt.hidden=agree.hidden=yes.hidden=!block;check.checked=false;yes.disabled=true;error.textContent="";
  localize();if(!dialog.open)dialog.showModal();article.scrollTop=0;heading.focus({preventScroll:true});
 }
 function refresh(){
  settings.textContent=copy().settings;
  if(leaving)return;
  if(!authenticated()){if(dialog.open&&required)dialog.close();return;}
  if(!isAccepted()){if(!dialog.open||!required)open(true);}
  else if(dialog.open&&required)dialog.close();
 }
 check.addEventListener("change",()=>{yes.disabled=!check.checked;});
 dialog.addEventListener("cancel",event=>{if(required)event.preventDefault();});
 document.getElementById("languageSelect")?.addEventListener("change",()=>{settings.textContent=copy().settings;if(dialog.open)localize();});
 return {refresh};
}
