# Migração para login de verdade (Firebase Auth) — App Jovens Sarados

## O que muda

- Conta passa a ser do **Firebase Auth** (e-mail/senha). A senha nunca fica
  no banco de membros nem é comparada no navegador.
- Perfil fica em `/membros/{uid}` **sem campo senha**, com
  `role: 'membro' | 'admin'`. Admin também aparece em `/admins/{uid} = true`
  (é isso que as regras do RTDB consultam).
- Cadastro comum sempre nasce **membro** — nem o e-mail da coordenação vira
  admin sozinho. Admin só por concessão de outro admin (botão Tornar Admin,
  para quem já tem conta) ou manualmente no console (primeiro admin).
- "Esqueceu a senha?" envia link real do Firebase por e-mail.
- Chat só posta logado; navegar sem conta não cria perfil/membro vazio.
- Editar/cadastrar outro membro no painel não troca a sessão do admin e o
  admin não define senha de ninguém (pré-cadastro `pendenteAuth` até a
  pessoa criar a conta com o mesmo e-mail).

## Antes de publicar (Andre, no console do Firebase)

Projeto: **jovens-sarados-app** (o mesmo do Realtime Database).

1. Authentication → Sign-in method → habilitar **E-mail/senha**.
2. Authentication → Settings → Authorized domains: conferir os domínios do
   app (Render e Firebase Hosting) para o link de recuperação funcionar.
3. Criar a própria conta pelo app novo (cadastro comum) e, no console
   (Realtime Database), promover o primeiro admin:
   - `/admins/{seu-uid}` = `true`
   - `/membros/{seu-uid}/role` = `"admin"` e `isAdmin` = `true`
   Sem isso ninguém entra no painel (é proposital: não há mais senha geral).
4. Trocar qualquer senha antiga compartilhada — ela não vale mais no app,
   mas pode ter sido reutilizada em outro lugar.

## Ordem segura de publicação

Publicar **código e regras na ordem errada trava o app**. Siga:

1. Publicar o **código novo** (esta branch) no GitHub/deploy. Com as regras
   antigas ainda abertas, o app novo já funciona (login Auth + token nas
   chamadas).
2. Rodar a **migração dos membros** (abaixo) e conferir: Andre loga, entra
   no painel, lista de membros aparece, um membro comum loga.
3. Só então publicar as **regras** (`database.rules.json`):
   `firebase deploy --only database` (ou colar no console → Realtime
   Database → Regras). A partir daí, membros/chat só para logados e
   escrita de conteúdo só para admin.
   - ⚠️ Se as regras forem publicadas **antes** do código novo, o app
     antigo para de ler membros/chat/feed de escrita e o login velho quebra
     para todo mundo.
4. Apagar os registros legados com senha (a migração já remove o campo
   `senha`; conferir se sobrou algum `/membros/*` antigo sem uid).
5. Remover a conta de teste "Teste QA Jarvis" (painel + Authentication),
   depois do teste como usuário comum.

## Migração dos membros existentes

Os membros atuais têm registro em `/membros/{id-legado}` com senha em texto
puro. **Ninguém deve ler, copiar ou reutilizar essas senhas.** O caminho:

- Script `scripts/migrar-membros-auth.js` (dry-run por padrão):
  - lê os registros legados;
  - para cada e-mail válido, cria a conta no Firebase Auth com senha
    aleatória descartável (ninguém a conhece) — ou reaproveita se já existir;
  - grava o perfil sanitizado (sem senha) em `/membros/{uid}`;
  - apaga o campo `senha` do registro legado;
  - **não** promove admin legado automaticamente (o `isAdmin` antigo podia
    ser forjado): só promove quem estiver na lista `--admins email1,email2`
    passada explicitamente pela coordenação;
  - a pessoa entra pela primeira vez com **"Esqueceu a senha?"** e cria a
    senha dela pelo link do e-mail.
- Como rodar (na máquina da coordenação, com a chave de serviço do projeto
  fora do repositório):
  ```
  npm i firebase-admin
  GOOGLE_APPLICATION_CREDENTIALS=/caminho/seguro/chave.json \
    node scripts/migrar-membros-auth.js            # dry-run, só relata
  GOOGLE_APPLICATION_CREDENTIALS=/caminho/seguro/chave.json \
    node scripts/migrar-membros-auth.js --executar --admins coordenador@exemplo.com
  ```
- Alternativa sem script: cada pessoa se cadastra de novo pelo app (mesmo
  e-mail) e a coordenação apaga o registro legado e concede admin a quem
  for admin. Funciona bem se forem poucos membros.

## Riscos e limites conhecidos

- Pré-cadastro pelo painel (`pendenteAuth`) não cria conta Auth: a pessoa
  precisa se cadastrar com o mesmo e-mail; o vínculo uid × pré-cadastro é
  manual (migração ou coordenação). Tornar Admin de quem já tem conta vale
  na hora.
- Conteúdo público (feed, formações, quem somos, guia, calendário, músicas,
  missões) continua legível sem login por decisão de evangelização; escrita
  só admin. Chat/mural exigem login; contato só admin lê.
- Funções que dependiam de `/api/*` inexistente (mural, eventos, missões e
  músicas no admin, contato) continuam quebradas — é o próximo vermelho,
  migrar para o RTDB usando estes nós/regras.
- Pedrinhas/diário/playlists continuam locais no aparelho (amarelo).
