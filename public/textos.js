// ───── Os textos e as horas que podes mudar ─────
const FOTO = '/foto.jpg'; // cifrada no repositório; ver decifrar.mjs
const CARTEIRA = '/contrato.pkpass'; // cartão para a Carteira do iPhone; feito por desenhos/cartao.js
const ANO_NOVO = Date.UTC(2027, 0, 1, 0, 0, 0); // meia-noite em Portugal continental
const ABRE = Date.UTC(2027, 0, 1, 2, 0, 0); // às 2 da manhã
// O código não está aqui: só uma versão cifrada, que não se consegue ler
const CODIGO = {sal: 'e9780c793ec98fc3baf60ad57efa51fe', hash: '461c1bc14c7657f96b6b4377b0c9ea178bcb07616255f86ef057b9298e5c711c'};

// Página da contagem: a partir de que hora (dia, hora) aparece cada recado
const RECADOS = [
  [0, 0, 'Ainda não, Maria.', 'O Tomás deixou-te um filme para veres já. O resto só abre no dia 1, às duas da manhã.'],
  [31, 6, 'Bom dia, Maria. É hoje.', 'O Tomás deixou-te um filme para veres já. O resto abre esta noite, às duas da manhã.'],
  [31, 13, 'Boa tarde, Maria.', 'Se puderes, dorme uma sesta. Às duas da manhã tens de estar acordada.'],
  [31, 17, 'O último pôr do sol de 2026', 'Se tiveres uma janela por perto, espreita. O próximo já o vês com outro ano em cima.'],
  [31, 18, 'Já é de noite, Maria.', 'Põe um casaco à mão. No mar faz frio, e o Tomás só trouxe um.'],
  [31, 20, 'Boa noite, Maria.', 'Vês três estrelas seguidas, para os lados de {rumo}? Guarda isso para mais logo.'],
  [31, 23, 'Já cheira a 2027.', 'Prepara as passas e volta aqui à meia-noite. Este site também tem doze.'],
  [32, 0, 'Feliz 2027, Maria!', 'Tens aqui doze passas. Depois falta só mais uma coisa, às duas.'],
  [32, 1, 'Está quase, Maria.', 'Fica perto do Tomás. Só ele é que sabe o código.']
];
const PISTAS = { // por dia do mês
  25: 'cabe num telemóvel, mas não é um jogo.', 26: 'não é um pónei. Lamento.', 27: 'vai haver gaivotas. E um barco.',
  28: 'há uma raspadinha. E não dá dinheiro.', 29: 'há coisas que só se dizem ao ouvido.', 30: 'vais precisar do dedo indicador.',
  31: 'é esta noite. Leva o telemóvel carregado.', 1: 'é preciso um código. Só o Tomás é que o sabe.'
};
const PISTAS_31 = { // no último dia, uma por hora
  10: 'é esta noite. Põe já o telemóvel a carregar.', 11: 'não é preciso saber nadar. Em princípio.', 12: 'almoça bem. O dedo indicador vai trabalhar.',
  13: 'uma das gaivotas já sabe tudo. Não é a do boné.', 14: 'o Tomás já mudou de camisa três vezes.', 15: 'vais ter de provar que não és um robô.',
  16: 'vai haver um envelope. Não é das Finanças.', 17: 'as gaivotas ensaiaram a semana toda. Nota-se pouco.', 18: 'vais olhar para o Tomás dez segundos. Treina já.',
  19: 'janta com juízo. O barco abana.', 20: 'Sandro diz que já sabe o que é. Ângela diz que não.', 21: 'vais assinar uma coisa. Lê as letras pequenas.',
  22: 'já está quase tudo pronto. Falta o Tomás.', 23: 'guarda uma passa para o Tomás.'
};
const DESEJOS = [ // um por cada passa
  'Que o Tomás atenda sempre ao primeiro toque.', 'Que haja sempre batatas fritas para dois.', 'Que nunca mais tenhas os pés frios.',
  'Que Sandro e Ângela concordem uma vez. Uma chega.', 'Que o “Verity” tire umas férias.', 'Que ninguém enjoe esta noite.',
  'Que as trombas durem menos de 67 minutos.', 'Que o telemóvel fique cheio de fotos vossas.', 'Que o Neymar peça a desforra.',
  'Que te rias até te doer a barriga.', 'Que haja muitas noites como esta.', 'Este não se diz. Guarda-o para as duas da manhã.'
];
const CONVERSA = {
  ga: ['Tomás', 'Não posso dizer nada, Maria.', 'Já viste o filme? O golo foi mesmo assim.', 'Estou a treinar para jogar com o Neymar.', 'Se me ligares, desta vez atendo.', 'Não insistas. Sou uma gaivota séria.'],
  gb: ['Maria', 'Esta sou eu? Que gira.', 'Estou de trombas. Mas é a brincar.', 'Temos de tirar mais fotos.'],
  gn: ['Ângela', 'Seja o que for que Sandro disse, é mentira.', 'Sandro diz que sim? Então é não.', 'Eu, contradizer? Não contradigo nada.']
};
const DISCUSSAO = [ // Sandro diz, Ângela contradiz
  ['Quero fumar ganza.', 'Não queres nada. Queres é uma sopa e cama.'],
  ['Alguém tem mortalhas?', 'Ninguém tem. E tu também não precisas.'],
  ['Trouxeram whiskey?', 'Trouxemos água. Com gás, que é dia de festa.'],
  ['Quem manda neste barco sou eu.', 'Não mandas nada. Nem sabes onde está o travão.'],
  ['Os barcos não têm travão.', 'Têm, têm. Chama-se Viana.'],
  ['Eu sei o que vai acontecer às duas.', 'Não sabes. E se sabes, cala-te.'],
  ['Está frio.', 'Está calor.'],
  ['Pronto, tens razão.', 'Não tenho nada!']
];

