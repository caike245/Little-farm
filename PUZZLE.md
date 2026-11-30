# Mecânicas Match-3 v0.3

## Tabuleiro e controles
- Grade 8×8, combinações de três ou mais, gravidade, cascatas e peças especiais.
- Troca por toque em duas casas ou por arraste entre vizinhos ortogonais. Trocas inválidas retornam sem gastar jogada.
- Resolver a cascata antes de aceitar nova entrada; reusar os elementos do tabuleiro para manter a interação fluida.

## Modos e peças
- **Limpeza:** pedras, galhos, grama alta, garrafas e latas que ainda existem no lote ativo.
- **Plantio:** missão para a cultura escolhida. O objetivo é combinar 6 sementes, 8 terras, 4 águas e 3 estercos. Enxada, minhoca e pedrinhas também aparecem. Combinar minhocas fornece uma unidade extra para o objetivo de sementes.
- **Colheita:** combinar 12 peças da cultura-alvo e usar tesouras; um match de tesouras limpa a linha. Três bichos da fruta combinados provocam derrota imediata. A planta e o estado do canteiro ficam preservados para uma nova tentativa.
- **Bônus dourado:** poucas peças da cultura aparecem douradas. Um grupo de três douradas do mesmo alvo concede 10 moedas na hora e também conta para a colheita.

A loja contém 20 culturas (10 frutas e 10 legumes) com desbloqueio por nível entre 1 e 10. O plantio sempre escolhe a missão para a semente selecionada. No nível 1, cenoura é a única cultura disponível; maçã libera no nível 6.

## Vitória e persistência
Plantio consome uma semente e inicia o crescimento somente após vencer. Colheita paga moedas e XP apenas ao vencer. Derrota por movimentos ou bicho não remove a cultura nem a semente. Frutas são perenes e voltam ao período de crescimento; legumes liberam o canteiro. A limpeza salva quantidades removidas e não recria entulho em replay.

## Apresentação
Cada modo mostra o item-alvo em sprite no HUD, objetivo e jogadas restantes. Sprites usam `contain`, viewBox com margem e frames inteiros para não cortar peças. Movimento de troca, remoção, cascata, combo, colheita dourada e resultado têm feedback visual e sonoro.
