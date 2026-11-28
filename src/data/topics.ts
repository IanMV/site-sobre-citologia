export interface ComparisonRow {
  feature: string;
  eukaryote: string;
  prokaryote: string;
}

export const EUKARYOTE_VS_PROKARYOTE = {
  intro:
    'Ambos os tipos de células são fundamentais para a vida na Terra. Enquanto as células eucariontes permitem a complexidade dos organismos multicelulares, as células procariontes são essenciais para processos ecológicos e aplicações biotecnológicas.',
  eukaryotes: {
    title: 'Células Eucariontes',
    badge: 'Com núcleo verdadeiro',
    paragraphs: [
      'As células eucariontes são mais complexas quando comparadas às procariontes. O principal critério de diferenciação é a presença de um núcleo verdadeiro, no qual o material genético é envolvido por uma membrana nuclear (carioteca). Nessas células, não há plasmídeos.',
      'Além do núcleo, destacam-se por possuir diversos compartimentos distintos separados por membranas — as organelas celulares. Também possuem citoesqueleto, realizando endocitose e exocitose. Estão presentes em protozoários, algas, fungos, plantas e animais.',
    ],
  },
  prokaryotes: {
    title: 'Células Procariontes',
    badge: 'Sem carioteca',
    paragraphs: [
      'As células procariontes possuem estrutura mais simples: o material genético (DNA circular) não é envolvido por membrana e concentra-se em uma região do citoplasma chamada nucleoide.',
      'Contam com plasmídeos — pequenos anéis extras de DNA que conferem resistência e vantagens adaptativas. A única organela celular que possuem são os ribossomos, e a respiração celular ocorre na membrana plasmática, não em mitocôndrias.',
      'A reprodução dos seres unicelulares procariontes é assexuada (fissão binária). Não realizam endocitose, absorvendo nutrientes por difusão e transporte ativo.',
    ],
  },
  comparisonTable: [
    {
      feature: 'Núcleo (Carioteca)',
      eukaryote: 'Presente (material genético protegido por membrana nuclear)',
      prokaryote: 'Ausente (DNA disperso na região do nucleoide)',
    },
    {
      feature: 'Formato do DNA',
      eukaryote: 'Linear, associado a proteínas histonas (cromossomos)',
      prokaryote: 'Circular, sem histonas + presença de plasmídeos',
    },
    {
      feature: 'Organelas Membranosas',
      eukaryote: 'Presentes (mitocôndrias, retículos, Golgi, lisossomos, etc.)',
      prokaryote: 'Ausentes (possuem apenas ribossomos)',
    },
    {
      feature: 'Transporte por Endocitose',
      eukaryote: 'Presente (graças ao citoesqueleto desenvolvido)',
      prokaryote: 'Ausente (utilizam difusão e transporte ativo)',
    },
    {
      feature: 'Representantes',
      eukaryote: 'Animais, plantas, fungos, algas e protozoários',
      prokaryote: 'Bactérias e arqueas',
    },
  ] satisfies ComparisonRow[],
};

export interface DivisionPhase {
  step: number;
  title: string;
  summary: string;
  description: string;
}

