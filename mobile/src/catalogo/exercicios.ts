import type { Exercicio } from '@/domain/tipos';

/**
 * Catálogo ilustrado. Gerado por ferramentas/ilustracoes/gera_ts.py a partir de catalogo.txt: edite lá, não aqui.
 * primario = agonista; secundario = sinergista. Nunca mude um id já publicado: o histórico do usuário aponta para ele.
 */
type Linha = [id: string, nome: string, equipamento: string, agonistas: string[], sinergistas: string[], instrucoes: string[]];

const LINHAS: Linha[] = [
  [
    'supino-reto-barra', 'Supino reto com barra', 'Barra',
    ['peito'], ['triceps', 'ombros'],
    [
      'Deite no banco com os pés firmes no chão e segure a barra um pouco além da largura dos ombros.',
      'Desça a barra com controle até encostar de leve no meio do peito.',
      'Empurre para cima até estender os braços, sem tirar as costas do banco.',
    ],
  ],
  [
    'supino-reto-halteres', 'Supino reto com halteres', 'Halteres',
    ['peito'], ['triceps', 'ombros'],
    [
      'Deite no banco com um halter em cada mão, braços estendidos acima do peito.',
      'Desça os halteres ao lado do peito, com os cotovelos a cerca de 45 graus do tronco.',
      'Empurre de volta, aproximando os halteres no alto.',
    ],
  ],
  [
    'supino-inclinado-barra', 'Supino inclinado com barra', 'Barra',
    ['peito'], ['ombros', 'triceps'],
    [
      'Ajuste o banco entre 30 e 45 graus e segure a barra além da largura dos ombros.',
      'Desça a barra até a parte de cima do peito.',
      'Empurre para cima sem desencostar as costas do banco.',
    ],
  ],
  [
    'supino-inclinado-halteres', 'Supino inclinado com halteres', 'Halteres',
    ['peito'], ['ombros', 'triceps'],
    [
      'Ajuste o banco entre 30 e 45 graus e leve os halteres acima do peito.',
      'Desça com controle até a altura do peito.',
      'Empurre para cima, aproximando os halteres.',
    ],
  ],
  [
    'supino-declinado', 'Supino declinado', 'Barra',
    ['peito'], ['triceps', 'ombros'],
    [
      'Prenda as pernas no apoio e deite com a cabeça mais baixa que o quadril.',
      'Desça a barra até a parte de baixo do peito.',
      'Empurre para cima até estender os braços.',
    ],
  ],
  [
    'supino-declinado-halteres', 'Supino declinado com halteres', 'Halteres',
    ['peito'], ['triceps', 'ombros'],
    [
      'Prenda as pernas no apoio e segure os halteres acima do peito.',
      'Desça os halteres ao lado da parte de baixo do peito.',
      'Empurre para cima com controle.',
    ],
  ],
  [
    'supino-smith', 'Supino no Smith', 'Máquina',
    ['peito'], ['triceps', 'ombros'],
    [
      'Posicione o banco para a barra descer no meio do peito.',
      'Destrave a barra e desça com controle.',
      'Empurre até estender os braços e trave ao terminar.',
    ],
  ],
  [
    'supino-maquina', 'Supino na máquina', 'Máquina',
    ['peito'], ['triceps', 'ombros'],
    [
      'Ajuste o assento para as pegadas ficarem na altura do meio do peito.',
      'Empurre para a frente até quase estender os braços.',
      'Volte devagar, sem deixar o peso bater.',
    ],
  ],
  [
    'supino-inclinado-maquina', 'Supino inclinado na máquina', 'Máquina',
    ['peito'], ['ombros', 'triceps'],
    [
      'Sente com as costas apoiadas e as pegadas na altura da parte de cima do peito.',
      'Empurre para cima e para a frente até quase estender os braços.',
      'Volte devagar até sentir o peito alongar.',
    ],
  ],
  [
    'crucifixo-halteres', 'Crucifixo com halteres', 'Halteres',
    ['peito'], ['ombros'],
    [
      'Deite no banco com os halteres acima do peito e os cotovelos levemente dobrados.',
      'Abra os braços em arco até a altura do peito.',
      'Feche no mesmo arco, contraindo o peito.',
    ],
  ],
  [
    'crucifixo-inclinado', 'Crucifixo inclinado com halteres', 'Halteres',
    ['peito'], ['ombros'],
    [
      'Ajuste o banco em cerca de 30 graus e leve os halteres acima do peito.',
      'Abra os braços em arco com os cotovelos levemente dobrados.',
      'Feche contraindo a parte de cima do peito.',
    ],
  ],
  [
    'peck-deck', 'Peck deck (voador)', 'Máquina',
    ['peito'], [],
    [
      'Sente com as costas apoiadas e os braços abertos na altura do peito.',
      'Feche os braços à frente, contraindo o peito.',
      'Volte devagar até sentir o alongamento.',
    ],
  ],
  [
    'crossover', 'Crossover na polia', 'Polia',
    ['peito'], ['ombros'],
    [
      'Com as polias no alto, dê um passo à frente e incline um pouco o tronco.',
      'Puxe as pegadas para baixo e para a frente até as mãos se aproximarem.',
      'Volte devagar, mantendo os cotovelos levemente dobrados.',
    ],
  ],
  [
    'crossover-polia-baixa', 'Crossover na polia baixa', 'Polia',
    ['peito'], ['ombros'],
    [
      'Com as polias embaixo, dê um passo à frente com os braços abertos.',
      'Suba as mãos em arco até a altura do peito.',
      'Desça devagar pelo mesmo caminho.',
    ],
  ],
  [
    'pullover-halter', 'Pullover com halter', 'Halteres',
    ['peito'], ['costas', 'triceps'],
    [
      'Deite no banco e segure um halter com as duas mãos acima do peito.',
      'Leve o halter para trás da cabeça com os cotovelos levemente dobrados.',
      'Volte até a linha do peito.',
    ],
  ],
  [
    'flexao', 'Flexão de braço', 'Peso do corpo',
    ['peito'], ['triceps', 'ombros', 'abdomen'],
    [
      'Apoie as mãos um pouco além dos ombros e deixe o corpo reto da cabeça aos pés.',
      'Desça até o peito chegar perto do chão.',
      'Empurre o chão até estender os braços, sem deixar o quadril cair.',
    ],
  ],
  [
    'flexao-joelhos', 'Flexão com joelhos apoiados', 'Peso do corpo',
    ['peito'], ['triceps', 'ombros'],
    [
      'Apoie os joelhos no chão e as mãos um pouco além dos ombros.',
      'Desça o peito mantendo o tronco reto dos joelhos à cabeça.',
      'Empurre até estender os braços.',
    ],
  ],
  [
    'flexao-inclinada', 'Flexão com mãos no banco', 'Peso do corpo',
    ['peito'], ['triceps', 'ombros'],
    [
      'Apoie as mãos no banco e estique as pernas para trás.',
      'Desça o peito até perto do banco com o corpo reto.',
      'Empurre até estender os braços.',
    ],
  ],
  [
    'flexao-declinada', 'Flexão com pés no banco', 'Peso do corpo',
    ['peito'], ['triceps', 'ombros'],
    [
      'Apoie os pés no banco e as mãos no chão, além dos ombros.',
      'Desça o peito até perto do chão sem arquear a lombar.',
      'Empurre até estender os braços.',
    ],
  ],
  [
    'flexao-diamante', 'Flexão diamante', 'Peso do corpo',
    ['triceps'], ['peito', 'ombros'],
    [
      'Junte as mãos no chão embaixo do peito.',
      'Desça com os cotovelos próximos do corpo.',
      'Empurre até estender os braços.',
    ],
  ],
  [
    'flexao-pike', 'Flexão pike', 'Peso do corpo',
    ['ombros'], ['triceps'],
    [
      'Apoie mãos e pés no chão com o quadril bem alto, formando um V invertido.',
      'Dobre os cotovelos e leve a cabeça em direção ao chão.',
      'Empurre até estender os braços, mantendo o quadril alto.',
    ],
  ],
  [
    'paralelas', 'Mergulho nas paralelas', 'Peso do corpo',
    ['peito', 'triceps'], ['ombros'],
    [
      'Segure as barras e sustente o corpo com os braços estendidos.',
      'Incline um pouco o tronco e desça até os cotovelos dobrarem cerca de 90 graus.',
      'Empurre até estender os braços.',
    ],
  ],
  [
    'barra-fixa', 'Barra fixa', 'Peso do corpo',
    ['costas'], ['biceps', 'antebracos'],
    [
      'Segure a barra com as palmas para a frente, além da largura dos ombros.',
      'Puxe o corpo até o queixo passar da barra, levando os cotovelos para baixo.',
      'Desça com controle até estender os braços.',
    ],
  ],
  [
    'barra-fixa-supinada', 'Barra fixa com pegada supinada', 'Peso do corpo',
    ['costas', 'biceps'], ['antebracos'],
    [
      'Segure a barra com as palmas viradas para você, na largura dos ombros.',
      'Puxe até o queixo passar da barra.',
      'Desça com controle até estender os braços.',
    ],
  ],
  [
    'barra-fixa-neutra', 'Barra fixa com pegada neutra', 'Peso do corpo',
    ['costas'], ['biceps', 'antebracos'],
    [
      'Segure as pegadas paralelas, com uma palma de frente para a outra.',
      'Puxe o corpo levando os cotovelos para junto das costelas.',
      'Desça com controle até estender os braços.',
    ],
  ],
  [
    'barra-fixa-assistida', 'Barra fixa assistida (graviton)', 'Máquina',
    ['costas'], ['biceps', 'antebracos'],
    [
      'Escolha a ajuda, segure a barra e apoie os joelhos na almofada.',
      'Puxe até o queixo chegar na altura da barra.',
      'Desça devagar até estender os braços.',
    ],
  ],
  [
    'puxada-frontal', 'Puxada frontal', 'Polia',
    ['costas'], ['biceps'],
    [
      'Prenda as pernas no apoio e segure a barra além da largura dos ombros.',
      'Puxe a barra até a parte de cima do peito, levando os cotovelos para baixo.',
      'Suba devagar até estender os braços.',
    ],
  ],
  [
    'puxada-supinada', 'Puxada com pegada supinada', 'Polia',
    ['costas'], ['biceps'],
    [
      'Segure a barra com as palmas viradas para você, na largura dos ombros.',
      'Puxe até a parte de cima do peito com os cotovelos junto ao corpo.',
      'Suba devagar até estender os braços.',
    ],
  ],
  [
    'puxada-triangulo', 'Puxada com triângulo', 'Polia',
    ['costas'], ['biceps'],
    [
      'Prenda as pernas no apoio e segure o triângulo com as duas mãos.',
      'Puxe até a parte de cima do peito, juntando as escápulas.',
      'Suba devagar até estender os braços.',
    ],
  ],
  [
    'pulldown', 'Pulldown com braços estendidos', 'Polia',
    ['costas'], ['triceps'],
    [
      'De pé diante da polia alta, segure a barra com os braços quase estendidos.',
      'Leve a barra até as coxas em arco, sem dobrar os cotovelos.',
      'Volte devagar até a altura da cabeça.',
    ],
  ],
  [
    'remada-curvada', 'Remada curvada com barra', 'Barra',
    ['costas'], ['biceps', 'trapezio', 'lombar'],
    [
      'Incline o tronco à frente com as costas retas e os joelhos levemente dobrados.',
      'Puxe a barra em direção ao umbigo, juntando as escápulas.',
      'Desça com controle até estender os braços.',
    ],
  ],
  [
    'remada-curvada-supinada', 'Remada curvada com pegada supinada', 'Barra',
    ['costas'], ['biceps', 'trapezio', 'lombar'],
    [
      'Segure a barra com as palmas para a frente e incline o tronco com as costas retas.',
      'Puxe a barra até o umbigo com os cotovelos junto ao corpo.',
      'Desça com controle.',
    ],
  ],
  [
    'remada-halteres', 'Remada curvada com halteres', 'Halteres',
    ['costas'], ['biceps', 'trapezio', 'lombar'],
    [
      'Incline o tronco à frente com um halter em cada mão.',
      'Puxe os halteres até a lateral da cintura.',
      'Desça com controle, sem arredondar as costas.',
    ],
  ],
  [
    'remada-kettlebell', 'Remada com kettlebells', 'Kettlebell',
    ['costas'], ['biceps', 'trapezio', 'lombar'],
    [
      'Incline o tronco à frente com um kettlebell em cada mão.',
      'Puxe até a lateral da cintura, juntando as escápulas.',
      'Desça com controle.',
    ],
  ],
  [
    'remada-elastico', 'Remada curvada com elástico', 'Elástico',
    ['costas'], ['biceps', 'trapezio'],
    [
      'Pise no meio do elástico, incline o tronco e segure as pontas.',
      'Puxe até a lateral da cintura, juntando as escápulas.',
      'Volte devagar, mantendo o elástico tensionado.',
    ],
  ],
  [
    'remada-cavalinho', 'Remada cavalinho', 'Barra',
    ['costas'], ['biceps', 'trapezio', 'lombar'],
    [
      'Fique com a barra entre as pernas e incline o tronco com as costas retas.',
      'Puxe a carga em direção ao abdômen.',
      'Desça com controle até estender os braços.',
    ],
  ],
  [
    'remada-unilateral', 'Remada unilateral com halter', 'Halteres',
    ['costas'], ['biceps', 'trapezio'],
    [
      'Apoie um joelho e uma mão no banco, com as costas paralelas ao chão.',
      'Puxe o halter até a cintura, com o cotovelo junto ao corpo.',
      'Desça até estender o braço e depois troque de lado.',
    ],
  ],
  [
    'remada-unilateral-polia', 'Remada unilateral na polia', 'Polia',
    ['costas'], ['biceps', 'trapezio'],
    [
      'De pé diante da polia, segure a pegada com um braço estendido.',
      'Puxe até a cintura girando levemente o tronco.',
      'Volte devagar e depois troque de lado.',
    ],
  ],
  [
    'remada-baixa', 'Remada baixa na polia', 'Polia',
    ['costas'], ['biceps', 'trapezio'],
    [
      'Sente com os pés no apoio e os joelhos levemente dobrados.',
      'Puxe o triângulo até o abdômen, mantendo o tronco firme.',
      'Volte devagar até estender os braços.',
    ],
  ],
  [
    'remada-maquina', 'Remada na máquina', 'Máquina',
    ['costas'], ['biceps', 'trapezio'],
    [
      'Sente com o peito apoiado na almofada e segure as pegadas.',
      'Puxe levando os cotovelos para trás e juntando as escápulas.',
      'Volte devagar até estender os braços.',
    ],
  ],
  [
    'remada-invertida', 'Remada invertida', 'Peso do corpo',
    ['costas'], ['biceps', 'trapezio'],
    [
      'Fique pendurado embaixo de uma barra baixa, com o corpo reto e os calcanhares no chão.',
      'Puxe o peito até a barra.',
      'Desça com controle até estender os braços.',
    ],
  ],
  [
    'remada-apoiada-halteres', 'Remada com peito apoiado', 'Halteres',
    ['costas'], ['biceps', 'trapezio'],
    [
      'Deite de frente no banco inclinado, com um halter em cada mão.',
      'Puxe os halteres para cima, juntando as escápulas.',
      'Desça até estender os braços.',
    ],
  ],
  [
    'encolhimento', 'Encolhimento com halteres', 'Halteres',
    ['trapezio'], ['antebracos'],
    [
      'De pé, segure um halter em cada mão ao lado do corpo.',
      'Suba os ombros em direção às orelhas, sem dobrar os cotovelos.',
      'Desça devagar.',
    ],
  ],
  [
    'encolhimento-barra', 'Encolhimento com barra', 'Barra',
    ['trapezio'], ['antebracos'],
    [
      'De pé, segure a barra à frente das coxas.',
      'Suba os ombros em direção às orelhas, sem dobrar os cotovelos.',
      'Desça devagar.',
    ],
  ],
  [
    'remada-alta', 'Remada alta', 'Barra',
    ['ombros', 'trapezio'], ['biceps'],
    [
      'De pé, segure a barra à frente das coxas com as mãos próximas.',
      'Puxe a barra rente ao corpo, até os cotovelos chegarem à altura dos ombros.',
      'Desça com controle.',
    ],
  ],
  [
    'face-pull', 'Face pull', 'Polia',
    ['ombros'], ['trapezio'],
    [
      'Ajuste a polia na altura do rosto e segure as pontas da corda.',
      'Puxe em direção ao rosto, abrindo os cotovelos para os lados.',
      'Volte devagar até estender os braços.',
    ],
  ],
  [
    'hiperextensao', 'Hiperextensão lombar', 'Banco',
    ['lombar'], ['gluteos', 'posteriores'],
    [
      'Apoie o quadril na almofada e prenda os tornozelos.',
      'Desça o tronco com controle, dobrando no quadril.',
      'Suba até o corpo ficar reto, sem jogar as costas para trás.',
    ],
  ],
  [
    'superman', 'Superman', 'Peso do corpo',
    ['lombar'], ['gluteos', 'posteriores'],
    [
      'Deite de barriga para baixo com os braços esticados à frente.',
      'Tire braços, peito e pernas do chão ao mesmo tempo.',
      'Segure um instante e desça devagar.',
    ],
  ],
  [
    'perdigueiro', 'Perdigueiro (bird dog)', 'Peso do corpo',
    ['lombar'], ['gluteos', 'abdomen'],
    [
      'Fique em quatro apoios, com as mãos embaixo dos ombros e os joelhos embaixo do quadril.',
      'Estenda um braço à frente e a perna oposta para trás.',
      'Volte com controle e troque de lado.',
    ],
  ],
  [
    'levantamento-terra', 'Levantamento terra', 'Barra',
    ['posteriores', 'gluteos', 'lombar'], ['costas', 'trapezio', 'quadriceps', 'antebracos'],
    [
      'Fique com a barra sobre o meio dos pés e segure com as costas retas.',
      'Empurre o chão e suba com a barra rente às pernas até ficar em pé.',
      'Desça dobrando o quadril e depois os joelhos.',
    ],
  ],
  [
    'levantamento-terra-sumo', 'Levantamento terra sumô', 'Barra',
    ['gluteos', 'posteriores', 'quadriceps'], ['adutores', 'lombar', 'trapezio'],
    [
      'Afaste bem os pés, com as pontas para fora, e segure a barra por dentro das pernas.',
      'Empurre o chão e suba até ficar em pé, com as costas retas.',
      'Desça com controle.',
    ],
  ],
  [
    'levantamento-terra-romeno', 'Levantamento terra romeno', 'Barra',
    ['posteriores', 'gluteos'], ['lombar'],
    [
      'De pé, segure a barra à frente das coxas com os joelhos levemente dobrados.',
      'Leve o quadril para trás e desça a barra até abaixo dos joelhos.',
      'Volte empurrando o quadril para a frente.',
    ],
  ],
  [
    'stiff', 'Stiff', 'Barra',
    ['posteriores', 'gluteos'], ['lombar'],
    [
      'De pé, segure a barra com os joelhos quase estendidos.',
      'Desça a barra rente às pernas, dobrando só no quadril.',
      'Suba contraindo a parte de trás das coxas.',
    ],
  ],
  [
    'stiff-halteres', 'Stiff com halteres', 'Halteres',
    ['posteriores', 'gluteos'], ['lombar'],
    [
      'De pé, segure os halteres à frente das coxas, joelhos quase estendidos.',
      'Desça dobrando só no quadril, com as costas retas.',
      'Suba contraindo a parte de trás das coxas.',
    ],
  ],
  [
    'stiff-unilateral', 'Stiff unilateral com halter', 'Halteres',
    ['posteriores', 'gluteos'], ['lombar'],
    [
      'Apoie-se em uma perna e segure o halter com a mão oposta.',
      'Incline o tronco enquanto a outra perna sobe para trás.',
      'Volte com controle e depois troque de lado.',
    ],
  ],
  [
    'bom-dia', 'Bom dia com barra', 'Barra',
    ['posteriores', 'lombar'], ['gluteos'],
    [
      'Apoie a barra no trapézio, como no agachamento.',
      'Leve o quadril para trás e incline o tronco com as costas retas.',
      'Volte empurrando o quadril para a frente.',
    ],
  ],
  [
    'desenvolvimento-barra', 'Desenvolvimento com barra', 'Barra',
    ['ombros'], ['triceps', 'trapezio'],
    [
      'Sente com as costas apoiadas e a barra na altura do queixo.',
      'Empurre para cima até estender os braços.',
      'Desça com controle até a altura do queixo.',
    ],
  ],
  [
    'desenvolvimento-militar', 'Desenvolvimento militar em pé', 'Barra',
    ['ombros'], ['triceps', 'trapezio', 'abdomen'],
    [
      'De pé, segure a barra na altura da clavícula.',
      'Empurre acima da cabeça com o abdômen firme.',
      'Desça com controle, sem arquear as costas.',
    ],
  ],
  [
    'desenvolvimento-halteres', 'Desenvolvimento com halteres', 'Halteres',
    ['ombros'], ['triceps'],
    [
      'Sente com as costas apoiadas e os halteres na altura das orelhas.',
      'Empurre para cima até quase juntar os halteres.',
      'Desça com controle.',
    ],
  ],
  [
    'desenvolvimento-maquina', 'Desenvolvimento na máquina', 'Máquina',
    ['ombros'], ['triceps'],
    [
      'Ajuste o assento para as pegadas ficarem na altura dos ombros.',
      'Empurre para cima até quase estender os braços.',
      'Volte devagar.',
    ],
  ],
  [
    'desenvolvimento-kettlebell', 'Desenvolvimento unilateral com kettlebell', 'Kettlebell',
    ['ombros'], ['triceps', 'obliquos'],
    [
      'De pé, segure o kettlebell na altura do ombro, apoiado no antebraço.',
      'Empurre acima da cabeça com o tronco firme.',
      'Desça com controle e depois troque de lado.',
    ],
  ],
  [
    'arnold-press', 'Desenvolvimento Arnold', 'Halteres',
    ['ombros'], ['triceps'],
    [
      'Comece com os halteres à frente do peito e as palmas viradas para você.',
      'Suba girando os punhos até as palmas ficarem para a frente.',
      'Desça fazendo o giro inverso.',
    ],
  ],
  [
    'elevacao-lateral', 'Elevação lateral', 'Halteres',
    ['ombros'], ['trapezio'],
    [
      'De pé, segure os halteres ao lado do corpo.',
      'Suba os braços para os lados até a altura dos ombros.',
      'Desça devagar, sem balançar o tronco.',
    ],
  ],
  [
    'elevacao-lateral-polia', 'Elevação lateral na polia', 'Polia',
    ['ombros'], ['trapezio'],
    [
      'Fique de lado para a polia baixa e segure com a mão mais distante.',
      'Suba o braço para o lado até a altura do ombro.',
      'Desça devagar e depois troque de lado.',
    ],
  ],
  [
    'elevacao-lateral-maquina', 'Elevação lateral na máquina', 'Máquina',
    ['ombros'], ['trapezio'],
    [
      'Sente e encoste os braços nas almofadas, com os cotovelos dobrados.',
      'Suba os cotovelos para os lados até a altura dos ombros.',
      'Desça devagar.',
    ],
  ],
  [
    'elevacao-lateral-elastico', 'Elevação lateral com elástico', 'Elástico',
    ['ombros'], ['trapezio'],
    [
      'Pise no meio do elástico e segure as pontas ao lado do corpo.',
      'Suba os braços para os lados até a altura dos ombros.',
      'Desça devagar, controlando o elástico.',
    ],
  ],
  [
    'elevacao-frontal', 'Elevação frontal', 'Halteres',
    ['ombros'], ['peito'],
    [
      'De pé, segure os halteres à frente das coxas.',
      'Suba os braços à frente até a altura dos ombros.',
      'Desça devagar, sem balançar o tronco.',
    ],
  ],
  [
    'elevacao-frontal-anilha', 'Elevação frontal com anilha', 'Anilha',
    ['ombros'], ['peito'],
    [
      'Segure a anilha pelas laterais, à frente das coxas.',
      'Suba com os braços quase estendidos até a altura dos ombros.',
      'Desça devagar.',
    ],
  ],
  [
    'elevacao-frontal-polia', 'Elevação frontal na polia', 'Polia',
    ['ombros'], ['peito'],
    [
      'Fique de costas para a polia baixa, com o cabo passando entre as pernas.',
      'Suba a barra à frente até a altura dos ombros.',
      'Desça devagar.',
    ],
  ],
  [
    'crucifixo-inverso', 'Crucifixo inverso', 'Halteres',
    ['ombros'], ['trapezio', 'costas'],
    [
      'Incline o tronco à frente com um halter em cada mão.',
      'Abra os braços para os lados até a altura dos ombros.',
      'Desça devagar.',
    ],
  ],
  [
    'crucifixo-inverso-maquina', 'Crucifixo inverso na máquina', 'Máquina',
    ['ombros'], ['trapezio', 'costas'],
    [
      'Sente de frente para a almofada e segure as pegadas à frente.',
      'Abra os braços para trás até a linha dos ombros.',
      'Volte devagar.',
    ],
  ],
  [
    'rosca-direta', 'Rosca direta com barra', 'Barra',
    ['biceps'], ['antebracos'],
    [
      'De pé, segure a barra com as palmas para a frente.',
      'Dobre os cotovelos e suba a barra até a altura do peito.',
      'Desça devagar, com os cotovelos parados ao lado do corpo.',
    ],
  ],
  [
    'rosca-alternada', 'Rosca alternada com halteres', 'Halteres',
    ['biceps'], ['antebracos'],
    [
      'De pé, segure os halteres ao lado do corpo.',
      'Suba um halter girando a palma para cima.',
      'Desça devagar e repita com o outro braço.',
    ],
  ],
  [
    'rosca-martelo', 'Rosca martelo', 'Halteres',
    ['biceps', 'antebracos'], [],
    [
      'De pé, segure os halteres com as palmas viradas uma para a outra.',
      'Suba os halteres sem girar os punhos.',
      'Desça devagar.',
    ],
  ],
  [
    'rosca-inversa', 'Rosca inversa', 'Barra',
    ['antebracos'], ['biceps'],
    [
      'De pé, segure a barra com as palmas para baixo.',
      'Suba a barra dobrando só os cotovelos.',
      'Desça devagar.',
    ],
  ],
  [
    'rosca-concentrada', 'Rosca concentrada', 'Halteres',
    ['biceps'], ['antebracos'],
    [
      'Sente e apoie o cotovelo na parte de dentro da coxa.',
      'Suba o halter até perto do ombro.',
      'Desça devagar e depois troque de lado.',
    ],
  ],
  [
    'rosca-inclinada', 'Rosca no banco inclinado', 'Halteres',
    ['biceps'], ['antebracos'],
    [
      'Sente no banco inclinado com os braços soltos ao lado do corpo.',
      'Suba os halteres sem mover os cotovelos.',
      'Desça até estender os braços.',
    ],
  ],
  [
    'rosca-scott', 'Rosca Scott', 'Barra',
    ['biceps'], ['antebracos'],
    [
      'Apoie os braços na almofada inclinada e segure a barra.',
      'Suba a barra até a altura dos ombros.',
      'Desça devagar, sem tirar os braços do apoio.',
    ],
  ],
  [
    'rosca-spider', 'Rosca spider', 'Barra',
    ['biceps'], ['antebracos'],
    [
      'Deite de frente no banco inclinado, com os braços soltos.',
      'Suba a barra dobrando só os cotovelos.',
      'Desça devagar até estender os braços.',
    ],
  ],
  [
    'rosca-maquina', 'Rosca na máquina', 'Máquina',
    ['biceps'], ['antebracos'],
    [
      'Apoie os braços na almofada e segure as pegadas.',
      'Suba dobrando os cotovelos.',
      'Desça devagar, sem deixar o peso bater.',
    ],
  ],
  [
    'rosca-polia', 'Rosca na polia', 'Polia',
    ['biceps'], ['antebracos'],
    [
      'De pé diante da polia baixa, segure a barra com as palmas para a frente.',
      'Suba até a altura do peito com os cotovelos parados.',
      'Desça devagar.',
    ],
  ],
  [
    'rosca-elastico', 'Rosca com elástico', 'Elástico',
    ['biceps'], ['antebracos'],
    [
      'Pise no meio do elástico e segure as pontas com as palmas para a frente.',
      'Suba as mãos até a altura dos ombros.',
      'Desça devagar, controlando o elástico.',
    ],
  ],
  [
    'rosca-punho', 'Rosca de punho', 'Barra',
    ['antebracos'], [],
    [
      'Sente e apoie os antebraços nas coxas, com as palmas para cima.',
      'Suba a barra dobrando só os punhos.',
      'Desça devagar.',
    ],
  ],
  [
    'rosca-punho-inversa', 'Rosca de punho inversa', 'Barra',
    ['antebracos'], [],
    [
      'Sente e apoie os antebraços nas coxas, com as palmas para baixo.',
      'Suba o dorso das mãos.',
      'Desça devagar.',
    ],
  ],
  [
    'caminhada-fazendeiro', 'Caminhada do fazendeiro', 'Halteres',
    ['antebracos'], ['trapezio', 'abdomen'],
    [
      'Segure um halter pesado em cada mão, ao lado do corpo.',
      'Caminhe com passos curtos, tronco reto e ombros firmes.',
      'Conte o tempo ou a distância e apoie os halteres com cuidado.',
    ],
  ],
  [
    'triceps-polia', 'Tríceps na polia (pulley)', 'Polia',
    ['triceps'], [],
    [
      'Fique diante da polia alta com os cotovelos junto ao corpo.',
      'Empurre a barra para baixo até estender os braços.',
      'Volte devagar, sem mover os cotovelos.',
    ],
  ],
  [
    'triceps-corda', 'Tríceps corda', 'Polia',
    ['triceps'], [],
    [
      'Segure as pontas da corda com os cotovelos junto ao corpo.',
      'Empurre para baixo e abra a corda no final.',
      'Volte devagar.',
    ],
  ],
  [
    'triceps-testa', 'Tríceps testa', 'Barra',
    ['triceps'], [],
    [
      'Deite no banco com a barra acima do peito e os braços estendidos.',
      'Dobre só os cotovelos e leve a barra em direção à testa.',
      'Estenda os braços de volta.',
    ],
  ],
  [
    'triceps-testa-halteres', 'Tríceps testa com halteres', 'Halteres',
    ['triceps'], [],
    [
      'Deite no banco com os halteres acima do peito, palmas uma para a outra.',
      'Dobre só os cotovelos e desça os halteres ao lado da cabeça.',
      'Estenda os braços de volta.',
    ],
  ],
  [
    'triceps-frances', 'Tríceps francês', 'Halteres',
    ['triceps'], [],
    [
      'Sente e segure um halter com as duas mãos acima da cabeça.',
      'Dobre os cotovelos e desça o halter atrás da cabeça.',
      'Estenda os braços de volta.',
    ],
  ],
  [
    'triceps-frances-polia', 'Tríceps francês na polia', 'Polia',
    ['triceps'], [],
    [
      'De costas para a polia, segure a corda atrás da cabeça.',
      'Estenda os braços para a frente e para cima.',
      'Volte devagar, sem abrir os cotovelos.',
    ],
  ],
  [
    'triceps-coice', 'Tríceps coice', 'Halteres',
    ['triceps'], [],
    [
      'Incline o tronco e mantenha os braços junto ao corpo, cotovelos dobrados.',
      'Estenda os antebraços para trás.',
      'Volte devagar, sem baixar os cotovelos.',
    ],
  ],
  [
    'triceps-banco', 'Tríceps no banco', 'Peso do corpo',
    ['triceps'], ['peito', 'ombros'],
    [
      'Apoie as mãos no banco atrás de você e estique as pernas à frente.',
      'Desça o quadril dobrando os cotovelos até cerca de 90 graus.',
      'Empurre até estender os braços.',
    ],
  ],
  [
    'mergulho-maquina', 'Mergulho na máquina', 'Máquina',
    ['triceps'], ['peito', 'ombros'],
    [
      'Sente e segure as pegadas ao lado do corpo.',
      'Empurre para baixo até estender os braços.',
      'Volte devagar.',
    ],
  ],
  [
    'supino-fechado', 'Supino fechado', 'Barra',
    ['triceps'], ['peito', 'ombros'],
    [
      'Deite no banco e segure a barra na largura dos ombros.',
      'Desça até a parte de baixo do peito com os cotovelos junto ao corpo.',
      'Empurre até estender os braços.',
    ],
  ],
  [
    'agachamento-livre', 'Agachamento livre', 'Barra',
    ['quadriceps', 'gluteos'], ['adutores', 'posteriores', 'lombar'],
    [
      'Apoie a barra no trapézio e afaste os pés na largura dos ombros.',
      'Desça como se fosse sentar, com as costas firmes e os joelhos na direção dos pés.',
      'Empurre o chão até ficar em pé.',
    ],
  ],
  [
    'agachamento-frontal', 'Agachamento frontal', 'Barra',
    ['quadriceps', 'gluteos'], ['adutores', 'lombar'],
    [
      'Apoie a barra na frente dos ombros, com os cotovelos altos.',
      'Desça com o tronco o mais reto possível.',
      'Empurre o chão até ficar em pé.',
    ],
  ],
  [
    'agachamento-smith', 'Agachamento no Smith', 'Máquina',
    ['quadriceps', 'gluteos'], ['adutores'],
    [
      'Apoie a barra no trapézio e coloque os pés um pouco à frente.',
      'Destrave e desça até as coxas ficarem paralelas ao chão.',
      'Empurre até ficar em pé e trave ao terminar.',
    ],
  ],
  [
    'agachamento-goblet', 'Agachamento goblet', 'Halteres',
    ['quadriceps', 'gluteos'], ['adutores'],
    [
      'Segure um halter na vertical junto ao peito.',
      'Desça com o tronco reto e os joelhos na direção dos pés.',
      'Empurre o chão até ficar em pé.',
    ],
  ],
  [
    'agachamento-kettlebell', 'Agachamento com kettlebell', 'Kettlebell',
    ['quadriceps', 'gluteos'], ['adutores'],
    [
      'Segure o kettlebell pelas laterais da alça, junto ao peito.',
      'Desça com o tronco reto.',
      'Empurre o chão até ficar em pé.',
    ],
  ],
  [
    'agachamento-sumo', 'Agachamento sumô com halter', 'Halteres',
    ['quadriceps', 'gluteos', 'adutores'], ['posteriores'],
    [
      'Afaste bem os pés, com as pontas para fora, e segure o halter junto ao peito.',
      'Desça com os joelhos abertos na direção dos pés.',
      'Suba contraindo os glúteos.',
    ],
  ],
  [
    'agachamento-peso-corpo', 'Agachamento com peso do corpo', 'Peso do corpo',
    ['quadriceps', 'gluteos'], ['adutores'],
    [
      'Fique em pé com os pés na largura dos ombros.',
      'Desça levando o quadril para trás e os braços à frente.',
      'Empurre o chão até ficar em pé.',
    ],
  ],
  [
    'agachamento-pistola', 'Agachamento em uma perna (pistol)', 'Peso do corpo',
    ['quadriceps', 'gluteos'], ['adutores', 'abdomen'],
    [
      'Fique em uma perna e estenda a outra à frente.',
      'Desça devagar com os braços à frente para equilibrar.',
      'Empurre o chão até ficar em pé e depois troque de lado.',
    ],
  ],
  [
    'agachamento-bulgaro', 'Agachamento búlgaro', 'Halteres',
    ['quadriceps', 'gluteos'], ['adutores'],
    [
      'Apoie o peito do pé de trás no banco e segure os halteres.',
      'Desça até a coxa da frente ficar paralela ao chão.',
      'Suba empurrando com a perna da frente e depois troque de lado.',
    ],
  ],
  [
    'agachamento-dividido', 'Agachamento dividido', 'Peso do corpo',
    ['quadriceps', 'gluteos'], ['posteriores'],
    [
      'Dê um passo largo à frente e mantenha os pés no lugar.',
      'Desça até o joelho de trás chegar perto do chão.',
      'Suba com a perna da frente e depois troque de lado.',
    ],
  ],
  [
    'agachamento-cossaco', 'Agachamento cossaco', 'Peso do corpo',
    ['adutores', 'quadriceps'], ['gluteos'],
    [
      'Afaste bem os pés.',
      'Desça para um lado, deixando a outra perna esticada.',
      'Volte ao centro e desça para o outro lado.',
    ],
  ],
  [
    'cadeira-parede', 'Cadeirinha na parede (isometria)', 'Peso do corpo',
    ['quadriceps'], ['gluteos'],
    [
      'Encoste as costas na parede e coloque os pés à frente.',
      'Deslize até as coxas ficarem paralelas ao chão.',
      'Segure a posição pelo tempo planejado.',
    ],
  ],
  [
    'hack', 'Agachamento hack', 'Máquina',
    ['quadriceps'], ['gluteos'],
    [
      'Encoste as costas e os ombros nas almofadas, com os pés na plataforma.',
      'Desça até os joelhos dobrarem cerca de 90 graus.',
      'Empurre a plataforma até quase estender as pernas.',
    ],
  ],
  [
    'leg-press', 'Leg press 45°', 'Máquina',
    ['quadriceps', 'gluteos'], ['adutores'],
    [
      'Sente com as costas apoiadas e os pés na plataforma, na largura dos ombros.',
      'Desça a carga até os joelhos dobrarem cerca de 90 graus, sem tirar o quadril do banco.',
      'Empurre sem travar os joelhos.',
    ],
  ],
  [
    'leg-press-horizontal', 'Leg press horizontal', 'Máquina',
    ['quadriceps', 'gluteos'], ['adutores'],
    [
      'Sente com as costas apoiadas e os pés na plataforma.',
      'Empurre até quase estender as pernas.',
      'Volte devagar, sem deixar o peso bater.',
    ],
  ],
  [
    'cadeira-extensora', 'Cadeira extensora', 'Máquina',
    ['quadriceps'], [],
    [
      'Ajuste o rolo sobre os tornozelos e segure as pegadas.',
      'Estenda os joelhos até as pernas ficarem retas.',
      'Desça devagar.',
    ],
  ],
  [
    'afundo', 'Afundo (passada)', 'Halteres',
    ['quadriceps', 'gluteos'], ['posteriores'],
    [
      'Em pé, segure os halteres ao lado do corpo.',
      'Dê um passo à frente e desça até o joelho de trás chegar perto do chão.',
      'Empurre com a perna da frente para voltar e troque de lado.',
    ],
  ],
  [
    'afundo-reverso', 'Afundo reverso', 'Peso do corpo',
    ['quadriceps', 'gluteos'], ['posteriores'],
    [
      'Em pé, com as mãos na cintura.',
      'Dê um passo para trás e desça até o joelho chegar perto do chão.',
      'Volte empurrando com a perna da frente e troque de lado.',
    ],
  ],
  [
    'afundo-barra', 'Afundo com barra', 'Barra',
    ['quadriceps', 'gluteos'], ['posteriores'],
    [
      'Apoie a barra no trapézio e deixe um pé bem à frente do outro.',
      'Desça até o joelho de trás chegar perto do chão.',
      'Suba com a perna da frente e depois troque de lado.',
    ],
  ],
  [
    'subida-banco', 'Subida no banco (step-up)', 'Halteres',
    ['quadriceps', 'gluteos'], ['posteriores'],
    [
      'Apoie um pé inteiro no banco e segure os halteres.',
      'Suba empurrando com a perna que está no banco.',
      'Desça devagar e depois troque de lado.',
    ],
  ],
  [
    'mesa-flexora', 'Mesa flexora', 'Máquina',
    ['posteriores'], [],
    [
      'Deite de barriga para baixo com o rolo acima dos calcanhares.',
      'Dobre os joelhos, levando o rolo em direção aos glúteos.',
      'Desça devagar.',
    ],
  ],
  [
    'cadeira-flexora', 'Cadeira flexora', 'Máquina',
    ['posteriores'], [],
    [
      'Sente com as coxas presas e o rolo atrás dos tornozelos.',
      'Dobre os joelhos, puxando o rolo para baixo e para trás.',
      'Volte devagar.',
    ],
  ],
  [
    'flexora-em-pe', 'Flexora em pé na polia', 'Polia',
    ['posteriores'], [],
    [
      'Prenda a tornozeleira na polia baixa e segure no apoio.',
      'Dobre o joelho, levando o calcanhar em direção ao glúteo.',
      'Desça devagar e depois troque de lado.',
    ],
  ],
  [
    'flexora-nordica', 'Flexora nórdica', 'Peso do corpo',
    ['posteriores'], ['gluteos'],
    [
      'Ajoelhe com os tornozelos presos e o tronco reto.',
      'Desça o corpo à frente o mais devagar que conseguir.',
      'Apoie as mãos no chão e ajude a voltar.',
    ],
  ],
  [
    'swing-kettlebell', 'Swing com kettlebell', 'Kettlebell',
    ['gluteos', 'posteriores'], ['lombar', 'ombros'],
    [
      'Leve o quadril para trás e balance o kettlebell entre as pernas.',
      'Estenda o quadril com força até o kettlebell subir à altura do peito.',
      'Deixe descer e emende a próxima repetição.',
    ],
  ],
  [
    'elevacao-pelvica', 'Elevação pélvica', 'Barra',
    ['gluteos'], ['posteriores'],
    [
      'Apoie as costas no banco e a barra sobre o quadril.',
      'Suba o quadril até o tronco ficar paralelo ao chão, contraindo os glúteos.',
      'Desça com controle.',
    ],
  ],
  [
    'ponte-gluteos', 'Ponte de glúteos', 'Peso do corpo',
    ['gluteos'], ['posteriores'],
    [
      'Deite de costas com os joelhos dobrados e os pés no chão.',
      'Suba o quadril até alinhar joelhos, quadril e ombros.',
      'Desça devagar.',
    ],
  ],
  [
    'ponte-unilateral', 'Ponte de glúteos unilateral', 'Peso do corpo',
    ['gluteos'], ['posteriores'],
    [
      'Deite de costas com um pé no chão e a outra perna no ar.',
      'Suba o quadril empurrando com o pé apoiado.',
      'Desça devagar e depois troque de lado.',
    ],
  ],
  [
    'gluteo-polia', 'Glúteo na polia (coice)', 'Polia',
    ['gluteos'], ['posteriores'],
    [
      'Prenda a tornozeleira na polia baixa e segure no apoio.',
      'Leve a perna para trás, sem arquear a lombar.',
      'Volte devagar e depois troque de lado.',
    ],
  ],
  [
    'coice-quatro-apoios', 'Coice em quatro apoios', 'Peso do corpo',
    ['gluteos'], ['posteriores'],
    [
      'Fique em quatro apoios com as costas retas.',
      'Suba uma perna com o joelho dobrado, empurrando o calcanhar para o teto.',
      'Desça devagar e depois troque de lado.',
    ],
  ],
  [
    'hidrante', 'Abdução em quatro apoios (hidrante)', 'Peso do corpo',
    ['gluteos'], [],
    [
      'Fique em quatro apoios com as costas retas.',
      'Suba um joelho para o lado, mantendo-o dobrado.',
      'Desça devagar e depois troque de lado.',
    ],
  ],
  [
    'abducao', 'Cadeira abdutora', 'Máquina',
    ['gluteos'], [],
    [
      'Sente com as coxas encostadas por dentro das almofadas.',
      'Abra as pernas contra a resistência.',
      'Feche devagar.',
    ],
  ],
  [
    'abducao-polia', 'Abdução na polia', 'Polia',
    ['gluteos'], [],
    [
      'Prenda a tornozeleira na perna mais distante da polia e segure no apoio.',
      'Leve a perna para o lado com o tronco parado.',
      'Volte devagar e depois troque de lado.',
    ],
  ],
  [
    'abducao-elastico', 'Passo lateral com elástico', 'Elástico',
    ['gluteos'], ['quadriceps'],
    [
      'Coloque o elástico em volta das canelas e dobre um pouco os joelhos.',
      'Dê um passo para o lado, abrindo contra o elástico.',
      'Aproxime o outro pé devagar e repita.',
    ],
  ],
  [
    'aducao', 'Cadeira adutora', 'Máquina',
    ['adutores'], [],
    [
      'Sente com as almofadas do lado de dentro das coxas.',
      'Feche as pernas contra a resistência.',
      'Abra devagar.',
    ],
  ],
  [
    'aducao-polia', 'Adução na polia', 'Polia',
    ['adutores'], [],
    [
      'Prenda a tornozeleira na perna mais próxima da polia.',
      'Leve a perna para dentro, cruzando à frente da outra.',
      'Volte devagar e depois troque de lado.',
    ],
  ],
  [
    'panturrilha-pe', 'Panturrilha em pé', 'Máquina',
    ['panturrilhas'], [],
    [
      'Encaixe os ombros nas almofadas e apoie a ponta dos pés no degrau.',
      'Suba na ponta dos pés o máximo que puder.',
      'Desça até sentir a panturrilha alongar.',
    ],
  ],
  [
    'panturrilha-sentado', 'Panturrilha sentado', 'Máquina',
    ['panturrilhas'], [],
    [
      'Sente com a almofada sobre as coxas e a ponta dos pés no degrau.',
      'Suba os calcanhares o máximo que puder.',
      'Desça até sentir a panturrilha alongar.',
    ],
  ],
  [
    'panturrilha-halteres', 'Panturrilha em pé com halteres', 'Halteres',
    ['panturrilhas'], [],
    [
      'Segure os halteres e apoie a ponta dos pés em um degrau.',
      'Suba na ponta dos pés.',
      'Desça devagar, passando da linha do degrau.',
    ],
  ],
  [
    'panturrilha-smith', 'Panturrilha no Smith', 'Máquina',
    ['panturrilhas'], [],
    [
      'Apoie a barra no trapézio e a ponta dos pés em um degrau.',
      'Suba na ponta dos pés.',
      'Desça devagar até alongar.',
    ],
  ],
  [
    'panturrilha-livre', 'Panturrilha com peso do corpo', 'Peso do corpo',
    ['panturrilhas'], [],
    [
      'Apoie a ponta dos pés em um degrau e segure em algo firme.',
      'Suba na ponta dos pés o máximo que puder.',
      'Desça devagar até alongar.',
    ],
  ],
  [
    'panturrilha-leg-press', 'Panturrilha no leg press', 'Máquina',
    ['panturrilhas'], [],
    [
      'Apoie só a ponta dos pés na parte de baixo da plataforma, com as pernas quase estendidas.',
      'Empurre a plataforma esticando os pés.',
      'Volte devagar até alongar.',
    ],
  ],
  [
    'abdominal-supra', 'Abdominal supra', 'Peso do corpo',
    ['abdomen'], [],
    [
      'Deite de costas com os joelhos dobrados e as mãos atrás da cabeça.',
      'Tire os ombros do chão contraindo o abdômen, sem puxar o pescoço.',
      'Desça devagar.',
    ],
  ],
  [
    'abdominal-infra', 'Abdominal infra', 'Peso do corpo',
    ['abdomen'], ['obliquos'],
    [
      'Deite de costas com as pernas no ar e os joelhos dobrados.',
      'Leve os joelhos em direção ao peito, tirando o quadril do chão.',
      'Desça devagar.',
    ],
  ],
  [
    'abdominal-obliquo', 'Abdominal oblíquo', 'Peso do corpo',
    ['obliquos'], ['abdomen'],
    [
      'Deite de costas com os joelhos dobrados e as mãos atrás da cabeça.',
      'Suba girando o tronco, levando o ombro em direção ao joelho oposto.',
      'Desça devagar e alterne os lados.',
    ],
  ],
  [
    'abdominal-bicicleta', 'Abdominal bicicleta', 'Peso do corpo',
    ['abdomen', 'obliquos'], [],
    [
      'Deite de costas com as mãos atrás da cabeça e as pernas no ar.',
      'Leve um cotovelo em direção ao joelho oposto, estendendo a outra perna.',
      'Alterne os lados com controle.',
    ],
  ],
  [
    'abdominal-canivete', 'Abdominal canivete', 'Peso do corpo',
    ['abdomen'], [],
    [
      'Deite de costas com braços e pernas esticados.',
      'Suba tronco e pernas ao mesmo tempo, aproximando as mãos dos pés.',
      'Desça devagar.',
    ],
  ],
  [
    'abdominal-declinado', 'Abdominal no banco declinado', 'Banco',
    ['abdomen'], [],
    [
      'Prenda as pernas no apoio e deixe as mãos atrás da cabeça.',
      'Suba o tronco contraindo o abdômen.',
      'Desça devagar.',
    ],
  ],
  [
    'abdominal-maquina', 'Abdominal na máquina', 'Máquina',
    ['abdomen'], [],
    [
      'Sente e segure as pegadas na altura do peito.',
      'Dobre o tronco à frente contraindo o abdômen.',
      'Volte devagar.',
    ],
  ],
  [
    'abdominal-polia', 'Abdominal na polia', 'Polia',
    ['abdomen'], ['obliquos'],
    [
      'Ajoelhe diante da polia alta e segure a corda ao lado da cabeça.',
      'Dobre o tronco em direção ao chão contraindo o abdômen.',
      'Volte devagar.',
    ],
  ],
  [
    'elevacao-pernas-deitado', 'Elevação de pernas deitado', 'Peso do corpo',
    ['abdomen'], [],
    [
      'Deite de costas com as pernas esticadas e as mãos no chão.',
      'Suba as pernas até ficarem na vertical.',
      'Desça devagar, sem arquear a lombar.',
    ],
  ],
  [
    'elevacao-pernas-barra', 'Elevação de pernas na barra', 'Peso do corpo',
    ['abdomen'], ['obliquos', 'antebracos'],
    [
      'Fique pendurado na barra com os braços estendidos.',
      'Suba as pernas até ficarem paralelas ao chão.',
      'Desça devagar, sem balançar.',
    ],
  ],
  [
    'inseto-morto', 'Inseto morto (dead bug)', 'Peso do corpo',
    ['abdomen'], ['obliquos'],
    [
      'Deite de costas com os braços para cima e os joelhos dobrados no ar.',
      'Estenda um braço para trás e a perna oposta, sem arquear a lombar.',
      'Volte e troque de lado.',
    ],
  ],
  [
    'toque-calcanhar', 'Toque no calcanhar', 'Peso do corpo',
    ['obliquos'], ['abdomen'],
    [
      'Deite de costas com os joelhos dobrados e os ombros fora do chão.',
      'Incline o tronco para o lado até tocar o calcanhar.',
      'Volte e alterne os lados.',
    ],
  ],
  [
    'russian-twist', 'Russian twist', 'Anilha',
    ['obliquos'], ['abdomen'],
    [
      'Sente com o tronco inclinado para trás e segure a anilha à frente.',
      'Gire o tronco para um lado.',
      'Passe pelo centro e gire para o outro lado.',
    ],
  ],
  [
    'prancha', 'Prancha (repetições = segundos ÷ 10)', 'Peso do corpo',
    ['abdomen'], ['obliquos', 'lombar'],
    [
      'Apoie os antebraços e a ponta dos pés no chão.',
      'Mantenha o corpo reto da cabeça aos pés, com o abdômen firme.',
      'Segure pelo tempo planejado, respirando normalmente.',
    ],
  ],
  [
    'prancha-lateral', 'Prancha lateral', 'Peso do corpo',
    ['obliquos'], ['abdomen'],
    [
      'Deite de lado e apoie o antebraço no chão, embaixo do ombro.',
      'Suba o quadril até o corpo ficar reto.',
      'Segure pelo tempo planejado e depois troque de lado.',
    ],
  ],
  [
    'escalador', 'Escalador (mountain climber)', 'Peso do corpo',
    ['abdomen'], ['quadriceps', 'ombros'],
    [
      'Fique na posição de flexão, com os braços estendidos.',
      'Traga um joelho em direção ao peito.',
      'Volte e troque de perna em ritmo constante.',
    ],
  ],
  [
    'rotacao-polia', 'Rotação na polia (lenhador)', 'Polia',
    ['obliquos'], ['abdomen', 'ombros'],
    [
      'Fique de lado para a polia alta e segure com as duas mãos.',
      'Puxe em diagonal até o lado oposto, girando o tronco.',
      'Volte devagar e depois troque de lado.',
    ],
  ],
  [
    'pallof-press', 'Pallof press', 'Polia',
    ['obliquos', 'abdomen'], [],
    [
      'Fique de lado para a polia e segure a pegada junto ao peito.',
      'Estenda os braços à frente sem deixar o tronco girar.',
      'Volte devagar e depois troque de lado.',
    ],
  ],
  [
    'flexao-lateral', 'Flexão lateral com halter', 'Halteres',
    ['obliquos'], ['lombar'],
    [
      'De pé, segure um halter em uma das mãos e apoie a outra atrás da cabeça.',
      'Incline o tronco para o lado do halter.',
      'Volte à posição reta contraindo o lado oposto e depois troque.',
    ],
  ],
];

export const EXERCICIOS_CATALOGO: Exercicio[] = LINHAS.map(([id, nome, equipamento, agonistas, sinergistas, instrucoes]) => ({
  id,
  nome,
  equipamento,
  envolvimentos: [
    ...agonistas.map((musculoId) => ({ musculoId, papel: 'primario' as const })),
    ...sinergistas.map((musculoId) => ({ musculoId, papel: 'secundario' as const })),
  ],
  instrucoes,
}));
