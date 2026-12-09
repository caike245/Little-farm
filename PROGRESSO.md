# Progresso e decisões — Little Farm

## Direção atual
A fazenda nova começa como terreno natural abandonado. O arco inicial pede cinco limpezas, em qualquer ordem, com uma vitória por entulho; galinheiro, curral, pomar e celeiro aparecem apenas como áreas reservadas, sem construções. Depois da quinta limpeza, um canteiro é liberado. As limpezas já concluídas em saves antigos contam para esse total. Canteiros adicionais custam 100 moedas cada e não têm limite fixo; a compra depende de espaço no terreno liberado. Os comprados ficam limpos e prontos para plantio. A casa começa avariada e o terreno não tem animais iniciais.

## Estado implementado
O HTML mantém o Match-3 8×8 com toque/arraste, gravidade, cascatas e áudio. O HUD mobile tem estrela de nível, XP, objetivo com sprite, dado de jogadas restantes e placa tocável na trilha. A barra de XP avança da esquerda para a direita. A limpeza é individual para cada canteiro e o salvamento local funciona no modo convidado, com opção de continuar ou começar do zero. Ao tocar em canteiro limpo, a pessoa escolhe uma semente que já tem; a loja compra sementes e o botão Inventário mostra o estoque. Os sprites de lixo, ferramentas, culturas e pacotes são rasterizados no estilo da fazenda.

O plantio e a colheita agora são modos próprios do Match-3:

- Plantio: missão da cultura escolhida com 6 sementes, 8 terras, 4 águas e 3 estercos. Enxada, minhocas e pedrinhas entram como outras peças. Uma minhoca combinada também ajuda a missão de sementes.
- Colheita: combinar 12 peças da cultura-alvo e usar tesouras para limpar uma fileira. Bichos da fruta são raros; juntar três causa derrota imediata e permite tentar novamente sem perder a planta. Um trio de peças douradas da colheita dá 10 moedas.
- Frutas permanecem no canteiro após a colheita e entram no tempo de regrowth. Legumes são colhidos uma vez e deixam o canteiro livre.
- Catálogo com 10 frutas e 10 legumes, desbloqueados por nível entre 1 e 10. No nível 1 só a cenoura está liberada; maçã fica disponível no nível 6.

A loja, os lotes e as peças usam sprites inteiros com `contain`; canteiros vazios, fases da cenoura e macieira têm imagens dedicadas. O salvamento migra para o esquema 10 e mantém 12 posições estáveis nos arrays de canteiros, além de guardar culturas, sementes, horários e progresso de convidado. Canteiros liberados no editor mantêm posição no arquivo de cenário. A fazenda nova começa com cinco sementes de cenoura.

## Próxima ordem de trabalho
1. Ajustar preços, tempos de crescimento e recompensas após partidas de balanceamento.
2. Adicionar preparo de novos lotes, construções, abrigos e animais.
3. Expandir fases depois do arco inicial conforme novas mecânicas e artes ficarem prontas.
4. Atualizar HTML, documentação e ZIP em cada etapa.

## Decisões preservadas
- Match-3 de 8×8; toque/arraste; cascatas; idiomas pt-BR, inglês e chinês simplificado.
- Música e efeitos separados, com três faixas aleatórias.
- Regiões desbloqueadas uma vez com moedas; viagem posterior gratuita.
- Derrota não remove planta, semente, animal ou construção.


## Cena viva da fazenda — revisão de 29/11/2026

A paisagem da tela principal agora é composta por camadas raster independentes: céu, morros, prado com trilha, árvores laterais, riacho, copa e casa. Os sprites-fonte da cena ficam em `assets/scene/`; os HTMLs incorporam os dados para continuarem abrindo sozinhos. O riacho recebe reflexos animados mascarados pela transparência do sprite. A copa e os grupos de árvores têm balanço sutil. O passarinho bate asas no voo, pausa numa pose pousada antes de partir e permanece visível sem movimento quando o sistema reduz animações.

