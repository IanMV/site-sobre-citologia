import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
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

  // Preload the 3D JS chunk silently in the background without mounting WebGL mid-intro.
  // WebGL mounts only when the final full-screen blur covers the screen (onPrepare3D) or on Skip.
  useEffect(() => {
    const id = window.setTimeout(() => {
      void loadCellCanvas();
    }, 800);
    return () => window.clearTimeout(id);
  }, []);

  const handlePrepare3D = useCallback(() => {
    setMountCanvas(true);
  }, []);

  const handleIntroComplete = useCallback(() => {
    setMountCanvas(true);
    setIntroDone(true);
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

      {!introDone && (
        <SharkZoomIntro
          onPrepare3D={handlePrepare3D}
          onComplete={handleIntroComplete}
        />
      )}
    </main>
  );
}
