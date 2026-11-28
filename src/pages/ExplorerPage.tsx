import { CellCanvas } from '@/components/three/CellCanvas';
import { ControlsHUD } from '@/components/explorer/ControlsHUD';
import { OrganellePanel } from '@/components/explorer/OrganellePanel';
import { DossierDrawer } from '@/components/explorer/DossierDrawer';

export function ExplorerPage() {
  return (
    <main className="relative h-dvh w-screen overflow-hidden bg-[#05060a]">
      <CellCanvas />
      <ControlsHUD />
      <OrganellePanel />
      <DossierDrawer />
    </main>
  );
}
