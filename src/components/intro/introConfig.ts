export type IntroStage =
  | 'shark-swim'
  | 'shark-lock'
  | 'shark-blur'
  | 'shark-expand'
  | 'scales-scan-1'
  | 'scales-scan-2'
  | 'scales-lock'
  | 'scales-blur'
  | 'scales-expand'
  | 'colony-scan-1'
  | 'colony-scan-2'
  | 'colony-lock'
  | 'colony-blur'
  | 'colony-expand'
  | 'final-zoom';

export interface IntroPoint {
  x: number;
  y: number;
}

// Off-center forensic scanning & lock-on coordinates (percentage 0..100)
export const SHARK_LOCK_POS: IntroPoint = { x: 52, y: 42 };
export const SCALES_SCAN_1: IntroPoint = { x: 34, y: 58 };
export const SCALES_SCAN_2: IntroPoint = { x: 56, y: 62 };
export const SCALES_LOCK_POS: IntroPoint = { x: 63, y: 38 };

export const COLONY_SCAN_1: IntroPoint = { x: 64, y: 40 };
export const COLONY_SCAN_2: IntroPoint = { x: 54, y: 66 };
export const COLONY_LOCK_POS: IntroPoint = { x: 38, y: 56 };

export const MAG_STEPS = ['1X', '80X', '600X', '4000X'] as const;

/**
 * Declarative intro timeline using relative durations (ms) per stage.
 * Editing a stage duration automatically shifts all subsequent stages.
 */
export const INTRO_TIMELINE: ReadonlyArray<{ stage: IntroStage; durationMs: number }> = [
  { stage: 'shark-swim', durationMs: 2000 },
  { stage: 'shark-lock', durationMs: 600 },
  { stage: 'shark-blur', durationMs: 420 },
  { stage: 'shark-expand', durationMs: 580 },
  { stage: 'scales-scan-1', durationMs: 1000 },
  { stage: 'scales-scan-2', durationMs: 650 },
  { stage: 'scales-lock', durationMs: 600 },
  { stage: 'scales-blur', durationMs: 420 },
  { stage: 'scales-expand', durationMs: 580 },
  { stage: 'colony-scan-1', durationMs: 1000 },
  { stage: 'colony-scan-2', durationMs: 650 },
  { stage: 'colony-lock', durationMs: 600 },
  { stage: 'colony-blur', durationMs: 420 },
  { stage: 'colony-expand', durationMs: 580 },
  { stage: 'final-zoom', durationMs: 980 },
];

export const STAGE_TELEMETRY: Record<
  IntroStage,
  { mag: string; target: string; stepIndex: number }
> = {
  'shark-swim': { mag: '1X', target: 'SPHYRNA MOKARRAN // ORGANISMO', stepIndex: 0 },
  'shark-lock': { mag: '1X → 80X', target: 'ALVO TRAVADO // DERME DORSAL', stepIndex: 0 },
  'shark-blur': { mag: '1X → 80X', target: 'DESFOCANDO ALVO // DERME DORSAL', stepIndex: 0 },
  'shark-expand': { mag: '80X', target: 'AMPLIANDO AMOSTRA // ESCAMAS', stepIndex: 1 },
  'scales-scan-1': { mag: '80X', target: 'VARRENDO ESCAMAS PLACOIDES...', stepIndex: 1 },
  'scales-scan-2': { mag: '80X', target: 'SELECIONANDO DENTÍCULO...', stepIndex: 1 },
  'scales-lock': { mag: '80X → 600X', target: 'ALVO TRAVADO // EPITÉLIO', stepIndex: 1 },
  'scales-blur': { mag: '80X → 600X', target: 'DESFOCANDO ALVO // ESCAMA', stepIndex: 1 },
  'scales-expand': { mag: '600X', target: 'AMPLIANDO AMOSTRA // EPITÉLIO', stepIndex: 2 },
  'colony-scan-1': { mag: '600X', target: 'VARRENDO COLÔNIA CELULAR...', stepIndex: 2 },
  'colony-scan-2': { mag: '600X', target: 'SELECIONANDO CÉLULA VIVA...', stepIndex: 2 },
  'colony-lock': { mag: '600X → 4000X', target: 'ALVO TRAVADO // CÉLULA INDIVIDUAL', stepIndex: 2 },
  'colony-blur': { mag: '600X → 4000X', target: 'DESFOCANDO ALVO // CÉLULA', stepIndex: 2 },
  'colony-expand': { mag: '4000X', target: 'AMPLIANDO AMOSTRA // CÉLULA 3D', stepIndex: 3 },
  'final-zoom': { mag: '4000X', target: 'FOCANDO MODELO 3D // CÉLULA ANIMAL', stepIndex: 3 },
};