O ciclo dia/noite dura dez minutos (cinco reais de dia e cinco de noite), continua ativo ao alternar fazenda e puzzle, e escurece a paisagem inteira sem cobrir os controles. O brilho quente da luminária aparece somente no período noturno.

## Cenário editável — revisão de 29/11/2026

A fazenda usa tiles raster independentes para grama, trevo, flores, margem e água, além de sprites separados para árvores, arbustos, casa e entulho. O riacho faz uma curva pela borda do terreno. O estado inicial não coloca caminho ou construções; ambos podem ser montados no editor.

O botão **Editar cenário** abre a edição por toque: pintar cada tile, colocar e arrastar sprites, redimensionar, duplicar, ordenar e apagar. O editor pode exportar/importar o cenário em JSON. O progresso de limpeza agora abre as fases em sequência e revela cada lote nos marcos 2, 5, 8 e 10; a fase concluída libera a tela dos canteiros.

## Correções da tela inicial — 30/11/2026

O HUD mantém loja, Match‑3 e inventário como ações distintas no rodapé, com a bolsa e a contagem visíveis; o botão de configurações fica acima do editor e abre música/efeitos independentes. A ação principal leva à limpeza ou ao plantio disponível, e fazendas novas/reiniciadas começam na fase 1. O cenário padrão usa um riacho contínuo com cantos arredondados por adjacência; cenários antigos convertem tiles unidirecionais de margem para água conectável. Árvores decorativas são ocultadas no jogo e ficam visíveis somente durante a edição; árvores de cultivo aparecem nos canteiros plantados.


## Expansão do mapa
A área inicial da fazenda mede 6×9 tiles e usa a grama pintada `grass_b`. Depois da limpeza inicial, o mapa mostra regiões contíguas de formas irregulares com borda pontilhada e preço. Só a área inicial de 6×9 está disponível num jogo novo. O resto é coberto por preto; toque em uma região vizinha e confirme, com saldo suficiente. Cada área começa com a mesma grama, sem liberar canteiros. A primeira custa 300 moedas e cada compra seguinte dobra o preço (300, 600, 1.200, 2.400…). A câmera segue as áreas compradas e mostra na borda apenas uma faixa curta com o preço da próxima área. Os canteiros continuam custando 100 moedas cada. Compras antigas são preservadas nas áreas já abertas. Cada compra nova revela somente aquela região; as regiões adjacentes tornam-se ofertas. Canteiros e objetos mantêm a posição em relação ao terreno.
## Acabamento da tela da fazenda

A fazenda usa folhagem pintada como moldura, a mesma família de sprites do Match‑3 no entulho, grama contínua, iluminação suave e controles de madeira. A barra de ações tem três posições fixas; os canteiros ainda não liberados ficam escondidos inclusive durante a edição. A compra de terreno aumenta a largura real do mapa, sem esticar os canteiros existentes.

## Arte e encaixe dos canteiros

O canteiro inicial aparece em destaque no centro da área útil. Os canteiros têm cerca de 40% mais largura, mesmo após a expansão. Os IDs de plantio não mudam ao mover um canteiro. A cenoura usa os três estágios pintados com terra e moldura na mesma posição; as outras espécies usam o centro da terra como base. Novos plantios começam em um canteiro livre. Cultivos no chão que já existiam no arquivo salvo continuam colhíveis.

A câmera aplica o deslocamento a cada movimento do dedo: ao chegar ao limite, o jogador pode inverter o arraste imediatamente. A folhagem decorativa agora pertence ao mapa; não há mato fixo nas bordas da tela.

## Casa da fazenda e armazenamento

A casa começa em ruínas e muda de sprite a cada uma das dez reformas, compradas na aba Construções da loja. A primeira custa 500 moedas e cada reforma dobra de preço. O inventário começa com 10 espaços. A reforma de nível N acrescenta 5 × N vagas: +5 na primeira, +10 na segunda, +15 na terceira e assim por diante, chegando a 285 na décima, antes dos bônus de habilidades. Cada pilha usa uma vaga; animais não empilham. O que não couber numa colheita fica no canteiro até abrir espaço, sem repetir o Match‑3. Saves antigos mantêm os itens que já tinham, mas não podem ocupar novas vagas enquanto estiverem acima do limite.

