# Instruções dos agentes — Little Farm

Este projeto usa uma equipe de agentes Codex e as skills em `.agents/skills/`.
O coordenador mantém o pedido do usuário como referência e integra as entregas.

## Fluxo obrigatório para pedidos de trabalho

Para cada pedido acionável do usuário:

1. Leia as instruções e os documentos atuais do projeto que afetam o pedido. Não presuma que uma decisão antiga ainda vale sem conferir os arquivos atuais.
2. Acione o agente `farm_delegator` com o pedido completo. Ele deve identificar objetivo, restrições, arquivos prováveis, dependências e critérios de conclusão, separando o trabalho em tarefas pequenas e verificáveis.
3. Distribua as tarefas aos agentes especialistas adequados (`farm_designer`, `farm_artist`, `farm_programmer`, `farm_tester` e `game_quality`). Trabalhos independentes podem rodar em paralelo; alterações nos mesmos arquivos devem ter um único agente responsável.
4. Aguarde as respostas, compare-as com o pedido e resolva conflitos antes de integrar. Não apresente sugestões como se fossem alterações concluídas.
5. O agente principal permanece responsável por integrar, revisar o resultado e responder ao usuário. Se não houver ferramenta de subagentes disponível, siga o plano no agente principal e informe a limitação apenas se ela afetar o resultado.

Mesmo pedidos simples passam pelo coordenador; ele pode encaminhar a execução a um único especialista. Perguntas sem pedido de alteração não precisam abrir tarefas de implementação.

## Regras do projeto

- Preserve as decisões atuais de `GAME_DESIGN.md`, `PROGRESSO.md`, `MAPA_E_FLUXO_FAZENDA.md` e `TECNICO_E_VISUAL.md`; em caso de divergência, sinalize o conflito e use a instrução mais recente do usuário.
- Mantenha o jogo mobile em HTML/CSS/JavaScript e localize os textos em pt-BR, inglês e chinês simplificado.
- A ordem de prioridade visual é beleza, mecânica e tamanho. Prefira sprites rasterizados consistentes; não substitua a arte por formas provisórias sem necessidade.
- O programador implementa mudanças de código. Designer, tester e quality reportam análise sem editar código; o artista é responsável por arquivos de arte quando houver tarefa de criação/edição de assets.
- Cada tarefa delegada deve indicar o que fazer, o que não tocar, a saída esperada e como o coordenador saberá que terminou.
- Não rode testes ou altere arquivos fora do escopo sem solicitação ou necessidade direta do pedido atual.
- Não publique, envie mensagens externas ou faça mudanças irreversíveis sem instrução explícita.

## Skills do projeto

Use o `$router` instalado para escolher as skills relevantes para cada tarefa, e então leia apenas as skills especialistas necessárias. O catálogo completo está em `.agents/skills/`; a origem e o commit estão registrados em `skills-lock.json`.
