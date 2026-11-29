import { lazy, Suspense, useEffect, useState } from 'react';
import { ControlsHUD } from '@/components/explorer/ControlsHUD';
import { SharkZoomIntro } from '@/components/intro/SharkZoomIntro';
import {
  CanvasSceneFallback,
  PanelLoadingFallback,
} from '@/components/ui/LazyLoaders';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';
import { useCellStore } from '@/store/useCellStore';

const loadCellCanvas = () =>
  import('@/components/three/CellCanvas').then((m) => ({
    default: m.CellCanvas,
  }));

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
  const selectedOrganelle = useCellStore((s) => s.selectedOrganelle);
  const activeDossier = useCellStore((s) => s.activeDossier);

  useKeyboardShortcuts(introDone);

  // Defer 3D chunk preload slightly so the first frame of the intro renders immediately on mobile,
  // while still having the 3D scene ready before the intro finishes.
  useEffect(() => {
    const id = window.setTimeout(() => {
      void loadCellCanvas();
      setMountCanvas(true);
    }, 600);
    return () => window.clearTimeout(id);
  }, []);

  const handleIntroComplete = () => {
    setMountCanvas(true);
    setIntroDone(true);
  };

  return (
    <main className="relative h-dvh w-screen overflow-hidden bg-[#020306]">
      {mountCanvas ? (
        <Suspense fallback={<CanvasSceneFallback />}>
          <CellCanvas paused={!introDone} />
        </Suspense>
      ) : (
        <CanvasSceneFallback />
      )}

      <ControlsHUD onReplayIntro={() => setIntroDone(false)} />

      {selectedOrganelle !== null && (
        <Suspense fallback={<PanelLoadingFallback label="Carregando organela..." />}>
          <OrganellePanel />
        </Suspense>
      )}

      {activeDossier !== null && (
        <Suspense fallback={<PanelLoadingFallback label="Carregando dossiê..." wide />}>
          <DossierDrawer />
        </Suspense>
      )}

      {!introDone && <SharkZoomIntro onComplete={handleIntroComplete} />}
    </main>
  );
}
