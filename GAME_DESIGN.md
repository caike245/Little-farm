# Little Farm — Game Design v0.2

## Conceito
Jogo casual mobile vertical, inicialmente offline, de Match-3 e reconstrução gradual de uma fazenda. A tela inicial começa sem casas, prédios, cercas construídas, cultivos ou animais. O terreno tomado por pedras, galhos, grama alta, garrafas vazias e latas velhas inclui quatro espaços futuros sujos: galinheiro, curral, pomar e celeiro. O jogador limpa os espaços jogando e constrói neles em etapas futuras.

## Ciclo principal
Jogar uma fase para limpar o terreno e ganhar moedas → comprar sementes → vencer uma missão Match-3 para plantar → acompanhar o crescimento → vencer uma missão de colheita → subir o nível e liberar novos cultivos; depois, construir abrigos e alojar animais.

O tabuleiro só apresenta famílias de peças que correspondem a recursos ou atividades disponíveis na fazenda. A especificação das fases sem total fixo e do primeiro arco de 10 fases está em `PROGRESSAO_FAZENDA_E_MATCH3.md`.

## Telas
- Fazenda: cenário evolutivo e poucos ícones de ação contextual.
- Puzzle: objetivo curto, movimentos, tabuleiro, pausa, COMBO e efeitos.
- Mapa de fases: progresso e recompensas.
- Mercado: primeiro libera somente sementes de cenoura.
- Coleção: cultivos, animais e produtos já encontrados.
- Configurações: idioma, volumes independentes de música/efeitos e acessibilidade.

## Estado inicial e progressão
Novo jogo começa com uma área natural cheia de pedras, galhos, grama alta, garrafas vazias e latas velhas. Não há construções, plantações, cercas de fazenda ou animais. Quatro lotes identificados para galinheiro, curral, pomar e celeiro também começam cobertos por mato e são limpos ao concluir as fases 2, 5, 8 e 10. Limpar um lote não constrói nele. As primeiras 10 fases limpam partes desse terreno; não há quantidade final fixa de fases, e novas serão acrescentadas conforme o conteúdo ficar pronto. Os recursos esgotados deixam de aparecer no Match-3 e não retornam em replay. Depois da limpeza, o mercado abre com a cenoura no nível 1; a maçã libera no nível 6 e as demais culturas entre os níveis 2 e 10. Plantio é uma missão Match-3 da semente escolhida, com terra, enxada, minhoca, pedrinha, água e esterco. Colheita é outra missão Match-3 com o produto-alvo, tesouras, bichos perigosos e poucas peças douradas. Animais exigem abrigo e alojamento antes de aparecerem, e produtos animais exigem produção disponível.

A progressão depende das fases e do que foi efetivamente feito: lotes limpos, canteiros arados, sementes plantadas, colheitas e animais alojados. Recompensas precisam evitar bloqueio caso moedas sejam gastas em itens opcionais.

## Protótipo atual versus direção planejada
O HTML entregue começa com terreno natural e quatro lotes futuros sujos; apresenta o primeiro arco jogável de 10 fases de limpeza. Os sprites de entulho desaparecem do terreno conforme as combinações são feitas; os lotes ficam limpos nas fases 2, 5, 8 e 10, e a placa na trilha mostra o avanço acumulado. A partida mantém XP e nível, além dos desbloqueios de peças especiais nos níveis 2, 4, 6 e 8.

Depois da décima fase, o mapa abre um campo limpo com um canteiro liberado; canteiros adicionais são comprados na loja por 100 moedas cada, já limpos, enquanto houver espaço no terreno liberado. Os canteiros liberados podem ser reposicionados no editor de cenário. Plantio combina 6 sementes, 8 terras, 4 águas e 3 estercos; enxada, minhocas e pedrinhas completam o tabuleiro. Colheita combina 12 peças da cultura escolhida e tesouras; três bichos da fruta causam derrota, e um trio dourado dá 10 moedas. Frutas perenes voltam a crescer no mesmo canteiro. O catálogo tem 10 frutas e 10 legumes liberados por nível, cenoura no nível 1 e maçã no nível 6. Moedas, XP, sementes e os índices dos canteiros persistem no esquema 14; migrações de saves antigos preservam sem custo todos os canteiros que já estavam liberados. A casa avariada já aparece na fazenda inicial; os animais continuam planejados.

## Direção visual
Arte 2D colorida de jogo casual, com cenário rural vertical pintado, sprites raster de entulho e lotes, e HUD de madeira integrado ao mundo. O cenário mostra campo aberto; os lotes mudam de sujos para limpos com as fases. O campo de plantio e os canteiros usam ilustração pintada em luz quente. O terreno é o foco da fazenda, enquanto objetivo e tabuleiro são o foco da partida. Construções surgem somente como resultado da progressão. Manter controles limpos, ícones SVG coerentes e pouco texto.

