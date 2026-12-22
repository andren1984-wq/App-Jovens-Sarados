/*
 * JSAuth — login de verdade do App Jovens Sarados (Firebase Auth e-mail/senha).
 *
 * Substitui o login antigo, que baixava todos os membros (com senhas em
 * texto puro) para o navegador e comparava a senha no cliente.
 *
 * Modelo de dados:
 *  - Conta: Firebase Auth (uid). Senha nunca sai do Firebase Auth.
 *  - Perfil: RTDB /membros/{uid} (sem campo senha), com role: 'membro'|'admin'.
 *  - Papel admin espelhado em /admins/{uid} = true para as regras do RTDB.
 *  - Admin só é concedido por outro admin autenticado (adminSaveMember) ou
 *    manualmente no console (bootstrap do primeiro admin). Cadastro comum
 *    sempre nasce 'membro', mesmo com o e-mail do coordenador.
 */
(function () {
	'use strict';

	var DB_URL = 'https://jovens-sarados-app-default-rtdb.firebaseio.com';
	var auth = null;
	var currentUser = null;
	var currentProfile = null;
	var idToken = null;
	var listeners = [];
	var readyResolve;
	var ready = new Promise(function (res) { readyResolve = res; });
	var readyDone = false;

	function sanitize(profile) {
		if (!profile || typeof profile !== 'object') return profile;
		var copy = {};
		for (var k in profile) {
			if (!Object.prototype.hasOwnProperty.call(profile, k)) continue;
			if (k === 'senha' || k === 'password' || k === 'token') continue;
			copy[k] = profile[k];
		}
		return copy;
	}

	function cacheProfile(profile) {
		currentProfile = profile ? sanitize(profile) : null;
		try {
			if (currentProfile) {
				window.localStorage.setItem('js_user_profile_v1', JSON.stringify(currentProfile));
				window.localStorage.setItem('jsUser', JSON.stringify(currentProfile));
				window.localStorage.setItem('js_user_session', JSON.stringify(currentProfile));
				if (currentProfile.isAdmin) {
					window.localStorage.setItem('js_admin_auth_v1', JSON.stringify(currentProfile));
				} else {
					window.localStorage.removeItem('js_admin_auth_v1');
				}
			}
		} catch (e) {}
		notify();
	}

	function clearSessionCache() {
		var keys = ['jsUser', 'js_user_profile_v1', 'js_user_session',
			'js_admin_auth_v1', 'js_admin_membros_db', 'js_auth_uid'];
		for (var i = 0; i < keys.length; i++) {
			try { window.localStorage.removeItem(keys[i]); } catch (e) {}
		}
	}

	function notify() {
		for (var i = 0; i < listeners.length; i++) {
			try { listeners[i](currentUser, currentProfile); } catch (e) {}
		}
	}

	function rest(path, method, body) {
		var url = DB_URL + path + '.json';
		if (idToken) url += '?auth=' + encodeURIComponent(idToken);
		var opts = { method: method || 'GET', headers: { 'Content-Type': 'application/json' } };
		if (body !== undefined) opts.body = JSON.stringify(body);
		return fetch(url, opts).then(function (res) {
			if (!res.ok) throw new Error('RTDB ' + res.status + ' em ' + path);
			return res.json();
		});
	}

	function profileFromRecord(uid, email, record) {
		var p = sanitize(record || {});
		p.id = uid;
		p.uid = uid;
		p.email = (p.email || email || '').toLowerCase();
		p.role = (p.role === 'admin' || p.isAdmin === true) ? 'admin' : 'membro';
		p.isAdmin = p.role === 'admin';
		p.tipo = p.isAdmin ? 'Administrador' : 'Membro';
		p.cadastrado = true;
		p.isCadastrado = true;
		return p;
	}

	function loadProfile(user) {
		return user.getIdToken().then(function (token) {
			idToken = token;
			return rest('/membros/' + encodeURIComponent(user.uid));
		}).then(function (record) {
			if (record) return profileFromRecord(user.uid, user.email, record);
			// Conta Auth sem perfil (ex.: criada no console): cria perfil mínimo
			// de membro. Nunca admin automaticamente.
			var p = profileFromRecord(user.uid, user.email, {
				nome: user.displayName || 'Membro Jovens Sarados',
				role: 'membro',
				dataCadastro: new Date().toISOString()
			});
			return rest('/membros/' + encodeURIComponent(user.uid), 'PUT', p)
				.then(function () { return p; })
				.catch(function () { return p; });
		});
	}

	function init() {
		if (typeof firebase === 'undefined' || !window.JS_FIREBASE_CONFIG) {
			// Sem SDK/config: nenhum login é aceito (falha fechada).
			if (!readyDone) { readyDone = true; readyResolve(null); }
			return;
		}
		if (!firebase.apps.length) firebase.initializeApp(window.JS_FIREBASE_CONFIG);
		auth = firebase.auth();
		auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL).catch(function () {});
		auth.onAuthStateChanged(function (user) {
			currentUser = user || null;
			if (!user) {
				idToken = null;
				currentProfile = null;
				clearSessionCache();
				notify();
				if (!readyDone) { readyDone = true; readyResolve(null); }
				return;
			}
			try { window.localStorage.setItem('js_auth_uid', user.uid); } catch (e) {}
			loadProfile(user).then(function (profile) {
				cacheProfile(profile);
				if (!readyDone) { readyDone = true; readyResolve(profile); }
			}).catch(function () {
				// Autenticado, mas perfil não carregou (rede/regras): sessão
				// mínima sem privilégio admin.
				cacheProfile(profileFromRecord(user.uid, user.email, { role: 'membro' }));
				if (!readyDone) { readyDone = true; readyResolve(currentProfile); }
			});
		});
		// Renova o token periodicamente para as chamadas REST/$http.
		setInterval(function () {
			if (auth && auth.currentUser) {
				auth.currentUser.getIdToken().then(function (t) { idToken = t; }).catch(function () {});
			}
		}, 30 * 60 * 1000);
	}

	function traduzErro(err) {
		var code = (err && err.code) || '';
		var msgs = {
			'auth/invalid-email': 'E-mail inválido. Confira e tente de novo.',
			'auth/user-not-found': 'E-mail não cadastrado. Clique em "Criar Conta" ou confira o e-mail.',
			'auth/wrong-password': 'Senha incorreta. Tente de novo ou use "Esqueceu a senha?".',
			'auth/invalid-credential': 'E-mail ou senha incorretos. Tente de novo ou use "Esqueceu a senha?".',
			'auth/email-already-in-use': 'Este e-mail já tem conta. Faça login ou use "Esqueceu a senha?".',
			'auth/weak-password': 'Senha fraca: use pelo menos 6 caracteres.',
			'auth/too-many-requests': 'Muitas tentativas. Aguarde alguns minutos e tente de novo.',
			'auth/network-request-failed': 'Sem conexão. Verifique a internet e tente de novo.',
			'auth/operation-not-allowed': 'Login por e-mail/senha ainda não foi habilitado no Firebase. Avise a coordenação.'
		};
		return msgs[code] || ('Não foi possível entrar agora. Tente novamente.' + (code ? ' (' + code + ')' : (err && err.message ? ' (' + err.message + ')' : '')));
	}

	function requireAuth() {
		if (!auth) return Promise.reject(new Error('Login indisponível no momento.'));
		return null;
	}

	var JSAuth = {
		ready: ready,
		init: init,
		onChange: function (fn) { listeners.push(fn); },
		currentUser: function () { return currentUser; },
		profile: function () { return currentProfile; },
		token: function () { return idToken; },
		isLoggedIn: function () { return !!currentUser; },
		isAdmin: function () {
			return !!(currentUser && currentProfile && currentProfile.role === 'admin');
		},
		traduzErro: traduzErro,
		sanitize: sanitize,

		login: function (email, senha) {
			var err = requireAuth(); if (err) return err;
			return auth.signInWithEmailAndPassword(
				(email || '').trim().toLowerCase(), senha || ''
			).then(function (cred) {
				return loadProfile(cred.user).catch(function () {
					return profileFromRecord(cred.user.uid, cred.user.email, { role: 'membro' });
				});
			}).then(function (profile) {
				cacheProfile(profile);
				return profile;
			});
		},

		register: function (email, senha, dados) {
			var err = requireAuth(); if (err) return err;
			dados = dados || {};
			return auth.createUserWithEmailAndPassword(
				(email || '').trim().toLowerCase(), senha || ''
			).then(function (cred) {
				var user = cred.user;
				// Cadastro comum SEMPRE nasce membro: isAdmin/role vindos do
				// formulário são ignorados de propósito.
				var p = profileFromRecord(user.uid, user.email, {
					nome: dados.nome || 'Membro Jovens Sarados',
					celular: dados.celular || dados.telefone || '',
					nascimento: dados.nascimento || dados.dataNascimento || '',
					missao: dados.missao || 'São Paulo - SP',
					ministerio: dados.ministerio || 'Membro',
					maranatha: !!dados.maranatha,
					foto: dados.foto || dados.thumb || '',
					notificacoes: dados.notificacoes || null,
					role: 'membro',
					dataCadastro: new Date().toISOString()
				});
				return user.getIdToken().then(function (t) {
					idToken = t;
					return rest('/membros/' + encodeURIComponent(user.uid), 'PUT', p).catch(function () { return null; });
				}).then(function () {
					if (user.sendEmailVerification) user.sendEmailVerification().catch(function () {});
					cacheProfile(p);
					return p;
				});
			});
		},

		logout: function () {
			clearSessionCache();
			currentProfile = null;
			if (auth) return auth.signOut().catch(function () {});
			return Promise.resolve();
		},

		resetPassword: function (email) {
			var err = requireAuth(); if (err) return err;
			return auth.sendPasswordResetEmail((email || '').trim().toLowerCase());
		},

		// Salva o PRÓPRIO perfil. E-mail, uid e papel não mudam por aqui.
		saveOwnProfile: function (dados) {
			if (!currentUser || !currentProfile) {
				return Promise.reject(new Error('Faça login para salvar seu cadastro.'));
			}
			var merged = {};
			var k;
			for (k in currentProfile) merged[k] = currentProfile[k];
			dados = sanitize(dados || {});
			for (k in dados) {
				if (k === 'id' || k === 'uid' || k === 'email' ||
					k === 'role' || k === 'isAdmin' || k === 'tipo') continue;
				merged[k] = dados[k];
			}
			var p = profileFromRecord(currentUser.uid, currentUser.email, merged);
			p.role = currentProfile.role;
			p.isAdmin = p.role === 'admin';
			p.tipo = p.isAdmin ? 'Administrador' : 'Membro';
			return rest('/membros/' + encodeURIComponent(currentUser.uid), 'PUT', p)
				.then(function () { cacheProfile(p); return p; });
		},

		// Admin salva OUTRO membro (cadastrar/editar/conceder/revogar).
		// Não toca na sessão do admin. Registro sem conta Auth ainda
		// (pré-cadastro) recebe id 'pre-...' e pendenteAuth: true; a pessoa
		// cria a conta com o mesmo e-mail e a migração/vínculo é feita pela
		// coordenação (ver docs/migracao-login.md).
		adminSaveMember: function (record) {
			if (!JSAuth.isAdmin()) {
				return Promise.reject(new Error('Apenas administradores podem salvar membros.'));
			}
			record = sanitize(record || {});
			var id = record.id || ('pre-' + Date.now());
			var role = (record.role === 'admin' || record.isAdmin === true) ? 'admin' : 'membro';
			var p = profileFromRecord(id, record.email || '', record);
			p.role = role;
			p.isAdmin = role === 'admin';
			p.tipo = p.isAdmin ? 'Administrador' : 'Membro';
			if (String(id).indexOf('pre-') === 0 || String(id).indexOf('user-') === 0 ||
				String(id).indexOf('admin-') === 0) {
				p.pendenteAuth = true;
			}
			return rest('/membros/' + encodeURIComponent(id), 'PUT', p).then(function () {
				// Espelha o papel em /admins/{uid} (só faz sentido com uid real).
				if (!p.pendenteAuth) {
					if (p.isAdmin) return rest('/admins/' + encodeURIComponent(id), 'PUT', true);
					return rest('/admins/' + encodeURIComponent(id), 'DELETE');
				}
				return null;
			}).then(function () { return p; });
		},

		adminDeleteMember: function (id) {
			if (!JSAuth.isAdmin()) {
				return Promise.reject(new Error('Apenas administradores podem remover membros.'));
			}
			return rest('/membros/' + encodeURIComponent(id), 'DELETE').then(function () {
				return rest('/admins/' + encodeURIComponent(id), 'DELETE').catch(function () {});
			});
		},

		rest: rest
	};

	window.JSAuth = JSAuth;
	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', init);
	} else {
		init();
	}
})();
