#!/usr/bin/env node
/*
 * Migração dos membros legados para o Firebase Auth.
 *
 * - Dry-run por padrão: só relata o que faria. Use --executar para valer.
 * - Nunca lê/imprime/reutiliza a senha legada: a conta Auth nasce com senha
 *   aleatória descartável e a pessoa define a dela por "Esqueceu a senha?".
 * - Não promove admin legado automaticamente: só quem estiver em
 *   --admins email1,email2 (decisão explícita da coordenação).
 * - Requer firebase-admin e GOOGLE_APPLICATION_CREDENTIALS apontando para
 *   a chave de serviço FORA do repositório. Ver docs/migracao-login.md.
 */
'use strict';

const crypto = require('crypto');

const args = process.argv.slice(2);
const executar = args.includes('--executar');
const adminsArg = args.find((a) => a.startsWith('--admins='));
const admins = new Set(
  (adminsArg ? adminsArg.slice('--admins='.length) : '')
    .split(',').map((e) => e.trim().toLowerCase()).filter(Boolean)
);

let admin;
try {
  admin = require('firebase-admin');
} catch (e) {
  console.error('Instale a dependência: npm i firebase-admin');
  process.exit(1);
}

admin.initializeApp({
  credential: admin.credential.applicationDefault(),
  databaseURL: 'https://jovens-sarados-app-default-rtdb.firebaseio.com'
});

const db = admin.database();
const auth = admin.auth();

function sanitizar(record, uid, email, ehAdmin) {
  const copia = Object.assign({}, record);
  delete copia.senha;
  delete copia.password;
  delete copia.token;
  copia.id = uid;
  copia.uid = uid;
  copia.email = email;
  copia.role = ehAdmin ? 'admin' : 'membro';
  copia.isAdmin = ehAdmin;
  copia.tipo = ehAdmin ? 'Administrador' : 'Membro';
  copia.cadastrado = true;
  copia.isCadastrado = true;
  delete copia.pendenteAuth;
  return copia;
}

async function contaAuth(email) {
  try {
    return await auth.getUserByEmail(email);
  } catch (e) {
    if (e.code !== 'auth/user-not-found') throw e;
  }
  if (!executar) return { uid: '(seria criada)' };
  return auth.createUser({
    email,
    password: crypto.randomBytes(24).toString('base64url'),
    emailVerified: false
  });
}

(async () => {
  const snap = await db.ref('/membros').once('value');
  const membros = snap.val() || {};
  let migrados = 0, ignorados = 0;

  for (const [idLegado, record] of Object.entries(membros)) {
    if (!record || typeof record !== 'object') { ignorados++; continue; }
    const email = String(record.email || '').trim().toLowerCase();
    if (!email.includes('@')) {
      console.log(`- ignorado ${idLegado}: sem e-mail válido`);
      ignorados++;
      continue;
    }
    if (record.uid && idLegado === record.uid && !record.senha) {
      console.log(`- ok ${email}: já migrado`);
      continue;
    }
    const ehAdmin = admins.has(email);
    const user = await contaAuth(email);
    console.log(`${executar ? 'migrando' : '[dry-run] migraria'} ${email} -> uid ${user.uid}${ehAdmin ? ' (admin)' : ''}`);
    if (executar) {
      const perfil = sanitizar(record, user.uid, email, ehAdmin);
      await db.ref(`/membros/${user.uid}`).set(perfil);
      if (ehAdmin) await db.ref(`/admins/${user.uid}`).set(true);
      // Remove a senha legada e, se o registro antigo é outro nó, apaga-o.
      if (idLegado !== user.uid) await db.ref(`/membros/${idLegado}`).remove();
      else await db.ref(`/membros/${idLegado}/senha`).remove();
    }
    migrados++;
  }

  console.log(`\n${executar ? 'Migrados' : 'Seriam migrados'}: ${migrados} · ignorados: ${ignorados}`);
  console.log('Cada pessoa entra com "Esqueceu a senha?" e cria a senha dela pelo link do e-mail.');
  process.exit(0);
})().catch((e) => {
  console.error('Erro:', e.message);
  process.exit(1);
});