## Idiomas e localização
O jogo terá português do Brasil (`pt-BR`), inglês (`en`) e chinês simplificado (`zh`). A seleção de idioma fica nas configurações e a escolha é salva no dispositivo. Traduzir menus, instruções, objetivos, botões, mensagens, itens, notificações e telas de resultado. Trocar idioma não altera tabuleiro, economia nem progresso.

## Áudio e feedback
Manter três músicas ambiente originais, escolhidas aleatoriamente sem repetir a mesma em sequência. Separar música e efeitos com controles independentes de ligar/desligar e volume visível. Trocas, recursos removidos, colheitas e combos têm sons próprios; combos recebem camadas progressivamente mais empolgantes.

## Entrada e fluidez
Arrastar peças vizinhas ou tocar em duas peças. Durante o arraste, destacar apenas os quatro destinos ortogonais válidos; ao soltar para uma direção, tentar a troca naquela direção. Troca inválida volta com animação clara. Resolução usa gravidade por coluna, reaproveita elementos e não aceita nova entrada até terminar a cascata.

## Missões e tutorial

A engrenagem da fazenda fica no topo, à direita das moedas. O menu inferior abre Missões com três abas: Diárias, Da conta e Tutorial. Novas contas começam com um tutorial guiado que destaca o próximo toque e bloqueia os outros controles. Pular fica sempre disponível; Missões → Tutorial permite repetir o guia. O tutorial não exige compra, mudança de nome nem reforma da fazenda.

As diárias viram à meia-noite UTC. Sorteio por conta e data: durante a limpeza, ganhar moedas e vencer partidas; depois, ganhar moedas, colher e entregar produtos adequados ao nível do jogador. As entregas usam a quantidade indicada de produtos, não sementes. O progresso de colheita conta itens efetivamente guardados, e o de moedas conta ganhos do jogo e vendas, não recompensas de outras missões. Marcos permanentes recompensam a limpeza, partidas, sementes, plantio, colheita, nível, edição, expansão e reformas.

Moedas, XP, entregas e resgates ficam no mesmo save privado das outras ações. Não há coleção, consulta nem cron extra no Firebase, e as telas só consultam o estado carregado.

A limpeza inicial começa nos botões **Limpar** sobre os lixos no mapa, não nas Configurações. Escolher um lixo abre uma partida para limpar aquele ponto. Pontos maiores podem exigir duas vitórias; uma derrota ou saída não remove o lixo.

### Habilidades da conta

Missões fica no quarto espaço da barra inferior. O botão **Mais (⋯)** abre Ranking e Habilidades. O mapa amplo permite arrastar e explorar ramos assimétricos. Cada compra revela os próximos nós do seu ramo. O sorteio varia por conta e considera todos os bônus com níveis disponíveis, exceto o tipo do nó imediatamente ligado como predecessor. Nós visíveis não mudam ao recarregar; os níveis comprados na árvore antiga são mantidos. Cada bônus incremental tem até 20 níveis, com o dobro do preço por nível do mesmo bônus. Inventário é o primeiro nó de 200 moedas e dá um slot além da capacidade da casa por nível. Plantio Direto é um desbloqueio único separado de 10.000 moedas que pode ser comprado desde o início; culturas de colheita única passam a ser plantadas sem Match-3 (não elimina o minijogo de colheita nem altera as perenes).

- Lavoura: por nível, 1% menos do efeito dos climas negativos (não reduz o bônus da chuva), 1% menos de tempo de produção de itens não culinários e 1% de chance de uma unidade extra por colheita.
- Economia: 1% mais moedas em vendas ao jogo, 1% mais XP e 0,1 ponto percentual a mais de chance de item dourado por nível. As frações de XP e moedas são guardadas até completar uma unidade. Ovos incubados conservam a probabilidade original de nascer um pintinho dourado.
- Cozinha: 1% menos do tempo de preparo por nível, chance de 1% por nível de poupar uma unidade de ingrediente (não o combustível) e chance de 1% por nível de render um prato adicional, por porção.
- Animais: 1% de chance por nível de um ovo a mais por galinha ou um leite a mais por vaca.

As compras salvam saldo e nível da habilidade na mesma alteração de progresso no Realtime Database. Não há consultas extras para abrir a árvore. A árvore não entra no perfil público.

Após comprar Plantio Direto, o nó vizinho de Alimentação Direta é revelado. Custa 20.000 moedas uma única vez e dispensa o Match-3 para alimentar o galinheiro ou o curral, inclusive ao escolher alimentar de novo após uma coleta. Continua gastando uma ração ou um feno por ciclo. Os tempos, os bônus de produção e o Match-3 de coleta não mudam.

