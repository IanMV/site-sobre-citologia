import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CellCanvas } from '@/components/three/CellCanvas';
import { ControlsHUD } from '@/components/explorer/ControlsHUD';
import { OrganellePanel } from '@/components/explorer/OrganellePanel';
import { ORGANELLES } from '@/data/organelles';
import { useCellStore } from '@/store/useCellStore';
import type { CellType, OrganelleId } from '@/types/cytology';

const VALID_CELLS: CellType[] = ['animal', 'plant', 'prokaryote'];

export function ExplorerPage() {
  const [searchParams] = useSearchParams();
  const setCellType = useCellStore((s) => s.setCellType);
  const selectOrganelle = useCellStore((s) => s.selectOrganelle);

  useEffect(() => {
    const celulaParam = searchParams.get('celula') as CellType | null;
    const organelaParam = searchParams.get('organela') as OrganelleId | null;

    if (celulaParam && VALID_CELLS.includes(celulaParam)) {
      setCellType(celulaParam);
    }

    if (organelaParam && organelaParam in ORGANELLES) {
      selectOrganelle(organelaParam);
    }
  }, [searchParams, setCellType, selectOrganelle]);

  return (
    <section className="relative h-[calc(100dvh-4rem)] w-full overflow-hidden bg-slate-950">
      <CellCanvas />
      <ControlsHUD />
      <OrganellePanel />
    </section>
  );
}
