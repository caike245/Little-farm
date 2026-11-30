# Little Farm — projeto organizado

## Como abrir

Abra `index.html` no navegador. O jogo continua usando arquivos locais e imagens incorporadas no código; os estilos e scripts agora ficam em arquivos próprios. Mantenha as pastas `styles/`, `src/` e `assets/` junto do `index.html` ao copiar ou extrair o projeto.

## Onde editar

### HTML e CSS

- `index.html`: estrutura da tela e ordem de carregamento dos arquivos.
- `styles/00-base.css`: estilos gerais e componentes comuns.
- `styles/01-farm-world.css`: cenário e telas da fazenda.
- `styles/02-puzzle-hud.css`: tabuleiro, HUD, objetivos e ajustes responsivos do puzzle.
- `styles/03-farm-scene.css`: arte da fazenda, camadas do cenário, iluminação e movimento.
- `styles/04-world-builder.css`: montagem em tiles, sprites independentes e editor visual do cenário.

Os arquivos CSS são carregados nessa ordem para preservar a cascata e os ajustes mais recentes.

### JavaScript

Os scripts usam o carregamento clássico do navegador, na ordem definida em `index.html`, para manter compatibilidade com a versão local/offline e preservar as variáveis compartilhadas que o jogo já utiliza.

- `src/00-config-and-sprite-data.js`: configuração, catálogos e dados visuais incorporados.
- `src/01-farm-progression-and-map.js`: progresso, regiões e locais da fazenda.
- `src/02-audio.js`: música e efeitos sonoros.
- `src/03-sprite-renderers.js`: montagem e recorte visual de sprites.
- `src/04-language-and-ui-helpers.js`: idiomas, textos e utilitários da interface.
- `src/05-farm-state-and-screen.js`: salvamento, HUD e renderização da fazenda.
- `src/06-puzzle-board-input-and-combos.js`: tabuleiro, controles, combinações e efeitos.
- `src/07-phase-planting-and-harvest-flow.js`: fases, plantio, colheita e fluxo do jogo.
- `src/08-plots-shop-and-inventory.js`: canteiros, loja, sementes, inventário e vendas.
- `src/09-settings-and-guest-flow.js`: configurações e acesso de visitante.
- `src/farm-day-night-and-bird.js`: ciclo de dia/noite, luzes e visitas do pássaro.
- `src/farm-world-editor.js`: mapa em grade, objetos livres, edição por toque, salvamento e importação/exportação do cenário.

Ao mover funções entre scripts, atualize as referências em `index.html` e preserve a ordem dos arquivos, pois alguns trechos compartilham estado e dependências.

## Conteúdo preservado

As pastas de imagens e os documentos de design originais foram mantidos. Os sprites grandes continuam incorporados nos arquivos de código para que o protótipo mantenha seu modo atual de funcionamento sem depender de uma etapa de compilação.

## Editar o cenário da fazenda

Toque em **Editar cenário** para abrir o editor. A base tem 6 colunas por 9 linhas de tiles individuais; escolha uma textura em **Terreno** e toque nos quadrados para pintar grama, trilha, água ou terra. Em **Natureza**, **Construções** e **Detalhes**, escolha um sprite e toque no cenário para colocá-lo. Arraste cada objeto para mudar sua posição. Os controles permitem redimensionar, duplicar, ordenar e apagar o objeto selecionado.

As alterações ficam salvas no navegador do aparelho. Use **Exportar cenário** para guardar uma cópia JSON e **Importar cenário** para carregar uma cópia depois. Os arquivos de arte continuam separados em `assets/sprites/terrain/`, `assets/sprites/nature/` e `assets/sprites/buildings/`, para que cada peça possa ser substituída ou reutilizada sem editar uma imagem de fundo inteira.

## Agentes e skills do projeto

As instruções de trabalho ficam em `AGENTS.md`. O Codex encaminha pedidos ao coordenador `farm_delegator`, que divide o escopo entre os perfis de design, arte, programação, teste e qualidade em `.codex/agents/`. As skills do repositório `gamedev-skills/awesome-gamedev-agent-skills` estão copiadas em `.agents/skills/`; consulte `$router` para selecionar as skills relevantes. `skills-lock.json` registra a versão copiada. Consulte `DELEGACAO_DE_AGENTES.md` para o fluxo e a responsabilidade de cada perfil.