### Ranking de missões

Em **Mais → Ranking → Missões**, cada recompensa de uma missão diária ou permanente (inclusive receitas e dourados) resgatada vale um ponto. Só o total é publicado, junto com os outros rankings às 21h de Brasília. A troca de diária não zera o total. Saves antigos reaproveitam os resgates ainda registrados; diárias antigas cujos registros já foram descartados não podem ser reconstruídas.

Cada nó de bônus (não os atalhos de compra única) começa no nível 1 e vai até 10. Cada melhoria acrescenta 5% do efeito base daquele nó de forma linear: 1%, 1,05%, 1,10% até 1,45%. A compra de outro nó do mesmo tipo continua dobrando. Ao melhorar o mesmo nó, o preço sobe 10% sobre o preço anterior daquele nó, começando pelo preço de aquisição e arredondando para cima em moedas inteiras. Por exemplo: nó de 200, primeira melhoria de 220, segunda de 242. Melhorar não revela novos ramos. Bônus do mesmo tipo se somam; o inventário libera espaços inteiros quando a soma cruza um inteiro. O nível individual, a árvore e o saldo fazem parte do mesmo salvamento da conta no Realtime Database, sem consulta ou gravação separada.

**Missões da conta → Aprimoramentos.** Metas permanentes por nós comprados, melhorias acumuladas, maior nível individual e desbloqueio dos dois atalhos. O jogo lê o progresso da árvore que já está no save, inclusive compras antigas. Resgatar rende moedas e XP, sem descontar moedas ou níveis, e conta no ranking de missões como as outras metas da conta.

## Ellie
Ellie tem 16 anos quando encontra uma cabana na floresta. Abandonada pelos pais, transforma o abandono em motivo para construir um lar e, um dia, chegar ao primeiro lugar no ranking de moedas. O diário tem cinco capítulos: a descoberta, a primeira semente após a limpeza e novas páginas nas reformas 1, 4 e 7. Nesses mesmos três marcos, suas roupas e seu penteado mudam; a personagem mantém o mesmo tamanho e identidade visual.
Ela caminha pelo terreno seco e liberado perto da casa. Os balões breves alternam os lembretes adequados à fazenda naquele momento: limpeza, canteiro, colheita, reforma, galinhas, ovos, leite, feno e incubadora. Toque na Ellie (ou abra sua história pelas configurações) para ler o diário ou ir diretamente ao ranking de moedas. O estado das falas, a posição e o visual são derivados no aparelho; não são salvos nem criam consultas ao banco.

### Habilidades da Ellie
- **Cozinheira**, 1.000 moedas: no diário da Ellie, o jogador ativa a automação. A cada preparo a Ellie escolhe o prato de maior preço de venda entre as receitas comuns liberadas para as quais há ingredientes e lenha comuns. Ela respeita o tempo de preparo, mas não precisa jogar Match-3.
- Usa uma madeira comum por preparo e apenas ingredientes comuns; só entrega pratos comuns. Não toca em preparos iniciados pelo jogador. Se a bolsa não comportar o prato pronto, ele espera na fogueira. Pausar impede novos preparos, mas não cancela o que já está no fogo.
- A automação roda localmente durante o jogo online e usa o mesmo salvamento da fazenda. Recolher e iniciar o próximo prato no mesmo ciclo é uma única gravação.

- A Ellie caminha até a fogueira antes de iniciar ou recolher um prato. Durante o preparo ela pode passear (ou se abrigar na escadinha no mau tempo). A ida é apenas visual e não consome recursos; se não houver caminho livre, ela espera. Coleta e início seguinte podem acontecer na mesma visita.
- **Cozinha AFK**, 2.000 moedas, vendida depois de Cozinheira: ao retornar online, a Ellie reconcilia até 8 horas de ausência em um único salvamento, usando a mesma ordem de receitas e apenas ingredientes comuns. Respeita pausa, inventário e panela manual. A marca de presença fica no dispositivo; não há checagens periódicas no Firebase.
- **Moedora**, 5.000 moedas, nível 18: faz um lote por vez no moinho, com intervalo de 5 minutos. Alterna entre ração, açúcar e farinha, pulando receitas bloqueadas ou sem ingredientes comuns. Usa o rendimento do moinho, incluindo a chance de produto dourado, e espera se o lote não couber no inventário.
- **Moedora AFK**, 10.000 moedas, após Moedora: calcula até 8 horas de moagem no retorno, com as mesmas regras e um único salvamento; pausar Moedora pausa as duas versões.
