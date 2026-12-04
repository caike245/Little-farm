# Progressão da fazenda e do Match-3 — especificação principal

**Status:** o HTML implementa as 10 fases de limpeza, quatro lotes reservados, loja, missões Match-3 de plantio e colheita e um catálogo de 20 culturas. Após a fase 10, libera um canteiro gratuitamente; canteiros adicionais são comprados enquanto houver espaço por 100 moedas cada e já ficam limpos. Plantio usa sementes, terra, água e esterco; enxada, minhocas e pedras também aparecem. Colheita usa a cultura-alvo e tesouras, com bichos que encerram a partida e peças douradas que recompensam com 10 moedas. Frutas voltam a crescer no mesmo canteiro. Construções e animais seguem como etapas futuras.

## Experiência desejada

A primeira tela deve mostrar uma propriedade abandonada e silenciosa. Não existe casa, galinheiro, cerca construída, horta plantada, plantação ou animal no início. O terreno está tomado por pedras, galhos, grama alta, garrafas vazias e latas velhas. Quatro áreas nomeadas para galinheiro, curral, pomar e celeiro também começam cobertas por mato. As fases 2, 5, 8 e 10 limpam essas áreas, sem construir nada automaticamente. A fazenda ganha forma como resultado das ações do jogador: limpar, vencer missões de plantio, acompanhar o crescimento, colher e, mais tarde, construir abrigos para animais.

O tabuleiro acompanha exatamente o que existe na fazenda. Ele começa com peças de entulho. Cada combinação atualiza o estado salvo e reduz os sprites de material correspondentes no terreno; quando um recurso acaba na área ativa, ele deixa de aparecer no Match-3. A placa da trilha acompanha o avanço das fases. Novos tipos só entram depois que a fazenda e o jogador têm motivo para usá-los.

## Regras de progressão

1. **Estado único e persistente:** o terreno tem quantidades de pedra, galho, grama alta, garrafa vazia e lata velha por lote. Resolver objetivos reduz essas quantidades e atualiza os sprites da fazenda. Repetir fase não recria entulho já removido.
2. **Partida com propósito:** cada fase informa quais recursos ou tarefas estão ativos. O tabuleiro não oferece itens de colheita que ainda não foram plantados/desbloqueados.
3. **Desbloqueio gradual:** liberar culturas por nível, mas manter no tabuleiro da missão somente a cultura-alvo e suas peças de suporte para preservar leitura e combinações fáceis.
4. **Sem bloqueio de progresso:** recompensas das fases e da limpeza devem permitir pagar a próxima ação essencial. Se o jogador gastar moedas em opcional, partidas repetidas oferecem uma forma clara de recuperar o necessário.
5. **Progressão por atividade real:** nível da fazenda e desbloqueios consideram lotes limpos, canteiros arados, sementes compradas, plantas cultivadas/colhidas e animais alojados. A fase limita a sequência narrativa, mas não substitui essas condições.
6. **Regiões futuras também começam brutas:** abrir uma região permite viajar até um novo terreno ainda por desenvolver; não entrega construções nem plantações prontas.
7. **Persistência e clareza:** salvar moedas, inventário, estado de cada lote, sementes, plantas, abrigos, animais, nível e desbloqueios. Mostrar o próximo marco por ícone e requisito curto.

## Ordem de desbloqueio do tabuleiro e da fazenda

