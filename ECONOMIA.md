# Economia v0.3 — protótipo

## Princípio
Moedas vêm das partidas e permitem comprar sementes e avançar a fazenda. O jogador começa com 0 moedas; cada fase de limpeza vencida concede 15 moedas. Não há moeda premium, anúncio obrigatório, energia ou compra real.

## Loja e cultivo
Após a fase 10, a loja lista 10 frutas e 10 legumes, com desbloqueios por nível. Cenoura é a única semente disponível no nível 1; maçã fica bloqueada até o nível 6. Um pacote de cenoura contém 5 sementes; cada outro pacote contém 3. Preço, duração de crescimento e valor de colheita ficam definidos no catálogo `CROP_CATALOG` do HTML.

Após vencer a fase 10, o primeiro canteiro fica disponível sem custo. A loja vende canteiros por 100 moedas cada, sem limite fixo na contagem. Um novo canteiro entra limpo em um ponto disponível da área comprada; sem espaço, nada é cobrado. Se o saldo for menor que 100, a compra fica desativada e não altera o estado. Saves legados que já haviam liberado os 12 canteiros mantêm todos sem cobrança. Os índices dos canteiros permanecem estáveis.

O plantio inicia uma missão de Match-3 e só consome a semente após a vitória. Colheitas vencidas concedem o valor em moedas e 20 XP. Um grupo de três peças douradas do produto concede +10 moedas imediatamente e +4 XP. Frutas são perenes e retornam ao crescimento após colher; legumes liberam o canteiro.

## Regras econômicas
- Derrota não remove moedas, sementes nem plantas.
- Replay de limpeza não paga novamente a recompensa de fase concluída.
- A recompensa dourada é entregue no instante em que o trio especial é combinado.
- Compras nunca deixam saldo negativo; botão de compra desativa quando falta saldo ou nível.
- Os números são de protótipo e podem ser recalibrados após avaliar o ritmo de jogo.
