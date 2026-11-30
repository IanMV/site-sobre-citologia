import type {
  CellMeta,
  CellType,
  OrganelleId,
  OrganelleSummary,
} from '@/types/cytology';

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

export const ORGANELLE_INDEX: Record<OrganelleId, OrganelleSummary> = {
  nucleo: {
    id: 'nucleo',
    name: 'Núcleo',
    subtitle: 'Centro de comando genético da célula',
    color: '#8b5cf6',
    presentIn: ['animal', 'plant'],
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
    presentIn: ['animal', 'plant'],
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
    presentIn: ['animal', 'plant'],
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
    presentIn: ['animal', 'plant'],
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
    presentIn: ['animal', 'plant'],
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
    presentIn: ['animal'],
    cameraTargets: {
      animal: { position: [-1.4, 1.2, 4.1], target: [-0.9, -0.85, 1.35] },
    },
  },
  peroxissomos: {
    id: 'peroxissomos',
    name: 'Peroxissomos',
    subtitle: 'Oxidação e proteção contra toxinas',
    color: '#a855f7',
    presentIn: ['animal', 'plant'],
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
    presentIn: ['animal', 'plant', 'prokaryote'],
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
    presentIn: ['animal', 'plant', 'prokaryote'],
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
    presentIn: ['animal', 'plant', 'prokaryote'],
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
    presentIn: ['animal'],
    cameraTargets: {
      animal: { position: [1.6, 2.1, 3.1], target: [0.95, 0.95, 0.35] },
    },
  },
  vacuolos: {
    id: 'vacuolos',
    name: 'Vacúolos',
    subtitle: 'Armazenamento, regulação hídrica e turgor',
    color: '#22d3ee',
    presentIn: ['animal', 'plant'],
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
    presentIn: ['plant'],
    cameraTargets: {
      plant: { position: [2.8, 1.5, 3.8], target: [1.55, -0.65, 1.1] },
    },
  },
  'parede-celular': {
    id: 'parede-celular',
    name: 'Parede Celular',
    subtitle: 'Armadura rígida de proteção e sustentação',
    color: '#16a34a',
    presentIn: ['plant', 'prokaryote'],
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
    presentIn: ['prokaryote'],
    cameraTargets: {
      prokaryote: { position: [0, 1.8, 4.0], target: [-0.2, 0.1, 0] },
    },
  },
  plasmideos: {
    id: 'plasmideos',
    name: 'Plasmídeos',
    subtitle: 'Anéis extras de DNA e resistência bacteriana',
    color: '#fb923c',
    presentIn: ['prokaryote'],
    cameraTargets: {
      prokaryote: { position: [2.2, 1.5, 3.4], target: [1.3, 0.25, 0.35] },
    },
  },
  flagelo: {
    id: 'flagelo',
    name: 'Flagelo Bacteriano',
    subtitle: 'Propulsor rotativo para locomoção',
    color: '#34d399',
    presentIn: ['prokaryote'],
    cameraTargets: {
      prokaryote: { position: [4.2, 1.8, 4.4], target: [2.9, 0, 0] },
    },
  },
};

export const ORGANELLE_INDEX_LIST: OrganelleSummary[] = Object.values(ORGANELLE_INDEX);

const ORGANELLES_BY_CELL: Record<CellType, OrganelleSummary[]> = {
  animal: ORGANELLE_INDEX_LIST.filter((org) => org.presentIn.includes('animal')),
  plant: ORGANELLE_INDEX_LIST.filter((org) => org.presentIn.includes('plant')),
  prokaryote: ORGANELLE_INDEX_LIST.filter((org) => org.presentIn.includes('prokaryote')),
};

export function getOrganellesByCell(cellType: CellType): OrganelleSummary[] {
  return ORGANELLES_BY_CELL[cellType];
}
