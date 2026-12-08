# Direção técnica e visual v0.1

HTML5 autocontido com JavaScript e CSS no `index.html`; o protótipo não usa Phaser nem bibliotecas externas. Layout vertical responsivo, área segura de tela, toque e arraste, sem depender de mouse. A tela do jogo usa HUD e DOM responsivos; a fazenda usa cenário raster e sprites sobrepostos. A grade é 8×8. Peças novas usam SVGs em viewBox completo ou imagens de estágio com `contain`, para preservar a silhueta sem cortes.

Direção 2D casual colorida, com cenário rural vertical pintado, sprites raster separados e HUD de madeira integrado ao mundo. O campo inicial mostra quatro lotes futuros sujos; o atlas `assets/farm-sites-atlas.webp` fornece os estados sujo/limpo, e `assets/farm-yard-v2.webp` fornece o cenário. As áreas ficam limpas nos marcos das fases 2, 5, 8 e 10, sem exibir construções antes da etapa de obra. Os canteiros usam ilustração pintada para combinar com o campo. Manter silhuetas claras, luz quente, contraste e alvos de toque de pelo menos 44×44 CSS px. Usar SVG ou sprites para ícones; evitar glifos/emoji como arte final. A barra de XP cresce da esquerda para a direita em todas as telas. Efeitos e transições curtos, com opção de reduzir animações.

Estrutura prevista: index.html, src/{farm,puzzle,animals,economy,save,ui}, assets/{animals,buildings,tiles,audio,ui}, config/levels.json.

Salvamento local em `localStorage`, chave `littleFarmProgressV2`, versão de esquema 4: saldo, XP/nível derivado, fase e progresso parcial, entulho restante por material, regiões desbloqueadas, sementes, cultura selecionada e 12 canteiros com horário de plantio. O loader aceita o formato anterior sem `schemaVersion`, valida os campos e tenta a cópia `littleFarmProgressV2_backup` se o principal estiver inválido. Relógio local é manipulável; o protótipo offline não promete proteção contra fraude.

Testes: navegador mobile via hospedagem HTTPS (GitHub Pages proposto). Publicação depende de configurar acesso e hospedagem. Empacotar assets locais via Capacitor; testar APK nativo e gerar AAB assinado com chave de upload guardada pelo proprietário. Firebase opcional em etapa futura. Nenhuma hospedagem ou compilação configurada ainda.

### Canteiros quadrados de terra arada

Cada canteiro tem uma única planta e uma base raster pintada sem moldura de madeira. A base é quadrada e serve de alvo de toque e área de colisão. As copas e as folhas altas ficam em uma camada visual que não recebe toques. Canteiros novos procuram encaixar nas bordas dos existentes; no modo edição, arrastar perto de uma borda válida encaixa os quadrados sem sobreposição. A mudança não migra posições nem adiciona campos, leituras ou gravações de salvamento. Visitas, loja e tutorial usam a mesma arte de terra.

A borda visível tem recorte orgânico e uma face frontal escura pintada, sem ampliar a base. A câmera externa limita a ampliação a 1,65× e conserva pelo menos 0,60× do tamanho base nas expansões; ainda é possível arrastar o mapa para chegar a todas as áreas liberadas. O terreno usa um limite de seis milhões de pixels. A resolução leva em conta o tamanho do mapa sem aplicar o zoom atual: arrastar e aproximar reutilizam o mesmo desenho, evitando que a grama de fundo apareça nas bordas durante a movimentação.
