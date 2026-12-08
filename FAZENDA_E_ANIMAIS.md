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
- Cada galinha alimentada põe de 1 a 2 ovos em 24 minutos. Um saco de ração alimenta o galinheiro inteiro após vitória no Match 3. Uma vitória no Match 3 recolhe todos os ovos prontos (três galinhas encerram a rodada sem perder ovos). O ovo vale 33 moedas.
- Nível 20: a Incubadora de Ovos custa 500 moedas e tem 3 espaços independentes. Com uma vitória no Match 3, o jogador pode iniciar um ovo ou incubar um lote nas vagas livres (21 minutos de base). Por padrão o lote usa o tipo de ovo escolhido; o jogador pode permitir misturar os tipos. Nenhum ovo é gasto na derrota. A incubação não reserva vagas no galinheiro: se ele estiver cheio quando o pintinho nascer, ele pode ir para o inventário.
- Nível 18: o Triturador custa 150 moedas e fica do lado de fora. Após vitória no Match 3, 1 milho colhido vira de 3 a 5 sacos de ração imediatamente. A loja Animais vende ração a partir do nível 15 para quem ainda não planta milho.
- Nível 20: o Curral de Vacas custa 1.500 moedas e abriga 5 vacas de 500 moedas cada. Plante feno, também liberado no nível 20, e vença o Match 3 para alimentar o curral inteiro com 1 feno. Após 25 minutos, cada vaca produz de 1 a 3 baldes, vendidos por 100 moedas cada. Uma vitória no Match 3 recolhe todo o leite pronto.
- Os avisos e temporizadores são locais, e os dados só são salvos ao concluir ações. A produção recolhida ocupa o inventário em pilhas. Se o lote todo não couber, permanece na construção até haver espaço.

## Interior da casa
- Toque na casa para abrir o cartão de reforma ou entrar. O interior tem câmera própria com arraste e zoom, e piso de madeira contínuo. São 80 espaços, dos quais 60 firmes no início, mais 2 por reforma. Áreas quebradas não aceitam construções. A grade aparece somente na edição.
- O fogão de quatro bocas custa 750 moedas na aba Construções. Pode ser posicionado e movido no interior, em quatro espaços firmes formando uma área 2 × 2.
- A fornada começa após vencer o mesmo Match 3 da fogueira, sem reunir três peças de gororoba roxa. Cada fornada usa os ingredientes de quatro porções da mesma receita e quatro madeiras. O timer e o posicionamento ficam no save; a coleta inteira exige espaço para os quatro pratos. O fogo do fogão fica aceso apenas durante o preparo. A fogueira externa continua funcionando normalmente.

As reformas acrescentam +5, +10, +15 e assim por diante ao inventário comum, que começa com 10 vagas. Já o guarda-roupa tem capacidade separada.

## Guarda-roupa e costura da Ellie
- Depois da limpeza inicial, compre o **Guarda-roupa** (3.500 moedas) e a **Máquina de costura** (5.000 moedas) na aba Construções. Posicione os dois móveis no piso firme dentro da casa.
- As roupas que Ellie ganha com as reformas ficam disponíveis sem ocupar vagas. O guarda-roupa começa com cinco vagas para roupas costuradas. A habilidade do jogador de espaço no guarda-roupa acrescenta uma vaga por nível do nó.
- Aprenda **Costureira** na árvore da Ellie por 1.500 moedas. Escolha uma roupa na máquina e use a linha branca ou tingida da cor da receita. Ellie aparece de costas para a câmera, sentada de frente para a máquina, e guia o tecido com as mãos. O tempo base por roupa é 1 minuto; a peça vai automaticamente ao guarda-roupa na vaga reservada. Toque no guarda-roupa para vestir a peça. O **Vestido azul** custa 1 linha azul e pode ser feito o ano todo. O **Traje de Mamãe Noel** custa 2 linhas vermelhas e só pode ser costurado em dezembro, pelo horário de Brasília. Fora de dezembro, a receita fica cinza, mas é possível usar o traje já costurado.
- As outras habilidades do jogador começam com 1% de bônus de velocidade e 1% de chance de poupar linha. Cada aprimoramento do nó soma 0,5 e 0,1 ponto percentual ao respectivo bônus.

- Para adicionar um traje, declare a receita e sua paleta em `FARM_SEWING_RECIPES`. A composição usa as poses pintadas existentes e aplica a cor e o acabamento sobre a roupa; acessórios como o gorro de Mamãe Noel seguem a cabeça em cada pose. O mesmo traje aparece na caminhada, na varanda, no trabalho e nas prévias, sem duplicar as imagens de movimento.

## Arte
O cenário usa `assets/farm-yard-v2.webp` e `assets/farm-sites-atlas.webp`. As imagens de canteiro estão em `assets/crops/`; todas as artes raster mantêm seus arquivos-fonte para edição. Construções e animais entram somente depois de seus desbloqueios.


## Cena ambiente viva

O fundo da fazenda é montado com camadas independentes em `assets/scene/`: `hills.png`, `meadow-path.png`, `background-trees.png` e `river-water.png`, além das camadas embutidas de céu, copa e casa. A água tem reflexos em movimento; folhas e árvores laterais balançam de leve. Um passarinho voa, pousa em locais diferentes e parte novamente. O ciclo de oito minutos alterna dia e noite e acende a luz quente da casa à noite; `prefers-reduced-motion` mantém o passarinho visível sem animação.
