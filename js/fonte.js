/* Tamanho da letra (acessibilidade) — normal / grande / maior.
   Persistido no aparelho; aplicado como classe no <html> (ver css/style.css).
   Pensado para servos mais velhos: um toque no menu lateral e vale para o app todo. */
(function (global) {
  'use strict';
  var CHAVE = 'js_tamanho_fonte';
  var NIVEIS = ['normal', 'grande', 'maior'];

  function valido(nivel) { return NIVEIS.indexOf(nivel) !== -1; }

  function ler(storage) {
    try {
      var salvo = (storage || global.localStorage).getItem(CHAVE);
      return valido(salvo) ? salvo : 'normal';
    } catch (e) { return 'normal'; }
  }

  function aplicar(nivel, doc) {
    if (!valido(nivel)) nivel = 'normal';
    var raiz = (doc || global.document).documentElement;
    NIVEIS.forEach(function (n) { raiz.classList.remove('js-fonte-' + n); });
    raiz.classList.add('js-fonte-' + nivel);
    return nivel;
  }

  function definir(nivel, storage, doc) {
    if (!valido(nivel)) nivel = 'normal';
    try { (storage || global.localStorage).setItem(CHAVE, nivel); } catch (e) {}
    return aplicar(nivel, doc);
  }

  global.JSFonte = {
    NIVEIS: NIVEIS, CHAVE: CHAVE, valido: valido,
    ler: ler, aplicar: aplicar, definir: definir,
    atual: function () { return ler(); }
  };

  // Aplica já no carregamento, antes da primeira tela pintar.
  if (global.document) aplicar(ler());
})(typeof window !== 'undefined' ? window : this);
