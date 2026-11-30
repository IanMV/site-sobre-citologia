import { AnimatePresence, motion, type PanInfo } from 'framer-motion';
import { Box, Check, ExternalLink, X } from 'lucide-react';
import {
  CELL_JUNCTIONS,
  EUKARYOTE_VS_PROKARYOTE,
  REFERENCES,
} from '@/data/topics';
import { useCellStore } from '@/store/useCellStore';
import { useViewportProfile } from '@/hooks/useViewportProfile';
import { JunctionDiagramSVG } from '@/components/explorer/JunctionDiagramSVG';

export function DossierDrawer() {
  const activeDossier = useCellStore((s) => s.activeDossier);
  const setActiveDossier = useCellStore((s) => s.setActiveDossier);
  const setCellType = useCellStore((s) => s.setCellType);
  const { isMobile } = useViewportProfile();

  const inspectCell = (type: 'animal' | 'plant' | 'prokaryote') => {
    setCellType(type);
    setActiveDossier(null);
  };

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (!isMobile) return;
    if (info.offset.y > 75 || info.velocity.y > 460) {
      setActiveDossier(null);
    }
  };

  return (
    <AnimatePresence mode="wait">
      {activeDossier && (
        <motion.aside
          key={activeDossier}
          role="dialog"
          aria-modal="false"
          aria-labelledby="dossier-drawer-title"
          initial={isMobile ? { opacity: 0, y: 90 } : { opacity: 0, x: 32 }}
          animate={{ opacity: 1, x: 0, y: 0 }}
          exit={isMobile ? { opacity: 0, y: 70 } : { opacity: 0, x: 24 }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          className="reticle-box pointer-events-auto absolute inset-x-0 bottom-0 top-24 z-30 flex flex-col border-t border-white/20 bg-[#020306]/96 pb-[env(safe-area-inset-bottom)] shadow-2xl backdrop-blur-md will-change-transform md:inset-x-auto md:bottom-4 md:right-4 md:top-20 md:w-[520px] md:border md:pb-0 md:backdrop-blur-xl"
        >
          {/* Swipeable Header */}
          <motion.div
            drag={isMobile ? 'y' : false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={0.18}
            onDragEnd={handleDragEnd}
            className="flex flex-col border-b border-white/15 px-4 pb-3 pt-2 md:px-5 md:py-3.5"
          >
            <div className="mb-1.5 flex justify-center py-1 md:hidden">
              <div className="h-1.5 w-14 bg-white/50" />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <span className="font-mono text-[10px] uppercase tracking-widest text-[#99ccff]">
                  ✦ DOSSIÊ DE INVESTIGAÇÃO
                </span>
                <h2
                  id="dossier-drawer-title"
                  className="font-display text-base font-bold uppercase text-white sm:text-lg"
                >
                  {activeDossier === 'euk-prok' && 'Eucariontes × Procariontes'}
                  {activeDossier === 'junctions' && 'Junções Celulares'}
                  {activeDossier === 'references' && 'Arquivo de Referências'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveDossier(null)}
                className="flex h-10 w-10 items-center justify-center text-slate-400 hover:bg-white/10 hover:text-white"
                aria-label="Fechar dossiê"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </motion.div>

          {/* Body */}
          <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4 text-xs leading-relaxed text-slate-300">
            {activeDossier === 'euk-prok' && (
              <>
                <p className="text-sm text-slate-300">
                  {EUKARYOTE_VS_PROKARYOTE.intro}
                </p>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="border border-[#6699ff]/30 bg-[#6699ff]/5 p-3.5">
                    <span className="font-mono text-[10px] uppercase text-[#6699ff]">
                      {EUKARYOTE_VS_PROKARYOTE.eukaryotes.badge}
                    </span>
                    <h3 className="mt-1 font-display text-sm font-bold uppercase text-white">
                      {EUKARYOTE_VS_PROKARYOTE.eukaryotes.title}
                    </h3>
                    <div className="mt-2 space-y-2">
                      {EUKARYOTE_VS_PROKARYOTE.eukaryotes.paragraphs.map((p, i) => (
                        <p key={i}>{p}</p>
                      ))}
                    </div>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => inspectCell('animal')}
                        className="inline-flex items-center gap-1 border border-[#6699ff]/50 bg-[#6699ff]/15 px-2 py-1 font-mono text-[10px] uppercase text-[#99ccff] hover:bg-[#6699ff]/25"
                      >
                        <Box className="h-3 w-3" />
                        <span>Animal 3D</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => inspectCell('plant')}
                        className="inline-flex items-center gap-1 border border-emerald-400/50 bg-emerald-500/15 px-2 py-1 font-mono text-[10px] uppercase text-emerald-300 hover:bg-emerald-500/25"
                      >
                        <Box className="h-3 w-3" />
                        <span>Vegetal 3D</span>
                      </button>
                    </div>
                  </div>

                  <div className="border border-white/20 bg-white/[0.03] p-3.5">
                    <span className="font-mono text-[10px] uppercase text-[#99ccff]">
                      {EUKARYOTE_VS_PROKARYOTE.prokaryotes.badge}
                    </span>
                    <h3 className="mt-1 font-display text-sm font-bold uppercase text-white">
                      {EUKARYOTE_VS_PROKARYOTE.prokaryotes.title}
                    </h3>
                    <div className="mt-2 space-y-2">
                      {EUKARYOTE_VS_PROKARYOTE.prokaryotes.paragraphs.map((p, i) => (
                        <p key={i}>{p}</p>
                      ))}
                    </div>
                    <div className="mt-3">
                      <button
                        type="button"
                        onClick={() => inspectCell('prokaryote')}
                        className="inline-flex items-center gap-1 border border-white/40 bg-white/10 px-2 py-1 font-mono text-[10px] uppercase text-white hover:bg-white/20"
                      >
                        <Box className="h-3 w-3" />
                        <span>Procarionte 3D</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Comparison Matrix */}
                <div className="border border-white/10 bg-black/50">
                  <div className="border-b border-white/10 px-3 py-2 font-mono text-[10px] uppercase tracking-widest text-slate-400">
                    MATRIZ COMPARATIVA
                  </div>
                  <div className="divide-y divide-white/10">
                    {EUKARYOTE_VS_PROKARYOTE.comparisonTable.map((row) => (
                      <div key={row.feature} className="p-3">
                        <div className="font-mono text-[11px] font-semibold uppercase text-white">
                          {row.feature}
                        </div>
                        <div className="mt-1.5 grid gap-2 sm:grid-cols-2">
                          <div className="flex items-start gap-1.5 text-slate-300">
                            <Check className="mt-0.5 h-3 w-3 shrink-0 text-[#6699ff]" />
                            <span>
                              <strong className="text-[#99ccff]">Euc:</strong>{' '}
                              {row.eukaryote}
                            </span>
                          </div>
                          <div className="text-slate-400">
                            <strong className="text-white">Proc:</strong>{' '}
                            {row.prokaryote}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

            {activeDossier === 'junctions' && (
              <>
                <p className="text-sm text-slate-300">{CELL_JUNCTIONS.intro}</p>
                <div className="space-y-3">
                  {CELL_JUNCTIONS.items.map((item) => (
                    <article
                      key={item.id}
                      className="border border-white/10 bg-black/50 p-4"
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className="h-2.5 w-2.5"
                          style={{ backgroundColor: item.accentColor }}
                        />
                        <h3 className="font-display text-sm font-bold uppercase text-white">
                          {item.name}
                        </h3>
                      </div>
                      <p className="mt-0.5 font-mono text-[10px] uppercase text-[#99ccff]">
                        {item.role}
                      </p>
                      <JunctionDiagramSVG id={item.id} />
                      <p className="mt-2.5 text-slate-300">{item.description}</p>
                      <dl className="mt-3 grid gap-2 border-t border-white/10 pt-3 font-mono text-[10px] sm:grid-cols-3">
                        <div>
                          <dt className="text-slate-500">PROTEÍNAS</dt>
                          <dd className="text-slate-200">{item.proteins}</dd>
                        </div>
                        <div>
                          <dt className="text-slate-500">CONEXÃO</dt>
                          <dd className="text-slate-200">{item.cytoskeleton}</dd>
                        </div>
                        <div>
                          <dt className="text-slate-500">TECIDOS</dt>
                          <dd className="text-slate-200">{item.tissues}</dd>
                        </div>
                      </dl>
                    </article>
                  ))}
                </div>
              </>
            )}

            {activeDossier === 'references' && (
              <div className="space-y-2">
                {REFERENCES.map((ref) => (
                  <a
                    key={ref.url}
                    href={ref.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-start justify-between gap-3 border border-white/10 bg-black/50 p-3 transition-colors hover:border-[#6699ff]"
                  >
                    <div>
                      <div className="font-mono text-[10px] uppercase text-[#6699ff]">
                        {ref.category} // {ref.source}
                      </div>
                      <div className="mt-0.5 text-xs font-medium text-slate-100 group-hover:text-[#99ccff]">
                        {ref.title}
                      </div>
                    </div>
                    <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-500 group-hover:text-white" />
                  </a>
                ))}
              </div>
            )}
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
