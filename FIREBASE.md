# Conta e salvamento da fazenda

O jogo usa Firebase Authentication e Realtime Database no projeto `little-farm-26e7d`, plano Spark, com a instância `little-farm-26e7d-default-rtdb` em `us-central1`. O Cloud Firestore em São Paulo (`southamerica-east1`) guarda os saves antigos em modo somente leitura e as projeções de ranking e visita. O Google e o Facebook podem ser configurados, mas a opção do Facebook fica desativada por padrão. A configuração Web pública não concede permissões administrativas. A chave do projeto anterior foi removida da versão atual, sem reescrever o histórico. No novo projeto, use uma chave Web restrita às APIs do Firebase. Não compartilhe credenciais de uma conta Google, chaves de service account ou tokens.

## Configuração em produção

1. No projeto **Little Farm** (`little-farm-26e7d`), vá a **Authentication → Sign-in method** e confirme o provedor **Google**. O OAuth do Google Cloud sozinho não ativa o provedor do Firebase.
2. Em **Authentication → Settings → Authorized domains**, adicione **caike245.github.io** (sem `https://` e sem `/Little-farm`).
3. Em **Realtime Database → Rules**, publique `database.rules.json` na instância do jogo. Não habilite modo de teste: o acesso ao save deve ser restrito à conta proprietária.
4. Antes de liberar esta versão do cliente, congele as escritas em `farmSaves/{uid}` publicando a regra de leitura exclusiva do proprietário em `firestore.rules`. Preserve as demais coleções/regras do projeto. Não exclua os documentos antigos. Abas da versão anterior devem ser recarregadas; alterações pendentes continuam no aparelho.
5. Verifique criação, migração e sincronização com uma conta de teste. Ao sincronizar a mesma conta em dois aparelhos, conflitos devem preservar a escolha existente, e não sobrescrever silenciosamente. Não volte o cliente ao Firestore depois de liberar o Realtime Database: isso exigiria uma migração reversa das revisões mais recentes.

## Ativação opcional do Facebook
1. No painel do projeto **little-farm-26e7d**, confirme o domínio autorizado **caike245.github.io**. Em **Authentication → Sign-in method**, adicione **Facebook** com o ID e o segredo do aplicativo Web correto do Meta. Informe o segredo só no painel autenticado do Firebase, nunca no GitHub, no código ou em mensagens.
2. No aplicativo do Meta, configure o Login do Facebook para Web e cadastre **https://little-farm-26e7d.firebaseapp.com/__/auth/handler** em **Valid OAuth Redirect URIs**. Para usuários fora da equipe do aplicativo, confirme o modo de publicação e quaisquer requisitos do Meta antes de liberar.
3. Após configurar, use as regras deste repositório e teste com uma conta autorizada: entrar pelo Facebook, criar/sincronizar sua própria fazenda, sair e restaurar a cópia. Verifique também o fluxo **Vincular Facebook** a partir da conta Google já conectada e teste voltar pelos dois métodos na mesma fazenda.
4. Só depois da verificação altere `facebookConfigured` para `true`, mantenha `cloudConfigured` ativo e atualize as versões da importação e do módulo no HTML. Se a configuração do Meta ainda estiver pendente, manter `facebookConfigured=false` não afeta o login do Google.
5. Se o Firebase indicar que o mesmo e-mail já está associado a outro provedor, entre pelo método original e escolha **Vincular Facebook** nas configurações. Não há mesclagem de fazendas nem vínculo por mera coincidência de e-mail. Vincular é uma ação explícita enquanto se está autenticado no UID da fazenda; um Facebook já vinculado a outro UID não é movido.

Referência oficial: [Autenticar com Facebook](https://firebase.google.com/docs/auth/web/facebook-login) e [Vincular provedores](https://firebase.google.com/docs/auth/web/account-linking).

## Dados

O save atual fica em `farmSavesV1/{uid}` no Realtime Database. Na primeira entrada, se o caminho estiver vazio, o jogo lê o save anterior no Firestore, copia a revisão e não apaga o original. Não existe gravação dupla nem retorno automático ao Firestore se o novo banco falhar. A revisão é exigida em todos os envios. Os campos de progresso e do mapa são separados; a mudança de moedas, por exemplo, escreve só as moedas e os metadados da revisão. Campos compostos preservam o JSON original. A partida Match-3 em andamento e o idioma do aparelho não são sincronizados.

O jogo exige login e conexão. As mudanças ficam no aparelho imediatamente por conta, e são enviadas a cada 20 minutos de progresso pendente (se houver mudanças), ao tocar **Sincronizar agora** ou ao sair pela opção da conta. Ao fechar a página, mudanças não sincronizadas ficam neste aparelho. Quando duas versões divergem, o jogo pede uma escolha e preserva uma cópia local antes de carregar a da nuvem. O save pessoal é protegido por UID, não contra adulteração pelo próprio jogador. Veja [SEGURANCA.md](SEGURANCA.md).

## Teste local das regras

Com Java, `firebase-tools`, `firebase` e `@firebase/rules-unit-testing`, execute `firebase emulators:exec --only database,firestore --project demo-little-farm "node tests/database-rules.cjs && node tests/firestore-rules.cjs"` e `node tests/farm-realtime.mjs`. Nenhum teste escreve no projeto real.

## Visitas e rankings casuais

No ranking, o ícone de olho abre em tela cheia a última cópia visual sincronizada da fazenda. O visitante pode mover a câmera e alterar o zoom, sem editar, colher, comprar ou escrever no save. Contas em modo online participam do catálogo, sem opção de ocultar o cenário; antes do primeiro uso, o jogo avisa o que fica visível e permite cancelar a entrada na conta. O catálogo e os rankings usam o nome escolhido em Configurações, não o nome da conta Google nem o e-mail. Até o jogador escolher, mantêm o apelido automático. A primeira troca por save é grátis; as próximas custam 10.000 moedas. Nome, uso da troca grátis e saldo são sincronizados no mesmo save; o nome público é atualizado após o save e não exige reenviar o cenário. O inventário e o save atual do jogo permanecem no caminho privado `farmSavesV1` do Realtime Database. O ranking é casual, sem premiação ou antitrapaça de servidor. Nível, moedas e maior combo de Match‑3 aparecem em listas consultadas separadamente. A lista de níveis usa o índice monotônico existente de XP (desempate pelo XP), mostra apenas o nível e não precisa migrar dados. O recorde é a maior cascata completa de uma só jogada (≥ 2), começando nas partidas desta versão. É guardado no save e publicado junto com XP e moedas na sincronização existente, sem uma gravação à parte. Contas sem recorde não aparecem na lista de combos.

Em `little-farm-26e7d`, as visitas e os rankings estão ativados. Para uma nova implantação, primeiro publique as regras atualizadas de `farmVisitDirectory`, `farmVisitScenes` e `farmCasualRanks` no Firestore. As regras das coleções privadas continuam isolando por conta. Depois altere `visitsConfigured` em `src/farm-firebase.mjs` e incremente a versão da importação do Firebase em `src/farm-account.mjs` e a do módulo de conta em `index.html`, como ao ativar um provedor. Não abra as regras existentes de `farmSaves` para permitir visitas.