## Interface da fazenda

A barra do topo reúne nome do jogador convidado, nível, XP e moedas. O menu inferior tem Fazenda, Inventário, Loja, Ranking desativado e Configurações. O botão Fazenda leva direto ao mapa. As ações da partida, a edição e o reenquadramento da casa estão em Configurações. A câmera começa mais próxima da casa e mantém os limites do terreno adquirido; arrastar a casa no editor salva a nova posição e não altera o nível de reforma. Na fazenda, os cultivos usam sprites dedicados de plantação e a grama tem um tile pintado de tom mais natural; o Match‑3 conserva suas peças.

A estrela dourada identifica o nível no topo. O menu inferior aparece na fazenda e nos menus dela, destacando o atalho ativo. O Match‑3 usa apenas os próprios controles.

### Inventário em grade e iconografia da interface

O inventário mostra até 10 unidades do mesmo item por quadrado, com arte da semente ou colheita, espaços livres e uma prévia dos bloqueados até a próxima reforma da casa. Tocar num item abre sua ficha com uso, estoque e, conforme o tipo, tempo de cultivo ou preço de venda. A grade rola continuamente, exibindo só as linhas próximas da área visível, sem mudar a economia, o salvamento ou a capacidade. Os menus, estados e o nível usam uma família de sprites de interface dedicada.

### Áreas ocupadas no editor

O editor marca a base de cada construção, decoração ou canteiro. Ao arrastar ou escolher onde colocar uma peça, mostra a prévia verde se couber e vermelha se o espaço estiver ocupado ou fora do terreno liberado. Movimento inválido mantém a posição anterior. Compra de canteiro, redimensionamento e duplicação também respeitam os espaços ocupados. O solo continua sendo uma camada independente para pintar grama, trilhas e água.

Os detalhes de grama, trevo e flores têm sprites pintados transparentes. No Match‑3 e na loja, os indicadores de missão, peças especiais e moedas usam a mesma família de arte.

### Menu pintado, progressão e venda em lote

Os cinco atalhos da fazenda e a estrela de nível usam novas ilustrações pintadas. A estrela fica à esquerda do nome e ajusta a leitura para números longos. O nível não tem mais teto e mantém a mesma curva de XP. O Match‑3 não encerra uma cascata só por atingir um valor de combo.

No inventário, **Vender itens** ativa a seleção por unidade. O jogador pode rolar a grade sem perder a seleção, cancelar ou tocar em **Vender selecionados** para conferir o resumo e confirmar a venda.

### Terreno pintado e construções reservadas para a loja

O editor não oferece mais prédios, cercas ou portões: os itens de construção ficam reservados para o sistema pago. A casa inicial ainda pode ser movida e reformada normalmente. Decorações de construção já gravadas em cenários antigos são preservadas, mas não podem ser criadas, duplicadas ou alteradas pelo editor ou por importação.

As gramas curta, campestre, com trevos e com flores, a terra, a trilha e a água usam texturas pintadas próprias. Variações de grama e terra se mesclam nas bordas, as trilhas indicam a direção e a água mantém as margens conectadas. O mesmo terreno aparece nas expansões compradas, sem mudar a área bloqueada nem os preços.

### Névoa de exploração e acabamento do chão

Os terrenos ainda não comprados aparecem como pasto verde, do outro lado de uma cerca de madeira. A cerca acompanha os limites da propriedade em uma camada estável no zoom e no arrasto. Ao comprar um lote ela recua para a nova divisa, sem mudar preços, regras ou controles da câmera. A grama tem variação de luz e vegetação miúda, com margens mais claras na água e trilhas iluminadas.

### Curvas das trilhas e canteiros