export const CELL_DIVISION = {
  intro:
    'A divisão celular é o processo pelo qual uma célula se divide para formar novas células. Existem dois tipos principais: a mitose, que gera duas células idênticas para crescimento e reparação, e a meiose, que produz células com metade dos cromossomos, essencial para a reprodução sexuada e a variabilidade genética.',
  interphaseIntro:
    'A divisão celular é apenas uma parte do ciclo celular. A interfase representa cerca de 95% do ciclo e prepara a célula para se dividir — duplicando o DNA, sintetizando proteínas e multiplicando centríolos e organelas.',
  interphasePhases: [
    {
      id: 'g1',
      label: 'Fase G1',
      subtitle: 'Crescimento inicial',
      description:
        'A célula aumenta de tamanho devido à formação de novas organelas, intensa síntese de proteínas e produção de RNA.',
    },
    {
      id: 's',
      label: 'Fase S',
      subtitle: 'Síntese de DNA',
      description:
        'Ocorre a duplicação do DNA (replicação semiconservativa), garantindo que cada célula-filha receba uma cópia completa do genoma.',
    },
    {
      id: 'g2',
      label: 'Fase G2',
      subtitle: 'Checagem final',
      description:
        'Situada entre a replicação do DNA e o início da mitose. A célula verifica se o DNA foi replicado corretamente e conclui os preparativos para a divisão.',
    },
  ],
  mitosis: {
    title: 'Mitose',
    badge: '1 célula (2n) → 2 células idênticas (2n)',
    description:
      'Na mitose, uma célula-mãe (haploide ou diploide) gera duas células-filhas geneticamente idênticas. É fundamental para o crescimento, reparação de tecidos e reprodução assexuada em eucariotos.',
    phases: [
      {
        step: 1,
        title: 'Prófase',
        summary: 'Condensação dos cromossomos e formação do fuso',
        description:
          'Os cromossomos se condensam e tornam-se visíveis. O nucléolo e a carioteca se desintegram enquanto os centríolos migram para polos opostos da célula, organizando as fibras do fuso mitótico.',
      },
      {
        step: 2,
        title: 'Metáfase',
        summary: 'Alinhamento na placa equatorial',
        description:
          'Os cromossomos atingem o grau máximo de condensação e alinham-se no plano equatorial da célula, formando a placa equatorial. As fibras do fuso ligam-se aos centrômeros preparando a separação.',
      },
      {
        step: 3,
        title: 'Anáfase',
        summary: 'Separação das cromátides-irmãs',
        description:
          'Os centrômeros se dividem e o encurtamento das fibras do fuso puxa as cromátides-irmãs para polos opostos. Agora como cromossomos independentes, cada polo recebe uma cópia idêntica do material genético.',
      },
      {
        step: 4,
        title: 'Telófase',
        summary: 'Reconstrução nuclear e citocinese',
        description:
          'As fibras do fuso desaparecem, novas membranas nucleares se formam ao redor de cada conjunto de cromossomos e eles se descondensam. A citocinese divide o citoplasma, concluindo a formação de duas células-filhas.',
      },
    ] satisfies DivisionPhase[],
  },
  meiosis: {
    title: 'Meiose',
    badge: '1 célula (2n) → 4 células haploides (n)',
    description:
      'Na meiose, uma célula-mãe diploide (2n) passa por duas divisões sucessivas (Meiose I e Meiose II), originando quatro células-filhas haploides (n) com metade dos cromossomos. É essencial para a formação de gametas em animais e esporos em plantas, promovendo variabilidade genética.',
    phases: [
      {
        step: 1,
        title: 'Prófase I',
        summary: 'Pareamento homólogo e crossing-over',
        description:
          'Os cromossomos homólogos se emparelham e podem trocar segmentos (crossing-over), gerando variabilidade genética. Nucléolo e carioteca desaparecem e os centríolos migram aos polos. Subdividida em leptóteno, zigóteno, paquíteno, diplóteno e diacinese.',
      },
      {
        step: 2,
        title: 'Metáfase I',
        summary: 'Pares homólogos no plano equatorial',
        description:
          'Os pares de cromossomos homólogos (bivalentes) alinham-se no plano equatorial e os centrômeros conectam-se às fibras do fuso vindas de polos opostos.',
      },
      {
        step: 3,
        title: 'Anáfase I',
        summary: 'Separação dos cromossomos homólogos',
        description:
          'Os pares homólogos se separam e migram de forma independente para polos opostos, combinando aleatoriamente conjuntos maternos e paternos.',
      },
      {
        step: 4,
        title: 'Telófase I',
        summary: 'Formação de dois núcleos haploides',
        description:
          'Formam-se dois núcleos já com metade do número de cromossomos (ainda duplicados em duas cromátides), seguidos da primeira divisão citoplasmática.',
      },
      {
        step: 5,
        title: 'Prófase II',
        summary: 'Recondensação para a segunda divisão',
        description:
          'Os cromossomos voltam a se condensar, os centríolos se duplicam, a membrana nuclear desaparece e um novo fuso acromático é montado.',
      },
      {
        step: 6,
        title: 'Metáfase II',
        summary: 'Alinhamento individual na placa equatorial',
        description:
          'Os cromossomos alinham-se individualmente na região equatorial das duas células formadas na Meiose I.',
      },
      {
        step: 7,
        title: 'Anáfase II',
        summary: 'Separação das cromátides-irmãs',
        description:
          'Após a divisão dos centrômeros, as cromátides-irmãs se separam e deslocam-se para polos opostos da célula.',
      },
      {
        step: 8,
        title: 'Telófase II',
        summary: 'Quatro células-filhas haploides (n)',
        description:
          'Os cromossomos se descondensam ao chegar aos polos, novas cariotecas se formam e a citocinese origina quatro células haploides geneticamente distintas.',
      },
    ] satisfies DivisionPhase[],
  },
};

export interface CellJunctionItem {
  id: string;
  name: string;
  role: string;
  proteins: string;
  cytoskeleton: string;
  tissues: string;
  description: string;
  accentColor: string;
}

