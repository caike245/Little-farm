# Save privado e integridade da economia

Há dois problemas diferentes: impedir que alguém acesse a fazenda de outra conta e comprovar que a evolução da própria conta foi legítima.

## O que o jogo garante hoje

- `farmSavesV1/{uid}` no Realtime Database é um **backup pessoal**, não um registro confiável para competição. Apenas a conta que tem aquele UID pode ler ou atualizar o próprio save, com provedor permitido, formato válido e revisão crescente. Listar ou excluir saves pelo cliente não é permitido. Nenhuma coleção de carteira, recompensas verificadas ou ranking competitivo é gravável pelo navegador. O Firestore guarda o save legado apenas para leitura pelo proprietário. No ranking casual cada conta só escreve seu próprio registro público.
- As mudanças ficam no aparelho na hora. A nuvem agrupa alterações e exige a revisão imediatamente seguinte ao aplicar uma atualização parcial atômica. Se dois aparelhos têm versões diferentes, o jogo pede uma escolha em vez de somar os saldos ou substituir a versão mais nova silenciosamente.
- Um navegador ou emulador sob controle do jogador não é fonte confiável para moedas, XP, combos, inventário, fases nem tempo de crescimento. Login, minificação, bloqueio de emulador ou App Check não comprovam que esses números vêm de uma partida legítima. O ranking casual não comprova a legitimidade da pontuação. Nenhum prêmio, troca ou compra de valor real deve depender desse backup.

## Eliminar a confiança nos números do cliente

Para uma economia competitiva, o cliente envia **ações**, nunca o saldo final. Um serviço confiável, autenticado com Firebase, aplica as regras e mantém o saldo, XP e itens oficiais em um registro separado, sem escrita direta pelo cliente:

1. Gerar cada desafio com uma semente e uma identificação emitidas pelo servidor; validar a sequência de jogadas e calcular as recompensas, sem aceitar pontuação informada pelo aparelho.
2. Conferir compras, vendas, plantios e colheitas contra o saldo, inventário e horários do servidor. Aplicar cada ação uma única vez, mesmo se for reenviada após perda de conexão.
3. Manter saves de convidados e backups anteriores no modo pessoal. Não migrar valores de um backup editável para uma carteira ou ranking como se fossem verificados.
4. Gravar lote de ações quando isso não comprometer a integridade. Testar acesso cruzado, alterações rejeitadas, reenvio e duas sessões concorrentes antes de ativar qualquer competição.

Esse serviço não foi ativado. O projeto de produção está no plano Spark. Para hospedar as validações no Cloud Functions for Firebase seria necessário habilitar faturamento no plano Blaze; qualquer troca de plano precisa de aprovação prévia. Veja a [documentação do Firebase](https://firebase.google.com/docs/functions/get-started).