Trilhas aproveitam as peças salvas e conectam somente as direções vizinhas compatíveis. Curvas arredondadas, cruzamentos e junções são montados automaticamente; uma ligação não cria sobras em direção à grama. Os canteiros ganharam tons naturais de madeira e terra para harmonizar com o campo pintado, e as copas podem passar do topo do canteiro sem perder o ponto de plantio.

### Vida ambiente na fazenda

De dia, passarinhos chegam voando, pousam, bicam o chão e vão embora. Peixes saltam nos trechos visíveis do rio e libélulas fazem pequenos voos de ida e volta acima da água. Ao anoitecer, a fauna diurna sai de cena e uma coruja passa a visitar a fazenda enquanto vaga-lumes piscam e passeiam rente ao chão. Fazendas novas têm um pequeno riacho inicial; mapas já salvos continuam como estão. A brisa mexe as teias da casa em ruínas e a vegetação junto à construção. Esses efeitos não interceptam toques, não alteram o progresso e pausam no editor, no Match‑3 e com a redução de movimento ativada.

### Clima e produção
A cada três minutos há um sorteio estável por faixa de tempo UTC: neve 20% (velocidade e produção pela metade), ventania 15% (−80% da produção), calor intenso 15% (−20%), chuva 25% (+20% na velocidade) e sol 25% (normal). O crescimento soma as condições de cada faixa, mesmo com o jogo fechado; o rendimento usa o clima em que a planta amadureceu. Arredondamento probabilístico mantém as médias nas colheitas pequenas. Cultivos de saves anteriores mantêm seu prazo e rendimento atuais até o próximo plantio ou ciclo de frutos. Não há consultas extras ao Firebase. O clima também altera o cenário: neve se deposita nas onze versões do telhado e nas copas, as rajadas dobram as árvores, chuva escurece o solo e forma poças onduladas em áreas abertas, e o calor deixa o terreno mais seco. Essas alterações visuais desaparecem com a mudança de clima e não ficam no save.

### Atalho para editar
Depois da limpeza inicial, segurar por cerca de meio segundo uma árvore, decoração, casa ou canteiro abre o editor, sem executar o toque normal. Mover o dedo ou usar dois dedos cancela o atalho. O tutorial tem um treino com uma árvore que não altera o cenário real.

### Clima no Match‑3
O tabuleiro mostra o clima no início da partida. Durante a colheita, gelo, poças, folhas ou terra seca entram como um tipo adicional de peça, conforme o clima, na geração e nas quedas. Ocupam uma casa própria, podem ser trocadas e somem em combinações de três iguais ou com poderes. Elas não contam para o objetivo de colheita. Moedas e pragas mantêm suas chances, e o sol mantém o tabuleiro original.

### Colher e vender em lote
Com ao menos dois cultivos prontos, Colher tudo abre uma única partida. Cada espécie do lote aparece no mesmo tabuleiro e tem sua própria meta de cinco peças; cada variedade acrescenta cinco ao total, e o lote só é colhido após completar todas. Se o inventário lotar, sobras ficam para recolher sem repetir a partida. As colheitas começam com pelo menos três pragas e combinar três delas causa derrota. Vender tudo, no inventário, confirma os valores antes de vender sementes e produtos. A água congela com neve, baixa até secar no calor intenso, ganha correnteza no vento e gotas com ondulações na chuva. Não há saltos de peixe no gelo nem no leito seco.

### Ranking e visita
No ranking, a aba Nível exibe o nível do jogador e o olho ao lado do nome abre a fazenda sincronizada em tela cheia. A câmera da visita tem arrasto e zoom; as plantações e os terrenos são exclusivamente visuais. O menu de Configurações mantém o editor sem o antigo bloco Fazenda ou o seletor regional.

### Conta Google e save de fazenda

A fazenda exige conexão e login. Quem entra pela primeira vez vai direto à fazenda, sem escolher um modo de jogo; os dados visíveis no ranking e nas visitas são explicados na tela de login. O Firebase guarda progresso e cenário por jogador. A escolha de versão só aparece quando há conflito de salvamento; a importação de uma fazenda de convidado é oferecida apenas se houver um save antigo neste aparelho. Veja [FIREBASE.md](FIREBASE.md).

