/*
 * Dados devocionais da versão 1.0 (21/12/2026): biblioteca de orações,
 * modelos de playlist (Plano de Vida), novenas dos 4 patronos e quiz.
 *
 * Fontes: orações da tradição católica em versão tradicional/domínio
 * público, ou textos compostos para o app (campo `fonte` de cada item).
 * Nenhum texto foi copiado de outro aplicativo ou editora. Traduções
 * bíblicas protegidas (ex.: Salmo 91, Magnificat) NÃO entram na íntegra:
 * ficam como referência para leitura na Bíblia, com oração própria curta.
 *
 * `audio: null` em todas as orações: a 1.0 é sem áudio; o campo já existe
 * para a 2.0 (gravações da intercessão) sem quebrar nada.
 */
(function (global) {
	'use strict';
	var TRAD = 'Tradição católica — versão tradicional (domínio público)';
	var APP = 'Texto composto para o App Jovens Sarados';
	function o(id, nome, categoria, horario, fonte, texto) {
		return { id: id, nome: nome, categoria: categoria, horarioSugerido: horario,
			fonte: fonte, texto: texto, audio: null, selecionavel: true };
	}

	var BIBLIOTECA = [
		o('pai-nosso', 'Pai-Nosso', 'Diárias', '07:00', TRAD,
			'Pai nosso, que estais nos céus, santificado seja o vosso nome; venha a nós o vosso reino; seja feita a vossa vontade, assim na terra como no céu. O pão nosso de cada dia nos dai hoje; perdoai-nos as nossas ofensas, assim como nós perdoamos a quem nos tem ofendido; e não nos deixeis cair em tentação, mas livrai-nos do mal. Amém.'),
		o('ave-maria', 'Ave-Maria', 'Maria', '12:00', TRAD,
			'Ave Maria, cheia de graça, o Senhor é convosco; bendita sois vós entre as mulheres e bendito é o fruto do vosso ventre, Jesus. Santa Maria, Mãe de Deus, rogai por nós, pecadores, agora e na hora de nossa morte. Amém.'),
		o('gloria-ao-pai', 'Glória ao Pai', 'Diárias', '07:00', TRAD,
			'Glória ao Pai, ao Filho e ao Espírito Santo. Como era no princípio, agora e sempre. Amém.'),
		o('credo', 'Credo (Símbolo dos Apóstolos)', 'Diárias', '07:00', TRAD,
			'Creio em Deus Pai todo-poderoso, Criador do céu e da terra; e em Jesus Cristo, seu único Filho, nosso Senhor, que foi concebido pelo poder do Espírito Santo, nasceu da Virgem Maria, padeceu sob Pôncio Pilatos, foi crucificado, morto e sepultado; desceu à mansão dos mortos, ressuscitou ao terceiro dia, subiu aos céus, está sentado à direita de Deus Pai todo-poderoso, donde há de vir a julgar os vivos e os mortos. Creio no Espírito Santo, na santa Igreja católica, na comunhão dos santos, na remissão dos pecados, na ressurreição da carne e na vida eterna. Amém.'),
		o('sinal-da-cruz', 'Sinal da Cruz', 'Diárias', '07:00', TRAD,
			'Pelo sinal da Santa Cruz, livrai-nos, Deus, nosso Senhor, dos nossos inimigos. Em nome do Pai, do Filho e do Espírito Santo. Amém.'),
		o('vinde-espirito-santo', 'Vinde, Espírito Santo', 'Espírito Santo', '07:00', TRAD,
			'Vinde, Espírito Santo, enchei os corações dos vossos fiéis e acendei neles o fogo do vosso amor. Enviai o vosso Espírito e tudo será criado, e renovareis a face da terra. Oremos: ó Deus, que instruístes os corações dos vossos fiéis com a luz do Espírito Santo, fazei que apreciemos retamente todas as coisas segundo o mesmo Espírito e gozemos sempre da sua consolação. Por Cristo, nosso Senhor. Amém.'),
		o('salve-rainha', 'Salve Rainha', 'Maria', '18:00', TRAD,
			'Salve Rainha, Mãe de misericórdia, vida, doçura e esperança nossa, salve! A vós bradamos, os degredados filhos de Eva; a vós suspiramos, gemendo e chorando neste vale de lágrimas. Eia, pois, advogada nossa, esses vossos olhos misericordiosos a nós volvei; e, depois deste desterro, mostrai-nos Jesus, bendito fruto do vosso ventre, ó clemente, ó piedosa, ó doce e sempre Virgem Maria. Rogai por nós, Santa Mãe de Deus, para que sejamos dignos das promessas de Cristo. Amém.'),
		o('angelus', 'Ângelus', 'Maria', '12:00', TRAD,
			'O Anjo do Senhor anunciou a Maria. E ela concebeu do Espírito Santo. Ave Maria... Eis a escrava do Senhor. Faça-se em mim segundo a vossa palavra. Ave Maria... E o Verbo se fez carne. E habitou entre nós. Ave Maria... Rogai por nós, Santa Mãe de Deus, para que sejamos dignos das promessas de Cristo. Oremos: infundi, Senhor, a vossa graça em nossas almas, para que, conhecendo pela anunciação do Anjo a encarnação de Jesus Cristo, vosso Filho, cheguemos, pela sua paixão e cruz, à glória da ressurreição. Por Cristo, nosso Senhor. Amém.'),
		o('regina-caeli', 'Regina Caeli (tempo pascal)', 'Maria', '12:00', TRAD,
			'Rainha do céu, alegrai-vos, aleluia! Porque aquele que merecestes trazer em vosso seio, aleluia, ressuscitou como disse, aleluia! Rogai a Deus por nós, aleluia! Alegrai-vos e exultai, Virgem Maria, aleluia! Porque o Senhor ressuscitou verdadeiramente, aleluia!'),
		o('lembrai-vos', 'Lembrai-vos (Memorare)', 'Maria', '18:00', TRAD,
			'Lembrai-vos, ó piedosíssima Virgem Maria, que nunca se ouviu dizer que algum daqueles que têm recorrido à vossa proteção, implorado a vossa assistência e reclamado o vosso socorro, fosse por vós desamparado. Animado, pois, com igual confiança, a vós recorro, ó Virgem das virgens, e, gemendo sob o peso dos meus pecados, me prostro a vossos pés. Não rejeiteis as minhas súplicas, ó Mãe do Verbo encarnado, mas dignai-vos de as ouvir propícia e de me alcançar o que vos peço. Amém.'),
		o('consagracao-nossa-senhora', 'Consagração a Nossa Senhora', 'Maria', '07:00', TRAD,
			'Ó Senhora minha, ó minha Mãe, eu me ofereço todo a vós; e, em prova da minha devoção para convosco, vos consagro neste dia os meus olhos, os meus ouvidos, a minha boca, o meu coração e inteiramente todo o meu ser. E, porque assim sou vosso, ó incomparável Mãe, guardai-me e defendei-me como coisa e propriedade vossa. Amém.'),
		o('sao-miguel', 'Oração a São Miguel Arcanjo', 'Combate & Proteção', '21:00', TRAD + ' (Papa Leão XIII)',
			'São Miguel Arcanjo, defendei-nos no combate; sede o nosso refúgio contra as maldades e ciladas do demônio. Ordene-lhe Deus, instantemente o pedimos; e vós, príncipe da milícia celeste, pela virtude divina, precipitai no inferno a Satanás e a todos os espíritos malignos que andam pelo mundo para perder as almas. Amém.'),
		o('anjo-da-guarda', 'Oração ao Anjo da Guarda', 'Combate & Proteção', '21:00', TRAD,
			'Santo Anjo do Senhor, meu zeloso guardador, se a ti me confiou a piedade divina, sempre me rege, guarda, governa e ilumina. Amém.'),
		o('ato-de-contricao', 'Ato de Contrição', 'Diárias', '21:00', TRAD,
			'Meu Deus, eu me arrependo de todo o coração de vos ter ofendido, porque sois infinitamente bom e o pecado vos desagrada. Proponho firmemente, com o auxílio da vossa graça, não mais pecar, confessar-me e fazer penitência. Amém.'),
		o('ato-de-fe', 'Ato de Fé', 'Diárias', '07:00', TRAD,
			'Meu Deus, creio firmemente em vós e em tudo o que a santa Igreja ensina, porque sois a verdade infalível. Nesta fé quero viver e morrer. Amém.'),
		o('ato-de-esperanca', 'Ato de Esperança', 'Diárias', '07:00', TRAD,
			'Meu Deus, espero em vós, porque sois fiel às vossas promessas. Espero a vida eterna e as graças necessárias para alcançá-la, pelos méritos de Jesus Cristo, nosso Senhor. Amém.'),
		o('ato-de-caridade', 'Ato de Caridade', 'Diárias', '07:00', TRAD,
			'Meu Deus, amo-vos de todo o coração, sobre todas as coisas, porque sois infinitamente bom; e, por amor de vós, amo o meu próximo como a mim mesmo. Amém.'),
		o('alma-de-cristo', 'Alma de Cristo', 'Jesus', '18:00', TRAD,
			'Alma de Cristo, santificai-me. Corpo de Cristo, salvai-me. Sangue de Cristo, inebriai-me. Água do lado de Cristo, lavai-me. Paixão de Cristo, confortai-me. Ó bom Jesus, ouvi-me. Dentro das vossas chagas, escondei-me. Não permitais que me separe de vós. Do espírito maligno, defendei-me. Na hora da minha morte, chamai-me e mandai-me ir para vós, para que, com os vossos santos, vos louve pelos séculos dos séculos. Amém.'),
		o('adoro-vos', 'Adoro-vos, meu Deus (comunhão espiritual)', 'Jesus', '18:00', TRAD,
			'Adoro-vos, meu Deus, realmente presente no Santíssimo Sacramento. Desejo receber-vos em minha alma; já que não posso fazê-lo sacramentalmente, vinde ao menos espiritualmente ao meu coração. Amém.'),
		o('terco-misericordia', 'Terço da Divina Misericórdia (jaculatorias)', 'Jesus', '15:00', TRAD,
			'Nas contas do Pai-Nosso: Eterno Pai, eu vos ofereço o Corpo e o Sangue, a Alma e a Divindade de vosso amadíssimo Filho, nosso Senhor Jesus Cristo, em expiação dos nossos pecados e dos do mundo inteiro. Nas contas da Ave-Maria: Pela sua dolorosa Paixão, tende misericórdia de nós e do mundo inteiro. Ao final, três vezes: Deus Santo, Deus Forte, Deus Imortal, tende piedade de nós e do mundo inteiro.'),
		o('jesus-eu-confio', 'Jesus, eu confio em vós', 'Jesus', '15:00', APP,
			'Jesus, eu confio em vós. No meio das minhas lutas, dos meus medos e das minhas quedas, a vossa misericórdia é maior do que tudo. Tomai conta da minha vida, da minha família e da minha missão. Jesus, eu confio em vós. Amém.'),
		o('oracao-da-manha', 'Oração da Manhã (oferecimento do dia)', 'Diárias', '07:00', APP,
			'Senhor, ao começar este dia, eu vos ofereço os meus pensamentos, palavras e obras, as alegrias e as cruzes. Que tudo seja para a vossa glória e para o bem dos que me cercam. Guardai-me no caminho da santidade e fazei de mim instrumento do vosso amor. Amém.'),
		o('oracao-da-noite', 'Oração da Noite', 'Diárias', '22:00', APP,
			'Senhor, obrigado por este dia. Perdoai as minhas faltas, curai as minhas feridas e guardai o meu sono. Entrego-vos as pessoas que amo e as preocupações que carrego. Que eu descanse em vós e acorde renovado para vos servir. Amém.'),
		o('exame-de-consciencia', 'Exame de Consciência (roteiro curto)', 'Diárias', '22:00', APP,
			'1. Agradeço a Deus pelos dons de hoje. 2. Peço luz ao Espírito Santo para enxergar o meu dia. 3. Revejo pensamentos, palavras e atitudes: onde amei? onde falhei? 4. Peço perdão com o coração arrependido. 5. Faço um propósito concreto para amanhã.'),
		o('sao-francisco-paz', 'Oração da Paz (atribuída a São Francisco)', 'Santos', '12:00', TRAD,
			'Senhor, fazei-me instrumento de vossa paz: onde houver ódio, que eu leve o amor; onde houver ofensa, que eu leve o perdão; onde houver discórdia, que eu leve a união; onde houver dúvida, que eu leve a fé; onde houver erro, que eu leve a verdade; onde houver desespero, que eu leve a esperança; onde houver tristeza, que eu leve a alegria; onde houver trevas, que eu leve a luz. Ó Mestre, fazei que eu procure mais consolar que ser consolado, compreender que ser compreendido, amar que ser amado. Pois é dando que se recebe, é perdoando que se é perdoado, e é morrendo que se vive para a vida eterna. Amém.'),
		o('cruz-sagrada-sao-bento', 'Cruz Sagrada (São Bento)', 'Combate & Proteção', '21:00', TRAD,
			'A Cruz Sagrada seja a minha luz; não seja o dragão o meu guia. Retira-te, Satanás! Nunca me aconselhes coisas vãs. É mau o que tu me ofereces; bebe tu mesmo o teu veneno. Amém.'),
		o('oracao-sao-jose', 'Oração a São José', 'Santos', '07:00', APP,
			'São José, guardião da Sagrada Família e padroeiro dos trabalhadores, ensinai-me o silêncio que escuta, a obediência que confia e o trabalho feito com amor. Protegei a minha família, a minha vocação e o meu futuro. Amém.'),
		o('oracao-sao-joao-paulo-ii', 'Oração a São João Paulo II', 'Santos', '12:00', APP,
			'São João Paulo II, que dissestes aos jovens para não terem medo de Cristo, intercedei por mim. Que eu abra as portas da minha vida ao Senhor, viva a santidade sem medo e seja testemunha da alegria do Evangelho. Amém.'),
		o('oracao-dom-bosco', 'Oração a Dom Bosco', 'Santos', '12:00', APP,
			'Dom Bosco, pai e mestre da juventude, ensinai-me a amar os jovens com paciência e alegria, e a buscar a Deus nas coisas simples de cada dia. Que o meu coração seja casa acolhedora para quem está longe de Deus. Amém.'),
		o('oracao-carlo-acutis', 'Oração a Carlo Acutis', 'Santos', '18:00', APP,
			'Carlo Acutis, jovem apaixonado pela Eucaristia, ajudai-me a usar a tecnologia para o bem e a fazer da minha vida um caminho para o céu. Que eu não viva como fotocópia, mas como original de Deus. Amém.'),
		o('oracao-nossa-senhora-alegria', 'Oração a Nossa Senhora da Alegria', 'Maria', '12:00', APP,
			'Nossa Senhora da Alegria, Mãe que sorri para os jovens, enchei o meu coração da alegria que vem de Deus. Nas tristezas e nas lutas, ensinai-me a confiar, a louvar e a seguir Jesus com o coração sarado. Amém.'),
		o('oracao-pelas-vocacoes', 'Oração pelas Vocações e pela Juventude', 'Jovens Sarados', '18:00', APP,
			'Senhor da messe, chamai jovens corajosos para vos seguir. Dai-nos sacerdotes santos, consagrados fiéis e famílias que vivam o Evangelho. Resgatai a juventude que está longe e fazei de nós instrumentos desse resgate. Amém.'),
		o('oracao-pelas-familias', 'Oração pelas Famílias', 'Família', '21:00', APP,
			'Senhor, abençoai as nossas famílias. Curai as feridas, restaurai o diálogo, fortalecei os pais e guardai os filhos. Que em cada lar reine a paz, a fé e o amor que vêm de vós. Amém.'),
		o('oracao-cura-interior', 'Oração de Cura Interior', 'Cura & Libertação', '21:00', APP,
			'Jesus, médico das almas, tocai as minhas lembranças, as minhas mágoas e os meus medos. Onde houve dor, colocai o vosso amor; onde houve culpa, o vosso perdão; onde houve vazio, a vossa presença. Sarai-me por dentro para que eu viva livre para vos amar. Amém.'),
		o('clamor-sangue-de-jesus', 'Clamor pelo Sangue de Jesus', 'Cura & Libertação', '15:00', APP,
			'Senhor Jesus, pelo vosso preciosíssimo Sangue derramado na cruz, lavai-me, libertai-me e protegei-me de todo o mal. Cubro com o vosso Sangue a minha vida, a minha família, a minha casa e a minha missão. Amém.'),
		o('salmo-91-referencia', 'Salmo 91 — refúgio no Altíssimo (leitura)', 'Combate & Proteção', '21:00',
			'Referência bíblica (Sl 91) — ler na Bíblia; oração curta composta para o app',
			'Leitura: Salmo 91, na sua Bíblia. Oração: Senhor, vós sois o meu refúgio e a minha fortaleza. Sob as vossas asas eu descanso; guardai-me de todo o mal e conduzi os meus passos no vosso caminho. Amém.'),
		o('magnificat-referencia', 'Magnificat — o cântico de Maria (leitura)', 'Maria', '18:00',
			'Referência bíblica (Lc 1,46-55) — ler na Bíblia; oração curta composta para o app',
			'Leitura: Lucas 1,46-55, na sua Bíblia. Oração: Maria, ensinai-me a louvar a Deus nas alegrias e nas provações, com o coração humilde de quem sabe que tudo é graça. Amém.')
	];

	// Modelos prontos de playlist (Plano de Vida). O usuário pode aplicar
	// um modelo e depois ajustar itens, ordem e horários.
	var MODELOS_PLAYLIST = [
		{ id: 'modelo-manha', nome: 'Manhã com Deus', desc: 'Para começar o dia sarado e focado.',
			itens: [
				{ oracaoId: 'sinal-da-cruz', horario: '07:00' },
				{ oracaoId: 'oracao-da-manha', horario: '07:00' },
				{ oracaoId: 'vinde-espirito-santo', horario: '07:05' },
				{ oracaoId: 'pai-nosso', horario: '07:10' },
				{ oracaoId: 'consagracao-nossa-senhora', horario: '07:10' }
			] },
		{ id: 'modelo-maria', nome: 'Com Maria', desc: 'Ângelus ao meio-dia e entrega à noite.',
			itens: [
				{ oracaoId: 'angelus', horario: '12:00' },
				{ oracaoId: 'ave-maria', horario: '12:00' },
				{ oracaoId: 'lembrai-vos', horario: '18:00' },
				{ oracaoId: 'salve-rainha', horario: '21:00' }
			] },
		{ id: 'modelo-misericordia', nome: 'Misericórdia e Combate', desc: 'Hora da misericórdia e proteção.',
			itens: [
				{ oracaoId: 'terco-misericordia', horario: '15:00' },
				{ oracaoId: 'jesus-eu-confio', horario: '15:00' },
				{ oracaoId: 'sao-miguel', horario: '21:00' },
				{ oracaoId: 'anjo-da-guarda', horario: '22:00' }
			] },
		{ id: 'modelo-noite', nome: 'Noite em Paz', desc: 'Exame, perdão e descanso em Deus.',
			itens: [
				{ oracaoId: 'exame-de-consciencia', horario: '22:00' },
				{ oracaoId: 'ato-de-contricao', horario: '22:05' },
				{ oracaoId: 'oracao-da-noite', horario: '22:10' }
			] }
	];

	// Novenas dos 4 patronos: estrutura e textos compostos para o app a
	// partir da devoção tradicional (nenhuma novena de editora copiada).
	function novena(id, nome, santo, intencao, temas) {
		return {
			id: id, nome: nome, santo: santo,
			fonte: 'Estrutura e textos compostos para o App Jovens Sarados, a partir da devoção tradicional',
			oracaoInicial: 'Em nome do Pai, do Filho e do Espírito Santo. Amém. Senhor, por intercessão de ' + santo + ', venho rezar esta novena com fé e perseverança. ' + intencao,
			dias: temas.map(function (t, i) {
				return { dia: i + 1, tema: t[0], reflexao: t[1],
					oracao: santo + ', intercedei por mim nesta intenção que trago no coração. Amém. (Rezar 1 Pai-Nosso, 1 Ave-Maria e 1 Glória ao Pai.)' };
			}),
			oracaoFinal: 'Senhor, agradeço por estes nove dias de oração. Que a intercessão de ' + santo + ' me acompanhe e que a vossa vontade se faça na minha vida. Amém.'
		};
	}
	var NOVENAS = [
		novena('novena-nossa-senhora-alegria', 'Novena a Nossa Senhora da Alegria', 'Nossa Senhora da Alegria',
			'Peço a alegria que vem de Deus para a minha vida e para a juventude.', [
			['Alegria que vem de Deus', 'A alegria cristã não depende das circunstâncias: nasce do encontro com Jesus. Hoje, agradeça por três dons recebidos.'],
			['Coração sarado', 'Maria guarda as feridas dos jovens no seu coração de Mãe. Entregue a ela uma mágoa antiga.'],
			['Confiança nas lutas', 'Nas provações, Maria permaneceu de pé junto à cruz. Peça força para não desistir.'],
			['Louvor que liberta', 'Quem louva no meio da luta experimenta a vitória de Deus. Reze hoje com gratidão, mesmo sem ver a resposta.'],
			['Família restaurada', 'Apresente a sua família a Nossa Senhora e peça reconciliação onde há distância.'],
			['Juventude resgatada', 'Interceda por um jovem afastado de Deus, pelo nome.'],
			['Pureza e liberdade', 'Peça um coração livre das prisões do pecado e das dependências.'],
			['Missão com alegria', 'Servir a Deus com alegria atrai outros jovens. Peça ânimo para a sua missão.'],
			['Entrega total', 'Consagre a sua vida a Maria e descanse na certeza de ser amado por Deus.']]),
		novena('novena-sao-joao-paulo-ii', 'Novena a São João Paulo II', 'São João Paulo II',
			'Peço coragem para viver a santidade sem medo.', [
			['Não tenhais medo', 'A frase que marcou o pontificado de João Paulo II é um convite para você hoje: abrir as portas a Cristo.'],
			['Jovem para os jovens', 'Ele acreditava na juventude. Peça fé para acreditar no chamado de Deus para a sua vida.'],
			['Amor à Eucaristia', 'João Paulo II viveu da missa diária. Peça fome de Deus e amor pela Eucaristia.'],
			['Devoção a Maria', '"Totus tuus": ser todo de Maria para ser todo de Jesus. Renove a sua consagração.'],
			['Perdão que cura', 'Ele perdoou quem atentou contra a sua vida. Peça graça para perdoar quem te feriu.'],
			['Defesa da vida', 'Interceda pelas crianças não nascidas e pelas famílias em dificuldade.'],
			['Trabalho e estudo', 'Santificar o ordinário: ofereça o seu trabalho e os seus estudos a Deus.'],
			['Sofrimento com sentido', 'Na doença, ele ensinou o valor da cruz oferecida. Una as suas dores às de Cristo.'],
			['Santidade é possível', 'Um papa do nosso tempo é santo. Peça a graça de buscar a santidade todos os dias.']]),
		novena('novena-dom-bosco', 'Novena a Dom Bosco', 'Dom Bosco',
			'Peço um coração de pai e mestre para os jovens.', [
			['Sonho de Deus', 'Dom Bosco seguiu o sonho que Deus lhe deu aos 9 anos. Peça clareza sobre o seu chamado.'],
			['Amor que educa', 'Não basta amar os jovens: é preciso que eles saibam que são amados. Reze por quem você serve.'],
			['Alegria salesiana', 'Santidade com alegria: peça um coração leve, sem perder a seriedade da fé.'],
			['Prevenção e cuidado', 'Estar presente antes da queda. Interceda por um jovem em risco.'],
			['Confissão e Eucaristia', 'Os dois pilares de Dom Bosco. Faça um propósito de confissão e missa.'],
			['Trabalho com amor', 'Ele gastou a vida pelos pobres. Ofereça o seu cansaço a Deus.'],
			['Confiança em Maria Auxiliadora', 'Dom Bosco confiava tudo a Maria. Entregue a ela as suas preocupações.'],
			['Amizades retas', 'Peça amigos que te levem para Deus e afaste o que te afasta dele.'],
			['Céu como meta', 'A meta de Dom Bosco era o céu para os seus jovens. Renove o seu desejo de santidade.']]),
		novena('novena-carlo-acutis', 'Novena a Carlo Acutis', 'Carlo Acutis',
			'Peço usar a tecnologia e a minha juventude para o céu.', [
			['Original, não fotocópia', 'Carlo dizia que todos nascem originais, mas muitos morrem fotocópias. Peça autenticidade.'],
			['Eucaristia, estrada para o céu', 'A missa era o centro da vida dele. Peça amor pela Eucaristia.'],
			['Tecnologia para o bem', 'Ele usou a internet para evangelizar. Consagre o seu celular e as suas redes a Deus.'],
			['Pequenas renúncias', 'Carlo fazia sacrifícios escondidos. Escolha uma renúncia concreta para hoje.'],
			['Amizade com Jesus', 'Santidade é amizade com Cristo. Reserve um tempo de adoração ou oração pessoal.'],
			['Caridade com os pobres', 'Ele ajudava quem estava na rua. Faça um gesto concreto de caridade.'],
			['Pureza do coração', 'Peça liberdade diante das telas e dos conteúdos que afastam de Deus.'],
			['Sofrimento oferecido', 'Na doença, Carlo ofereceu tudo pelo Papa e pela Igreja. Una as suas lutas a Cristo.'],
			['Céu como destino', 'A vida é um dom para ser gasto por Deus. Peça a graça de viver cada dia para a eternidade.']])
	];

	// Quiz JS — OFICIAL (21/12/2026): perguntas próprias geradas SOMENTE
	// a partir da cartilha do servo, da cartilha de vida de oração e do
	// material de penitências autorizado por Andre (Guia da Penitência
	// 2026/2027 + Festas e Solenidades). Cada pergunta traz a origem
	// (cartilha/material + página/seção). Nenhum outro material foi usado
	// e nenhum trecho longo das cartilhas foi copiado para o app.
	// Nomes aprovados pelo Andre, dificuldade entre parênteses
	// (pequenininha na tela). Mártir (hard): vivência das Pedrinhas,
	// do carisma e das penitências — só responde quem vive; libera só
	// após passar no Apóstolo (difícil) com pelo menos 7 de 10.
	var QUIZ_NIVEIS = [
		{ id: 'catecumeno', nome: 'Catecúmeno', dificuldade: 'fácil', rotulo: 'Para quem está começando' },
		{ id: 'servo', nome: 'Servo', dificuldade: 'médio', rotulo: 'Para quem já serve' },
		{ id: 'apostolo', nome: 'Apóstolo', dificuldade: 'difícil', rotulo: 'Para quem domina' },
		{ id: 'martir', nome: 'Mártir', dificuldade: 'hard', rotulo: 'Só para quem vive as Pedrinhas e o carisma' }
	];
	function q(nivel, pergunta, opcoes, correta, origem) {
		return { nivel: nivel, pergunta: pergunta, opcoes: opcoes, correta: correta, origem: origem };
	}
	// Banco oficial: 20 perguntas por nível (80 no total) para o giro
	// aleatório sortear 10 sem repetir de uma rodada para outra.
	var QUIZ_PERGUNTAS = [
		q("catecumeno", "Quantas são as Pedrinhas da espiritualidade Jovens Sarados?", ["10", "3", "5", "7"], 2, "Cartilha de Vida de Oração, p. 24"),
		q("catecumeno", "Qual conjunto reúne as 5 Pedrinhas?", ["Oração, acolhida, servir, tau e jejum", "Terço, novena, adoração, música e confissão", "Eucaristia, Palavra, Terço, Jejum e Confissão", "Missa, música, célula, retiro e tau"], 2, "Cartilha do Servo, p. 39"),
		q("catecumeno", "Quantos são os Tesouros do estilo de vida JS?", ["12", "5", "6", "7"], 3, "Cartilha do Servo, p. 25"),
		q("catecumeno", "Qual é o primeiro dos 7 Tesouros?", ["Servir", "Vida de Oração", "Acolhida", "Tau"], 1, "Cartilha do Servo, p. 25"),
		q("catecumeno", "Segundo a cartilha, qual é a marca dos sarados?", ["O uniforme", "A acolhida", "O silêncio", "A música"], 1, "Cartilha do Servo, pp. 47-48"),
		q("catecumeno", "Quem é o fundador do Jovens Sarados?", ["Padre Léo Pereira", "Monsenhor Jonas Abib", "Padre Edimilson", "Dom Bosco"], 2, "Cartilha do Servo, p. 7"),
		q("catecumeno", "Em que ano aconteceu a primeira reunião do grupo que daria origem ao JS?", ["2012", "2019", "2005", "2008"], 3, "Cartilha do Servo, p. 20"),
		q("catecumeno", "Carlo Acutis é apresentado na cartilha como padroeiro de quê?", ["Dos motoristas", "Dos estudantes de medicina", "Dos músicos", "Da internet"], 3, "Cartilha do Servo, p. 13"),
		q("catecumeno", "Qual frase de Dom Bosco a cartilha destaca?", ["Alegrai-vos sempre", "Dai-me almas e tire o resto", "Tudo por Jesus, nada sem Maria", "Ou santos ou nada"], 1, "Cartilha do Servo, p. 15"),
		q("catecumeno", "Qual é a missão por excelência dos Jovens Sarados?", ["Resgatar a juventude afastada de Deus e da Igreja", "Formar músicos", "Construir igrejas", "Organizar eventos"], 0, "Cartilha do Servo, p. 22"),
		q("catecumeno", "Com que frequência a cartilha propõe rezar o santo terço?", ["Só nos retiros", "Uma vez por semana", "Só em outubro", "Todos os dias"], 3, "Cartilha de Vida de Oração, p. 25"),
		q("catecumeno", "Em quais dias rezamos os mistérios gozosos?", ["Terças e sextas", "Quartas e domingos", "Quintas", "Segundas e sábados"], 3, "Cartilha de Vida de Oração, p. 29"),
		q("catecumeno", "Em qual dia rezamos os mistérios luminosos?", ["Domingo", "Quinta-feira", "Segunda-feira", "Sábado"], 1, "Cartilha de Vida de Oração, p. 30"),
		q("catecumeno", "Em quais dias rezamos os mistérios dolorosos?", ["Segundas e sábados", "Terças e sextas", "Quartas e domingos", "Quintas"], 1, "Cartilha de Vida de Oração, p. 31"),
		q("catecumeno", "Em quais dias rezamos os mistérios gloriosos?", ["Quintas", "Terças e sextas", "Segundas e sábados", "Quartas e domingos"], 3, "Cartilha de Vida de Oração, p. 32"),
		q("catecumeno", "Quanto tempo diário a cartilha propõe para a leitura orante da Palavra?", ["5 minutos", "10 minutos", "30 minutos", "2 horas"], 2, "Cartilha do Servo, p. 41"),
		q("catecumeno", "A Eucaristia, como Pedrinha, é buscada com que frequência?", ["Uma vez por mês", "Só nas solenidades", "Diária, se possível", "Só aos domingos"], 2, "Cartilha de Vida de Oração, p. 24"),
		q("catecumeno", "Na penitência da quinta sem rede social, o que fica de fora no uso pessoal?", ["E-mail do trabalho", "Mapas", "Ligações de urgência", "Instagram, Facebook, YouTube, TikTok e jogos on-line"], 3, "Guia da Penitência 2026/2027 (fotos enviadas por Andre) — Quinta sem rede social"),
		q("catecumeno", "Pelo guia da penitência, doce e refrigerante são liberados quando?", ["Todo fim de semana", "Só nas Festas e Solenidades da Igreja", "Quando bate a vontade", "Nas quintas-feiras"], 1, "Guia da Penitência 2026/2027 (fotos enviadas por Andre) — É doce ou não é?"),
		q("catecumeno", "O tau é sinal externo de quê?", ["De ter feito um retiro", "De pertencer a um ministério", "De um cargo na missão", "Do compromisso com Deus e com o estilo de vida JS"], 3, "Cartilha do Servo, p. 78"),
		q("servo", "Quais são os 7 Tesouros, na ordem da cartilha?", ["Oração, Jejum, Confissão, Terço, Palavra, Eucaristia e Tau", "Servir, Acolhida, Tau, Radicalidade, Música, Oração e Família", "Vida de Oração, Acolhida, Sadia Convivência, Viver Reconciliado, Radicalidade do Evangelho, Servir e Tau", "Acolhida, Tau, Servir, Oração, Música, Célula e Jejum"], 2, "Cartilha do Servo, p. 25"),
		q("servo", "Quantos critérios fundamentais identificam um verdadeiro servo JS?", ["3", "5", "7", "2"], 0, "Cartilha do Servo, p. 26"),
		q("servo", "O que diferencia o servo do participante da missão?", ["O servo assume o estilo de vida e tem salvar almas como prioridade", "O servo canta no ministério", "O participante não pode ir a retiros", "O servo usa tau e o participante não"], 0, "Cartilha do Servo, p. 29"),
		q("servo", "Onde é o campo de missão de um servo JS?", ["Só em outro estado ou país", "Toda realidade onde Deus o colocou: trabalho, família, escola, amizades", "Só no encontro semanal", "Só na paróquia"], 1, "Cartilha do Servo, p. 30"),
		q("servo", "Por que a cartilha manda fechar as brechas até para bebida alcoólica e cigarro?", ["Por causa da saúde apenas", "Por regra da paróquia", "Porque nasceram para salvar almas e não ser pedra de tropeço", "Porque jovem não pode se divertir"], 2, "Cartilha do Servo, pp. 31-32"),
		q("servo", "Qual é o termômetro que a cartilha indica para escolher o que ouvir?", ["O ritmo mais animado", "O que está em alta", "Frutos da carne e frutos do Espírito (Gl 5)", "O gosto dos amigos"], 2, "Cartilha do Servo, p. 34"),
		q("servo", "A espiritualidade do JS é, sobretudo, uma espiritualidade de quê?", ["Silêncio monástico", "Adoração", "Estudo", "Ação social"], 1, "Cartilha de Vida de Oração, pp. 17-18"),
		q("servo", "Deus nos chamou a ser o quê, e não empregados?", ["Espectadores", "Funcionários do Reino", "Filhos", "Voluntários"], 2, "Cartilha de Vida de Oração, pp. 13-14"),
		q("servo", "Qual é o absurdo do ativismo, segundo a cartilha de oração?", ["Servir sem ministério", "Trabalhar demais na missão", "Trocar Deus pelas coisas de Deus", "Rezar em grupo"], 2, "Cartilha de Vida de Oração, p. 15"),
		q("servo", "Contemplar os mistérios do terço, com São João Paulo II, é:", ["Só pedir graças", "Decorar os mistérios", "Repetir rápido as ave-marias", "Recordar, aprender, configurar-se e suplicar a Cristo com Maria"], 3, "Cartilha de Vida de Oração, pp. 26-28"),
		q("servo", "O centro do rosário, apesar da feição mariana, é:", ["A Igreja", "Maria", "Os santos", "Jesus Cristo"], 3, "Cartilha de Vida de Oração, p. 25"),
		q("servo", "Quantas promessas de Nossa Senhora aos que rezam o terço a cartilha lista?", ["15", "7", "10", "12"], 0, "Cartilha de Vida de Oração, pp. 33-34"),
		q("servo", "O que são as cláusulas do rosário?", ["Os mistérios luminosos", "As intenções do terço", "Orações finais do terço", "Frasezinhas no meio da Ave-Maria sobre o mistério meditado"], 3, "Cartilha de Vida de Oração, pp. 34-35"),
		q("servo", "Quais são os passos da leitura orante na cartilha?", ["Leitura, debate, partilha e música", "Silêncio, leitura e sono", "Estudo, resumo e prova", "Momento inicial, Lectio, Meditatio, Oratio e diário"], 3, "Cartilha de Vida de Oração, pp. 48-52"),
		q("servo", "Na Lectio, como a cartilha manda escolher o texto?", ["Abrir a Bíblia ao acaso", "Ler um livro inteiro, seguidamente, do princípio ao fim", "Só os trechos que agradam", "Só os salmos"], 1, "Cartilha de Vida de Oração, p. 49"),
		q("servo", "O jejum, segundo a cartilha, não é:", ["Arma de combate espiritual", "Barganha com Deus", "Meio de mortificar a carne", "Abertura à graça"], 1, "Cartilha de Vida de Oração, p. 53"),
		q("servo", "Quais formas de jejum a cartilha do servo lista?", ["Total, a pão e água, de líquidos e o da Igreja", "Só o de Daniel", "Só abstinência de carne", "Jejum de redes sociais"], 0, "Cartilha do Servo, p. 43"),
		q("servo", "Em todas as formas de jejum da cartilha, como começa o dia?", ["Só com água", "Com uma refeição completa", "Sem comer nada", "Com café da manhã sem restrição, e o jejum começa depois"], 3, "Cartilha do Servo, p. 43"),
		q("servo", "Viver reconciliado é, antes de tudo:", ["Evitar a pessoa", "Ter razão na discussão", "Esperar o outro pedir perdão", "Tomar sempre a iniciativa de restaurar a relação"], 3, "Cartilha do Servo, p. 52"),
		q("servo", "Quanto tempo deve durar o caminho de namoro JS?", ["Menos de um mês", "Entre um e seis meses", "Um ano", "Sem limite"], 1, "Cartilha do Servo, p. 56"),
		q("apostolo", "Onde e quando foi a primeira reunião do JS?", ["4 de abril de 2009, Canção Nova", "4 de abril de 2008, capela da Rádio América, Vila Mariana", "Maio de 2008, Centro Padre Léo", "2009, paróquia Nossa Senhora das Angústias"], 1, "Cartilha do Servo, p. 20"),
		q("apostolo", "Quem foram os três primeiros convidados de Padre Edimilson?", ["Cíntia, Jonas e Du", "Léo, Du e Ademário", "Cíntia, Léo e Du", "Jonas, Léo e Du"], 2, "Cartilha do Servo, p. 20"),
		q("apostolo", "Onde o grupo recebeu o nome Jovens Sarados?", ["Centro de Evangelização Padre Léo Pereira", "Paróquia Nossa Senhora das Angústias", "Sede da Canção Nova", "Rádio América"], 0, "Cartilha do Servo, p. 20"),
		q("apostolo", "Quais são os dois grandes eixos da missão JS?", ["Retiros e células", "Formação e eventos", "Música e acolhida", "Difusão do Batismo no Espírito Santo e discipulado"], 3, "Cartilha do Servo, p. 24"),
		q("apostolo", "São João Paulo II foi eleito papa em:", ["2 de abril de 2005", "26 de junho de 1967", "1º de novembro de 1946", "16 de outubro de 1978"], 3, "Cartilha do Servo, p. 8"),
		q("apostolo", "O lema episcopal de São João Paulo II era:", ["Totus tuus", "Ou santos ou nada", "Paz e bem", "Dai-me almas"], 0, "Cartilha do Servo, p. 8"),
		q("apostolo", "A devoção de Nossa Senhora da Alegria vem de onde?", ["Fátima, Portugal", "Liesse, França", "Aparecida, Brasil", "Lourdes, França"], 1, "Cartilha do Servo, pp. 10-11"),
		q("apostolo", "Dom Bosco morreu em:", ["31 de janeiro de 1888", "Junho de 1841", "31 de janeiro de 1861", "16 de agosto de 1815"], 0, "Cartilha do Servo, p. 15"),
		q("apostolo", "A cartilha do servo é dividida em quantos blocos e itens?", ["6 blocos, 30 itens", "7 blocos, 35 itens", "4 blocos, 20 itens", "5 blocos, 25 itens"], 0, "Cartilha do Servo, pp. 16-17"),
		q("apostolo", "A Renovação Carismática ressurgiu onde e quando, segundo a cartilha?", ["Assis, em 1209", "Duquesne (EUA), em 1967", "Roma, em 1962", "Brasil, nos anos 70"], 1, "Cartilha do Servo, p. 36"),
		q("apostolo", "Tibieza, para a cartilha, é:", ["Falta de tempo", "Tristeza passageira", "Cansaço físico", "Contentar-se com amor medíocre, o mínimo necessário a Deus"], 3, "Cartilha do Servo, p. 37"),
		q("apostolo", "Qual é o antídoto da tibieza para o servo JS?", ["Descansar da missão", "Mudar de cidade", "Trocar de ministério", "Fidelidade diária às 5 Pedrinhas"], 3, "Cartilha do Servo, p. 38"),
		q("apostolo", "Quando a sexta-feira é solenidade ou oitava de Páscoa/Natal, a cartilha recomenda:", ["Jejuar no sábado", "Só jejum de líquidos", "Jejuar em dobro", "Não fazer jejum"], 3, "Cartilha do Servo, p. 42"),
		q("apostolo", "Quais são as três condições do pecado mortal?", ["Matéria grave, pleno conhecimento e pleno consentimento", "Repetição, escândalo e intenção", "Matéria leve, dúvida e medo", "Conhecimento, sentimento e arrependimento"], 0, "Cartilha do Servo, p. 44"),
		q("apostolo", "A confissão é chamada na cartilha de:", ["Sinal de fraqueza", "Último recurso", "Tábua de salvação após o naufrágio do pecado mortal", "Obrigação anual apenas"], 2, "Cartilha do Servo, p. 44"),
		q("apostolo", "Quanto tempo a hóstia consagrada fica em nós, segundo a cartilha?", ["1 hora", "O dia todo", "2 a 3 minutos", "10 a 15 minutos"], 3, "Cartilha de Vida de Oração, p. 43"),
		q("apostolo", "Por que comungamos geralmente em uma só espécie?", ["Porque o vinho é só para o padre por privilégio", "Zelo pelo Santíssimo e porque Jesus está todo em cada espécie", "Porque falta vinho", "Tradição sem motivo"], 1, "Cartilha de Vida de Oração, p. 44"),
		q("apostolo", "A primeira Comunidade de Vida das Servas de Nossa Senhora da Alegria nasceu em:", ["31 de janeiro de 2019", "15 de agosto de 2020", "4 de abril de 2008", "1º de abril de 2019"], 3, "Cartilha do Servo, p. 71"),
		q("apostolo", "Os dois eventos gerais do JS são:", ["Célula e encontro semanal", "Maranatha e Kairós", "Acampamento (1º semestre) e Aprofundamento (2º semestre), na Canção Nova", "Festa Junina Sarada e retiro de líderes"], 2, "Cartilha do Servo, p. 69"),
		q("apostolo", "A Formação Geral trabalha 4 perspectivas. Quais?", ["Música, intercessão, comunicação e acolhida", "Querigma, discipulado, serviço e tau", "Oração, jejum, confissão e terço", "Espiritualidade, carisma, doutrina e formação humana"], 3, "Cartilha do Servo, p. 73"),
		q("martir", "Quinta-feira, almoço livre: bateu vontade de rolar o feed só para passar o tempo. A penitência diz:", ["Pode só stories", "Pode, se for rapidinho", "Não pode: nem a 'só uma olhadinha' para passar o tempo", "Pode sem curtir nada"], 2, "Guia da Penitência 2026/2027 (fotos enviadas por Andre) — Quinta sem rede social"),
		q("martir", "Quinta-feira, seu trabalho exige postar no Instagram da empresa. O guia diz:", ["Peça para outro fazer sempre", "Não poste, penitência é penitência", "Trabalho é trabalho: faça o que o sustento exige; a renúncia é no uso pessoal", "Poste e compense no sábado"], 2, "Guia da Penitência 2026/2027 (fotos enviadas por Andre) — Quinta sem rede social"),
		q("martir", "Quinta-feira à noite, o grupo chama para conversar no WhatsApp sem urgência. O guia:", ["Pode só com áudio", "Pode até 22h", "Pode, WhatsApp não é rede social", "Não pode ficar conversando; WhatsApp só trabalho ou urgência"], 3, "Guia da Penitência 2026/2027 (fotos enviadas por Andre) — Quinta sem rede social"),
		q("martir", "Você ganhou um chocolate num dia comum. A penitência manda:", ["Comer escondido", "Guardar para a festa", "Oferecer a uma criança pobre/carente", "Dividir com a missão"], 2, "Guia da Penitência 2026/2027 (fotos enviadas por Andre) — É doce ou não é?; Festas e Solenidades"),
		q("martir", "Café com açúcar de manhã, dia comum. Pelo guia:", ["Só nas festas", "É doce, proibido", "Não é doce: pode no dia a dia", "Só sem açúcar"], 2, "Guia da Penitência 2026/2027 (fotos enviadas por Andre) — É doce ou não é?"),
		q("martir", "Açaí puro no dia comum; açaí com leite condensado e calda. O guia distingue:", ["Puro é doce, com cobertura não", "Os dois são doce", "Puro não é doce; com cobertura é doce, só nas festas", "Os dois podem sempre"], 2, "Guia da Penitência 2026/2027 (fotos enviadas por Andre) — É doce ou não é?"),
		q("martir", "Bolacha recheada e bolo simples sem cobertura, dia comum:", ["Só o bolo pode", "São doce, proibidos", "Não são doce pelo guia: podem no dia a dia", "Só a bolacha pode"], 2, "Guia da Penitência 2026/2027 (fotos enviadas por Andre) — É doce ou não é?"),
		q("martir", "Comer algo só para matar a vontade de doce, achando uma brecha no guia, é:", ["Parte do propósito", "Esperteza permitida", "Burlar a penitência", "Jejum parcial"], 2, "Guia da Penitência 2026/2027 (fotos enviadas por Andre) — É doce ou não é?"),
		q("martir", "Chegou uma Festa/Solenidade da lista. O que libera e o que continua?", ["Libera tudo", "Libera refrigerante e doces; as demais penitências continuam o ano todo", "Libera só a quinta sem rede", "Nada muda"], 1, "Imagem Festas e Solenidades — Compromisso Geração Radical"),
		q("martir", "Na 1ª sexta do mês, mesmo caindo numa solenidade, a penitência que permanece é:", ["Silêncio", "Sem celular o dia todo", "Dormir no chão", "Jejum total"], 2, "Imagem Festas e Solenidades — Compromisso Geração Radical"),
		q("martir", "Dia corrido, sem tempo para o terço inteiro de uma vez. A cartilha ensina:", ["Pular o terço nesse dia", "Rezar por mistérios ao longo do dia, contemplando Cristo com Maria", "Rezar só um Pai-Nosso", "Compensar no domingo"], 1, "Cartilha de Vida de Oração, p. 34"),
		q("martir", "Na oração, você não sente nada, só distração e preguiça. Santa Teresa, na cartilha, pede:", ["Trocar oração por música", "Rezar só em grupo", "Parar até voltar a vontade", "Determinada determinação: não parar até alcançar a meta"], 3, "Cartilha de Vida de Oração, p. 22"),
		q("martir", "Você comungou e já quer sair correndo para o próximo compromisso. A cartilha propõe:", ["Sair logo, Deus entende", "10 a 15 minutos de ação de graças com Jesus presente", "Rezar só no caminho", "Agradecer no fim do dia"], 1, "Cartilha de Vida de Oração, p. 43"),
		q("martir", "Consciência de pecado mortal não confessado antes da missa. O passo da cartilha:", ["Comungar só na espécie do vinho", "Comungar mesmo assim", "Não comungar e buscar a confissão para voltar ao estado de graça", "Faltar à missa"], 2, "Cartilha de Vida de Oração, p. 42"),
		q("martir", "Sexta-feira de jejum, mas você tem limitação médica. A cartilha diz:", ["Nunca mais jejuar", "Trocar por penitência maior", "Jejuar mesmo assim, é heroísmo", "Jejum não é teste de heroísmo; respeitar o limite do corpo, é mortificação saudável"], 3, "Cartilha de Vida de Oração, p. 55"),
		q("martir", "Um jovem novo chegou tímido e ninguém acolheu. Quem vive o tesouro da acolhida:", ["Espera ele se enturmar", "Acolhe com abraço, escuta e atenção, como o bom samaritano, até ele caminhar", "Só cumprimenta de longe", "Manda ele voltar no próximo encontro"], 1, "Cartilha do Servo, pp. 47-48"),
		q("martir", "Brigou com um irmão da missão e você acha que tem razão. Viver reconciliado pede:", ["Dar o primeiro passo para o perdão, sem procurar quem tem razão", "Evitar a missão por um tempo", "Contar para os outros", "Esperar ele vir"], 0, "Cartilha do Servo, pp. 52-53"),
		q("martir", "O tau pequeno de madeira, no 1º compromisso, significa:", ["Cargo de coordenação", "Ter feito o Maranatha", "Compromisso definitivo", "Um ano de experiência/verificação na missão"], 3, "Cartilha do Servo, p. 78"),
		q("martir", "Depois de pelo menos quatro anos perseverando e renovando, o servo pode receber:", ["Tau de ferro", "Nenhum tau", "Tau pequeno", "Tau grande de madeira"], 0, "Cartilha do Servo, pp. 78-79"),
		q("martir", "Interesse mútuo surgiu com uma irmã da missão. O caminho de namoro pede primeiro:", ["Esconder de todos", "Pedir em namoro no encontro", "Começar a namorar logo", "Tempo de amizade e discernimento, partilhando com formador/coordenador, sem carinhos"], 3, "Cartilha do Servo, pp. 55-56"),
		q("servo", "No Guia da Penitência, quais graus do calendário litúrgico contam para liberar doce e refrigerante?", ["Só solenidade", "Solenidade, festa e memória", "Qualquer dia de santo", "Solenidade e festa; memória não conta"], 3, "Guia da Penitência 2026/2027, p. 6"),
		q("servo", "Quais são as três penitências do compromisso, na ordem do guia?", ["Doces/refrigerante, quinta sem rede social e dormir no chão na 1ª sexta", "Jejum, terço e confissão", "Quinta sem rede, chocolate e música", "Doces, jejum e dormir no chão"], 0, "Guia da Penitência 2026/2027, pp. 3-4 e 7"),
		q("martir", "Você falhou na penitência num dia comum. O guia ensina:", ["Compense dobrando no dia seguinte", "É pecado grave, confesse antes de comungar", "Quebrar a penitência não é pecado: ofereça a falha e recomece no dia seguinte", "Desista do compromisso"], 2, "Guia da Penitência 2026/2027, p. 7"),
		q("martir", "Refrigerante zero no lugar do refrigerante, para ter o mesmo gosto e prazer. O guia diz:", ["Pode só no fim de semana", "Pode se for diet", "Pode, não tem açúcar", "O que faz o papel do que renunciei entra na renúncia"], 3, "Guia da Penitência 2026/2027, p. 5"),
		q("martir", "Surgiu um caso especial e você quer trocar a penitência por outra oferta. Quem decide?", ["Leve aos coordenadores ou diretor espiritual antes e combine a troca", "Um amigo servo", "Ninguém, nunca pode trocar", "Você mesmo, na hora da vontade"], 0, "Guia da Penitência 2026/2027, p. 6"),
		q("martir", "Doente, gestante ou lactante diante do jejum da penitência. O guia diz:", ["Jejuar mesmo assim", "São dispensados do próprio jejum; cuidar de si e oferecer outra coisa", "Jejuar só líquidos", "Pedir dispensa ao pároco toda semana"], 1, "Guia da Penitência 2026/2027, p. 6"),
		q("catecumeno", "Quebrei a penitência um dia. Pequei?", ["Sim, pecado venial sempre", "Depende do coordenador", "Sim, pecado grave", "Não: penitência é oferta, não lei; só recomece"], 3, "Quebrei a penitência. Pequei? (Missão Itanhandu), pp. 1-2"),
		q("servo", "Pecado grave precisa de quais três coisas?", ["Conhecimento, sentimento e vergonha", "Matéria grave, pleno conhecimento e consentimento", "Repetição, escândalo e intenção", "Matéria leve, dúvida e medo"], 1, "Quebrei a penitência. Pequei?, p. 3 (CIC 1857-1859)"),
		q("servo", "Quais são obrigações de todo católico, segundo o material?", ["Terço diário e jejum semanal", "Missa domingos/dias santos, confissão anual e comunhão pascal, jejum/abstinência nos dias da Igreja", "Dormir no chão na 1ª sexta", "Quinta sem rede social"], 1, "Quebrei a penitência. Pequei?, p. 5 (CIC 2041-2043)"),
		q("martir", "Comi um chocolate fora da festa. Antes da missa, o material ensina:", ["Pode comungar: não é matéria grave e a Eucaristia perdoa os veniais", "Comungar só espiritualmente por um mês", "Confessar como pecado grave", "Não comungar até confessar"], 0, "Quebrei a penitência. Pequei?, pp. 3-4"),
		q("martir", "Falhar numa Pedrinha no ritmo proposto pela Obra é:", ["Pecado venial sempre", "Motivo para sair da missão", "Pecado mortal", "Não é pecado: proposta não é preceito, mas vale perseverar"], 3, "Quebrei a penitência. Pequei?, pp. 5-6"),
		q("apostolo", "O Termo Geração Radical 2026/2027 abre com qual citação?", ["Cl 1,24", "Hb 12,4 — ainda não resististes até o sangue", "Mt 6,16-18", "Lc 9,23"], 1, "Termo de Compromisso Geração Radical 2026/2027"),
		q("servo", "No Termo, o servo se compromete a trazer no peito o TAU com qual consciência?", ["De que é coordenador", "De que acima de mim só Deus", "De que já é santo", "De que pertence a um ministério"], 1, "Termo de Compromisso Geração Radical 2026/2027")
	];
	// Id estável por pergunta (nível + ordem no banco): é a chave da
	// memória de vistas do giro aleatório. Ao trocar pelas oficiais,
	// manter ids únicos por nível.
	(function () {
		var contagem = {};
		QUIZ_PERGUNTAS.forEach(function (p) {
			contagem[p.nivel] = (contagem[p.nivel] || 0) + 1;
			p.id = p.nivel + '-' + contagem[p.nivel];
		});
	})();

	global.JS_BIBLIOTECA_ORACOES = BIBLIOTECA;
	global.JS_MODELOS_PLAYLIST = MODELOS_PLAYLIST;
	global.JS_NOVENAS = NOVENAS;
	global.JS_QUIZ_NIVEIS = QUIZ_NIVEIS;
	global.JS_QUIZ_PERGUNTAS = QUIZ_PERGUNTAS;
	global.JS_QUIZ_PROVISORIO = false;
	if (typeof module !== 'undefined' && module.exports) {
		module.exports = { BIBLIOTECA: BIBLIOTECA, MODELOS_PLAYLIST: MODELOS_PLAYLIST,
			NOVENAS: NOVENAS, QUIZ_NIVEIS: QUIZ_NIVEIS, QUIZ_PERGUNTAS: QUIZ_PERGUNTAS };
	}
})(typeof window !== 'undefined' ? window : globalThis);
