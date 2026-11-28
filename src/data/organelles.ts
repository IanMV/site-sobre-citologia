import type { CellMeta, CellType, OrganelleData, OrganelleId } from '@/types/cytology';

export const CELL_METADATA: Record<CellType, CellMeta> = {
  animal: {
    id: 'animal',
    name: 'Célula Animal',
    shortName: 'Animal',
    domain: 'Eucarionte',
    description:
      'Célula eucariótica com núcleo delimitado por membrana, centríolos e lisossomos abundantes, sem parede celular nem cloroplastos.',
    accentColor: '#38bdf8',
    defaultCamera: {
      position: [0, 3.6, 8.2],
      target: [0, 0, 0],
    },
  },
  plant: {
    id: 'plant',
    name: 'Célula Vegetal',
    shortName: 'Vegetal',
    domain: 'Eucarionte',
    description:
      'Célula eucariótica revestida por parede celular rígida de celulose, dotada de grande vacúolo central e cloroplastos fotossintetizantes.',
    accentColor: '#4ade80',
    defaultCamera: {
      position: [0, 3.8, 8.8],
      target: [0, 0, 0],
    },
  },
  prokaryote: {
    id: 'prokaryote',
    name: 'Célula Procarionte',
    shortName: 'Procarionte',
    domain: 'Procarionte (Bactéria)',
    description:
      'Célula de organização mais simples, sem núcleo verdadeiro nem organelas membranosas. Possui nucleoide, plasmídeos, ribossomos e flagelo.',
    accentColor: '#f59e0b',
    defaultCamera: {
      position: [0.5, 3.2, 8.2],
      target: [0, 0, 0],
    },
  },
};

