/* Service worker do App Jovens Sarados — offline depois da primeira visita.
   Cacheia SOMENTE arquivos do app e dados locais (orações, terço, santo do
   dia 366, novenas, quiz, lista da TV). NUNCA cacheia dados pessoais nem
   respostas do Firebase/RTDB: login, mural e ranking exigem internet. */
'use strict';

var CACHE = 'js-app-v2';
var PRECACHE = [
  'index.html',
  'manifest.json',
  'img/icons/apple-touch-icon.png',
  'img/icons/icon-192.png',
  'lib/ionic/css/ionic.min.css',
  'css/angular-chart.min.css',
  'css/style.css?v=29',
  'lib/ionic/js/ionic.bundle.min.js',
  'js/ng-cordova.min.js',
  'js/angular-messages.min.js',
  'lib/onezone-datepicker/dist/onezone-datepicker.min.js',
  'js/moment-with-locales.min.js',
  'js/angular-moment.min.js',
  'js/Chart.min.js',
  'js/angular-chart.min.js',
  'https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js',
  'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth-compat.js',
  'js/firebase-config.js?v=1',
  'js/auth.js?v=1',
  'js/rtdb-data.js?v=1',
  'js/devocional-data.js?v=2',
  'js/devocional.js?v=2',
  'js/app.js?v=22',
  'js/missoes-nomes.js?v=1',
  'js/missoes-data.js?v=2',
  'js/oracoes-data.js?v=4',
  'js/formacoes-data.js?v=2',
  'js/santos-data.js?v=5',
  'js/santos-calendario.js?v=5',
  'js/tv-sarados-data.js?v=2',
  'js/feed-data.js?v=20261021_real_posts',
  'js/controllers.js?v=51',
  'js/devocional-controllers.js?v=1',
  'js/services.js?v=7',
  'js/browser-adapter.js?v=36',
  'js/fonte.js?v=1',
  'js/conectividade.js?v=1',
  'templates/TMP-share.html',
  'templates/calendario.html',
  'data/calendario.json',
  'templates/canais.html',
  'templates/chat.html',
  'templates/contato.html',
  'templates/criarconta.html',
  'templates/diarioBiblico.html',
  'templates/editarConta.html',
  'templates/feed.html',
  'templates/frasesSantos.html',
  'templates/hoje.html',
  'templates/include-topContent.html',
  'templates/liturgiaDiaria.html',
  'templates/login.html',
  'templates/menu.html',
  'templates/missoes.html',
  'templates/modal-notify.html',
  'templates/modal-nova-noticia.html',
  'templates/modal-youtubePlayer.html',
  'templates/modalAdicionarPlaylist.html',
  'templates/modalAdminMusicas.html',
  'templates/modalAgendaOracoes.html',
  'templates/modalEditarMissao.html',
  'templates/modalEditarQuemSomos.html',
  'templates/modalFormacaoTexto.html',
  'templates/modalFormacaoVideo.html',
  'templates/musicas.html',
  'templates/novenas.html',
  'templates/oracoes.html',
  'templates/painelAdmin.html',
  'templates/pedidoOracao.html',
  'templates/pedrinhas.html',
  'templates/popupEstudoBiblico.html',
  'templates/post.html',
  'templates/posts.html',
  'templates/quemSomos.html',
  'templates/quiz.html',
  'templates/santoDoDia.html',
  'templates/terco.html',
  'templates/tvSarados.html',
  'fonts/Oswald-Bold.ttf',
  'fonts/Oswald-Bold.woff',
  'fonts/Oswald-Regular.ttf',
  'fonts/Oswald-Regular.woff',
  'fonts/OswaldRegular-latin-bold.woff2',
  'fonts/OswaldRegular-latin-ext-bold.woff2',
  'fonts/OswaldRegular-latin-ext-regular.woff2',
  'fonts/OswaldRegular-latin-regular.woff2',
  'img/icons/icon-512.png',
  'img/brand/insta-profile-logo.jpg',
  'img/brand/logo-js-branco.png',
  'img/brand/logo-js-horizontal-tight.png',
  'img/brand/logo-js-horizontal.png',
  'img/brand/paleta.png',
  'img/brand/raio-amarelo.png',
  'img/brand/raio-azul.png',
  'img/brand/sarados-amarelo.png',
  'img/brand/sarados-azul-claro.png',
  'img/brand/sarados-azul-escuro.png',
  'img/brand/sarados-branco.png',
  'js/missoes-data.json',
];

/* Nunca cachear: dados de pessoas, planilha, autenticação e base em tempo real. */
var PROIBIDO = ['planilha.html', 'membros', 'firebaseio.com', 'identitytoolkit', 'securetoken'];

function proibido(url) {
  return PROIBIDO.some(function (p) { return url.indexOf(p) !== -1; });
}
function ehArquivoDoApp(url) {
  var u = new URL(url);
  if (u.origin === self.location.origin) {
    return /\/(js|css|lib|templates|fonts|img)\//.test(u.pathname) ||
           /\.(html|json|css|js|png|jpg|jpeg|svg|woff2?|ttf)$/.test(u.pathname);
  }
  /* Só fontes do Google e o SDK do Firebase (para o app abrir offline;
     o login em si continua exigindo internet). */
  return u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com' ||
         (u.hostname === 'www.gstatic.com' && u.pathname.indexOf('/firebasejs/') === 0);
}

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE).then(function (cache) {
      /* Um arquivo faltando não pode derrubar o offline inteiro. */
      return Promise.all(PRECACHE.map(function (u) {
        return cache.add(u).catch(function () { /* segue sem ele */ });
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (nomes) {
      return Promise.all(nomes.map(function (n) {
        return n === CACHE ? null : caches.delete(n);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET' || proibido(req.url)) return; /* rede direta, sem cache */

  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req).then(function (resp) {
        var copia = resp.clone();
        caches.open(CACHE).then(function (c) { c.put('index.html', copia); });
        return resp;
      }).catch(function () { return caches.match('index.html'); })
    );
    return;
  }

  if (!ehArquivoDoApp(req.url)) return; /* resto (APIs, liturgia externa): rede direta */

  /* Arquivo do app: responde do cache e atualiza por trás. */
  event.respondWith(
    caches.match(req, { ignoreSearch: false }).then(function (emCache) {
      var rede = fetch(req).then(function (resp) {
        if (resp && (resp.ok || resp.type === 'opaque')) {
          var copia = resp.clone();
          caches.open(CACHE).then(function (c) { c.put(req, copia); });
        }
        return resp;
      }).catch(function () { return emCache; });
      return emCache || rede;
    })
  );
});