export const CELL_JUNCTIONS = {
  intro:
    'Nas células animais, três principais tipos de junções intercelulares conectam células vizinhas, mantendo os tecidos coesos, resistentes e capazes de trocar sinais químicos e elétricos.',
  items: [
    {
      id: 'desmossomos',
      name: 'Desmossomos',
      role: 'Ancoragem de alta resistência mecânica',
      proteins: 'Caderinas desmossômicas',
      cytoskeleton: 'Filamentos intermediários',
      tissues: 'Epiderme (estrato espinhoso) e músculo cardíaco',
      accentColor: '#f97316',
      description:
        'Estruturas em forma de disco que funcionam como "rebites" biológicos ligando uma célula à outra. Utilizam proteínas caderinas que atravessam a membrana e se prendem aos filamentos intermediários do citoesqueleto, formando uma rede contínua que resiste à tração mecânica — como na pele e nas contrações constantes do coração.',
    },
    {
      id: 'aderentes',
      name: 'Junções Aderentes',
      role: 'Cinturão contínuo de adesão e vedação',
      proteins: 'Caderinas',
      cytoskeleton: 'Microfilamentos de actina',
      tissues: 'Tecidos epiteliais (pele, órgãos internos) e coração',
      accentColor: '#38bdf8',
      description:
        'Semelhantes aos desmossomos no uso de caderinas, diferenciam-se por ancorar-se a microfilamentos de actina. Formam um "cinturão" ao redor das células, criando barreiras contínuas essenciais para manter a integridade de epitélios e reduzir a perda de líquidos.',
    },
    {
      id: 'comunicantes',
      name: 'Junções Comunicantes (Gap)',
      role: 'Comunicação direta e troca rápida de sinais',
      proteins: 'Conexinas (canais citoplasmáticos)',
      cytoskeleton: 'Canais diretos membrana-a-membrana',
      tissues: 'Músculo cardíaco e células embrionárias',
      accentColor: '#4ade80',
      description:
        'Formadas por proteínas de membrana que constroem poros diretos conectando o citoplasma de células vizinhas. Permitem a passagem rápida de íons, aminoácidos, açúcares e sinais elétricos sem passar pelo meio extracelular — cruciais para a contração sincronizada do coração.',
    },
  ] satisfies CellJunctionItem[],
};

export interface ReferenceItem {
  title: string;
  source: string;
  category: 'Geral' | 'Organelas' | 'Eucariontes e Procariontes' | 'Processos Celulares';
  url: string;
}

export const REFERENCES: ReferenceItem[] = [
  {
    title: 'Explicação sobre o que é citologia',
    source: 'Brasil Escola',
    category: 'Geral',
    url: 'https://brasilescola.uol.com.br/biologia/nivel-celula.htm',
  },
  {
    title: 'Resumo sobre células procariontes e eucariontes',
    source: 'Quero Bolsa',
    category: 'Eucariontes e Procariontes',
    url: 'https://querobolsa.com.br/enem/biologia/citologia',
  },
  {
    title: 'Diferenças entre células procariontes e eucariontes',
    source: 'Brasil Escola',
    category: 'Eucariontes e Procariontes',
    url: 'https://brasilescola.uol.com.br/biologia/diferencas-entre-celulas-procariontes-eucariontes.htm',
  },
  {
    title: 'Evolução dos procariontes para eucariontes',
    source: 'Brasil Escola',
    category: 'Eucariontes e Procariontes',
    url: 'https://meuartigo.brasilescola.uol.com.br/biologia/evolucao-dos-procariontes-eucariontes.htm',
  },
  {
    title: 'Quais as organelas celulares?',
    source: 'Toda Matéria',
    category: 'Organelas',
    url: 'https://www.todamateria.com.br/organelas-celulares/',
  },
  {
    title: 'Sobre mitocôndrias',
    source: 'Brasil Escola',
    category: 'Organelas',
    url: 'https://brasilescola.uol.com.br/biologia/mitocondrias.htm',
  },
  {
    title: 'Peroxissomos',
    source: 'Mundo Educação',
    category: 'Organelas',
    url: 'https://mundoeducacao.uol.com.br/biologia/peroxissomos.htm',
  },
  {
    title: 'Biologia Molecular da Célula (Alberts, 6ª ed.) — Retículo Endoplasmático',
    source: 'Bibliografia Acadêmica',
    category: 'Organelas',
    url: 'https://www.meulivro.biz/citologia-genetica/524/biologia-molecular-da-celula-alberts-6-ed-pdf/',
  },
  {
    title: 'Livro Biologia Celular e Molecular — Informações gerais sobre organelas',
    source: 'Biblioteca de Biomedicina',
    category: 'Organelas',
    url: 'https://bibliotecadebiomedicina.blogspot.com/2019/01/livro-biologia-celular-e-molecular.html',
  },
  {
    title: 'Sobre endocitose',
    source: 'Brasil Escola',
    category: 'Processos Celulares',
    url: 'https://brasilescola.uol.com.br/biologia/endocitose.htm',
  },
  {
    title: 'Junções celulares nos tecidos animais',
    source: 'Mundo Educação',
    category: 'Processos Celulares',
    url: 'https://mundoeducacao.uol.com.br/biologia/juncoes-celulares-nos-tecidos-animais.htm',
  },
  {
    title: 'Divisão Celular',
    source: 'Educa Mais Brasil',
    category: 'Processos Celulares',
    url: 'https://www.educamaisbrasil.com.br/enem/biologia/divisao-celular',
  },
];