## Canteiros, fogueira e culinária

- Canteiros em produção agora exibem a cultura, tempo até ficar pronta, estimativa da próxima colheita e ciclos registrados. A opção de remover pede confirmação, não devolve a semente e não remove o canteiro.
- **Vender todas as colheitas** vende frutas e legumes de todo o inventário. Sementes continuam disponíveis para venda individual; madeira e pratos ficam de fora da venda rápida.
- A **Fogueira com panela** custa 500 moedas na aba Construções, depois da limpeza inicial. Ela é posicionada em um espaço livre de terra firme, pode ser movida no editor e aparece nas visitas sem interação.
- A **Árvore para madeira** é uma semente extra do nível 10. Cresce em 10 minutos, sem variação climática, e rende 10–20 madeiras ao ser cortada. Madeira ocupa espaço no inventário. Cada quadrado comporta até 10 unidades do mesmo item (sementes, colheitas, madeira e pratos). O que não couber fica no canteiro, e os estoques antigos são mantidos.
- São 68 receitas: três para cada uma das 20 frutas ou legumes, mais oito combinações de dois ingredientes. Cada prato consome ingredientes e uma madeira, com desbloqueio nunca anterior ao dos ingredientes. Pratos usam espaços do inventário e servem a missões diárias e permanentes. A rotação diária existente não muda no meio do dia ao liberar a culinária.

### Preparo de pratos com Match-3
A fogueira prepara um prato por vez. Escolha uma receita com ingredientes e lenha disponíveis e vença o Match-3 juntando peças do prato. Lenha, fogo, panela e gororoba roxa também aparecem no tabuleiro; uma combinação de três ou mais gororobas encerra a tentativa, inclusive durante uma cascata. Derrotas, saídas e tentativas interrompidas não gastam materiais. Só uma vitória inicia o preparo e consome os ingredientes e uma lenha, em um mesmo salvamento. A lenha de ouro, quando usada na fogueira ou no fogão, aumenta de 1% para 10% a chance de sair dourado do prato que ela prepara. No fogão, cada lenha de ouro beneficia uma porção do lote. A duração varia pela receita, o contador continua ao fechar o jogo e o prato fica aguardando espaço no inventário para ser recolhido. A panela chacoalha enquanto há um preparo em andamento.

### Cama da Ellie
Na loja em Construções, a cama custa 10 lãs comuns e 12 madeiras comuns, sem moedas. Deve ser posicionada num espaço 2×2 dentro da casa. À noite Ellie dorme automaticamente, sem consumir a recarga. A ação manual na cama adianta a própria fazenda para as 06:00 e deixa o céu limpo por três minutos. Só o relógio visual muda: produção, recarga e outras contagens seguem o tempo real. A hora do jogo está no menu “…”. A cama vazia e a Ellie dormindo usam sprites pintadas da mesma perspectiva dos móveis. O descanso manual tem recarga de uma hora, reduzida pelo nó Descanso (1% no primeiro nível e mais 0,2 ponto percentual a cada melhoria no nó). A ação registra o intervalo e a recarga no save privado existente; não há leituras novas nem gravações por segundo.

### Edição da casa
O interior usa um painel flutuante como o da fazenda, com alça, minimizar, concluir e os controles de câmera. Arrastar um móvel mostra o espaço verde ou vermelho e salva somente ao soltar num lugar válido. Móveis comprados ainda sem posição são colocados tocando num piso livre. O modo de mover a câmera, a pinça e o cancelamento do gesto não salvam alterações.

### Tutorial passo a passo
A fazenda de treino ocupa a mesma área que a fazenda normal. Nas aulas guiadas, o retrato da Ellie acompanha as instruções e um contorno indica o controle que aceita o próximo toque. No Match-3, as duas peças da próxima troca segura ficam destacadas, sem trocar automaticamente nem alterar as regras da fazenda real. Pular o tutorial continua disponível, e a exploração livre não bloqueia os controles.
