import { useMemo, useState } from 'react';
import {
  Eye,
  EyeOff,
  Layers,
  List,
  RotateCcw,
  Search,
  Tag,
  X,
} from 'lucide-react';
import { CELL_METADATA, getOrganellesByCell } from '@/data/organelles';
import { useCellStore } from '@/store/useCellStore';
import type { CellType } from '@/types/cytology';

const CELL_TYPES: CellType[] = ['animal', 'plant', 'prokaryote'];

export function ControlsHUD() {
  const cellType = useCellStore((s) => s.cellType);
  const selectedOrganelle = useCellStore((s) => s.selectedOrganelle);
  const showLabels = useCellStore((s) => s.showLabels);
  const cutawayMode = useCellStore((s) => s.cutawayMode);
  const setCellType = useCellStore((s) => s.setCellType);
  const selectOrganelle = useCellStore((s) => s.selectOrganelle);
  const toggleLabels = useCellStore((s) => s.toggleLabels);
  const toggleCutaway = useCellStore((s) => s.toggleCutaway);
  const triggerResetCamera = useCellStore((s) => s.triggerResetCamera);

  const [indexOpen, setIndexOpen] = useState(false);
  const [query, setQuery] = useState('');

  const organelles = useMemo(() => {
    const list = getOrganellesByCell(cellType);
    if (!query.trim()) return list;
    const q = query.toLowerCase();
    return list.filter(
      (o) =>
        o.name.toLowerCase().includes(q) ||
        o.shortName?.toLowerCase().includes(q) ||
        o.subtitle.toLowerCase().includes(q),
    );
  }, [cellType, query]);

  const activeMeta = CELL_METADATA[cellType];

  return (
    <>
      {/* Top Bar: Cell Type Switcher */}
      <div className="pointer-events-none absolute inset-x-0 top-3 z-20 flex flex-col items-center gap-2 px-3">
        <div className="pointer-events-auto flex items-center gap-1 rounded-2xl border border-white/10 bg-slate-900/80 p-1 shadow-xl backdrop-blur-md">
          {CELL_TYPES.map((type) => {
            const meta = CELL_METADATA[type];
            const active = cellType === type;
            return (
              <button
                key={type}
                type="button"
                onClick={() => setCellType(type)}
                className={`flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-medium transition-all sm:px-4 sm:py-2 sm:text-sm ${
                  active
                    ? 'bg-white/15 text-white shadow-inner'
                    : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                }`}
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: meta.accentColor }}
                />
                <span>{meta.shortName}</span>
              </button>
            );
          })}
        </div>

        {/* Subtle cell subtitle badge */}
        <p className="hidden max-w-md rounded-full border border-white/5 bg-slate-950/60 px-3 py-1 text-center text-xs text-slate-400 backdrop-blur-sm sm:block">
          {activeMeta.domain} • Clique ou toque em uma organela para inspecionar
        </p>
      </div>

      {/* Left Floating Controls */}
      <div className="pointer-events-auto absolute left-3 top-20 z-20 flex flex-col gap-2 sm:top-24">
        <button
          type="button"
          onClick={() => setIndexOpen((v) => !v)}
          title="Lista de organelas"
          className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium shadow-lg backdrop-blur-md transition-all ${
            indexOpen
              ? 'border-cyan-400/50 bg-cyan-500/20 text-cyan-200'
              : 'border-white/10 bg-slate-900/80 text-slate-200 hover:bg-slate-800/90'
          }`}
        >
          <List className="h-4 w-4" />
          <span className="hidden sm:inline">Organelas ({getOrganellesByCell(cellType).length})</span>
        </button>

        <button
          type="button"
          onClick={toggleLabels}
          title={showLabels ? 'Ocultar rótulos 3D' : 'Mostrar rótulos 3D'}
          className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium shadow-lg backdrop-blur-md transition-all ${
            showLabels
              ? 'border-cyan-400/50 bg-cyan-500/20 text-cyan-200'
              : 'border-white/10 bg-slate-900/80 text-slate-200 hover:bg-slate-800/90'
          }`}
        >
          <Tag className="h-4 w-4" />
          <span className="hidden sm:inline">Rótulos</span>
        </button>

        <button
          type="button"
          onClick={toggleCutaway}
          title={cutawayMode ? 'Ver membrana completa' : 'Ver corte transversal'}
          className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium shadow-lg backdrop-blur-md transition-all ${
            cutawayMode
              ? 'border-cyan-400/50 bg-cyan-500/20 text-cyan-200'
              : 'border-white/10 bg-slate-900/80 text-slate-200 hover:bg-slate-800/90'
          }`}
        >
          {cutawayMode ? <Layers className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          <span className="hidden sm:inline">
            {cutawayMode ? 'Corte 3D' : 'Inteira'}
          </span>
        </button>

        <button
          type="button"
          onClick={triggerResetCamera}
          title="Resetar câmera"
          className="flex items-center gap-2 rounded-xl border border-white/10 bg-slate-900/80 px-3 py-2 text-xs font-medium text-slate-200 shadow-lg backdrop-blur-md transition-all hover:bg-slate-800/90"
        >
          <RotateCcw className="h-4 w-4" />
          <span className="hidden sm:inline">Resetar</span>
        </button>
      </div>

      {/* Collapsible Organelle Index Drawer */}
      {indexOpen && (
        <aside className="pointer-events-auto absolute bottom-3 left-3 top-20 z-30 flex w-68 max-w-[calc(100vw-1.5rem)] flex-col rounded-2xl border border-white/10 bg-slate-900/92 shadow-2xl backdrop-blur-xl sm:top-24 sm:w-72">
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
            <div>
              <h2 className="font-display text-sm font-semibold text-white">
                {activeMeta.name}
              </h2>
              <p className="text-[11px] text-slate-400">
                Selecione para focar na cena 3D
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIndexOpen(false)}
              className="rounded-lg p-1 text-slate-400 hover:bg-white/10 hover:text-white"
              aria-label="Fechar índice"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="p-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar organela..."
                className="w-full rounded-xl border border-white/10 bg-slate-950/70 py-2 pl-8 pr-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-cyan-400/50 focus:outline-none"
              />
            </div>
          </div>

          <ul className="flex-1 space-y-1 overflow-y-auto px-2 pb-3">
            {organelles.map((org) => {
              const active = selectedOrganelle === org.id;
              return (
                <li key={org.id}>
                  <button
                    type="button"
                    onClick={() => {
                      selectOrganelle(org.id);
                      if (window.innerWidth < 768) {
                        setIndexOpen(false);
                      }
                    }}
                    className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs transition-all ${
                      active
                        ? 'bg-cyan-500/20 text-white ring-1 ring-cyan-400/40'
                        : 'text-slate-300 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: org.color }}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-medium">{org.name}</div>
                      <div className="truncate text-[11px] text-slate-400">
                        {org.subtitle}
                      </div>
                    </div>
                  </button>
                </li>
              );
            })}
            {organelles.length === 0 && (
              <li className="px-3 py-6 text-center text-xs text-slate-500">
                Nenhuma estrutura encontrada.
              </li>
            )}
          </ul>
        </aside>
      )}

      {/* Bottom Gesture Hint (only when nothing selected) */}
      {!selectedOrganelle && (
        <div className="pointer-events-none absolute inset-x-0 bottom-4 z-10 flex justify-center px-4">
          <div className="flex items-center gap-2 rounded-full border border-white/10 bg-slate-900/75 px-4 py-1.5 text-xs text-slate-300 backdrop-blur-md">
            <EyeOff className="hidden" />
            <span>Arraste para girar • Pinça ou scroll para zoom • Toque em uma organela</span>
          </div>
        </div>
      )}
    </>
  );
}
