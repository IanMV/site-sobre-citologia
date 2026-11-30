import { AnimatePresence, motion } from 'framer-motion';
import { Check, Search, X } from 'lucide-react';
import { useViewportProfile } from '@/hooks/useViewportProfile';
import type { OrganelleId, OrganelleSummary } from '@/types/cytology';

interface OrganelleIndexModalProps {
  open: boolean;
  cellName: string;
  organelles: OrganelleSummary[];
  totalCount: number;
  inspectedCount: number;
  selectedOrganelle: OrganelleId | null;
  inspectedOrganelles: OrganelleId[];
  query: string;
  onQueryChange: (value: string) => void;
  onSelectOrganelle: (id: OrganelleId) => void;
  onClose: () => void;
}

export function OrganelleIndexModal({
  open,
  cellName,
  organelles,
  totalCount,
  inspectedCount,
  selectedOrganelle,
  inspectedOrganelles,
  query,
  onQueryChange,
  onSelectOrganelle,
  onClose,
}: OrganelleIndexModalProps) {
  const { isMobile } = useViewportProfile();

  return (
    <AnimatePresence>
      {open && (
        <motion.aside
          key="evidence-index"
          role="dialog"
          aria-modal="false"
          aria-labelledby="evidence-index-title"
          initial={{ opacity: 0, x: -24, y: 16 }}
          animate={{ opacity: 1, x: 0, y: 0 }}
          exit={{ opacity: 0, x: -24, y: 16 }}
          transition={{ type: 'spring', stiffness: 320, damping: 28 }}
          className="reticle-box pointer-events-auto absolute inset-x-3 bottom-3 top-28 z-30 flex flex-col border border-white/20 bg-[#020306]/96 pb-[env(safe-area-inset-bottom)] shadow-2xl backdrop-blur-md will-change-transform md:inset-x-auto md:left-3 md:top-24 md:w-72 md:backdrop-blur-xl lg:top-28"
        >
          <div className="border-b border-white/10 px-4 py-3">
            <div className="flex items-center justify-between">
              <div>
                <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-[#99ccff]">
                  <span aria-hidden="true" className="text-white">
                    ✦
                  </span>
                  EVIDENCE INDEX
                </span>
                <h2
                  id="evidence-index-title"
                  className="font-display text-sm font-bold uppercase text-white"
                >
                  {cellName}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="flex h-10 w-10 items-center justify-center text-slate-400 hover:bg-white/10 hover:text-white"
                aria-label="Fechar índice"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-2.5">
              <div className="flex items-center justify-between font-mono text-[9px] uppercase tracking-widest text-slate-400">
                <span>ANALISADAS</span>
                <span className="text-[#99ccff]">
                  {inspectedCount} / {totalCount}
                </span>
              </div>
              <div className="mt-1 h-0.5 w-full bg-white/10">
                <div
                  className="h-full bg-[#6699ff] transition-all duration-300"
                  style={{
                    width: `${totalCount > 0 ? (inspectedCount / totalCount) * 100 : 0}%`,
                  }}
                />
              </div>
            </div>
          </div>

          <div className="p-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                aria-label="Filtrar estrutura celular"
                value={query}
                onChange={(e) => onQueryChange(e.target.value)}
                placeholder="FILTRAR ESTRUTURA..."
                className="min-h-[42px] w-full border border-white/15 bg-black/70 py-2 pl-8 pr-3 font-mono text-xs text-slate-100 placeholder:text-slate-600 focus:border-[#6699ff] focus:outline-none"
              />
            </div>
          </div>

          <ul className="flex-1 space-y-1 overflow-y-auto px-2 pb-3">
            {organelles.map((org, idx) => {
              const active = selectedOrganelle === org.id;
              return (
                <li key={org.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectOrganelle(org.id);
                      if (isMobile) {
                        onClose();
                      }
                    }}
                    className={`flex min-h-[46px] w-full items-center gap-2.5 border px-3 py-2 text-left transition-all ${
                      active
                        ? 'border-white bg-white/10 text-white'
                        : 'border-transparent text-slate-300 hover:border-white/15 hover:bg-white/5'
                    }`}
                  >
                    <span className="font-mono text-[10px] text-slate-500">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span
                      className="h-2.5 w-2.5 shrink-0"
                      style={{ backgroundColor: org.color }}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-mono text-xs font-semibold uppercase">
                        {org.name}
                      </div>
                      <div className="truncate text-[11px] text-slate-400">
                        {org.subtitle}
                      </div>
                    </div>
                    {inspectedOrganelles.includes(org.id) && (
                      <Check className="h-3.5 w-3.5 shrink-0 text-[#99ccff]" />
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
