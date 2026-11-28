import { create } from 'zustand';
import { ORGANELLES } from '@/data/organelles';
import type { CellType, OrganelleId } from '@/types/cytology';

export type ViewMode = 'specimen' | 'division';
export type DivisionType = 'mitosis' | 'meiosis';
export type DossierId = 'euk-prok' | 'junctions' | 'references' | null;

// Mitosis: 0=Interfase, 1=Prófase, 2=Metáfase, 3=Anáfase, 4=Telófase
// Meiosis: 0=Interfase, 1..4=Meiose I, 5..8=Meiose II
export const DIVISION_PHASE_COUNTS: Record<DivisionType, number> = {
  mitosis: 5,
  meiosis: 9,
};

interface CellStoreState {
  viewMode: ViewMode;
  cellType: CellType;
  selectedOrganelle: OrganelleId | null;
  hoveredOrganelle: OrganelleId | null;
  showLabels: boolean;
  cutawayMode: boolean;
  resetSignal: number;

  divisionType: DivisionType;
  divisionPhaseIndex: number;
  isDivisionPlaying: boolean;

  activeDossier: DossierId;

  setViewMode: (mode: ViewMode) => void;
  setCellType: (cellType: CellType) => void;
  selectOrganelle: (id: OrganelleId | null) => void;
  setHoveredOrganelle: (id: OrganelleId | null) => void;
  toggleLabels: () => void;
  toggleCutaway: () => void;
  triggerResetCamera: () => void;

  setDivisionType: (type: DivisionType) => void;
  setDivisionPhaseIndex: (index: number) => void;
  nextDivisionPhase: () => void;
  prevDivisionPhase: () => void;
  toggleDivisionPlaying: () => void;
  setDivisionPlaying: (playing: boolean) => void;

  setActiveDossier: (dossier: DossierId) => void;
}

export const useCellStore = create<CellStoreState>((set) => ({
  viewMode: 'specimen',
  cellType: 'animal',
  selectedOrganelle: null,
  hoveredOrganelle: null,
  showLabels: true,
  cutawayMode: true,
  resetSignal: 0,

  divisionType: 'mitosis',
  divisionPhaseIndex: 0,
  isDivisionPlaying: false,

  activeDossier: null,

  setViewMode: (viewMode) =>
    set((state) => ({
      viewMode,
      selectedOrganelle: viewMode === 'division' ? null : state.selectedOrganelle,
      hoveredOrganelle: null,
      isDivisionPlaying: false,
      activeDossier: null,
      resetSignal: state.resetSignal + 1,
    })),

  setCellType: (cellType) =>
    set((state) => {
      const keepSelected =
        state.selectedOrganelle &&
        ORGANELLES[state.selectedOrganelle].presentIn.includes(cellType)
          ? state.selectedOrganelle
          : null;

      return {
        viewMode: 'specimen',
        cellType,
        selectedOrganelle: keepSelected,
        hoveredOrganelle: null,
        resetSignal: state.resetSignal + 1,
      };
    }),

  selectOrganelle: (id) =>
    set({
      selectedOrganelle: id,
      activeDossier: id ? null : undefined,
    }),

  setHoveredOrganelle: (id) =>
    set({
      hoveredOrganelle: id,
    }),

  toggleLabels: () =>
    set((state) => ({
      showLabels: !state.showLabels,
    })),

  toggleCutaway: () =>
    set((state) => ({
      cutawayMode: !state.cutawayMode,
    })),

  triggerResetCamera: () =>
    set((state) => ({
      selectedOrganelle: null,
      resetSignal: state.resetSignal + 1,
    })),

  setDivisionType: (divisionType) =>
    set((state) => ({
      viewMode: 'division',
      divisionType,
      divisionPhaseIndex: 0,
      isDivisionPlaying: false,
      selectedOrganelle: null,
      resetSignal: state.resetSignal + 1,
    })),

  setDivisionPhaseIndex: (index) =>
    set((state) => {
      const max = DIVISION_PHASE_COUNTS[state.divisionType] - 1;
      return {
        divisionPhaseIndex: Math.max(0, Math.min(max, index)),
      };
    }),

  nextDivisionPhase: () =>
    set((state) => {
      const max = DIVISION_PHASE_COUNTS[state.divisionType] - 1;
      return {
        divisionPhaseIndex:
          state.divisionPhaseIndex >= max ? 0 : state.divisionPhaseIndex + 1,
      };
    }),

  prevDivisionPhase: () =>
    set((state) => {
      const max = DIVISION_PHASE_COUNTS[state.divisionType] - 1;
      return {
        divisionPhaseIndex:
          state.divisionPhaseIndex <= 0 ? max : state.divisionPhaseIndex - 1,
      };
    }),

  toggleDivisionPlaying: () =>
    set((state) => ({
      isDivisionPlaying: !state.isDivisionPlaying,
    })),

  setDivisionPlaying: (isDivisionPlaying) => set({ isDivisionPlaying }),

  setActiveDossier: (activeDossier) =>
    set((state) => ({
      activeDossier: state.activeDossier === activeDossier ? null : activeDossier,
      selectedOrganelle: activeDossier ? null : state.selectedOrganelle,
    })),
}));
