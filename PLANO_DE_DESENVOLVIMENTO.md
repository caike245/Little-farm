# Little Farm — plano mestre de produção

**Versão:** 2.0 — progressão revisada para a fazenda começar vazia  
**Escopo:** transformar o protótipo atual numa fazenda que evolui por limpeza, preparo do solo, plantio, colheita, construções e animais; planejar fases sem quantidade final definida, começando com 10 fases de limpeza.

## 1. Visão e regra principal

Little Farm é um jogo mobile de Match-3 ligado diretamente à fazenda. A partida modifica o terreno e o que aparece no tabuleiro. O jogo começa sem casa, galinheiro, cerca construída, horta, cultivo ou animal. A área inicial é tomada por pedras, galhos, grama alta, garrafas vazias e latas velhas. O jogador limpa lotes, revela solo, usa enxada, compra sementes, planta, colhe e só depois constrói abrigos e recebe animais.

A lista oficial de marcos, dependências, regras de peças e progressão fase a fase está em [PROGRESSAO_FAZENDA_E_MATCH3.md](PROGRESSAO_FAZENDA_E_MATCH3.md). Esse documento substitui a proposta antiga de casa e galinheiro iniciais, resgates em fases fixas sem abrigo e seis frutas disponíveis desde o início.

## 2. Protótipo implementado e escopo pendente

O HTML atual é autocontido e implementa limpeza em 10 fases, XP/nível, HUD mobile, loja, 12 canteiros, missões Match-3 de plantio e colheita e 20 culturas liberadas por nível. A missão de plantio usa semente, terra, água e esterco; colheita usa produto-alvo, tesouras, bichos e itens dourados. Fases posteriores, construções, animais e regiões adicionais continuam pendentes.

## 3. Ordem de produção

### Marco 1 — Definir o terreno inicial

- Manter a referência de grade 12×16 apenas como ponto inicial de enquadramento; confirmar escala e área clicável no celular.
- Dividir a fazenda em lotes que possam ser limpos de forma independente e persistente.
- Compor o início apenas com grama irregular e entulho legível: pedras, galhos, grama alta, garrafas vazias e latas velhas. Sem construções, lavouras ou animais.
- Não desenhar nem posicionar prédio, caminho de fazenda, cerca, canteiro plantado, animal ou decoração de fazenda pronta.
- Planejar a evolução do mesmo lote: tomado → parcialmente limpo → solo revelado → arado → plantado → pronto ou construído.

**Saída:** mapa-base vazio, coordenadas de lotes e estados visuais aprovados.

### Marco 2 — Criar arte raster necessária

Sprites para produzir ou adaptar antes de montar a nova tela:

- Terreno: grama limpa, grama irregular, variações de tom, solo revelado, terra compactada e sulcos arados.
- Entulho: pedras em mais de um tamanho/variante, galhos, tufos de grama alta, garrafas vazias e latas velhas; terreno limpo e transições.
- Ferramentas: enxada como peça do puzzle e ícone de ação.
- Cultivos: semente de cenoura, canteiro vazio, sulco plantado, broto, crescimento, planta pronta e colheita.
- Mercado: barraca/placa compacta e ícones de sementes/moedas.
- Futuro: outras sementes e plantas; abrigos, animais e produtos somente nos marcos em que são liberados.
- Interface/efeitos: indicadores de objetivo e recompensa, remoção de entulho, terra revolvida, compra, plantio e colheita.

Todos os sprites finais são PNGs raster transparentes, com escala, contorno, luz e perspectiva consistentes. Separar atlas por categoria, manter fontes e recortes no ZIP, nomear arquivos e inspecionar no tamanho real do celular. Não substituir os sprites finais por SVG. Os atlas atuais podem fornecer peças reaproveitáveis, mas a prévia regional atual não é a tela inicial desejada.

### Marco 3 — Implementar estado persistente por lote

- Criar dados para regiões, lotes, recursos remanescentes, solo, canteiros, plantas, construções, moedas, inventário e nível.
- Cada pedra, galho, grama alta, garrafa vazia ou lata velha removido atualiza o mesmo lote no mapa.
- A recompensa de limpeza é registrada uma vez; repetir fase não restaura recurso nem duplica moedas.
- Salvar com `schemaVersion`, migração e recuperação de dados inválidos.
- A derrota não apaga a limpeza já confirmada.

### Marco 4 — Ligar limpeza ao Match-3

- Preservar grade 8×8, área de toque ampla, arraste para vizinho e seleção por dois toques.
- Começar apenas com as famílias de entulho existentes no setor ativo.
- Objetivos removem recurso correspondente da fazenda; atualizar o sprite após a cascata sem remontar as 64 casas.
- Ao esgotar um tipo, ele deixa de entrar no conjunto das próximas partidas daquela região.
- Manter gravidade por coluna, retorno animado de troca inválida, especiais e combo sem travamentos.
- Terra compactada e enxada só entram quando o marco de limpeza as habilitar.

### Marco 5 — Introduzir solo, enxada e mercado

