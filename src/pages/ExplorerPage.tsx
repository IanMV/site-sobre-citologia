import { useState } from 'react';
import { CellCanvas } from '@/components/three/CellCanvas';
import { ControlsHUD } from '@/components/explorer/ControlsHUD';
import { OrganellePanel } from '@/components/explorer/OrganellePanel';
import { DossierDrawer } from '@/components/explorer/DossierDrawer';
import { SharkZoomIntro } from '@/components/intro/SharkZoomIntro';

export function ExplorerPage() {
  const [introDone, setIntroDone] = useState(false);

  return (
    <main className="relative h-dvh w-screen overflow-hidden bg-[#020306]">
      <CellCanvas />
      <ControlsHUD />
      <OrganellePanel />
      <DossierDrawer />
      {!introDone && <SharkZoomIntro onComplete={() => setIntroDone(true)} />}
    </main>
  );
}
