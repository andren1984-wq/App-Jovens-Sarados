/* Aviso honesto de offline: o que funciona sem internet e o que não funciona. */
(function (global) {
  'use strict';
  var TEXTO = 'Você está sem internet. Orações, terço, santo do dia, novenas, quiz e a lista da TV funcionam. Login, mural de oração e ranking precisam de internet.';
  var banner = null;

  function mostrar() {
    if (!global.document || !global.document.body) return;
    if (!banner) {
      banner = global.document.createElement('div');
      banner.id = 'js-offline-banner';
      banner.setAttribute('role', 'status');
      banner.textContent = TEXTO;
      global.document.body.appendChild(banner);
    }
    banner.style.display = 'block';
  }
  function esconder() { if (banner) banner.style.display = 'none'; }
  function atualizar() {
    if (global.navigator && global.navigator.onLine === false) mostrar(); else esconder();
  }

  global.JSConectividade = { TEXTO: TEXTO, atualizar: atualizar, mostrar: mostrar, esconder: esconder };

  if (global.addEventListener) {
    global.addEventListener('offline', mostrar);
    global.addEventListener('online', esconder);
    global.addEventListener('load', atualizar);
  }
})(typeof window !== 'undefined' ? window : this);
