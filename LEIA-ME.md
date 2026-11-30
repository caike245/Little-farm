# Little Farm — jogo e arquivos do projeto

## Abrir o protótipo
Abra `index.html` em um navegador moderno. O HTML é autocontido, inclui os sprites usados no jogo e funciona sem rede. `assets/` mantém atlas, imagens-fonte e artes editáveis.

## Horta inicial, plantio e colheita
A primeira fazenda mostra somente 12 canteiros. Cada canteiro começa sujo e tem sua própria partida de limpeza Match-3. Ao limpar um deles, ele já pode receber sementes, mesmo enquanto os outros continuam sujos. As peças de lixo incluem pedra, galho, grama alta, garrafa, lata, saco de salgadinho e sapato velho. As peças de Match-3, ferramentas, culturas e pacotes de sementes usam sprites WebP rasterizados no mesmo estilo pintado do restante do jogo.

O jogo começa como convidado e salva o progresso neste aparelho. Na próxima abertura, é possível continuar do ponto salvo ou começar uma fazenda do zero. O jogador recebe cinco sementes iniciais de cenoura para plantar assim que limpar o primeiro canteiro. Ao tocar em um canteiro limpo, escolha entre as sementes do inventário; só depois dessa escolha começa a partida de plantio. A loja compra sementes e o botão Inventário mostra as quantidades guardadas.

Escolha uma semente na loja e toque em um canteiro limpo e vazio para iniciar um Match-3 de plantio. A missão pede peças da cultura escolhida, terra, água e esterco; enxada, minhocas e pedrinhas também aparecem no tabuleiro. A semente só é consumida se a missão for vencida.

Quando uma planta fica pronta, toque no canteiro para iniciar a colheita. Combine a fruta ou legume da missão e tesouras. Três bichos da fruta combinados encerram a partida; a planta permanece para uma nova tentativa. Um trio raro de peças douradas concede 10 moedas. Frutas são perenes: após a colheita, a árvore ou arbusto fica no canteiro enquanto cresce de novo. Legumes liberam o canteiro ao serem colhidos.

Há 20 culturas, 10 frutas e 10 legumes, liberadas entre os níveis 1 e 10. No nível 1, cenoura é a primeira semente disponível; maçã desbloqueia no nível 6. O salvamento local registra nível, moedas, sementes, progresso de limpeza e culturas plantadas.

Leia `PROGRESSAO_FAZENDA_E_MATCH3.md` para regras centrais.

## Prévia imediata

`Little_Farm_Puzzle_Preview.html` abre a mesma versão jogável e usa o salvamento local de convidado.

## Arquivos
- `index.html`: jogo autocontido, com progressão normal.
- `Little_Farm_Puzzle_Preview.html`: cópia jogável do protótipo atual.
- `assets/`: cenários, atlas editáveis, imagens de estágios de plantio e sprites.
- `GAME_DESIGN.md`, `MAPA_E_FLUXO_FAZENDA.md`, `ECONOMIA.md`, `FAZENDA_E_ANIMAIS.md` e `PUZZLE.md`: regras do projeto.
- `PLANO_DE_DESENVOLVIMENTO.md`: fases futuras e organização de produção.