export const ORGANELLES: Record<OrganelleId, OrganelleData> = {
  nucleo: {
    id: 'nucleo',
    name: 'Núcleo',
    subtitle: 'Centro de comando genético da célula',
    color: '#8b5cf6',
    summary:
      'Principal organela das células eucarióticas, responsável por armazenar o DNA e coordenar a expressão gênica e a divisão celular.',
    keyFunctions: [
      'Armazenamento e proteção do DNA',
      'Regulação da atividade genética e do ciclo celular',
      'Síntese de RNA ribossômico (rRNA) no nucléolo',
    ],
    presentIn: ['animal', 'plant'],
    paragraphs: [
      'O núcleo é a principal organela da célula eucariótica, armazenando o DNA, que contém as informações genéticas necessárias para regular as funções e a reprodução celulares.',
      'Envolvido pela membrana nuclear (carioteca ou envoltório nuclear), ele controla a passagem de moléculas entre o núcleo e o citoplasma por meio de poros nucleares.',
      'Dentro do núcleo encontramos o nucléolo, onde ocorre a síntese de RNA ribossômico (rRNA), essencial para a formação de ribossomos. O núcleo é, portanto, fundamental para a regulação da atividade genética e do ciclo celular.',
    ],
    glossaryLinks: [
      { term: 'DNA', url: 'https://www.todamateria.com.br/dna/' },
      { term: 'RNA', url: 'https://www.todamateria.com.br/rna/' },
    ],
    cameraTargets: {
      animal: { position: [0.4, 1.8, 3.9], target: [0, 0.15, 0] },
      plant: { position: [-1.4, 1.8, 3.8], target: [-1.35, 0.45, -0.35] },
    },
  },
  mitocondria: {
    id: 'mitocondria',
    name: 'Mitocôndria',
    subtitle: 'Usina energética da célula (síntese de ATP)',
    color: '#f97316',
    summary:
      'Organela de membrana dupla com cristas internas, responsável pela respiração celular e produção da maior parte da energia (ATP).',
    keyFunctions: [
      'Respiração celular aeróbica',
      'Produção de ATP (energia celular)',
      'Possui DNA próprio e divide-se por fissão binária',
    ],
    presentIn: ['animal', 'plant'],
    paragraphs: [
      'As mitocôndrias são organelas encontradas em grande quantidade em células com alta atividade metabólica — normalmente observam-se centenas de mitocôndrias em uma única célula.',
      'São compostas por membrana dupla: uma externa e uma interna que apresenta muitas dobras, chamadas cristas mitocondriais. Dentro da membrana interna há a matriz mitocondrial, rica em enzimas da respiração celular, proteínas, ribossomos e material genético próprio (DNA e RNA).',
      'Sua principal função é realizar a respiração celular, processo pelo qual as células convertem nutrientes, como a glicose, em energia utilizável na forma de ATP (Trifosfato de Adenosina).',
    ],
    youtubeIds: ['4E1KqmskoAM'],
    details: [
      {
        title: 'Quais os tipos de respiração celular?',
        paragraphs: [
          'Processo Aeróbico: converte nutrientes (especialmente glicose) em energia na presença de oxigênio. É o método mais eficiente de produção de ATP, gerando uma quantidade significativa de energia.',
          'Processo Anaeróbico: ocorre com baixa ou nenhuma presença de oxigênio. É menos eficiente que a respiração aeróbica, utilizando outras substâncias (como nitratos, sulfatos ou compostos de carbono) nas reações químicas.',
          'Curiosidade: as mitocôndrias são capazes de se fundir e de se dividir por fissão binária, assim como organismos procariontes.',
        ],
        youtubeId: '7_fcQbiG4Ho',
      },
    ],
    glossaryLinks: [
      { term: 'DNA', url: 'https://www.todamateria.com.br/dna/' },
      { term: 'RNA', url: 'https://www.todamateria.com.br/rna/' },
    ],
    cameraTargets: {
      animal: { position: [2.8, 1.5, 3.2], target: [1.65, -0.25, 0.7] },
      plant: { position: [-2.6, 1.4, 3.6], target: [-1.45, -0.75, 0.9] },
    },
  },
  rer: {
    id: 'rer',
    name: 'Retículo Endoplasmático Rugoso',
    shortName: 'RER',
    subtitle: 'Síntese e processamento de proteínas',
    color: '#06b6d4',
    summary:
      'Rede de bolsas membranosas revestidas por ribossomos, ligada ao envelope nuclear, dedicada à síntese e transporte de proteínas.',
    keyFunctions: [
      'Síntese de proteínas para membrana, organelas ou exportação',
      'Modificação inicial de proteínas recém-sintetizadas',
      'Envio de vesículas ao Aparelho de Golgi',
    ],
    presentIn: ['animal', 'plant'],
    paragraphs: [
      'O retículo endoplasmático rugoso (RER) é uma organela responsável pela síntese e transporte de proteínas. Sua superfície é coberta por ribossomos, o que lhe confere uma aparência rugosa — daí seu nome.',
      'Esses ribossomos produzem proteínas geralmente destinadas à membrana celular, a outras organelas ou à exportação para fora da célula.',
      'Após a síntese, as proteínas são modificadas dentro do RER e transportadas em vesículas para o Complexo de Golgi, onde são processadas e enviadas ao destino final. É abundante em células secretoras, como as do pâncreas e células imunológicas.',
    ],
    cameraTargets: {
      animal: { position: [-2.1, 1.8, 3.6], target: [-1.05, 0.25, 0.45] },
      plant: { position: [-2.8, 1.9, 3.2], target: [-1.75, 0.5, 0.45] },
    },
  },
  rel: {
    id: 'rel',
    name: 'Retículo Endoplasmático Liso',
    shortName: 'REL',
    subtitle: 'Síntese de lipídios e desintoxicação',
    color: '#14b8a6',
    summary:
      'Rede tubular sem ribossomos responsável pela síntese de lipídios, armazenamento de íons cálcio e desintoxicação celular.',
    keyFunctions: [
      'Síntese de lipídios (fosfolipídios, colesterol e esteroides)',
      'Desintoxicação de drogas e substâncias químicas',
      'Armazenamento de íons cálcio (essencial na contração muscular)',
    ],
    presentIn: ['animal', 'plant'],
    paragraphs: [
      'O retículo endoplasmático liso (REL) é caracterizado pela ausência de ribossomos em sua superfície, o que lhe confere um aspecto tubular e liso.',
      'Suas funções incluem a síntese de lipídios (como fosfolipídios e colesterol), o metabolismo de carboidratos, a desintoxicação de substâncias tóxicas e o armazenamento de íons de cálcio, essencial para processos como a contração muscular.',
      'O REL é especialmente abundante em células que produzem hormônios esteroides (glândulas suprarrenais) e nas células do fígado, onde atua na neutralização de medicamentos e toxinas.',
    ],
    glossaryLinks: [
      {
        term: 'Lipídios',
        url: 'https://www.todamateria.com.br/o-que-sao-lipidios-funcoes-e-tipos/',
      },
    ],
    cameraTargets: {
      animal: { position: [-2.8, 1.2, 2.9], target: [-1.7, -0.35, 0.9] },
      plant: { position: [-2.9, 1.2, 2.8], target: [-1.85, -0.15, 0.95] },
    },
  },
  golgi: {
    id: 'golgi',
    name: 'Aparelho de Golgi',
    shortName: 'Golgi',
    subtitle: 'Empacotamento, triagem e secreção',
    color: '#eab308',
    summary:
      'Conjunto de cisternas achatadas empilhadas que modifica, empacota e direciona proteínas e lipídios em vesículas.',
    keyFunctions: [
      'Modificação e maturação de proteínas vindas do RER',
      'Empacotamento e exportação em vesículas secretoras',
      'Formação dos lisossomos primários',
    ],
    presentIn: ['animal', 'plant'],
    paragraphs: [
      'O Aparelho de Golgi (ou Complexo Golgiense) é composto por discos achatados empilhados, formando bolsas membranosas chamadas cisternas.',
      'Suas principais funções são modificar, armazenar e exportar proteínas sintetizadas no RER. Além disso, o aparelho de Golgi produz vesículas que brotam e se soltam, originando os lisossomos primários.',
      'No momento em que esses lisossomos primários se fundem aos endossomos, formam vacúolos digestivos responsáveis pela reciclagem de componentes celulares.',
    ],
    youtubeIds: ['RywZgWUSWEM'],
    cameraTargets: {
      animal: { position: [1.5, 1.5, 4.1], target: [0.65, -0.65, 1.35] },
      plant: { position: [0.4, 1.4, 4.4], target: [-0.25, -0.85, 1.45] },
    },
  },
  lisossomos: {
    id: 'lisossomos',
    name: 'Lisossomos',
    subtitle: 'Sistema de digestão intracelular',
    color: '#ec4899',
    summary:
      'Vesículas ácidas repletas de enzimas digestivas que degradam nutrientes, invasores e organelas desgastadas.',
    keyFunctions: [
      'Digestão de lipídios, proteínas, carboidratos e ácidos nucleicos',
      'Reciclagem de organelas antigas (autofagia)',
      'Defesa celular contra partículas invasoras',
    ],
    presentIn: ['animal'],
    paragraphs: [
      'Os lisossomos são vesículas envolvidas por bicamada lipídica cujo interior ácido concentra enzimas digestivas capazes de quebrar lipídios, carboidratos, proteínas, DNA, RNA e organelas em mau funcionamento.',
      'As moléculas a serem digeridas são englobadas por endocitose em vesículas chamadas endossomos. Ao se fundirem com os lisossomos primários, são quebradas em unidades menores (como aminoácidos e ácidos graxos) reaproveitadas no citoplasma.',
    ],
    youtubeIds: ['6PEwEM3pSZA'],
    details: [
      {
        title: 'O que é endocitose?',
        paragraphs: [
          'Endocitose é o processo pelo qual células eucariontes trazem substâncias para o seu interior por meio da invaginação da membrana plasmática.',
          'Em seres unicelulares (como protozoários), é a principal forma de nutrição. Em humanos e outros organismos multicelulares, tem papel essencial na defesa — como os glóbulos brancos capturando agentes invasores.',
        ],
      },
    ],
    glossaryLinks: [
      { term: 'Proteínas', url: 'https://www.todamateria.com.br/proteinas/' },
      {
        term: 'Lipídios',
        url: 'https://www.todamateria.com.br/o-que-sao-lipidios-funcoes-e-tipos/',
      },
    ],
    cameraTargets: {
      animal: { position: [-1.4, 1.2, 4.1], target: [-0.9, -0.85, 1.35] },
    },
  },
  peroxissomos: {
    id: 'peroxissomos',
    name: 'Peroxissomos',
    subtitle: 'Oxidação e proteção contra toxinas',
    color: '#a855f7',
    summary:
      'Vesículas esféricas com enzimas oxidativas que neutralizam o peróxido de hidrogênio e degradam ácidos graxos longos.',
    keyFunctions: [
      'Decomposição do peróxido de hidrogênio (H₂O₂) em água e O₂',
      'Desintoxicação de álcool e medicamentos (fígado e rins)',
      'Degradação de ácidos graxos de cadeia longa',
    ],
    presentIn: ['animal', 'plant'],
    paragraphs: [
      'Os peroxissomos são vesículas esféricas revestidas por membrana onde ocorrem reações de oxidação essenciais para desintoxicar as células, especialmente no fígado e nos rins.',
      'Possuem enzimas (como a catalase) que convertem o peróxido de hidrogênio — subproduto tóxico do metabolismo — em água e oxigênio, protegendo a célula de danos oxidativos, além de degradar ácidos graxos de cadeia longa.',
      'Em sementes vegetais existem peroxissomos especializados chamados glioxissomos, que convertem ácidos graxos em açúcares para sustentar a plântula até o início da fotossíntese.',
    ],
    glossaryLinks: [
      {
        term: 'Ácidos biliares',
        url: 'https://mellislab.com.br/manual-de-exames/acidos-biliares',
      },
    ],
    cameraTargets: {
      animal: { position: [2.4, 1.9, 2.9], target: [1.45, 0.75, 0.8] },
      plant: { position: [1.9, 1.8, 3.6], target: [0.85, 0.85, 1.25] },
    },
  },
  ribossomos: {
    id: 'ribossomos',
    name: 'Ribossomos',
    subtitle: 'Fábricas universais de proteínas',
    color: '#fb7185',
    summary:
      'Estruturas não membranosas compostas por RNA e proteínas, presentes em todas as células (eucariontes e procariontes).',
    keyFunctions: [
      'Tradução do RNA mensageiro (mRNA) em proteínas',
      'Presentes tanto livres no citosol quanto aderidos ao RER',
      'Única organela presente nas células procariontes',
    ],
    presentIn: ['animal', 'plant', 'prokaryote'],
    paragraphs: [
      'São as estruturas mais abundantes nas células e estão presentes tanto em procariontes quanto em eucariontes. São responsáveis pela síntese de proteínas.',
      'Formados por duas subunidades (uma maior e uma menor) constituídas por moléculas de RNA ribossômico e proteínas, os ribossomos não possuem membrana envoltória.',
    ],
    youtubeIds: ['lT9GD4--NZc'],
    glossaryLinks: [
      { term: 'Proteínas', url: 'https://www.todamateria.com.br/proteinas/' },
      { term: 'RNA', url: 'https://www.todamateria.com.br/rna/' },
    ],
    cameraTargets: {
      animal: { position: [0.2, 2.3, 4.4], target: [0.1, 0.3, 0.8] },
      plant: { position: [-0.8, 2.2, 4.5], target: [-0.7, 0.1, 0.8] },
      prokaryote: { position: [1.8, 1.6, 4.2], target: [0.8, 0.1, 0.4] },
    },
  },
  citoplasma: {
    id: 'citoplasma',
    name: 'Citoplasma',
    subtitle: 'Meio interno e palco das reações metabólicas',
    color: '#0ea5e9',
    summary:
      'Região entre a membrana plasmática e o núcleo preenchida pelo citosol gelatinoso, onde ficam mergulhadas as organelas.',
    keyFunctions: [
      'Sustentação e movimentação das organelas',
      'Meio de transporte de íons e nutrientes',
      'Local de vias metabólicas essenciais, como a glicólise',
    ],
    presentIn: ['animal', 'plant', 'prokaryote'],
    paragraphs: [
      'O citoplasma é a região interna da célula delimitada pela membrana plasmática, onde estão localizadas as organelas celulares. É preenchido por uma substância gelatinosa chamada citosol (hialoplasma), composta por água, sais, proteínas e nutrientes.',
      'Serve como meio de transporte de substâncias e é o local onde ocorrem reações metabólicas vitais, como a glicólise. Também contribui para a manutenção da forma celular e para a interação entre as organelas.',
    ],
    glossaryLinks: [
      { term: 'Hialoplasma / Citosol', url: 'https://www.todamateria.com.br/hialoplasma/' },
    ],
    cameraTargets: {
      animal: { position: [0, 3.6, 7.2], target: [0, -0.3, 0] },
      plant: { position: [0, 3.8, 7.6], target: [0, -0.3, 0] },
      prokaryote: { position: [0, 3.0, 6.8], target: [0, 0, 0] },
    },
  },
  'membrana-plasmatica': {
    id: 'membrana-plasmatica',
    name: 'Membrana Plasmática',
    subtitle: 'Fronteira seletiva que mantém a homeostase',
    color: '#38bdf8',
    summary:
      'Bicamada lipídica com proteínas embutidas que envolve todas as células e controla o que entra e sai.',
    keyFunctions: [
      'Permeabilidade seletiva (controle de entrada e saída)',
      'Manutenção da homeostase interna',
      'Comunicação e reconhecimento celular via proteínas de membrana',
    ],
    presentIn: ['animal', 'plant', 'prokaryote'],
    paragraphs: [
      'A membrana plasmática envolve todas as células e regula o que entra e sai delas. Composta por uma bicamada lipídica com proteínas embutidas (modelo do mosaico fluido), essa estrutura semipermeável mantém o ambiente interno estável (homeostase).',
      'Além de permitir a entrada de nutrientes e a eliminação de resíduos, suas proteínas desempenham funções cruciais de sinalização, transporte ativo e comunicação entre células.',
    ],
    glossaryLinks: [
      { term: 'Homeostase', url: 'https://www.todamateria.com.br/homeostase/' },
    ],
    cameraTargets: {
      animal: { position: [0, 3.6, 8.2], target: [0, 0, 0] },
      plant: { position: [0, 3.8, 8.6], target: [0, 0, 0] },
      prokaryote: { position: [0.5, 3.2, 8.0], target: [0, 0, 0] },
    },
  },
  centriolos: {
    id: 'centriolos',
    name: 'Centríolos',
    subtitle: 'Organizadores do fuso mitótico e cílios',
    color: '#facc15',
    summary:
      'Estruturas cilíndricas de microtúbulos presentes em células animais que organizam o fuso na divisão celular e originam cílios e flagelos.',
    keyFunctions: [
      'Organização do fuso mitótico na mitose e meiose',
      'Separação correta dos cromossomos durante a divisão',
      'Formação de cílios e flagelos para locomoção',
    ],
    presentIn: ['animal'],
    paragraphs: [
      'Os centríolos são pequenas estruturas cilíndricas formadas por microtúbulos, encontradas nas células animais próximas ao núcleo, dentro do centrossomo.',
      'Desempenham papel fundamental na divisão celular, organizando o fuso mitótico que separa os cromossomos durante a mitose e a meiose, além de participar na formação de cílios e flagelos.',
      'Muitas células vegetais não possuem centríolos, utilizando outras estruturas como o Centro Organizador de Microtúbulos (MTOC) e a placa celular para concluir a divisão.',
    ],
    youtubeIds: ['OrghYcncKMw'],
    details: [
      {
        title: 'O que são a Placa Celular e o MTOC?',
        paragraphs: [
          'Placa Celular: estrutura formada nas células vegetais durante a mitose por vesículas ricas em pectina, celulose e hemicelulose, separando os citoplasmas e originando a nova parede celular.',
          'MTOC (Centro Organizador de Microtúbulos): região responsável por nuclear e organizar os microtúbulos do citoesqueleto e do fuso mitótico.',
        ],
      },
    ],
    cameraTargets: {
      animal: { position: [1.6, 2.1, 3.1], target: [0.95, 0.95, 0.35] },
    },
  },
  vacuolos: {
    id: 'vacuolos',
    name: 'Vacúolos',
    subtitle: 'Armazenamento, regulação hídrica e turgor',
    color: '#22d3ee',
    summary:
      'Bolsas membranosas de armazenamento. Nas células vegetais, o grande vacúolo central mantém a pressão de turgor.',
    keyFunctions: [
      'Armazenamento de água, íons, nutrientes e resíduos',
      'Manutenção da pressão de turgor e sustentação em plantas',
      'Vacúolos digestivos ou contráteis menores em animais/protozoários',
    ],
    presentIn: ['animal', 'plant'],
    paragraphs: [
      'Os vacúolos são altamente desenvolvidos em células vegetais, formando uma grande vesícula central que armazena água, íons, nutrientes, pigmentos e substâncias de defesa contra herbívoros.',
      'Em células animais os vacúolos são menores e temporários (como vacúolos digestivos formados durante a ação dos lisossomos). Em alguns protozoários existem vacúolos contráteis que regulam o equilíbrio osmótico.',
      'Nas plantas, o vacúolo central mantém a pressão de turgor, essencial para a rigidez de folhas e caules, podendo também auxiliar na digestão de moléculas.',
    ],
    details: [
      {
        title: 'O que são vesículas?',
        paragraphs: [
          'Vesículas são pequenas estruturas membranosas presentes em células eucarióticas que transportam substâncias dentro e fora da célula, fundindo-se facilmente com outras membranas lipídicas.',
        ],
      },
      {
        title: 'O que é a Pressão de Turgor?',
        paragraphs: [
          'É a força exercida pela água acumulada dentro do vacúolo central contra a parede celular vegetal. Quando a célula absorve água por osmose, torna-se túrgida, mantendo folhas e caules firmes.',
          'Em condições de seca, a perda de água reduz a pressão de turgor e a planta murcha visivelmente.',
        ],
      },
    ],
    cameraTargets: {
      animal: { position: [-2.1, 1.8, 3.0], target: [-1.4, 0.85, 0.35] },
      plant: { position: [2.3, 2.0, 4.2], target: [0.95, 0.1, -0.15] },
    },
  },
  cloroplasto: {
    id: 'cloroplasto',
    name: 'Cloroplasto',
    subtitle: 'Conversão de luz solar em energia química',
    color: '#22c55e',
    summary:
      'Organela exclusiva de células vegetais e algas, rica em clorofila e responsável pela fotossíntese.',
    keyFunctions: [
      'Fotossíntese: conversão de luz solar em glicose',
      'Contém clorofila nas membranas internas (tilacoides)',
      'Possui DNA próprio (teoria endossimbiótica)',
    ],
    presentIn: ['plant'],
    paragraphs: [
      'Presentes apenas em células vegetais e em algumas algas, os cloroplastos são responsáveis pela fotossíntese, processo que converte energia luminosa em energia química armazenada em moléculas de glicose.',
      'Contêm o pigmento clorofila, que dá às plantas sua cor verde e capta a luz solar. Assim como as mitocôndrias, os cloroplastos possuem DNA próprio e são formados por pilhas de membranas internas chamadas tilacoides (organizados em grana), onde ocorrem as reações luminosas da fotossíntese.',
    ],
    cameraTargets: {
      plant: { position: [2.8, 1.5, 3.8], target: [1.55, -0.65, 1.1] },
    },
  },
  'parede-celular': {
    id: 'parede-celular',
    name: 'Parede Celular',
    subtitle: 'Armadura rígida de proteção e sustentação',
    color: '#16a34a',
    summary:
      'Camada rígida externa à membrana plasmática presente em plantas (celulose), fungos e bactérias.',
    keyFunctions: [
      'Suporte mecânico e manutenção da forma celular',
      'Proteção contra choques osmóticos e mecânicos',
      'Regulação complementar da entrada e saída de água',
    ],
    presentIn: ['plant', 'prokaryote'],
    paragraphs: [
      'Presente em células vegetais, fungos e na maioria das bactérias, a parede celular é uma estrutura rígida que envolve externamente a membrana plasmática, oferecendo proteção e sustentação mecânica.',
      'Nas plantas, é composta principalmente por celulose — um polissacarídeo resistente que permite suportar a pressão de turgor sem que a célula se rompa. Nas bactérias, é formada principalmente por peptideoglicano.',
    ],
    cameraTargets: {
      plant: { position: [0, 3.9, 9.0], target: [0, 0, 0] },
      prokaryote: { position: [0.5, 3.3, 8.4], target: [0, 0, 0] },
    },
  },
  nucleoide: {
    id: 'nucleoide',
    name: 'Nucleoide',
    subtitle: 'Região do DNA circular sem carioteca',
    color: '#f59e0b',
    summary:
      'Região do citoplasma procarionte onde o cromossomo bacteriano (DNA circular) fica concentrado, sem membrana nuclear.',
    keyFunctions: [
      'Abriga o material genético principal (DNA circular)',
      'Acesso direto aos ribossomos para transcrição e tradução rápidas',
      'Permite reprodução assexuada acelerada (fissão binária)',
    ],
    presentIn: ['prokaryote'],
    paragraphs: [
      'Diferente das células eucariontes, as células procariontes não possuem carioteca (membrana nuclear). Seu material genético consiste em uma molécula de DNA circular dispersa no citoplasma, concentrada em uma região chamada nucleoide.',
      'Essa organização simples permite que a replicação do DNA e a síntese de proteínas ocorram de forma simultânea e extremamente rápida.',
    ],
    cameraTargets: {
      prokaryote: { position: [0, 1.8, 4.0], target: [-0.2, 0.1, 0] },
    },
  },
  plasmideos: {
    id: 'plasmideos',
    name: 'Plasmídeos',
    subtitle: 'Anéis extras de DNA e resistência bacteriana',
    color: '#fb923c',
    summary:
      'Pequenas moléculas circulares extras de DNA que conferem vantagens adaptativas, como resistência a antibióticos.',
    keyFunctions: [
      'Carregam genes acessórios, como resistência a antibióticos',
      'Podem ser trocados entre bactérias (conjugação)',
      'Amplamente utilizados em biotecnologia e engenharia genética',
    ],
    presentIn: ['prokaryote'],
    paragraphs: [
      'Plasmídeos são pequenas moléculas circulares de DNA independentes do nucleoide, presentes em células procariontes.',
      'Embora contenham menos material genético que o nucleoide, carregam genes importantes que concedem vantagens adaptativas e resistência à célula. As mutações ocorrem ao acaso no DNA ou RNA — o papel do plasmídeo é replicar e compartilhar esses genes úteis.',
    ],
    cameraTargets: {
      prokaryote: { position: [2.2, 1.5, 3.4], target: [1.3, 0.25, 0.35] },
    },
  },
  flagelo: {
    id: 'flagelo',
    name: 'Flagelo Bacteriano',
    subtitle: 'Propulsor rotativo para locomoção',
    color: '#34d399',
    summary:
      'Filamento proteico helicoidal que gira como uma hélice para impulsionar a bactéria em meios líquidos.',
    keyFunctions: [
      'Locomoção celular em ambientes aquosos',
      'Movimento orientado a nutrientes (quimiotaxia)',
      'Ancorado diretamente à membrana e parede celular',
    ],
    presentIn: ['prokaryote'],
    paragraphs: [
      'Muitas bactérias possuem um ou mais flagelos — estruturas filamentosas longas ancoradas na membrana plasmática e na parede celular que giram como um rotor microscópico.',
      'Esse movimento permite que a célula procarionte nade em direção a fontes de nutrientes ou se afaste de substâncias nocivas, processo conhecido como quimiotaxia.',
    ],
    cameraTargets: {
      prokaryote: { position: [4.2, 1.8, 4.4], target: [2.9, 0, 0] },
    },
  },
};

export const ORGANELLE_LIST: OrganelleData[] = Object.values(ORGANELLES);

export function getOrganellesByCell(cellType: CellType): OrganelleData[] {
  return ORGANELLE_LIST.filter((org) => org.presentIn.includes(cellType));
}
