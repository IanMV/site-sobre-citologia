import { create } from 'zustand';
import { getOrganellesByCell, ORGANELLE_INDEX } from '@/data/organelleIndex';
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
  inspectedOrganelles: OrganelleId[];
  cutawayMode: boolean;
  resetSignal: number;

  divisionType: DivisionType;
  divisionPhaseIndex: number;
  isDivisionPlaying: boolean;

  activeDossier: DossierId;

  setViewMode: (mode: ViewMode) => void;
  setCellType: (cellType: CellType) => void;
  selectOrganelle: (id: OrganelleId | null) => void;
  selectNextOrganelle: () => void;
  selectPrevOrganelle: () => void;
  setHoveredOrganelle: (id: OrganelleId | null) => void;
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
  inspectedOrganelles: [],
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
        ORGANELLE_INDEX[state.selectedOrganelle].presentIn.includes(cellType)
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
    set((state) => ({
      selectedOrganelle: id,
      activeDossier: id ? null : state.activeDossier,
      inspectedOrganelles:
        id && !state.inspectedOrganelles.includes(id)
          ? [...state.inspectedOrganelles, id]
          : state.inspectedOrganelles,
    })),

  selectNextOrganelle: () =>
    set((state) => {
      const list = getOrganellesByCell(state.cellType);
      if (list.length === 0) return state;
      const curIdx = state.selectedOrganelle
        ? list.findIndex((o) => o.id === state.selectedOrganelle)
        : -1;
      const next = list[(curIdx + 1) % list.length].id;
      return {
        selectedOrganelle: next,
        activeDossier: null,
        inspectedOrganelles: state.inspectedOrganelles.includes(next)
          ? state.inspectedOrganelles
          : [...state.inspectedOrganelles, next],
      };
    }),

  selectPrevOrganelle: () =>
    set((state) => {
      const list = getOrganellesByCell(state.cellType);
      if (list.length === 0) return state;
      const curIdx = state.selectedOrganelle
        ? list.findIndex((o) => o.id === state.selectedOrganelle)
        : 0;
      const prev = list[(curIdx - 1 + list.length) % list.length].id;
      return {
        selectedOrganelle: prev,
        activeDossier: null,
        inspectedOrganelles: state.inspectedOrganelles.includes(prev)
          ? state.inspectedOrganelles
          : [...state.inspectedOrganelles, prev],
      };
    }),

  setHoveredOrganelle: (id) =>
    set({
      hoveredOrganelle: id,
    }),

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
