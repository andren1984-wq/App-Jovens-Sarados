/*
 * JSDevocional — lógica da versão 1.0: playlist de orações (Plano de
 * Vida), terço interativo, novenas, quiz + ranking e lembrete diário.
 * Funções puras testáveis em Node; ranking usa JSAuth.rest (RTDB).
 * Dados pessoais (playlist, progresso, lembrete) ficam no aparelho,
 * por usuário (chave com e-mail), como a agenda de orações existente.
 */
(function (global) {
	'use strict';

	var MISTERIOS = {
		gozosos: { nome: 'Mistérios Gozosos', dias: [1, 6], lista: [
			'A Anunciação do Anjo a Maria', 'A Visitação de Maria a Santa Isabel',
			'O Nascimento de Jesus em Belém', 'A Apresentação de Jesus no Templo',
			'O Encontro de Jesus no Templo'] },
		dolorosos: { nome: 'Mistérios Dolorosos', dias: [2, 5], lista: [
			'A Agonia de Jesus no Horto', 'A Flagelação de Jesus',
			'A Coroação de Espinhos', 'Jesus carrega a Cruz',
			'A Crucificação e Morte de Jesus'] },
		gloriosos: { nome: 'Mistérios Gloriosos', dias: [0, 3], lista: [
			'A Ressurreição de Jesus', 'A Ascensão de Jesus ao Céu',
			'A Vinda do Espírito Santo', 'A Assunção de Maria ao Céu',
			'A Coroação de Maria como Rainha'] },
		luminosos: { nome: 'Mistérios Luminosos', dias: [4], lista: [
			'O Batismo de Jesus no Jordão', 'As Bodas de Caná',
			'O Anúncio do Reino de Deus', 'A Transfiguração de Jesus',
			'A Instituição da Eucaristia'] }
	};

	function misteriosDoDia(data) {
		var dia = (data || new Date()).getDay();
		for (var k in MISTERIOS) {
			if (MISTERIOS[k].dias.indexOf(dia) !== -1) {
				return { id: k, nome: MISTERIOS[k].nome, lista: MISTERIOS[k].lista.slice() };
			}
		}
		return null;
	}

	// Sequência conta a conta do terço. Cada passo: {titulo, texto, tipo}
	// tipo 'ave-marias' carrega `total` para o contador na tela.
	function sequenciaTerco(misterios) {
		var passos = [
			{ titulo: 'Sinal da Cruz', texto: 'Pelo sinal da Santa Cruz, livrai-nos, Deus, nosso Senhor, dos nossos inimigos. Em nome do Pai, do Filho e do Espírito Santo. Amém.' },
			{ titulo: 'Oferecimento', texto: 'Divino Jesus, nós vos oferecemos este terço que vamos rezar, contemplando os mistérios da nossa redenção. Concedei-nos, pela intercessão de Maria Santíssima, as virtudes necessárias para bem rezá-lo.' },
			{ titulo: 'Credo', texto: 'Creio em Deus Pai todo-poderoso, Criador do céu e da terra; e em Jesus Cristo, seu único Filho, nosso Senhor...' },
			{ titulo: 'Pai-Nosso', texto: 'Pai nosso, que estais nos céus, santificado seja o vosso nome...' },
			{ titulo: 'Três Ave-Marias', texto: 'Pelas virtudes da fé, da esperança e da caridade.', tipo: 'ave-marias', total: 3 },
			{ titulo: 'Glória ao Pai', texto: 'Glória ao Pai, ao Filho e ao Espírito Santo. Como era no princípio, agora e sempre. Amém.' }
		];
		(misterios.lista || []).forEach(function (m, i) {
			passos.push({ titulo: (i + 1) + 'º Mistério', texto: m + '. Contemple este mistério em silêncio por alguns instantes.' });
			passos.push({ titulo: 'Pai-Nosso', texto: 'Pai nosso, que estais nos céus...' });
			passos.push({ titulo: 'Dez Ave-Marias', texto: 'Ave Maria, cheia de graça, o Senhor é convosco...', tipo: 'ave-marias', total: 10 });
			passos.push({ titulo: 'Glória ao Pai', texto: 'Glória ao Pai, ao Filho e ao Espírito Santo...' });
			passos.push({ titulo: 'Jaculatória de Fátima', texto: 'Ó meu Jesus, perdoai-nos, livrai-nos do fogo do inferno, levai as almas todas para o céu e socorrei principalmente as que mais precisarem da vossa misericórdia.' });
		});
		passos.push({ titulo: 'Salve Rainha', texto: 'Salve Rainha, Mãe de misericórdia, vida, doçura e esperança nossa, salve!...' });
		passos.push({ titulo: 'Oração final', texto: 'Rogai por nós, Santa Mãe de Deus, para que sejamos dignos das promessas de Cristo. Amém.' });
		return passos;
	}

	// ---- Playlist (Plano de Vida) ----
	function ordenarPlaylist(itens) {
		return (itens || []).slice().sort(function (a, b) {
			if ((a.ordem || 0) !== (b.ordem || 0)) return (a.ordem || 0) - (b.ordem || 0);
			return String(a.horario || '').localeCompare(String(b.horario || ''));
		});
	}
	function montarPlaylist(modelo, biblioteca) {
		var porId = {};
		(biblioteca || []).forEach(function (o) { porId[o.id] = o; });
		return ordenarPlaylist((modelo.itens || []).filter(function (i) {
			return !!porId[i.oracaoId];
		}).map(function (i, idx) {
			return { oracaoId: i.oracaoId, nome: porId[i.oracaoId].nome,
				horario: i.horario || porId[i.oracaoId].horarioSugerido || '07:00',
				ordem: idx, ativo: true, audio: porId[i.oracaoId].audio || null };
		}));
	}
	function moverItem(itens, indice, direcao) {
		var lista = ordenarPlaylist(itens).map(function (i) { var c = {}; for (var k in i) c[k] = i[k]; return c; });
		var alvo = indice + direcao;
		if (indice < 0 || indice >= lista.length || alvo < 0 || alvo >= lista.length) return lista;
		var tmp = lista[indice]; lista[indice] = lista[alvo]; lista[alvo] = tmp;
		lista.forEach(function (i, idx) { i.ordem = idx; });
		return lista;
	}

	// ---- Novena ----
	// progresso: {inicio:'YYYY-MM-DD', diasFeitos:[1,2,...]}
	function diaAtualNovena(progresso, hoje) {
		if (!progresso || !progresso.inicio) return 1;
		var ini = new Date(progresso.inicio + 'T00:00:00');
		var h = hoje || new Date();
		var diff = Math.floor((new Date(h.getFullYear(), h.getMonth(), h.getDate()) - ini) / 86400000);
		return Math.min(9, Math.max(1, diff + 1));
	}
	function novenaConcluida(progresso) {
		return !!(progresso && progresso.diasFeitos && progresso.diasFeitos.length >= 9);
	}

	// ---- Quiz / ranking ----
	// Regras finais (Andre, 21/12/2026): fácil/médio/difícil abertos
	// sempre; Mártir (hard) só libera depois de PASSAR pelo Apóstolo
	// (difícil) — "passar" = concluir o Apóstolo com pelo menos 7 de 10,
	// registrado na conta (ranking) e no aparelho. Sem login, Mártir
	// fica bloqueado. Nenhuma outra trava nesta versão (2.0 depois).
	var QUIZ_NOTA_CORTE_MARTIR = 7;
	var QUIZ_POR_RODADA = 10;
	function martirLiberado(logado, melhorApostolo) {
		return !!logado && (melhorApostolo || 0) >= QUIZ_NOTA_CORTE_MARTIR;
	}
	// Texto do que falta para liberar o Mártir (null = liberado).
	function faltaParaMartir(logado, melhorApostolo) {
		if (martirLiberado(logado, melhorApostolo)) return null;
		if (!logado) return 'Faça login e passe pelo nível Apóstolo (difícil) com pelo menos ' +
			QUIZ_NOTA_CORTE_MARTIR + ' de 10 para liberar o Mártir.';
		if (!melhorApostolo) return 'Passe pelo nível Apóstolo (difícil) com pelo menos ' +
			QUIZ_NOTA_CORTE_MARTIR + ' de 10 para liberar o Mártir.';
		return 'Seu melhor no Apóstolo (difícil) é ' + melhorApostolo + ' de 10. ' +
			'Faça pelo menos ' + QUIZ_NOTA_CORTE_MARTIR + ' de 10 para liberar o Mártir.';
	}
	function embaralhar(lista, rng) {
		var copia = (lista || []).slice();
		var sorteio = rng || Math.random;
		for (var i = copia.length - 1; i > 0; i--) {
			var j = Math.floor(sorteio() * (i + 1));
			var tmp = copia[i]; copia[i] = copia[j]; copia[j] = tmp;
		}
		return copia;
	}
	// Sorteia a rodada girando o banco: prioriza perguntas ainda não
	// vistas (memória `vistas`, ids das rodadas anteriores da pessoa);
	// só repete quando o banco do nível esgota — aí o ciclo recomeça
	// com as desta rodada. Retorna {perguntas, vistas} para gravar.
	function sortearPerguntas(banco, nivel, quantidade, vistas, rng) {
		var doNivel = (banco || []).filter(function (p) { return p.nivel === nivel; });
		var qtd = Math.min(quantidade || QUIZ_POR_RODADA, doNivel.length);
		var jaVistas = {};
		(vistas || []).forEach(function (id) { jaVistas[id] = true; });
		var novas = embaralhar(doNivel.filter(function (p) { return !jaVistas[p.id]; }), rng);
		var repetidas = embaralhar(doNivel.filter(function (p) { return jaVistas[p.id]; }), rng);
		var escolhidas = novas.slice(0, qtd);
		var esgotou = escolhidas.length < qtd;
		if (esgotou) escolhidas = escolhidas.concat(repetidas.slice(0, qtd - escolhidas.length));
		var ids = escolhidas.map(function (p) { return p.id; });
		return { perguntas: escolhidas,
			vistas: esgotou ? ids : (vistas || []).concat(ids) };
	}
	// Feedback de uma resposta: confirma o acerto, mas NUNCA revela a
	// resposta correta no erro (nem durante, nem no fim) — regra do
	// Andre: "é para viver mesmo", sem decorar gabarito.
	function feedbackResposta(pergunta, opcao) {
		var acertou = !!pergunta && opcao === pergunta.correta;
		return { acertou: acertou,
			mensagem: acertou ? 'Isso aí! Você acertou.' : 'Não foi dessa vez.' };
	}
	function pontuar(perguntas, respostas) {
		var acertos = 0;
		(perguntas || []).forEach(function (p, i) {
			if (respostas && respostas[i] === p.correta) acertos++;
		});
		return acertos;
	}
	function ordenarRanking(lista) {
		return (lista || []).slice().sort(function (a, b) {
			if ((b.acertos || 0) !== (a.acertos || 0)) return (b.acertos || 0) - (a.acertos || 0);
			return (a.atualizadoEm || 0) - (b.atualizadoEm || 0);
		});
	}
	function rest() {
		if (!global.JSAuth || !global.JSAuth.rest) {
			return Promise.reject(new Error('Login indisponível no momento.'));
		}
		return global.JSAuth.rest.apply(null, arguments);
	}
	// Leitura pública (regra .read true em /quiz_ranking).
	function listarRanking(nivel) {
		return rest('/quiz_ranking').then(function (obj) {
			var lista = obj ? Object.keys(obj).map(function (k) { return obj[k]; }) : [];
			if (nivel) lista = lista.filter(function (r) { return r && r.nivel === nivel; });
			return ordenarRanking(lista.filter(Boolean));
		});
	}
	// Melhor resultado do próprio usuário num nível (0 se nenhum/sem login).
	// É o registro na conta que libera o Mártir após passar no Apóstolo.
	function melhorResultado(nivel) {
		if (!global.JSAuth || !global.JSAuth.isLoggedIn()) return Promise.resolve(0);
		var chave = global.JSAuth.currentUser().uid + '_' + nivel;
		return rest('/quiz_ranking/' + encodeURIComponent(chave)).then(function (atual) {
			return atual ? (atual.acertos || 0) : 0;
		}).catch(function () { return 0; });
	}
	// Gravar exige login; guarda o melhor resultado do usuário no nível.
	function salvarResultado(nivel, acertos, total) {
		if (!global.JSAuth || !global.JSAuth.isLoggedIn()) {
			return Promise.reject(new Error('Faça login para entrar no ranking.'));
		}
		var user = global.JSAuth.currentUser();
		var perfil = global.JSAuth.profile() || {};
		var chave = user.uid + '_' + nivel;
		var registro = {
			uid: user.uid, nivel: nivel, acertos: acertos, total: total,
			nome: perfil.nome || 'Jovem Sarado', missao: perfil.missao || '',
			atualizadoEm: Date.now()
		};
		return rest('/quiz_ranking/' + encodeURIComponent(chave)).then(function (atual) {
			if (atual && (atual.acertos || 0) > acertos) return atual;
			return rest('/quiz_ranking/' + encodeURIComponent(chave), 'PUT', registro)
				.then(function () { return registro; });
		});
	}

	// ---- Lembrete diário configurável ----
	function horarioValido(h) {
		return /^([01]\d|2[0-3]):[0-5]\d$/.test(h || '');
	}
	// Próximo disparo (hoje se ainda não passou, senão amanhã).
	function proximoLembrete(horario, agora) {
		if (!horarioValido(horario)) return null;
		var p = horario.split(':');
		var base = agora || new Date();
		var alvo = new Date(base.getFullYear(), base.getMonth(), base.getDate(),
			parseInt(p[0], 10), parseInt(p[1], 10), 0, 0);
		if (alvo.getTime() <= base.getTime()) alvo.setDate(alvo.getDate() + 1);
		return alvo;
	}
	// Deve disparar agora? (minuto exato e ainda não disparou hoje)
	function deveDisparar(config, agora, ultimoDisparo) {
		if (!config || !config.ativo || !horarioValido(config.horario)) return false;
		var h = agora || new Date();
		var atual = ('0' + h.getHours()).slice(-2) + ':' + ('0' + h.getMinutes()).slice(-2);
		if (atual !== config.horario) return false;
		var hoje = h.getFullYear() + '-' + ('0' + (h.getMonth() + 1)).slice(-2) +
			'-' + ('0' + h.getDate()).slice(-2);
		return ultimoDisparo !== hoje;
	}


	// ---- Alertas das penitências (Compromisso Geração Radical) ----
	// Lembretezinhos amigáveis, liga/desliga por penitência, no mesmo
	// mecanismo do lembrete diário: notificação local quando o
	// navegador permite + aviso pendente na tela. Limite do PWA: com
	// o app totalmente fechado pode não disparar (sem push servidor).
	var FESTAS_ALERTA = [{"inicio": "2026-12-08", "fim": "2026-12-08", "titulo": "Imaculada Conceição"}, {"inicio": "2026-12-25", "fim": "2026-12-25", "titulo": "Natal"}, {"inicio": "2026-12-26", "fim": "2026-12-31", "titulo": "Oitavas de Natal"}, {"inicio": "2027-01-01", "fim": "2027-01-01", "titulo": "Santa Maria Mãe de Deus"}, {"inicio": "2027-01-03", "fim": "2027-01-03", "titulo": "Epifania do Senhor"}, {"inicio": "2027-01-10", "fim": "2027-01-10", "titulo": "Batismo do Senhor"}, {"inicio": "2027-01-31", "fim": "2027-01-31", "titulo": "São João Bosco"}, {"inicio": "2027-02-02", "fim": "2027-02-02", "titulo": "Apresentação do Senhor"}, {"inicio": "2027-03-19", "fim": "2027-03-19", "titulo": "São José"}, {"inicio": "2027-03-28", "fim": "2027-03-28", "titulo": "Páscoa"}, {"inicio": "2027-03-29", "fim": "2027-03-31", "titulo": "Oitavas de Páscoa"}, {"inicio": "2027-04-01", "fim": "2027-04-04", "titulo": "Oitavas de Páscoa"}, {"inicio": "2027-05-09", "fim": "2027-05-09", "titulo": "Ascensão do Senhor"}, {"inicio": "2027-05-16", "fim": "2027-05-16", "titulo": "Pentecostes"}, {"inicio": "2027-05-23", "fim": "2027-05-23", "titulo": "Santíssima Trindade"}, {"inicio": "2027-05-27", "fim": "2027-05-27", "titulo": "Corpus Christi"}, {"inicio": "2027-05-31", "fim": "2027-05-31", "titulo": "Visitação de Nossa Senhora"}, {"inicio": "2027-06-04", "fim": "2027-06-04", "titulo": "Sagrado Coração de Jesus"}, {"inicio": "2027-06-24", "fim": "2027-06-24", "titulo": "Natividade de São João Batista"}, {"inicio": "2027-07-04", "fim": "2027-07-04", "titulo": "São Pedro e São Paulo"}, {"inicio": "2027-08-06", "fim": "2027-08-06", "titulo": "Transfiguração do Senhor"}, {"inicio": "2027-08-15", "fim": "2027-08-15", "titulo": "Assunção de Nossa Senhora e Nossa Senhora da Alegria"}, {"inicio": "2027-09-08", "fim": "2027-09-08", "titulo": "Natividade de Nossa Senhora"}, {"inicio": "2027-09-29", "fim": "2027-09-29", "titulo": "Santos Arcanjos"}, {"inicio": "2027-10-12", "fim": "2027-10-12", "titulo": "Nossa Senhora Aparecida"}, {"inicio": "2027-10-13", "fim": "2027-10-13", "titulo": "São Carlo Acutis"}, {"inicio": "2027-10-25", "fim": "2027-10-25", "titulo": "São João Paulo II"}];
	function ehPrimeiraSexta(data) {
		var d = data || new Date();
		return d.getDay() === 5 && d.getDate() <= 7;
	}
	function festaDoDia(data) {
		var d = data || new Date();
		var hoje = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) +
			'-' + ('0' + d.getDate()).slice(-2);
		for (var i = 0; i < FESTAS_ALERTA.length; i++) {
			if (hoje >= FESTAS_ALERTA[i].inicio && hoje <= FESTAS_ALERTA[i].fim) return FESTAS_ALERTA[i];
		}
		return null;
	}
	// config: {quinta, primeiraSexta, festa} liga/desliga (padrão ligado).
	function alertasPenitencia(data, config) {
		var d = data || new Date();
		var cfg = config || {};
		var out = [];
		if (cfg.quinta !== false && d.getDay() === 4) out.push({
			id: 'quinta', horario: '07:00', titulo: 'Quinta sem rede social, hein?',
			corpo: 'Hoje é dia de Jesus: sem Instagram, Facebook, YouTube, TikTok e jogos on-line no uso pessoal.' });
		if (cfg.primeiraSexta !== false && ehPrimeiraSexta(d)) out.push({
			id: 'primeiraSexta', horario: '19:00', titulo: 'Tem que dormir no chão hoje, hein?',
			corpo: 'Primeira sexta do mês: cobertor ou colchonete no chão, oferecendo a noite por alguém.' });
		var festa = festaDoDia(d);
		if (cfg.festa !== false && festa) out.push({
			id: 'festa', horario: '08:00', titulo: 'Hoje é festa: ' + festa.titulo + '!',
			corpo: 'Em unidade com a Igreja, doce e refrigerante estão liberados hoje. As demais penitências continuam.' });
		return out;
	}


	// ---- Hoje na minha missão (agenda pessoal) ----
	// Itens pessoais em /agenda_pessoal/{uid}/{id}: só o dono (e admin)
	// lê/escreve pelas regras. Sem login: só leitura do que é do app.
	function meuUid() {
		if (!global.JSAuth || !global.JSAuth.isLoggedIn()) return null;
		var u = global.JSAuth.currentUser();
		return u ? u.uid : null;
	}
	function listarAgendaPessoal() {
		var id = meuUid();
		if (!id) return Promise.reject(new Error('Faça login para ver sua agenda pessoal.'));
		return rest('/agenda_pessoal/' + encodeURIComponent(id)).then(function (obj) {
			var lista = obj ? Object.keys(obj).map(function (k) {
				var v = obj[k]; if (v && v.id === undefined) v.id = k; return v;
			}) : [];
			return lista.filter(Boolean).sort(function (a, b) {
				return String(a.data + ' ' + (a.horario || '')).localeCompare(String(b.data + ' ' + (b.horario || '')));
			});
		});
	}
	function salvarItemAgenda(item) {
		var id = meuUid();
		if (!id) return Promise.reject(new Error('Faça login para salvar na sua agenda.'));
		var registro = { titulo: (item.titulo || '').trim(), data: item.data || '',
			horario: item.horario || '', local: item.local || '', nota: item.nota || '',
			uid: id, atualizadoEm: Date.now() };
		if (!registro.titulo || !/^\d{4}-\d{2}-\d{2}$/.test(registro.data)) {
			return Promise.reject(new Error('Informe título e data do compromisso.'));
		}
		var chave = item.id || ('item-' + Date.now());
		registro.id = chave;
		return rest('/agenda_pessoal/' + encodeURIComponent(id) + '/' + encodeURIComponent(chave),
			'PUT', registro).then(function () { return registro; });
	}
	function apagarItemAgenda(itemId) {
		var id = meuUid();
		if (!id) return Promise.reject(new Error('Faça login para apagar da sua agenda.'));
		return rest('/agenda_pessoal/' + encodeURIComponent(id) + '/' + encodeURIComponent(itemId), 'DELETE');
	}
	// Próximos eventos do app (a partir de hoje), ordenados.
	function proximosEventos(eventos, hoje, limite) {
		var h = hoje || new Date();
		var inicioDia = new Date(h.getFullYear(), h.getMonth(), h.getDate()).getTime();
		return (eventos || []).filter(function (ev) {
			var d = ev && (ev.dataFim || ev.dataInicio) ? new Date(ev.dataFim || ev.dataInicio) : null;
			return d && !isNaN(d.getTime()) && d.getTime() >= inicioDia;
		}).sort(function (a, b) {
			return new Date(a.dataInicio || a.dataFim) - new Date(b.dataInicio || b.dataFim);
		}).slice(0, limite || 5);
	}


	// ---- Testemunhos de graças alcançadas (moderação admin) ----
	// Envio logado vai para /testemunhos_pendentes (só admin lê);
	// aprovado, o admin move para /testemunhos (leitura de quem tem o
	// app/logado, escrita só admin). Nada aparece sem aprovação.
	function enviarTestemunho(texto, anonimo) {
		var id = meuUid();
		if (!id) return Promise.reject(new Error('Faça login para enviar seu testemunho.'));
		texto = (texto || '').trim();
		if (texto.length < 10) return Promise.reject(new Error('Conte um pouco mais da graça alcançada.'));
		var perfil = (global.JSAuth && global.JSAuth.profile()) || {};
		var registro = { texto: texto, anonimo: !!anonimo, uid: id,
			criadoEm: Date.now(), status: 'pendente' };
		if (!anonimo) registro.nome = perfil.nome || 'Jovem Sarado';
		return rest('/testemunhos_pendentes', 'POST', registro).then(function (r) {
			registro.id = r && r.name; return registro;
		});
	}
	function listarTestemunhos() {
		return rest('/testemunhos').then(function (obj) {
			var lista = obj ? Object.keys(obj).map(function (k) {
				var v = obj[k]; if (v && v.id === undefined) v.id = k; return v;
			}) : [];
			return lista.filter(Boolean).sort(function (a, b) {
				return (b.aprovadoEm || b.criadoEm || 0) - (a.aprovadoEm || a.criadoEm || 0);
			});
		});
	}
	function listarTestemunhosPendentes() {
		if (!global.JSAuth || !global.JSAuth.isAdmin()) {
			return Promise.reject(new Error('Apenas administradores veem os pendentes.'));
		}
		return rest('/testemunhos_pendentes').then(function (obj) {
			var lista = obj ? Object.keys(obj).map(function (k) {
				var v = obj[k]; if (v && v.id === undefined) v.id = k; return v;
			}) : [];
			return lista.filter(Boolean).sort(function (a, b) {
				return (a.criadoEm || 0) - (b.criadoEm || 0);
			});
		});
	}
	function aprovarTestemunho(t) {
		if (!global.JSAuth || !global.JSAuth.isAdmin()) {
			return Promise.reject(new Error('Apenas administradores aprovam testemunhos.'));
		}
		var publicado = { texto: t.texto, anonimo: !!t.anonimo, nome: t.nome || '',
			uid: t.uid, criadoEm: t.criadoEm || Date.now(), aprovadoEm: Date.now(),
			status: 'publicado' };
		return rest('/testemunhos/' + encodeURIComponent(t.id), 'PUT', publicado)
			.then(function () {
				return rest('/testemunhos_pendentes/' + encodeURIComponent(t.id), 'DELETE');
			}).then(function () { publicado.id = t.id; return publicado; });
	}
	function recusarTestemunho(id) {
		if (!global.JSAuth || !global.JSAuth.isAdmin()) {
			return Promise.reject(new Error('Apenas administradores moderam testemunhos.'));
		}
		return rest('/testemunhos_pendentes/' + encodeURIComponent(id), 'DELETE');
	}
	function removerTestemunhoPublicado(id) {
		if (!global.JSAuth || !global.JSAuth.isAdmin()) {
			return Promise.reject(new Error('Apenas administradores moderam testemunhos.'));
		}
		return rest('/testemunhos/' + encodeURIComponent(id), 'DELETE');
	}

	var JSDevocional = {
		MISTERIOS: MISTERIOS, misteriosDoDia: misteriosDoDia,
		sequenciaTerco: sequenciaTerco,
		ordenarPlaylist: ordenarPlaylist, montarPlaylist: montarPlaylist, moverItem: moverItem,
		diaAtualNovena: diaAtualNovena, novenaConcluida: novenaConcluida,
		QUIZ_NOTA_CORTE_MARTIR: QUIZ_NOTA_CORTE_MARTIR, QUIZ_POR_RODADA: QUIZ_POR_RODADA,
		martirLiberado: martirLiberado, faltaParaMartir: faltaParaMartir,
		sortearPerguntas: sortearPerguntas, feedbackResposta: feedbackResposta,
		pontuar: pontuar, ordenarRanking: ordenarRanking,
		listarRanking: listarRanking, salvarResultado: salvarResultado,
		melhorResultado: melhorResultado,
		horarioValido: horarioValido, proximoLembrete: proximoLembrete, deveDisparar: deveDisparar,
		ehPrimeiraSexta: ehPrimeiraSexta, festaDoDia: festaDoDia, alertasPenitencia: alertasPenitencia,
		listarAgendaPessoal: listarAgendaPessoal, salvarItemAgenda: salvarItemAgenda,
		apagarItemAgenda: apagarItemAgenda, proximosEventos: proximosEventos,
		enviarTestemunho: enviarTestemunho, listarTestemunhos: listarTestemunhos,
		listarTestemunhosPendentes: listarTestemunhosPendentes,
		aprovarTestemunho: aprovarTestemunho, recusarTestemunho: recusarTestemunho,
		removerTestemunhoPublicado: removerTestemunhoPublicado
	};
	global.JSDevocional = JSDevocional;
	if (typeof module !== 'undefined' && module.exports) module.exports = JSDevocional;

	// Agendador do lembrete + itens da playlist (só no navegador, com o
	// app aberto). Notificação local quando o navegador permite; sem
	// permissão, grava aviso pendente para a tela de Orações mostrar.
	// Limite honesto do PWA: com o app totalmente fechado, o navegador
	// pode não disparar — não há push de servidor nesta versão.
	if (typeof window !== 'undefined' && typeof document !== 'undefined') {
		setInterval(function () {
			try {
				var perfil = null;
				try { perfil = JSON.parse(window.localStorage.getItem('js_user_profile_v1') || 'null'); } catch (e) {}
				if (!perfil || !perfil.email) return;
				var chaveUser = perfil.email.toLowerCase().trim().replace(/[^a-z0-9]/g, '_');
				var agora = new Date();
				function disparar(titulo, corpo, tag) {
					if ('Notification' in window && Notification.permission === 'granted') {
						try { new Notification(titulo, { body: corpo, tag: tag }); return; } catch (e) {}
					}
					try {
						window.localStorage.setItem('js_lembrete_pendente_' + chaveUser,
							JSON.stringify({ titulo: titulo, corpo: corpo, quando: Date.now() }));
					} catch (e) {}
				}
				var raw = window.localStorage.getItem('js_lembrete_diario_' + chaveUser);
				if (raw) {
					var cfg = JSON.parse(raw);
					var ultimo = window.localStorage.getItem('js_lembrete_ultimo_' + chaveUser);
					if (deveDisparar(cfg, agora, ultimo)) {
						var hoje = agora.getFullYear() + '-' + ('0' + (agora.getMonth() + 1)).slice(-2) +
							'-' + ('0' + agora.getDate()).slice(-2);
						window.localStorage.setItem('js_lembrete_ultimo_' + chaveUser, hoje);
						disparar('Jovens Sarados • Hora de rezar',
							cfg.titulo || 'Pare um instante e reze com o coração.', 'lembrete-diario');
					}
				}
				// Alertas das penitências: uma vez por dia, no horário de
			// cada um, respeitando o liga/desliga da pessoa.
			try {
				var cfgAlertas = JSON.parse(window.localStorage.getItem('js_alertas_penitencias_' + chaveUser) || '{}');
				var hojeStr = agora.getFullYear() + '-' + ('0' + (agora.getMonth() + 1)).slice(-2) +
					'-' + ('0' + agora.getDate()).slice(-2);
				alertasPenitencia(agora, cfgAlertas).forEach(function (a) {
					var chaveUltimo = 'js_alerta_' + a.id + '_ultimo_' + chaveUser;
					if (deveDisparar({ ativo: true, horario: a.horario }, agora,
						window.localStorage.getItem(chaveUltimo))) {
						window.localStorage.setItem(chaveUltimo, hojeStr);
						disparar('Jovens Sarados • ' + a.titulo, a.corpo, 'penitencia-' + a.id);
					}
				});
			} catch (e) {}
			// Itens da playlist entram na agenda existente (js_oracoes_agenda_v1_*)
				// pela tela de Orações; o agendador da agenda já cuida deles.
			} catch (e) {}
		}, 30000);
	}
})(typeof window !== 'undefined' ? window : globalThis);
