/*
 * JSData — funções do app sobre o RTDB (substituem o /api/* inexistente).
 *
 * Nós: /pedidosOracao, /calendario, /missoes, /musicas,
 *      /comentarios_musicas/{musicaId}, /contato.
 * Catálogos (calendário/missões/músicas): base local (data/*.json ou
 * JS_MISSOES_DATA) + registros do RTDB por cima, por id. Excluir item da
 * base local grava tombstone {_excluido:true} no RTDB — nada some do
 * arquivo local e a exclusão vale para todos. Escrita de catálogo é só
 * admin (regras em database.rules.json); leitura é pública.
 * Mural/contato/comentários exigem login (uid do Firebase Auth).
 */
(function (global) {
	'use strict';

	function toList(obj) {
		if (!obj) return [];
		if (Array.isArray(obj)) return obj.filter(Boolean);
		return Object.keys(obj).map(function (k) {
			var v = obj[k];
			if (v && typeof v === 'object' && v.id === undefined) v.id = k;
			return v;
		}).filter(Boolean);
	}

	// Mescla base local com registros remotos (remoto vence por id;
	// {_excluido:true} remove). Ordem da base preservada; novos no fim.
	function mergeById(base, remoteObj) {
		var remote = toList(remoteObj);
		var byId = {};
		var out = [];
		(base || []).forEach(function (item) {
			if (!item || item.id === undefined) return;
			byId[String(item.id)] = item;
			out.push(item);
		});
		remote.forEach(function (item) {
			if (!item || item.id === undefined) return;
			var id = String(item.id);
			if (item._excluido) {
				if (byId[id]) {
					out.splice(out.indexOf(byId[id]), 1);
					delete byId[id];
				}
				return;
			}
			if (byId[id]) {
				out[out.indexOf(byId[id])] = item;
			} else {
				out.push(item);
			}
			byId[id] = item;
		});
		return out;
	}

	// Eventos: futuros primeiro (mais próximo antes), passados depois
	// (mais recente antes). Nada é apagado — só ordenado/filtrado na tela.
	function sortEventos(list, now) {
		now = now || new Date();
		function t(ev) {
			var d = ev && (ev.dataFim || ev.dataInicio) ? new Date(ev.dataFim || ev.dataInicio) : null;
			return d && !isNaN(d.getTime()) ? d.getTime() : null;
		}
		return (list || []).slice().sort(function (a, b) {
			var ta = t(a), tb = t(b);
			if (ta === null && tb === null) return 0;
			if (ta === null) return 1;
			if (tb === null) return -1;
			var aFut = ta >= now.getTime(), bFut = tb >= now.getTime();
			if (aFut && bFut) return ta - tb;
			if (!aFut && !bFut) return tb - ta;
			return aFut ? -1 : 1;
		});
	}

	function rest() {
		if (!global.JSAuth || !global.JSAuth.rest) {
			return Promise.reject(new Error('Login indisponível no momento.'));
		}
		return global.JSAuth.rest.apply(null, arguments);
	}
	function requireLogin() {
		if (!global.JSAuth || !global.JSAuth.isLoggedIn()) {
			return Promise.reject(new Error('Faça login para continuar.'));
		}
		return null;
	}
	function requireAdmin() {
		if (!global.JSAuth || !global.JSAuth.isAdmin()) {
			return Promise.reject(new Error('Apenas administradores podem fazer isso.'));
		}
		return null;
	}
	function uid() {
		var u = global.JSAuth && global.JSAuth.currentUser();
		return u ? u.uid : null;
	}
	function stripTransient(item) {
		var copy = {};
		for (var k in item) {
			if (!Object.prototype.hasOwnProperty.call(item, k)) continue;
			if (k === '$$hashKey' || k === 'jaRezou' || k === 'googleCalendarUrl' ||
				k === 'dia' || k === 'mes' || k === 'ano' ||
				k === 'contagemTexto' || k === 'badgeStatus') continue;
			copy[k] = item[k];
		}
		return copy;
	}

	var JSData = {
		toList: toList,
		mergeById: mergeById,
		sortEventos: sortEventos,

		// ---- Mural de oração ----
		listPedidos: function () {
			var err = requireLogin(); if (err) return err;
			return rest('/pedidosOracao').then(function (obj) {
				return toList(obj).map(function (p) {
					p.texto = p.texto || p.pedido || '';
					p.intercessoes = (p.intercessoes || 0) +
						(p.rezaram ? Object.keys(p.rezaram).length : 0);
					return p;
				}).sort(function (a, b) {
					return (b.criadoEm || 0) - (a.criadoEm || 0);
				});
			});
		},
		addPedido: function (dados) {
			var err = requireLogin(); if (err) return err;
			var p = {
				texto: (dados.texto || '').trim(),
				anonimo: !!dados.anonimo,
				uid: uid(),
				intercessoes: 0,
				criadoEm: Date.now()
			};
			if (!p.anonimo) {
				p.nome = dados.nome || 'Jovem Sarado';
				p.foto = dados.foto || '';
			}
			return rest('/pedidosOracao', 'POST', p).then(function (r) {
				p.id = r && r.name;
				return p;
			});
		},
		rezarPedido: function (id) {
			var err = requireLogin(); if (err) return err;
			return rest('/pedidosOracao/' + encodeURIComponent(id) +
				'/rezaram/' + encodeURIComponent(uid()), 'PUT', true);
		},
		deletePedido: function (id) {
			var err = requireAdmin(); if (err) return err;
			return rest('/pedidosOracao/' + encodeURIComponent(id), 'DELETE');
		},

		// ---- Catálogos genéricos (calendario/missoes/musicas) ----
		listCatalogo: function (node, base) {
			return rest('/' + node).then(function (obj) {
				return mergeById(base || [], obj);
			}).catch(function () {
				return (base || []).slice();
			});
		},
		saveCatalogoItem: function (node, item) {
			var err = requireAdmin(); if (err) return err;
			if (!item || item.id === undefined || item.id === null || item.id === '') {
				item = stripTransient(item || {});
				item.id = node + '-' + Date.now();
			}
			var clean = stripTransient(item);
			delete clean._excluido;
			return rest('/' + node + '/' + encodeURIComponent(clean.id), 'PUT', clean)
				.then(function () { return clean; });
		},
		deleteCatalogoItem: function (node, id) {
			var err = requireAdmin(); if (err) return err;
			// Tombstone: remove também item que só existe na base local.
			return rest('/' + node + '/' + encodeURIComponent(id), 'PUT',
				{ id: id, _excluido: true, excluidoEm: Date.now() });
		},

		// ---- Comentários de músicas ----
		listComentarios: function (musicaId) {
			var err = requireLogin(); if (err) return err;
			return rest('/comentarios_musicas/' + encodeURIComponent(musicaId))
				.then(function (obj) {
					return toList(obj).sort(function (a, b) {
						return (a.criadoEm || 0) - (b.criadoEm || 0);
					});
				});
		},
		addComentario: function (musicaId, dados) {
			var err = requireLogin(); if (err) return err;
			var c = {
				texto: (dados.texto || '').trim(),
				uid: uid(),
				autor: dados.autor || 'Jovem Sarado',
				avatar: dados.avatar || '',
				data: dados.data || '',
				criadoEm: Date.now()
			};
			return rest('/comentarios_musicas/' + encodeURIComponent(musicaId), 'POST', c)
				.then(function (r) { c.id = r && r.name; return c; });
		},
		deleteComentario: function (musicaId, comentarioId) {
			var err = requireLogin(); if (err) return err;
			// Regra: dono ou admin (database.rules.json).
			return rest('/comentarios_musicas/' + encodeURIComponent(musicaId) +
				'/' + encodeURIComponent(comentarioId), 'DELETE');
		},

		// ---- Contato ----
		sendContato: function (dados) {
			var err = requireLogin(); if (err) return err;
			var msg = {
				email: (dados.email || '').trim(),
				assunto: String(dados.assunto || ''),
				mensagem: (dados.mensagem || '').trim(),
				uid: uid(),
				lida: false,
				criadoEm: Date.now()
			};
			return rest('/contato', 'POST', msg).then(function (r) {
				msg.id = r && r.name;
				return msg;
			});
		},
		listContato: function () {
			var err = requireAdmin(); if (err) return err;
			return rest('/contato').then(function (obj) {
				return toList(obj).sort(function (a, b) {
					return (b.criadoEm || 0) - (a.criadoEm || 0);
				});
			});
		},
		marcarContatoLida: function (id, lida) {
			var err = requireAdmin(); if (err) return err;
			return rest('/contato/' + encodeURIComponent(id) + '/lida', 'PUT', !!lida);
		},
		deleteContato: function (id) {
			var err = requireAdmin(); if (err) return err;
			return rest('/contato/' + encodeURIComponent(id), 'DELETE');
		}
	};

	global.JSData = JSData;
	if (typeof module !== 'undefined' && module.exports) module.exports = JSData;
})(typeof window !== 'undefined' ? window : globalThis);
