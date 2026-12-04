# Conta e salvamento da fazenda

O jogo usa Firebase Authentication e Cloud Firestore no projeto `little-farm-26e7d`, plano Spark, com banco Standard em São Paulo (`southamerica-east1`). O Google e o Facebook podem ser configurados, mas a opção do Facebook fica desativada por padrão. A configuração Web pública não concede permissões administrativas. A chave do projeto anterior foi removida da versão atual, sem reescrever o histórico. No novo projeto, use uma chave Web restrita às APIs do Firebase. Não compartilhe credenciais de uma conta Google, chaves de service account ou tokens.

## Configuração em produção

1. No projeto **Little Farm** (`little-farm-26e7d`), vá a **Authentication → Sign-in method** e confirme o provedor **Google**. O OAuth do Google Cloud sozinho não ativa o provedor do Firebase.
2. Em **Authentication → Settings → Authorized domains**, adicione **caike245.github.io** (sem `https://` e sem `/Little-farm`).
3. Em **Firestore Database → Rules**, publique as regras de `firestore.rules`. Se houver coleções de outro aplicativo no mesmo projeto, integre somente o bloco `/farmSaves/{uid}` às regras existentes e confirme que não há permissões amplas sobrepostas a ele. Em um banco dedicado, um operador autorizado também pode aplicar o arquivo com `firebase deploy --only firestore:rules --project little-farm-26e7d`. É recomendável desativar a indexação do campo `snapshot` conforme `firestore.indexes.json`; não substitua a configuração de índices de um projeto compartilhado sem revisão.
4. Verifique, com duas contas Google de teste, que cada conta só lê o seu próprio documento e que acesso sem login, listagem e exclusão são rejeitados. O Google está ativado. Em uma migração futura, atualize todo o objeto `config` e as versões do módulo e da importação juntos. Não reutilize uma chave de outro projeto.
5. Entre pelo GitHub Pages com uma conta de teste, jogue ou mova um objeto, confira **Fazenda salva na nuvem** em Configurações e abra em outra sessão com a mesma conta para verificar a restauração. Se o pop-up do Google for bloqueado, libere-o para o site.

## Ativação opcional do Facebook
1. No painel do projeto **little-farm-26e7d**, confirme o domínio autorizado **caike245.github.io**. Em **Authentication → Sign-in method**, adicione **Facebook** com o ID e o segredo do aplicativo Web correto do Meta. Informe o segredo só no painel autenticado do Firebase, nunca no GitHub, no código ou em mensagens.
2. No aplicativo do Meta, configure o Login do Facebook para Web e cadastre **https://little-farm-26e7d.firebaseapp.com/__/auth/handler** em **Valid OAuth Redirect URIs**. Para usuários fora da equipe do aplicativo, confirme o modo de publicação e quaisquer requisitos do Meta antes de liberar.
3. Após configurar, use as regras deste repositório e teste com uma conta autorizada: entrar pelo Facebook, criar/sincronizar sua própria fazenda, sair e restaurar a cópia. Verifique também o fluxo **Vincular Facebook** a partir da conta Google já conectada e teste voltar pelos dois métodos na mesma fazenda.
4. Só depois da verificação altere `facebookConfigured` para `true`, mantenha `cloudConfigured` ativo e atualize as versões da importação e do módulo no HTML. Se a configuração do Meta ainda estiver pendente, manter `facebookConfigured=false` não afeta o login do Google.
5. Se o Firebase indicar que o mesmo e-mail já está associado a outro provedor, entre pelo método original e escolha **Vincular Facebook** nas configurações. Não há mesclagem de fazendas nem vínculo por mera coincidência de e-mail. Vincular é uma ação explícita enquanto se está autenticado no UID da fazenda; um Facebook já vinculado a outro UID não é movido.

Referência oficial: [Autenticar com Facebook](https://firebase.google.com/docs/auth/web/facebook-login) e [Vincular provedores](https://firebase.google.com/docs/auth/web/account-linking).

## Dados

Cada conta usa apenas `farmSaves/{uid}`. O documento guarda a revisão, a hora do servidor e o jogo completo: moedas, XP, fases, itens, plantações e relógios de crescimento, canteiros, evoluções da casa, expansões, pintura do chão e objetos com posição e tamanho. A partida Match‑3 em andamento e o idioma do aparelho não são sincronizados. Não coletamos senha e não carregamos Analytics.

Jogar exige login e conexão; não existe mais modo convidado. Se houver um save de convidado antigo no aparelho e a conta não tiver fazenda na nuvem, o jogador pode copiá-lo ou começar uma fazenda nova. O arquivo legado é preservado. Se a conexão cair durante o jogo, a tela é bloqueada e as mudanças não sincronizadas ficam guardadas por UID até o retorno da conexão. Quando duas versões divergem, o jogo não mescla nem substitui silenciosamente o progresso: ele pede uma escolha. Ao preferir a nuvem, reserva a última versão local separadamente como recuperação.

A gravação usa transação e revisão crescente. As regras isolam dados por usuário, mas o próprio jogador ainda controla seus números no jogo local. Um ranking competitivo futuro precisará de validação no servidor. Veja [SEGURANCA.md](SEGURANCA.md) para a fronteira entre backup pessoal e economia verificada.

## Teste local das regras

Com Java, `firebase-tools`, `firebase` e `@firebase/rules-unit-testing` disponíveis, execute `firebase emulators:exec --only firestore --project demo-little-farm "node tests/firestore-rules.cjs"`. O teste usa o emulador e não grava no projeto real.

## Visitas e rankings casuais

No ranking, o ícone de olho abre em tela cheia a última cópia visual sincronizada da fazenda. O visitante pode mover a câmera e alterar o zoom, sem editar, colher, comprar ou escrever no save. Contas em modo online participam do catálogo, sem opção de ocultar o cenário; antes do primeiro uso, o jogo avisa o que fica visível e permite cancelar a entrada na conta. O catálogo e os rankings usam o nome escolhido em Configurações, não o nome da conta Google nem o e-mail. Até o jogador escolher, mantêm o apelido automático. A primeira troca por save é grátis; as próximas custam 10.000 moedas. Nome, uso da troca grátis e saldo são sincronizados no mesmo save; o nome público é atualizado após o save e não exige reenviar o cenário. O inventário e o save de jogo permanecem na coleção privada `farmSaves`. O ranking é casual, sem premiação ou antitrapaça de servidor. Nível, moedas e maior combo de Match‑3 aparecem em listas consultadas separadamente. A lista de níveis usa o índice monotônico existente de XP (desempate pelo XP), mostra apenas o nível e não precisa migrar dados. O recorde é a maior cascata completa de uma só jogada (≥ 2), começando nas partidas desta versão. É guardado no save e publicado junto com XP e moedas na sincronização existente, sem uma gravação à parte. Contas sem recorde não aparecem na lista de combos.

Em `little-farm-26e7d`, as visitas e os rankings estão ativados. Para uma nova implantação, primeiro publique as regras atualizadas de `farmVisitDirectory`, `farmVisitScenes` e `farmCasualRanks` no Firestore. As regras das coleções privadas continuam isolando por conta. Depois altere `visitsConfigured` em `src/farm-firebase.mjs` e incremente a versão da importação do Firebase em `src/farm-account.mjs` e a do módulo de conta em `index.html`, como ao ativar um provedor. Não abra as regras existentes de `farmSaves` para permitir visitas.