| Marco | Fazenda | Peças e objetivos no Match-3 | Ação/desbloqueio |
|---|---|---|---|
| A — Terreno tomado | Grama irregular coberta por pedra, galho, grama alta, garrafa vazia e lata velha; quatro lotes futuros sujos e identificados; nenhuma construção, plantio ou vida doméstica | Cinco peças de entulho raster. O objetivo de cada fase indica o material prioritário; nas fases mistas, qualquer entulho restante conta | Limpar o primeiro setor em 10 fases; as fases 2, 5, 8 e 10 limpam os lotes reservados |
| B — Solo e ferramentas | Campo limpo após as 10 fases; um canteiro gratuito liberado, com adicionais compráveis enquanto houver espaço | Terra, enxada, minhoca, pedrinha, água, esterco e semente formam a missão Match-3 de plantio | Liberar o primeiro canteiro ao vencer a fase 10; compras sequenciais na loja custam 100 moedas cada e já liberam canteiros limpos |
| C — Mercado e plantio | Um canteiro limpo após a fase 10; os adicionais são colocados em área liberada e ficam limpos ao serem comprados | Missão de plantio combina 6 sementes, 8 terras, 4 águas e 3 estercos; enxada, minhoca e pedrinha completam as peças | Comprar canteiros em ordem por 100 moedas cada; comprar a cultura desejada e vencer para consumir a semente e iniciar o crescimento |
| D — Primeira colheita | Cultivos mostram broto, crescimento, planta pronta e contagem para nova produção nas frutas | Missão de colheita combina 12 peças do produto e tesouras; três bichos da fruta causam derrota; trio dourado concede 10 moedas | Colher frutas perenes sem remover a árvore; legumes liberam o canteiro |
| E — Diversificação | 10 frutas e 10 legumes disponíveis por progressão de nível | O plantio e a colheita usam apenas a cultura escolhida para cada missão | Cenoura começa no nível 1; uma nova semente entra na loja nos níveis 5, 10, 15 e assim por diante, até o nível 95. |
| F — Animais | Primeiro abrigo é construído com moedas e materiais; animal só aparece depois de alojado | Ovos/leite/outros produtos entram como peças apenas enquanto o animal correspondente estiver na fazenda e houver produção disponível | Construir abrigo, adquirir/resgatar animal e iniciar produção |
| G — Expansão | Novos lotes e regiões seguem o mesmo ciclo: terreno bruto → limpeza → preparo → cultivo/construção | Cada região ativa seus recursos próprios; tipos esgotados ou inexistentes ficam fora do conjunto | Abrir áreas com moedas; viagem entre áreas abertas é gratuita |

## Sistema de nível do jogador e desbloqueios já implementados

O protótipo agora mostra um nível persistente do fazendeiro, barra de XP durante a partida e celebração animada ao subir de nível. Cada peça removida concede 2 XP (3 XP a partir do nível 8), e vencer uma fase concede 100 XP. Os limites cumulativos são: nível 2 = 100 XP, nível 3 = 220, nível 4 = 360, nível 5 = 520, nível 6 = 700, nível 7 = 900, nível 8 = 1.120, nível 9 = 1.360 e nível 10 = 1.620 XP. A curva permite alcançar os desbloqueios do arco inicial jogando suas fases. O valor atual é salvo junto ao progresso da fazenda.

| Nível | Desbloqueio jogável |
|---:|---|
| 2 | Peça de linha ao combinar 4 peças em sequência |
| 4 | Bomba de área ao formar cruzamentos |
| 6 | Peça arco-íris ao combinar 5 peças em sequência |
| 8 | Bônus maior de XP nas cascatas |

Durante a limpeza, as famílias de entulho entram gradualmente no conjunto de peças. Após a fase 10, o modo de plantio introduz ferramentas e insumos; o modo de colheita inclui cultura-alvo, tesouras, bichos e itens dourados. O catálogo de 20 culturas é liberado por nível. O HUD mostra XP, próximo marco, objetivo com sprite e jogadas restantes.

### Mercado, plantio e colheita

- O saldo inicial é 0; cada fase de limpeza vencida concede 15 moedas.
- Vencer a fase 10 libera o primeiro canteiro sem custo. A loja vende canteiros adicionais por 100 moedas cada, sem limite fixo; compras deixam o novo canteiro limpo. Canteiros legados que já estavam liberados permanecem sem custo.
- O catálogo tem 10 frutas e 10 legumes. Cenoura é a primeira semente, no nível 1. O catálogo libera uma nova variedade para compra nos níveis 5, 10, 15 e assim por diante, até 95. Sementes já compradas podem ser plantadas mesmo abaixo do novo nível da loja.
- Pacotes contêm 5 sementes de cenoura e 3 das demais culturas. Preços, tempo de crescimento e recompensa ficam no catálogo do HTML.
- Plantar inicia missão específica para a cultura selecionada. A semente só é consumida ao vencer.
- Colher exige 12 peças do produto-alvo; combinar tesouras limpa uma fileira. Três bichos combinados causam derrota e deixam a planta pronta para nova tentativa.
- Três peças douradas do produto-alvo concedem 10 moedas no momento da combinação. Frutas são perenes e voltam a crescer no mesmo canteiro; legumes liberam o canteiro.

## Fases sem quantidade final definida

