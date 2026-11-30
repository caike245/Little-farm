# Mapa e fluxo da fazenda — revisão para início vazio

## Direção aprovada
A fazenda é a tela inicial e começa como um terreno natural não desenvolvido. Não desenhar casa, caminho construído, cerca de fazenda, plantio, animais ou construções no estado novo. Quatro espaços reservados para galinheiro, curral, pomar e celeiro aparecem sujos e precisam ser limpos. Os nomes e ícones identificam o uso futuro, sem mostrar prédios prontos. O cenário tem grama irregular, pedras, galhos, grama alta, garrafas vazias e latas velhas, organizados para parecer um terreno abandonado e legível como jogo mobile.

O cenário jogável novo é `assets/farm-yard-v2.webp`; os estados sujo/limpo dos lotes reservados estão em `assets/farm-sites-atlas.webp`. A prévia raster `assets/mapa_regioes_v2.png` e os atlas/recortes atuais mostram regiões mais desenvolvidas; não representam a nova tela inicial. Os sprites raster do entulho são sobrepostos ao cenário e diminuem conforme a limpeza avança. A prévia regional deve ser substituída quando a arte das demais regiões evoluídas for refeita.

## Mapa e camadas
Manter a referência de grade lógica 12×16 como base de composição, sujeita a revisão para a área tocável e o enquadramento mobile. Dividir o terreno em setores/lotes que possam ser limpos sem alterar a posição dos demais. Organizar as camadas em terreno, entulho, espaços reservados, solo, canteiros, cultivo, construções e personagens; camadas posteriores só existem depois do desbloqueio.

## Estados visuais do lote

| Estado | Aparência | Interação |
|---|---|---|
| Tomado | Grama irregular com pedras, galhos, grama alta, garrafas vazias e latas velhas | Match-3 remove recursos específicos |
| Parcialmente limpo | Menos entulho; posições removidas revelam grama/solo | Continuar limpeza sem reposição dos recursos já retirados |
| Lote futuro sujo | Área oval com mato, pedras e galhos; placa indica galinheiro, curral, pomar ou celeiro | Tocar no lote inicia a próxima fase de limpeza; cada espaço tem um marco de fase |
| Lote futuro limpo | Solo exposto com bordas simples; continua vazio e identificado como construção futura | Tocar mostra que a construção será liberada numa etapa posterior |
| Solo revelado | Terra compactada no espaço liberado | Objetivo de limpar/preparar o solo |
| Arado | Sulcos e canteiro vazio | Plantar sementes compradas |
| Plantado/crescendo/pronto | Estágios visuais da cultura no lote | Match-3/ações de cultivo conforme fase |
| Construção | Fundação, obra e abrigo concluído | Construir só com requisitos e moedas |

## Regiões
Manter Fazenda Verde, Bosque das Macieiras, Vale do Lago e Colinas do Moinho como regiões planejadas. Cada região nova abre como terreno ainda não desenvolvido, com recursos naturais próprios. Desbloqueio custa moedas uma única vez; viajar entre regiões abertas não cobra novamente. Não copiar automaticamente para novas áreas os animais, lavouras ou edifícios da região anterior.

## HUD e fluxo
A tela principal mantém foco no terreno e usa ícones para jogar, mercado, mapa e configurações. Mostrar indicador de tarefa somente quando houver ação possível. O mercado permanece fechado até o primeiro marco de limpeza/preparo e, ao abrir, mostra sementes de cenoura como único item disponível. Configurações contêm idioma, música, efeitos, volume e acessibilidade. Interfaces e menus devem ser curtos e localizados.

Fluxo: Fazenda → Fases → Puzzle → Resultado → Fazenda. A vitória registra moedas, recursos removidos e progresso do lote uma única vez. A derrota oferece nova tentativa sem perder recursos já limpos. Mercado, inventário e configurações retornam ao mesmo estado do terreno.

## Regras de implementação

- Persistir o estado por lote e região; não reconstruir a fazenda só pela fase atual.
- Não deixar prédios, decoração ou hitboxes invisíveis em lotes ainda não liberados.
- Construções só surgem depois de compra/construção; animais, depois de abrigo e alojamento.
- Os quatro lotes reservados começam sujos e ficam limpos ao concluir as fases 2 (galinheiro), 5 (curral), 8 (pomar) e 10 (celeiro). Isso limpa o espaço, mas não constrói o prédio.
- Áreas de toque devem ter no mínimo 44×44 CSS px e não se sobrepor de forma ambígua.
- Em tela estreita, reduzir escala de cena sem cortar o setor ativo ou controles.
- Para estados e ordem de sprites, consultar `PROGRESSAO_FAZENDA_E_MATCH3.md`.