// Depois do código
const ERROS = ['Errado. Sandro diz que é 123456. Ângela diz que não é.', 'Errado outra vez. O Tomás está mesmo aí ao lado?', 'Também não. Experimenta fazer-lhe olhinhos.', 'Não. Um beijinho costuma desbloquear isto.', 'Sandro diz que quase acertaste. Ângela diz que nem perto.'];
const FILMAGEM = [['gs', 'Sandro', 'Já estou a filmar!'], ['gn', 'Ângela', 'Não estás nada. Carrega no botão vermelho.']];
const IMAGENS = [
  ['🥐', '#ffd9a0', 'É um croissant. Estaladiço, mas não.'], ['🐈', '#ffc2b8', 'O gato também acha que sim. Mas não.'], ['🌵', '#d5e6b0', 'Bonito, sim. Mas picava nos abraços.'],
  ['🐙', '#f9b8c4', 'Oito braços e nenhum és tu.'], ['🧦', '#c9def0', 'Isso é uma meia. A outra desapareceu.'], ['🪞', '#ffe79c', ''],
  ['🍕', '#ffcf9e', 'Perto. Muito perto. Mas não.'], ['🦆', '#cfe5dc', 'É um pato. As gaivotas ficaram ofendidas.'], ['🥔', '#ead6bd', 'Isso é uma batata, Maria.']
];
const PREMIO = 'Saiu-te o Tomás. Não aceitamos devoluções.';
const CARTA = [
  'Olá, Maria.',
  'Já te perguntei ao vivo, eu sei. Mas gostei tanto da resposta que quero ouvi-la outra vez, agora com quatro gaivotas a ver.',
  'Prometo atender o telemóvel, ver o “Verity” pela 68.ª vez se tu quiseres e tirar muitas mais fotos contigo.',
  'Gosto muito de ti, Maria. És mesmo muito querida.',
  'Tomás'
];
const FUGAS = [
  'Ups. Escorregou.', 'O “Não” está em fora de jogo.', 'Chamada perdida. Tenta o “Sim”.',
  'Nem o Neymar apanhava este botão.', 'Erro 404: “Não” não encontrado.',
  'Sandro e Ângela estão a ver isto.', 'Já reparaste como o “Sim” está bonito hoje?',
  'O “Não” está a ficar sem fôlego.', 'Só mais uma. Ele já mal se aguenta.'
];
const ABERTURA = 'Celebrado a 1 de janeiro de 2027, num barco em Viana do Castelo, entre a Maria e o Tomás.';
const CLAUSULAS = [
  'O Tomás atende o telemóvel, mesmo que esteja a jogar com o Neymar.',
  'A Maria pode ficar de trombas, mas no máximo 67 minutos seguidos.',
  'O “Verity” só volta a ser visto com pipocas.',
  'As batatas fritas são dos dois, mesmo quando alguém disse que não tinha fome.',
  'Tirar mais fotos passa a ser obrigatório.',
  'Este contrato renova-se todas as manhãs.'
];
const ASSINAM = [
  ['Maria', 'Assina aqui com o dedo, Maria'],
  ['Tomás', 'Agora passa o telemóvel ao Tomás'],
  ['Sandro', 'Falta uma testemunha: Sandro', 'testemunha'],
  ['Ângela', 'E a última testemunha: Ângela', 'testemunha']
];
// ────────────────────────────────────────────────
