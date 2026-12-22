
/* Controllers da versão 1.0 devocional (Orações/Playlist, Terço,
 * Novenas, Quiz). Registrados no módulo existente starter.controllers. */
(function () {
	'use strict';
	function chaveUsuario(prefixo) {
		var perfil = (window.JSAuth && window.JSAuth.profile()) || {};
		var email = (perfil.email || 'guest').toLowerCase().trim().replace(/[^a-z0-9]/g, '_');
		return prefixo + email;
	}
	function lerLS(chave, padrao) {
		try { var r = localStorage.getItem(chave); return r ? JSON.parse(r) : padrao; }
		catch (e) { return padrao; }
	}
	function gravarLS(chave, valor) {
		try { localStorage.setItem(chave, JSON.stringify(valor)); } catch (e) {}
	}
	// Playlist ativa também alimenta a agenda de orações já existente,
	// para o lembrete por horário funcionar com o mecanismo atual.
	function sincronizarAgenda(playlist) {
		var perfil = (window.JSAuth && window.JSAuth.profile()) || {};
		var email = (perfil.email || '').toLowerCase().trim();
		var chave = 'js_oracoes_agenda_v1_' + (email ? email.replace(/[^a-z0-9]/g, '_') : 'guest');
		var agenda = lerLS(chave, []).filter(function (a) { return a.origem !== 'playlist'; });
		(playlist || []).filter(function (i) { return i.ativo; }).forEach(function (i) {
			agenda.push({ id: 'playlist-' + i.oracaoId, oracaoId: i.oracaoId,
				nomeOracao: i.nome, horario: i.horario, ativo: true,
				userEmail: email, origem: 'playlist', atualizadoEm: new Date().toISOString() });
		});
		gravarLS(chave, agenda);
	}

	angular.module('starter.controllers')
	.controller('oracoesCtrl', function ($scope, $state, $ionicPopup) {
		$scope.biblioteca = window.JS_BIBLIOTECA_ORACOES || [];
		$scope.modelos = window.JS_MODELOS_PLAYLIST || [];
		$scope.aba = 'biblioteca';
		$scope.busca = '';
		$scope.aberta = null;
		$scope.playlist = lerLS(chaveUsuario('js_playlist_oracoes_'), []);
		$scope.lembrete = lerLS(chaveUsuario('js_lembrete_diario_'),
			{ ativo: false, horario: '12:00', titulo: 'Ângelus — hora de rezar com Maria.' });
		$scope.avisoPendente = lerLS(chaveUsuario('js_lembrete_pendente_'), null);
		$scope.notificacaoSuportada = ('Notification' in window);
		$scope.permissaoNotificacao = $scope.notificacaoSuportada ? Notification.permission : 'unsupported';

		$scope.filtrar = function (o) {
			if (!$scope.busca) return true;
			var q = $scope.busca.toLowerCase();
			return (o.nome + ' ' + o.categoria).toLowerCase().indexOf(q) !== -1;
		};
		$scope.alternarAberta = function (o) {
			$scope.aberta = ($scope.aberta && $scope.aberta.id === o.id) ? null : o;
		};
		$scope.estaNaPlaylist = function (o) {
			return $scope.playlist.some(function (i) { return i.oracaoId === o.id; });
		};
		function salvarPlaylist() {
			$scope.playlist = window.JSDevocional.ordenarPlaylist($scope.playlist);
			gravarLS(chaveUsuario('js_playlist_oracoes_'), $scope.playlist);
			sincronizarAgenda($scope.playlist);
		}
		$scope.adicionarPlaylist = function (o) {
			if ($scope.estaNaPlaylist(o)) return;
			$scope.playlist.push({ oracaoId: o.id, nome: o.nome,
				horario: o.horarioSugerido || '07:00', ordem: $scope.playlist.length,
				ativo: true, audio: o.audio || null });
			salvarPlaylist();
		};
		$scope.removerPlaylist = function (item) {
			$scope.playlist = $scope.playlist.filter(function (i) { return i.oracaoId !== item.oracaoId; });
			$scope.playlist.forEach(function (i, idx) { i.ordem = idx; });
			salvarPlaylist();
		};
		$scope.mover = function (indice, direcao) {
			$scope.playlist = window.JSDevocional.moverItem($scope.playlist, indice, direcao);
			salvarPlaylist();
		};
		$scope.aplicarModelo = function (modelo) {
			$scope.playlist = window.JSDevocional.montarPlaylist(modelo, $scope.biblioteca);
			salvarPlaylist();
			$scope.aba = 'playlist';
		};
		$scope.salvarItem = salvarPlaylist;
		$scope.rezarPlaylist = function () {
			$scope.rezando = window.JSDevocional.ordenarPlaylist(
				$scope.playlist.filter(function (i) { return i.ativo; }));
			$scope.rezandoIndice = 0;
			$scope.aba = 'rezar';
		};
		$scope.oracaoAtual = function () {
			if (!$scope.rezando || !$scope.rezando[$scope.rezandoIndice]) return null;
			var id = $scope.rezando[$scope.rezandoIndice].oracaoId;
			return $scope.biblioteca.filter(function (o) { return o.id === id; })[0] || null;
		};
		$scope.proximaOracao = function () {
			if ($scope.rezandoIndice < $scope.rezando.length - 1) $scope.rezandoIndice++;
			else $scope.aba = 'playlist';
		};
		$scope.salvarLembrete = function () {
			if (!window.JSDevocional.horarioValido($scope.lembrete.horario)) {
				$ionicPopup.alert({ title: 'Horário inválido', template: 'Use o formato HH:MM, por exemplo 12:00.' });
				return;
			}
			gravarLS(chaveUsuario('js_lembrete_diario_'), $scope.lembrete);
			$ionicPopup.alert({ title: 'Lembrete salvo',
				template: $scope.lembrete.ativo
					? 'Você será lembrado de rezar todos os dias às ' + $scope.lembrete.horario + ' (com o app aberto ou em segundo plano, conforme o aparelho permitir).'
					: 'Lembrete diário desligado.' });
		};
		$scope.pedirPermissao = function () {
			if (!$scope.notificacaoSuportada) return;
			Notification.requestPermission().then(function (p) {
				$scope.permissaoNotificacao = p;
				if (!$scope.$$phase) $scope.$apply();
			});
		};
		$scope.fecharAviso = function () {
			$scope.avisoPendente = null;
			try { localStorage.removeItem(chaveUsuario('js_lembrete_pendente_')); } catch (e) {}
		};
		$scope.irPara = function (estado) { $state.go(estado); };
	})
	.controller('tercoCtrl', function ($scope) {
		$scope.misterios = window.JSDevocional.misteriosDoDia(new Date());
		$scope.conjuntos = Object.keys(window.JSDevocional.MISTERIOS).map(function (k) {
			return { id: k, nome: window.JSDevocional.MISTERIOS[k].nome,
				lista: window.JSDevocional.MISTERIOS[k].lista };
		});
		function reiniciar() {
			$scope.passos = window.JSDevocional.sequenciaTerco($scope.misterios);
			$scope.indice = 0; $scope.conta = 0;
		}
		$scope.trocarConjunto = function (c) { $scope.misterios = c; reiniciar(); };
		$scope.passo = function () { return $scope.passos[$scope.indice]; };
		$scope.avancar = function () {
			var p = $scope.passo();
			if (p && p.tipo === 'ave-marias' && $scope.conta < p.total - 1) { $scope.conta++; return; }
			if ($scope.indice < $scope.passos.length - 1) { $scope.indice++; $scope.conta = 0; }
		};
		$scope.voltar = function () {
			if ($scope.conta > 0) { $scope.conta--; return; }
			if ($scope.indice > 0) { $scope.indice--; $scope.conta = 0; }
		};
		$scope.reiniciar = reiniciar;
		reiniciar();
	})
	.controller('novenasCtrl', function ($scope) {
		$scope.novenas = window.JS_NOVENAS || [];
		$scope.aberta = null;
		$scope.progressos = lerLS(chaveUsuario('js_novenas_progresso_'), {});
		$scope.abrir = function (n) { $scope.aberta = n; };
		$scope.fechar = function () { $scope.aberta = null; };
		$scope.progresso = function (n) { return $scope.progressos[n.id] || null; };
		$scope.diaAtual = function (n) {
			return window.JSDevocional.diaAtualNovena($scope.progresso(n), new Date());
		};
		$scope.diaFeito = function (n, dia) {
			var p = $scope.progresso(n);
			return !!(p && p.diasFeitos && p.diasFeitos.indexOf(dia) !== -1);
		};
		$scope.concluida = function (n) {
			return window.JSDevocional.novenaConcluida($scope.progresso(n));
		};
		$scope.comecar = function (n) {
			var hoje = new Date();
			var iso = hoje.getFullYear() + '-' + ('0' + (hoje.getMonth() + 1)).slice(-2) +
				'-' + ('0' + hoje.getDate()).slice(-2);
			$scope.progressos[n.id] = { inicio: iso, diasFeitos: [] };
			gravarLS(chaveUsuario('js_novenas_progresso_'), $scope.progressos);
		};
		$scope.marcarDia = function (n, dia) {
			if (!$scope.progresso(n)) $scope.comecar(n);
			var p = $scope.progressos[n.id];
			var i = p.diasFeitos.indexOf(dia);
			if (i === -1) p.diasFeitos.push(dia); else p.diasFeitos.splice(i, 1);
			gravarLS(chaveUsuario('js_novenas_progresso_'), $scope.progressos);
		};
	})
	.controller('quizCtrl', function ($scope, $state) {
		$scope.niveis = window.JS_QUIZ_NIVEIS || [];
		$scope.provisorio = !!window.JS_QUIZ_PROVISORIO;
		$scope.etapa = 'nivel';
		$scope.nivel = null; $scope.perguntas = []; $scope.respostas = [];
		$scope.indice = 0; $scope.acertos = null; $scope.ranking = [];
		$scope.feedback = null; $scope.avisoNivel = '';
		$scope.erroRanking = ''; $scope.logado = !!(window.JSAuth && window.JSAuth.isLoggedIn());
		// Melhor no Apóstolo: aparelho + conta (ranking). É o que libera
		// o Mártir (passar = pelo menos 7 de 10 no difícil).
		$scope.melhorApostolo = lerLS(chaveUsuario('js_quiz_melhor_apostolo_'), 0) || 0;
		function atualizarTravaMartir() {
			$scope.logado = !!(window.JSAuth && window.JSAuth.isLoggedIn());
			$scope.martirLiberado = window.JSDevocional.martirLiberado($scope.logado, $scope.melhorApostolo);
			$scope.faltaMartir = window.JSDevocional.faltaParaMartir($scope.logado, $scope.melhorApostolo);
		}
		atualizarTravaMartir();
		if ($scope.logado) {
			window.JSDevocional.melhorResultado('apostolo').then(function (melhor) {
				if (melhor > $scope.melhorApostolo) {
					$scope.melhorApostolo = melhor;
					gravarLS(chaveUsuario('js_quiz_melhor_apostolo_'), melhor);
				}
				atualizarTravaMartir();
				if (!$scope.$$phase) $scope.$apply();
			});
		}
		$scope.carregarRanking = function () {
			window.JSDevocional.listarRanking($scope.nivel ? $scope.nivel.id : null)
				.then(function (lista) {
					$scope.ranking = lista; $scope.erroRanking = '';
					if (!$scope.$$phase) $scope.$apply();
				}).catch(function () {
					$scope.ranking = [];
					$scope.erroRanking = 'Ranking indisponível agora. Tente de novo em instantes.';
					if (!$scope.$$phase) $scope.$apply();
				});
		};
		$scope.escolherNivel = function (nivel) {
			atualizarTravaMartir();
			if (nivel.id === 'martir' && !$scope.martirLiberado) {
				$scope.avisoNivel = $scope.faltaMartir;
				return;
			}
			$scope.avisoNivel = '';
			$scope.nivel = nivel;
			// Giro aleatório: sorteia 10 do banco priorizando as que a
			// pessoa ainda não viu; memória de vistas por usuário/nível.
			var chaveVistas = chaveUsuario('js_quiz_vistas_' + nivel.id + '_');
			var sorteio = window.JSDevocional.sortearPerguntas(
				window.JS_QUIZ_PERGUNTAS || [], nivel.id,
				window.JSDevocional.QUIZ_POR_RODADA, lerLS(chaveVistas, []));
			gravarLS(chaveVistas, sorteio.vistas);
			$scope.perguntas = sorteio.perguntas;
			$scope.respostas = []; $scope.indice = 0; $scope.acertos = null;
			$scope.feedback = null;
			$scope.etapa = 'perguntas';
		};
		$scope.responder = function (opcao) {
			if ($scope.feedback) return;
			$scope.respostas[$scope.indice] = opcao;
			// Confirma o acerto; no erro, NUNCA mostra a resposta certa.
			$scope.feedback = window.JSDevocional.feedbackResposta(
				$scope.perguntas[$scope.indice], opcao);
		};
		$scope.proximaPergunta = function () {
			$scope.feedback = null;
			if ($scope.indice < $scope.perguntas.length - 1) { $scope.indice++; return; }
			$scope.acertos = window.JSDevocional.pontuar($scope.perguntas, $scope.respostas);
			$scope.etapa = 'resultado';
			$scope.logado = !!(window.JSAuth && window.JSAuth.isLoggedIn());
			if ($scope.nivel.id === 'apostolo' && $scope.acertos > $scope.melhorApostolo) {
				$scope.melhorApostolo = $scope.acertos;
				gravarLS(chaveUsuario('js_quiz_melhor_apostolo_'), $scope.acertos);
			}
			atualizarTravaMartir();
			if ($scope.logado) {
				window.JSDevocional.salvarResultado($scope.nivel.id, $scope.acertos, $scope.perguntas.length)
					.then(function () { $scope.carregarRanking(); })
					.catch(function () { $scope.carregarRanking(); });
			} else {
				$scope.carregarRanking();
			}
		};
		$scope.verRanking = function () { $scope.etapa = 'ranking'; $scope.carregarRanking(); };
		$scope.verRankingNivel = function (nivel) {
			$scope.nivel = nivel; $scope.etapa = 'ranking'; $scope.carregarRanking();
		};
		$scope.voltarNiveis = function () {
			atualizarTravaMartir(); $scope.etapa = 'nivel';
		};
		$scope.irLogin = function () { $state.go('login'); };
		$scope.carregarRanking();
	})
	.controller('hojeCtrl', function ($scope, $state, $http, $ionicPopup) {
		$scope.logado = !!(window.JSAuth && window.JSAuth.isLoggedIn());
		var perfil = (window.JSAuth && window.JSAuth.profile()) || {};
		$scope.missao = perfil.missao || '';
		var hoje = new Date();
		var chave = ('0' + (hoje.getMonth() + 1)).slice(-2) + '-' + ('0' + hoje.getDate()).slice(-2);
		$scope.santo = (window.JS_SANTOS_CALENDARIO || {})[chave] || null;
		$scope.eventos = []; $scope.agenda = []; $scope.form = {};
		$scope.erro = '';
		$http.get('data/calendario.json').then(function (r) {
			var base = Array.isArray(r.data) ? r.data : (r.data && r.data.eventos) || [];
			var fonte = (window.JSData && window.JSData.listCatalogo)
				? window.JSData.listCatalogo('calendario', base) : Promise.resolve(base);
			return fonte;
		}).then(function (lista) {
			$scope.eventos = window.JSDevocional.proximosEventos(lista, hoje, 5);
			if (!$scope.$$phase) $scope.$apply();
		}).catch(function () { $scope.eventos = []; });
		function carregarAgenda() {
			if (!$scope.logado) return;
			window.JSDevocional.listarAgendaPessoal().then(function (lista) {
				$scope.agenda = lista;
				if (!$scope.$$phase) $scope.$apply();
			}).catch(function (e) { $scope.erro = e.message; if (!$scope.$$phase) $scope.$apply(); });
		}
		carregarAgenda();
		$scope.salvar = function () {
			window.JSDevocional.salvarItemAgenda($scope.form).then(function () {
				$scope.form = {}; carregarAgenda();
			}).catch(function (e) {
				$ionicPopup.alert({ title: 'Não foi possível salvar', template: e.message });
			});
		};
		$scope.editar = function (item) { $scope.form = angular.copy(item); };
		$scope.apagar = function (item) {
			$ionicPopup.confirm({ title: 'Apagar compromisso?', template: item.titulo })
				.then(function (ok) {
					if (!ok) return;
					window.JSDevocional.apagarItemAgenda(item.id).then(carregarAgenda);
				});
		};
		$scope.irLogin = function () { $state.go('login'); };
		$scope.irSanto = function () { $state.go('app.santoDoDia'); };
	})

	.controller('testemunhosCtrl', function ($scope, $ionicPopup) {
		$scope.testemunhos = []; $scope.pendentes = [];
		$scope.novoTestemunho = ''; $scope.testemunhoAnonimo = false;
		$scope.mensagemTestemunho = '';
		$scope.admin = !!(window.JSAuth && window.JSAuth.isAdmin());
		function aplicar() { if (!$scope.$$phase) $scope.$apply(); }
		function carregar() {
			window.JSDevocional.listarTestemunhos().then(function (lista) {
				$scope.testemunhos = lista; aplicar();
			}).catch(function () { $scope.testemunhos = []; aplicar(); });
			if ($scope.admin) {
				window.JSDevocional.listarTestemunhosPendentes().then(function (lista) {
					$scope.pendentes = lista; aplicar();
				}).catch(function () {});
			}
		}
		carregar();
		$scope.enviarTestemunho = function () {
			window.JSDevocional.enviarTestemunho($scope.novoTestemunho, $scope.testemunhoAnonimo)
				.then(function () {
					$scope.novoTestemunho = '';
					$scope.mensagemTestemunho = 'Testemunho enviado! Ele aparece aqui depois da aprovação da coordenação.';
					aplicar();
				}).catch(function (e) {
					$ionicPopup.alert({ title: 'Testemunho', template: e.message });
				});
		};
		$scope.aprovar = function (t) {
			window.JSDevocional.aprovarTestemunho(t).then(carregar);
		};
		$scope.recusar = function (t) {
			window.JSDevocional.recusarTestemunho(t.id).then(carregar);
		};
		$scope.removerPublicado = function (t) {
			window.JSDevocional.removerTestemunhoPublicado(t.id).then(carregar);
		};
	});
})();
