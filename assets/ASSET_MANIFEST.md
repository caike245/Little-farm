# Manifesto de arte — Little Farm

| Asset | Uso | Fonte e licença | Processamento | QA |
|---|---|---|---|---|
| `crops/bed-raised.webp` | Solo pintado com relevo sutil e bordas orgânicas | Revisão da arte do canteiro com OpenAI ImageGen | WebP 320×320 com transparência; o quadrado de interação permanece igual | Fazenda, visita, loja e tutorial |
| `crops/bed-square.webp` | Solo pintado dos canteiros (vazio ou plantado) | Recorte do quadrado vazio da prévia aprovada, gerada com OpenAI ImageGen | WebP 320×320; sem madeira; cultivo renderizado separadamente | Verificado com árvores, milho e hortaliças no navegador |
| `crops/bed-empty.webp` | Canteiro vazio após a limpeza | Gerado para este projeto com OpenAI ImageGen; arte original | Recorte por transparência do quadrante superior esquerdo; PNG mestre e WebP 512×512 | Alpha real; testado sobre o campo do jogo |
| `crops/carrot-seedling.webp` | Cenoura recém-plantada | Gerado para este projeto com OpenAI ImageGen; arte original | Recorte por transparência do quadrante superior direito; PNG mestre e WebP 512×512 | Alpha real; testado sobre o campo do jogo |
| `crops/carrot-growing.webp` | Cenoura crescendo | Gerado para este projeto com OpenAI ImageGen; arte original | Recorte por transparência do quadrante inferior esquerdo; PNG mestre e WebP 512×512 | Alpha real; testado sobre o campo do jogo |
| `crops/carrot-ready.webp` | Cenoura pronta para colher | Gerado para este projeto com OpenAI ImageGen; arte original | Recorte por transparência do quadrante inferior direito; PNG mestre e WebP 512×512 | Alpha real; testado sobre o campo do jogo |
| `crops/apple-seedling.webp` | Macieira jovem | Gerado para este projeto com OpenAI ImageGen; arte original | Recorte da metade esquerda; PNG mestre e WebP 512×512 | Alpha real; testado sobre o campo do jogo |
| `crops/apple-ready.webp` | Macieira pronta para colher | Gerado para este projeto com OpenAI ImageGen; arte original | Recorte da metade direita; PNG mestre e WebP 512×512 | Alpha real; testado sobre o campo do jogo |

Os PNGs recortados ficam ao lado dos WebPs. As duas folhas completas de origem ficam em `crops/source/`. O HTML incorpora as seis versões WebP como data URLs para continuar jogável sozinho. A geração usou o cenário `cleared-farm.webp` e a folha de cenouras como referências de estilo; os prompts pediram canteiros de madeira com fundo transparente, sem texto ou interface.


## Sprites rasterizados do Match-3 e da loja

`game-sprites/` contém sprites WebP com transparência, recortados de atlas fonte PNG. Há peças de lixo (incluindo saco de salgadinho e sapato velho), ferramentas do plantio e da colheita, as 20 culturas do catálogo, pacotes de sementes e variantes douradas. O HTML incorpora esses WebP como dados para continuar funcionando de forma autocontida.

Fruit lifecycle sprites (raster WebP): assets/crops/fruit-lifecycle/ contains a sprout, plus fruitless and fruiting plant sprites for each perennial crop. The standalone HTML embeds these images so it also runs on its own.

Harvest item raster sprites: assets/puzzle-items/{gloves,package,coin,trash-pile}.{png,webp}, cropped from assets/puzzle-items/source/harvest-items-atlas.png with transparent padding. Crop balance is defined by seedPack, minHarvest, maxHarvest, and salePrice on each crop in the HTML.


## Cena ambiente em camadas

| Asset | Uso | Fonte e licença | Processamento | QA |
|---|---|---|---|---|
| `scene/hills.png` | Colinas distantes na linha do horizonte | Gerado para este projeto com OpenAI ImageGen; arte original | PNG RGBA vertical com fundo transparente | Usado como camada separada do cenário |
| `scene/meadow-path.png` | Prado e trilha da fazenda | Gerado para este projeto com OpenAI ImageGen; arte original | PNG RGBA vertical com fundo transparente | Usado como camada separada do cenário |
| `scene/background-trees.png` | Árvores e arbustos nas laterais | Gerado para este projeto com OpenAI ImageGen; arte original | PNG RGBA vertical com fundo transparente | Usado como camada separada do cenário |
| `scene/river-water.png` | Riacho sinuoso | Gerado para este projeto com OpenAI ImageGen; arte original | PNG RGBA vertical com fundo transparente; reflexos animados via CSS | O destaque animado usa máscara alfa do sprite |

As camadas da cena são incorporadas nos HTMLs como data URLs; os PNGs-fonte continuam no pacote do projeto para ajustes futuros.

## Mundo montado com sprites editáveis

| Assets | Uso | Processamento | Como editar |
|---|---|---|---|
| `sprites/terrain/*.png` | Tiles individuais de grama, trilha, água, terra e plantações | Sprites RGBA 256×256; cada tile ocupa uma célula da grade de 6×9 | No jogo, abra **Editar cenário** → **Terreno** e pinte cada quadrado |
| `sprites/nature/*.png` | Árvores e arbustos colocados como objetos | Sprites RGBA 256×256 com fundo transparente | Em **Natureza**, toque para colocar e arraste para mover |
| `sprites/buildings/*.png` | Casa, cabana, celeiro, galinheiro, poço, ponte, lago, moinho e girassóis | Sprites RGBA 256×256 com fundo transparente | Em **Construções**, cada prédio é um objeto independente |
| `sprites/terrain/*.png` | Grama, trilhas, água, cercas e canteiros em posição livre | Os mesmos PNGs transparentes também podem ser colocados como objetos | Em **Detalhes**, toque para colocar, arraste e redimensione |

As imagens de fundo antigas deixaram de compor a tela principal da fazenda. O cenário agora usa tiles e objetos separados; layouts podem ser guardados no navegador ou exportados/importados como JSON.
