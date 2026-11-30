import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { SharkZoomIntro } from '@/components/intro/SharkZoomIntro';
import {
  CanvasSceneFallback,
  PanelLoadingFallback,
} from '@/components/ui/LazyLoaders';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';
import { useCellStore } from '@/store/useCellStore';

const loadControlsHUD = () =>
  import('@/components/explorer/ControlsHUD').then((m) => ({
    default: m.ControlsHUD,
  }));

const loadCellCanvas = () =>
  import('@/components/three/CellCanvas').then((m) => ({
    default: m.CellCanvas,
  }));

const ControlsHUD = lazy(loadControlsHUD);
const CellCanvas = lazy(loadCellCanvas);

const OrganellePanel = lazy(() =>
  import('@/components/explorer/OrganellePanel').then((m) => ({
    default: m.OrganellePanel,
  })),
);

const DossierDrawer = lazy(() =>
  import('@/components/explorer/DossierDrawer').then((m) => ({
    default: m.DossierDrawer,
  })),
);

export function ExplorerPage() {
  const [introDone, setIntroDone] = useState(false);
  const [mountCanvas, setMountCanvas] = useState(false);
  const [organellePanelLoaded, setOrganellePanelLoaded] = useState(false);
  const [dossierDrawerLoaded, setDossierDrawerLoaded] = useState(false);

  const selectedOrganelle = useCellStore((s) => s.selectedOrganelle);
  const activeDossier = useCellStore((s) => s.activeDossier);

  useKeyboardShortcuts(introDone);

  useEffect(() => {
    if (selectedOrganelle !== null) {
      setOrganellePanelLoaded(true);
    }
  }, [selectedOrganelle]);

  useEffect(() => {
    if (activeDossier !== null) {
      setDossierDrawerLoaded(true);
    }
  }, [activeDossier]);

  // Preload HUD and 3D chunks silently during browser idle windows without mounting WebGL mid-intro.
  // WebGL and HUD mount only when the final full-screen blur covers the screen (onPrepare3D) or on Skip.
  useEffect(() => {
    let idleId: number | undefined;
    const timerId = window.setTimeout(() => {
      const preloadExplorer = () => {
        void loadControlsHUD();
        void loadCellCanvas();
      };

      if (typeof window.requestIdleCallback === 'function') {
        idleId = window.requestIdleCallback(preloadExplorer, { timeout: 1500 });
      } else {
        preloadExplorer();
      }
    }, 600);

    return () => {
      window.clearTimeout(timerId);
      if (idleId !== undefined && typeof window.cancelIdleCallback === 'function') {
        window.cancelIdleCallback(idleId);
      }
    };
  }, []);

  const handlePrepare3D = useCallback(() => {
    setMountCanvas(true);
  }, []);

  const handleIntroComplete = useCallback(() => {
    setMountCanvas(true);
    setIntroDone(true);
  }, []);

  const handleReplayIntro = useCallback(() => {
    setIntroDone(false);
  }, []);

  return (
    <main className="relative h-dvh w-screen overflow-hidden bg-[#020306]">
      {mountCanvas ? (
        <Suspense fallback={<CanvasSceneFallback />}>
          <CellCanvas paused={!introDone} />
        </Suspense>
      ) : (
        <CanvasSceneFallback />
      )}

      {(mountCanvas || introDone) && (
        <div inert={!introDone} className="pointer-events-none absolute inset-0">
          <Suspense fallback={null}>
            <ControlsHUD onReplayIntro={handleReplayIntro} />
          </Suspense>
        </div>
      )}

      {(organellePanelLoaded || selectedOrganelle !== null) && (
        <Suspense fallback={<PanelLoadingFallback label="Carregando organela..." />}>
          <OrganellePanel />
        </Suspense>
      )}

      {(dossierDrawerLoaded || activeDossier !== null) && (
        <Suspense fallback={<PanelLoadingFallback label="Carregando dossiê..." wide />}>
          <DossierDrawer />
        </Suspense>
      )}

      {!introDone && (
        <SharkZoomIntro
          onPrepare3D={handlePrepare3D}
          onComplete={handleIntroComplete}
        />
      )}
    </main>
  );
}
