export type CellType = 'animal' | 'plant' | 'prokaryote';

export type OrganelleId =
  | 'nucleo'
  | 'mitocondria'
  | 'rer'
  | 'rel'
  | 'golgi'
  | 'lisossomos'
  | 'peroxissomos'
  | 'ribossomos'
  | 'citoplasma'
  | 'membrana-plasmatica'
  | 'centriolos'
  | 'vacuolos'
  | 'cloroplasto'
  | 'parede-celular'
  | 'nucleoide'
  | 'plasmideos'
  | 'flagelo';

export interface OrganelleDetail {
  title: string;
  paragraphs: string[];
  youtubeId?: string;
}

export interface GlossaryLink {
  term: string;
  url: string;
}

export interface CameraFocus {
  position: [number, number, number];
  target: [number, number, number];
}

export interface OrganelleData {
  id: OrganelleId;
  name: string;
  shortName?: string;
  subtitle: string;
  color: string;
  summary: string;
  keyFunctions: string[];
  presentIn: CellType[];
  paragraphs: string[];
  details?: OrganelleDetail[];
  youtubeIds?: string[];
  glossaryLinks?: GlossaryLink[];
  cameraTargets: Partial<Record<CellType, CameraFocus>>;
}

export interface CellMeta {
  id: CellType;
  name: string;
  shortName: string;
  domain: string;
  description: string;
  accentColor: string;
  defaultCamera: CameraFocus;
}
