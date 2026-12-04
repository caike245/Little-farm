# Conta e salvamento da fazenda

O jogo usa Firebase Authentication (Google) e Cloud Firestore. A configuração Web pública não concede permissões administrativas. Não compartilhe credenciais de uma conta Google, chaves de service account ou tokens.

## Ativação em produção

1. No projeto **little-farm-a6160**, vá a **Authentication → Sign-in method** e confirme o provedor **Google**. O OAuth do Google Cloud sozinho não ativa o provedor do Firebase.
2. Em **Authentication → Settings → Authorized domains**, adicione **caike245.github.io** (sem `https://` e sem `/Little-farm`).
3. Em **Firestore Database → Rules**, publique as regras de `firestore.rules`. Se houver coleções de outro aplicativo no mesmo projeto, integre somente o bloco `/farmSaves/{uid}` às regras existentes e confirme que não há permissões amplas sobrepostas a ele. Em um banco dedicado, um operador autorizado também pode aplicar o arquivo com `firebase deploy --only firestore:rules --project little-farm-a6160`. É recomendável desativar a indexação do campo `snapshot` conforme `firestore.indexes.json`; não substitua a configuração de índices de um projeto compartilhado sem revisão.
4. Verifique, com duas contas Google de teste, que cada conta só lê o seu próprio documento e que acesso sem login, listagem e exclusão são rejeitados. Com a configuração verificada, altere `cloudConfigured` para `true` em `src/farm-firebase.mjs` e incremente sua versão na importação em `src/farm-account.mjs` e a versão desse módulo em `index.html`. Até lá o jogo mantém o convidado e não tenta gravar na nuvem.
5. Entre pelo GitHub Pages com uma conta de teste, jogue ou mova um objeto, confira **Fazenda salva na nuvem** em Configurações e abra em outra sessão com a mesma conta para verificar a restauração. Se o pop-up do Google for bloqueado, libere-o para o site.

## Dados

Cada conta usa apenas `farmSaves/{uid}`. O documento guarda a revisão, a hora do servidor e o jogo completo: moedas, XP, fases, itens, plantações e relógios de crescimento, canteiros, evoluções da casa, expansões, pintura do chão e objetos com posição e tamanho. A partida Match‑3 em andamento e o idioma do aparelho não são sincronizados. Não coletamos senha e não carregamos Analytics.

O convidado conserva seu save original. Em uma conta sem save na nuvem, o usuário escolhe copiar a fazenda de convidado ou começar outra. As mudanças de conta são guardadas localmente por UID mesmo se estiver offline. Quando duas versões divergem, o jogo não mescla nem substitui silenciosamente o progresso: ele pede uma escolha. Ao preferir a nuvem, reserva a última versão local separadamente como recuperação.

A gravação usa transação e revisão crescente. As regras isolam dados por usuário, mas o próprio jogador ainda controla seus números no jogo local. Um ranking competitivo futuro precisará de validação no servidor.

## Teste local das regras

Com Java, `firebase-tools`, `firebase` e `@firebase/rules-unit-testing` disponíveis, execute `firebase emulators:exec --only firestore --project demo-little-farm "node tests/firestore-rules.cjs"`. O teste usa o emulador e não grava no projeto real.
