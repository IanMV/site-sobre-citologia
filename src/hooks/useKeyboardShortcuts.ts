import { useEffect } from 'react';
import { useCellStore } from '@/store/useCellStore';

export function useKeyboardShortcuts(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }

      const state = useCellStore.getState();

      if (e.key === 'Escape') {
        if (state.activeDossier) {
          state.setActiveDossier(null);
        } else if (state.selectedOrganelle) {
          state.selectOrganelle(null);
        }
        return;
      }

      if (e.key === 'ArrowRight') {
        if (state.viewMode === 'division') {
          state.setDivisionPlaying(false);
          state.nextDivisionPhase();
        } else if (state.selectedOrganelle) {
          state.selectNextOrganelle();
        }
        return;
      }

      if (e.key === 'ArrowLeft') {
        if (state.viewMode === 'division') {
          state.setDivisionPlaying(false);
          state.prevDivisionPhase();
        } else if (state.selectedOrganelle) {
          state.selectPrevOrganelle();
        }
        return;
      }

      if (e.key === ' ' && state.viewMode === 'division') {
        e.preventDefault();
        state.toggleDivisionPlaying();
        return;
      }

      if (e.key === 'r' || e.key === 'R') {
        state.triggerResetCamera();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [enabled]);
}
