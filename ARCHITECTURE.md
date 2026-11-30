# Little Farm — Arquitetura

**Atualizado:** 2026-11-28 · [Game Design](GAME_DESIGN.md)

## 1. Pilha

| | |
|---|---|
| Engine / framework | HTML5, sem engine externa no protótipo atual |
| Linguagem | JavaScript e CSS embutidos |
| Build | Não há compilação; `index.html` é autocontido |
| Execução | Navegadores mobile e desktop modernos |
| Distribuição | Arquivo HTML e pacote ZIP local |

## 2. Fluxo e estado

A fazenda é a tela inicial. A placa da trilha abre a fase atual; vitória registra recompensas e a próxima fase, derrota mantém o progresso parcial. Depois da fase 10, o campo limpo libera a loja e os 12 canteiros. Cada canteiro inicia missões de plantio e colheita no Match-3. O estado de jogo é dono da simulação; DOM e sprites são reconstruídos a partir dele.

```text
Fazenda → Partida → Resultado → Fazenda ou próxima fase
   └────── após fase 10 → Loja ⇄ Canteiros → Colheita
```

## 3. Módulos atuais

| Área | Responsabilidade |
|---|---|
| `index.html` — dados e textos | Metas, níveis, regiões, traduções e sprites raster embutidos |
| `index.html` — estado e progressão | Fases, entulho por material, XP, moedas, sementes, canteiros e regiões |
| `index.html` — tabuleiro | Match-3 8×8, troca, cascata, peças especiais e objetivo |
| `index.html` — fazenda e loja | Renderização do mapa, placa de fase, HUD de limpeza, loja, plantio e colheita |
| `assets/` | Atlas editáveis, cenários, sprites finais e fontes dos sprites de canteiro |

## 4. Convenções compartilhadas

- **Mensagens:** chamadas diretas de funções; não há barramento de eventos.
- **Balanceamento:** constantes e tabelas ficam no script do `index.html`.
- **Conteúdo:** dados de fase, regiões, idiomas e áudio são definidos no HTML.
- **Persistência:** `localStorage` na chave `littleFarmProgressV2`, esquema 4. A carga normaliza dados, aceita saves sem versão (formato anterior) e tenta `littleFarmProgressV2_backup` se o principal estiver inválido. XP determina o nível. Dados salvos incluem fase e progresso parcial, entulho, moedas, sementes, cultura escolhida, regiões e horários de plantio.
- **Aleatoriedade:** tabuleiro e seleção musical usam `Math.random`; o protótipo não salva seed de RNG.
- **Interface:** DOM/CSS sobre cenário raster; o tabuleiro é DOM, e imagens do HTML standalone usam data URLs. A cena se adapta à tela vertical e respeita a área segura via CSS.
- **Entrada:** toque, clique e arraste; a placa e cada canteiro têm controles `button` nativos.
- **Arte:** manter fontes raster, transparência e versões finais WebP; detalhes de origem estão em `assets/ASSET_MANIFEST.md`.

## 5. Arquivos principais

```text
index.html                         jogo autocontido
assets/clearing-map.webp           campo da limpeza
assets/cleared-farm.webp           campo pós-limpeza
assets/crops/*.webp                sprites usados em runtime
assets/crops/*.png                 versões recortadas sem perda
assets/crops/source/*.png          folhas originais geradas
*.md                               regras, economia e progresso
```

## 6. Desempenho

A grade tem 64 casas. O jogo reutiliza os botões do tabuleiro durante as cascatas e anima propriedades visuais curtas. O protótipo roda sem rede depois de baixar o HTML.

## 7. Verificação e ferramentas

O HTML abre diretamente no navegador. A checagem manual cobre a tela inicial, uma partida de limpeza, retorno à fazenda, desbloqueio de plantio, compra/seleção de sementes, crescimento, colheita e recarga do save. Não há runner de testes configurado.

## 8. Build e distribuição

Não há build step. Para entregar uma atualização, copiar o HTML como `index.html` no ZIP junto com os assets-fonte e a documentação. A versão HTML standalone precisa manter sprites finais embutidos em data URLs.

## 9. Próximas decisões técnicas

- Extrair os sistemas do HTML para módulos quando novas fases e culturas forem implementadas.
- Acrescentar fases, cultivos, construções e animais por nível e conforme cada sistema estiver balanceado.
- Definir save em arquivo e migrações adicionais se o protótipo virar aplicativo instalado.
