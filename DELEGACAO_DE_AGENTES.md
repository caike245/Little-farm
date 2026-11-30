# Delegação de tarefas no Little Farm

## Como funciona

O `AGENTS.md` do projeto orienta o Codex a enviar cada pedido de trabalho ao `farm_delegator`. O coordenador lê o contexto do projeto, divide pedidos grandes em tarefas curtas e recomenda os especialistas. O agente principal acompanha dependências, integra as mudanças e mantém a resposta alinhada ao que foi realmente feito.

Perfis locais em `.codex/agents/`:

| Agente | Responsabilidade |
|---|---|
| `farm_delegator` | Triagem, divisão e encaminhamento das tarefas |
| `farm_designer` | Design de jogo, regras e progressão |
| `farm_artist` | Sprites, direção visual e assets |
| `farm_programmer` | HTML, CSS, JavaScript e integração |
| `farm_tester` | Testes independentes e relatório de bugs |
| `game_quality` | Revisão de qualidade visual e de jogo |

No Codex, os perfis personalizados ficam no centro de agentes e podem ser acionados por nome pelo agente principal. O limite local permite até cinco subagentes simultâneos; use paralelismo para tarefas independentes e mantenha um só responsável por arquivo quando houver escrita.

## Skills do GitHub incluídas

O catálogo instalado pelo projeto está em `.agents/skills/` e inclui o router e as skills de desenvolvimento de jogos. As skills são playbooks reutilizáveis; os perfis acima são agentes Codex específicos do Little Farm. O arquivo `skills-lock.json` registra a origem e o commit do catálogo.

- Repositório: <https://github.com/gamedev-skills/awesome-gamedev-agent-skills>
- Commit copiado: `c6ca6c41c839b68319ffc08430b99ab768debc32`
- Licença upstream: Apache-2.0. Preserve os créditos, cabeçalhos e avisos existentes nos arquivos copiados.

## Exemplo

“Adicione uma nova cultura perene.” O coordenador divide o pedido em regra de design/progressão, arte dos estágios da cultura e implementação do cultivo. O programador integra; tester e quality revisam conforme o escopo. O agente principal só encerra quando os resultados foram reunidos ou as verificações pendentes foram informadas.
