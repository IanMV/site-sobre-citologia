import { lazy, Suspense, useState } from 'react';
import { CellCanvas } from '@/components/three/CellCanvas';
import { ControlsHUD } from '@/components/explorer/ControlsHUD';
import { OrganellePanel } from '@/components/explorer/OrganellePanel';
import { SharkZoomIntro } from '@/components/intro/SharkZoomIntro';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';

const DossierDrawer = lazy(() =>
  import('@/components/explorer/DossierDrawer').then((m) => ({
    default: m.DossierDrawer,
  })),
);

export function ExplorerPage() {
  const [introDone, setIntroDone] = useState(false);

  useKeyboardShortcuts(introDone);

  return (
    <main className="relative h-dvh w-screen overflow-hidden bg-[#020306]">
      <CellCanvas paused={!introDone} />
      <ControlsHUD onReplayIntro={() => setIntroDone(false)} />
      <OrganellePanel />
      <Suspense fallback={null}>
        <DossierDrawer />
      </Suspense>
      {!introDone && <SharkZoomIntro onComplete={() => setIntroDone(true)} />}
    </main>
  );
}
