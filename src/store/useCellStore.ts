import { create } from 'zustand';
import { ORGANELLES } from '@/data/organelles';
import type { CellType, OrganelleId } from '@/types/cytology';

interface CellStoreState {
  cellType: CellType;
  selectedOrganelle: OrganelleId | null;
  hoveredOrganelle: OrganelleId | null;
  showLabels: boolean;
  cutawayMode: boolean;
  resetSignal: number;
  setCellType: (cellType: CellType) => void;
  selectOrganelle: (id: OrganelleId | null) => void;
  setHoveredOrganelle: (id: OrganelleId | null) => void;
  toggleLabels: () => void;
  toggleCutaway: () => void;
  triggerResetCamera: () => void;
}

export const useCellStore = create<CellStoreState>((set) => ({
  cellType: 'animal',
  selectedOrganelle: null,
  hoveredOrganelle: null,
  showLabels: false,
  cutawayMode: true,
  resetSignal: 0,

  setCellType: (cellType) =>
    set((state) => {
      const keepSelected =
        state.selectedOrganelle &&
        ORGANELLES[state.selectedOrganelle].presentIn.includes(cellType)
          ? state.selectedOrganelle
          : null;

      return {
        cellType,
        selectedOrganelle: keepSelected,
        hoveredOrganelle: null,
        resetSignal: state.resetSignal + 1,
      };
    }),

  selectOrganelle: (id) =>
    set({
      selectedOrganelle: id,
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
}));
