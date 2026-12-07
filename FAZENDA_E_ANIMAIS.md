# Fazenda e animais v0.3

## Estado inicial
A fazenda começa sem construções, cultivos ou animais. Galinheiro, curral, pomar e celeiro são lotes reservados cobertos por mato. Pedras, galhos, grama alta, garrafas e latas saem do terreno conforme as partidas de limpeza são vencidas.

## Evolução e cultivo
1. Limpar os materiais nas 10 fases iniciais. As fases 2, 5, 8 e 10 limpam os lotes reservados correspondentes.
2. Após vencer a fase 10, liberar gratuitamente um canteiro limpo. A loja permite comprar canteiros adicionais por 100 moedas cada, sem limite fixo e enquanto houver espaço em área comprada; cada canteiro comprado já fica limpo e pronto para plantio.
3. Comprar sementes na loja e tocar em um canteiro vazio. Isso inicia uma missão Match-3 de plantio: combinar a semente da cultura escolhida, terra, água e esterco; enxada, minhocas e pedrinhas completam o conjunto de peças. A semente só é consumida quando a missão vence.
4. Quando a planta amadurecer, tocar no canteiro inicia a missão de colheita com o produto-alvo, tesouras e bichos da fruta. Três bichos combinados encerram a partida, sem apagar o cultivo; um trio dourado da cultura dá 10 moedas.
5. Frutas ficam no mesmo canteiro e voltam a crescer depois de colhidas. Legumes liberam o canteiro para outro plantio.
6. O catálogo tem 10 frutas e 10 legumes. A cenoura está disponível no nível 1, e cada múltiplo de cinco, do 5 ao 95, abre outra semente na loja.

Canteiros vazios usam sprite de canteiro, cenoura e maçã usam artes completas de cada estágio, e as demais culturas usam ilustrações em área segura. O salvamento mantém moedas, XP, inventário, cultura selecionada e os horários dos 12 índices de canteiro; os índices bloqueados continuam reservados para preservar saves antigos.

## Galinhas e ovos
- Nível 15: o Galinheiro Pequeno custa 1.000 moedas e abriga até 5 galinhas. A aba Animais vende galinhas por 100 moedas cada, desde que haja lugar no galinheiro.
- Cada galinha põe um ovo em 24 minutos e o mantém no ninho até a coleta. Para recolher um ovo, vença o Match 3 com ovo, galinha, milho, minhoca e ninho; três galinhas encerram a rodada sem perder o ovo. Os ovos ocupam o inventário em pilhas de 10 e podem ser vendidos individualmente.
- Nível 20: a Incubadora de Ovos custa 500 moedas e tem três espaços independentes. Para incubar um ovo, vença o Match 3 com ovo, incubadora, frio, calor, ovo rachado e pintinho. Três ovos rachados encerram a tentativa sem gastar o ovo. Cada ovo em incubação reserva uma vaga no galinheiro e pode chocar após 21 minutos.
- As duas construções mostram avisos quando há ovos no ninho ou pintinhos para chocar. Os horários são salvos com a fazenda, sem escritas periódicas.
- Curral, leite e chiqueiro continuam planejados.

## Interior da casa
- Toque na casa para abrir o cartão de reforma ou entrar. O interior tem câmera própria com arraste e zoom, e piso de madeira contínuo. São 80 espaços, dos quais 60 firmes no início, mais 2 por reforma. Áreas quebradas não aceitam construções. A grade aparece somente na edição.
- O fogão de quatro bocas custa 750 moedas na aba Construções. Pode ser posicionado e movido no interior, em quatro espaços firmes formando uma área 2 × 2.
- A fornada começa após vencer o mesmo Match 3 da fogueira, sem reunir três peças de gororoba roxa. Cada fornada usa os ingredientes de quatro porções da mesma receita e quatro madeiras. O timer e o posicionamento ficam no save; a coleta inteira exige espaço para os quatro pratos. A fogueira externa continua funcionando normalmente.

## Arte
O cenário usa `assets/farm-yard-v2.webp` e `assets/farm-sites-atlas.webp`. As imagens de canteiro estão em `assets/crops/`; todas as artes raster mantêm seus arquivos-fonte para edição. Construções e animais entram somente depois de seus desbloqueios.


## Cena ambiente viva

O fundo da fazenda é montado com camadas independentes em `assets/scene/`: `hills.png`, `meadow-path.png`, `background-trees.png` e `river-water.png`, além das camadas embutidas de céu, copa e casa. A água tem reflexos em movimento; folhas e árvores laterais balançam de leve. Um passarinho voa, pousa em locais diferentes e parte novamente. O ciclo de oito minutos alterna dia e noite e acende a luz quente da casa à noite; `prefers-reduced-motion` mantém o passarinho visível sem animação.