O jogo não terá um número total de fases estabelecido. Novas fases serão acrescentadas conforme cada região, mecânica e arte ficarem prontas. O primeiro arco jogável do HTML tem **10 fases**, todas dedicadas à limpeza inicial. Depois desse arco, a progressão continua com solo, enxada, mercado, sementes, plantações, construções e animais, liberados em etapas implementadas e balanceadas.

### Primeiro arco — limpeza inicial (10 fases)

Nas fases 1–5, cada material é apresentado como objetivo principal na ordem abaixo. As fases 6–10 combinam os materiais já apresentados para limpar progressivamente o terreno. Metas e movimentos exatos serão balanceados durante a implementação.

| Fase | Objetivo principal |
|---:|---|
| 1 | Limpar pedras |
| 2 | Limpar galhos |
| 3 | Cortar a grama alta |
| 4 | Recolher garrafas vazias |
| 5 | Recolher latas velhas |
| 6 | Limpeza mista: pedras e galhos |
| 7 | Limpeza mista: grama alta e garrafas vazias |
| 8 | Limpeza mista: galhos e latas velhas |
| 9 | Limpeza mista de todos os entulhos que ainda restarem |
| 10 | Varredura final do primeiro terreno e conclusão da limpeza inicial |

A numeração continua depois da fase 10. O catálogo de fases não deve exibir fases futuras incompletas como jogáveis; elas aparecem quando seus objetivos, recursos e recompensas estiverem prontos.

### Regra para itens no conjunto de peças

O conjunto de peças é calculado a partir do estado persistido da região e do objetivo da fase:

- pedra, galho, grama alta, garrafa vazia ou lata velha entram enquanto houver quantidade no lote ativo e a fase permitir aquele material;
- terra compactada entra quando for revelada e a fase trabalhar sua limpeza;
- enxada entra quando houver solo que possa ser arado;
- semente/cultura entra somente com plantio ativo e objetivo de crescimento/colheita;
- produto animal entra somente com animal alojado, produção disponível e objetivo compatível;
- ao zerar o estoque de uma família de entulho no setor, removê-la das próximas partidas daquela região;
- manter a grade pequena em variedade e reabastecer somente com famílias elegíveis, sem misturar conteúdo ainda bloqueado.

## Requisitos de arte

Organizar sprites raster para o terreno, entulho, canteiros e estágios completos de cenoura e maçã; usar ícones vetoriais com silhueta inteira para as peças do Match-3 e culturas adicionais. Cada sprite deve ter escala, luz, contorno e perspectiva consistentes, permanecer dentro da área visível e usar `contain` quando inserido em célula. A cena inicial precisa usar somente terreno e entulho, sem casa, celeiro, galinheiro, plantações, animais, cerca ou decoração de fazenda pronta.

Os PNGs atuais de mapa e a prévia regional mostram uma composição mais desenvolvida e não representam este novo estado inicial. Eles podem servir como peças de referência/extração, mas devem ser reorganizados e complementados antes de montar a nova tela inicial. Manter margens seguras e revisar a arte em escala mobile para que nenhuma peça ou canteiro apareça cortado.

## Critérios de aceite desta direção

- Novo jogo mostra terreno tomado por natureza e entulho, mais quatro espaços reservados ainda sujos. Não há prédio, cultivo ou animal inicial.
- Concluir as fases 2, 5, 8 e 10 limpa os lotes reservados nessa ordem, sem construir os prédios.
- Limpar uma fase altera persistentemente o lote e reduz a presença visual do entulho.
- Repetir fase não recria itens removidos nem paga limpeza duplicada.
- Cada nova família do tabuleiro corresponde a uma ação já possível na fazenda.
- O mercado começa com cenoura e libera as demais sementes conforme o nível. Plantar exige vencer a missão de Match-3 correspondente.
- O produto da cultura só aparece no Match-3 durante sua missão de colheita; a missão de plantio exibe a semente escolhida.
- Animal e produto animal exigem abrigo construído e animal alojado.
- As fases não têm limite total fixo; o protótipo implementa as primeiras 10 de limpeza e novas são adicionadas quando prontas.
- O jogador sempre consegue recuperar moedas para a próxima ação essencial.
- Depois da fase 10, há um canteiro gratuito e os demais canteiros são opcionais; cada um pode ser comprado em sequência por 100 moedas e já aparece limpo.