- Revelar terra depois dos primeiros setores limpos.
- Fazer a enxada arar somente terra elegível e atualizar o mapa para sulcos/canteiro vazio.
- Abrir mercado após o primeiro marco de limpeza/preparo, usando moedas ganhas nas partidas.
- Começar o catálogo com uma única opção: semente de cenoura.
- Definir preço/recompensa com simulação para o mercado ser acessível cedo e evitar soft-lock.

### Marco 6 — Plantio e desbloqueio de cultivos

- Comprar semente, guardar no inventário e plantar apenas em canteiro arado.
- Animar estados de semente, broto, crescimento e pronto.
- Colocar cenoura no conjunto de peças somente se houver plantação elegível.
- Liberar as sementes seguintes por nível da fazenda e metas concretas de plantio/colheita, uma família por marco.
- Metas de fase nunca pedem cultura que ainda não foi plantada/desbloqueada.

### Marco 7 — Construções, animais e produtos

- Oferecer espaços para construção após marcos de limpeza e cultivo.
- Cobrar moedas/materiais e mostrar fundação, obra e prédio final.
- Só alojar/resgatar animal depois que o abrigo correspondente estiver pronto.
- Produtos animais entram no Match-3 somente com animal alojado e produto disponível.
- Definir estoque, venda e produção depois que o loop de cultivos estiver funcional; não usar produção para substituir o puzzle.

### Marco 8 — Quatro regiões e viagens

- Manter Fazenda Verde, Bosque das Macieiras, Vale do Lago e Colinas do Moinho como destinos planejados.
- Abrir regiões com moedas uma única vez; viagens seguintes são gratuitas.
- Cada região começa sem fazenda pronta e com seus recursos naturais, lotes, limpeza e desbloqueios próprios.
- Persistir região atual e estados independentes; não copiar automaticamente edifícios, cultivos ou animais.

### Marco 9 — Áudio, idioma e interface

- Três músicas originais escolhidas aleatoriamente sem repetir a última.
- Controles independentes e visíveis para música e efeitos, cada um com volume e liga/desliga.
- Sons próprios para troca, remoção de recursos, plantio, colheita e combos crescentes.
- Idiomas pt-BR, inglês e chinês simplificado, cobrindo menus, instruções, objetivos, botões, mensagens, itens, acessibilidade e resultados.
- Tela principal com foco na fazenda e poucos ícones; configurações agrupadas em uma janela.

### Marco 10 — Teste, balanceamento e pacote

- Testar em celulares pequenos/grandes: toque, arraste, zonas de soltura, desempenho, safe areas e legibilidade.
- Testar limpeza persistente, replay, moedas, compra da semente, plantio, colheita e destravamento de conteúdo.
- Jogar todas as fases implementadas em vitória, derrota e repetição; verificar que nenhuma exige conteúdo bloqueado.
- Testar cascatas longas, especiais, salvamento, idioma, áudio, reabertura e recuperação.
- Atualizar HTML autocontido, documentos e ZIP com código, atlas, sprites, fontes e instruções.

## 4. Fases indefinidas e primeiro arco

Não definir um total final de fases. A próxima fase é acrescentada quando objetivo, sprite, recompensa e desbloqueios estiverem prontos. A primeira versão do novo fluxo contém 10 fases de limpeza:

| Fase | Marco de conteúdo |
|---:|---|
| 1 | Pedras |
| 2 | Galhos |
| 3 | Grama alta |
| 4 | Garrafas vazias |
| 5 | Latas velhas |
| 6 | Pedra e galho |
| 7 | Grama alta e garrafas |
| 8 | Galho e lata |
| 9 | Entulho misto restante |
| 10 | Varredura final do terreno inicial |

Depois da limpeza, as próximas fases introduzem solo e enxada, o mercado com sementes de cenoura, cultivo e colheita. Outros cultivos, construções, animais e regiões entram quando suas mecânicas e artes estiverem prontas. Não apresentar número máximo de fases nem fases futuras jogáveis antes da implementação.
As fases não substituem o progresso da fazenda. Para avançar, o jogador cumpre os objetivos da fase e, quando aplicável, alcança o marco concreto (área limpa, canteiro arado, quantidade plantada/colhida, abrigo construído ou animal alojado). Recompensas garantem meios de comprar o próximo requisito essencial.

## 5. Critérios de conclusão

- Novo jogo começa sem prédio, planta, cerca ou animal.
- O Match-3 corresponde ao lote e às atividades disponíveis.
- Entulho removido permanece removido e não paga de novo em replay.
- Solo, enxada, cenoura, sementes futuras e produtos animais são apresentados na ordem correta.
- Evolução considera atividades reais e não cria bloqueio econômico.
- Quatro regiões têm estados próprios e começam não desenvolvidas.
- A quantidade total de fases permanece aberta; todas as fases publicadas são jogáveis e não exigem conteúdo bloqueado.
- Entrada, gravidade, cascatas e combos funcionam com fluidez em celular.
- HTML abre sozinho; ZIP inclui projeto, PNGs e documentos atualizados.
