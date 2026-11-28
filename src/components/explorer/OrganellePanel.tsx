import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Maximize2,
  Minimize2,
  PlayCircle,
  X,
} from 'lucide-react';
import { CELL_METADATA, ORGANELLES } from '@/data/organelles';
import { useCellStore } from '@/store/useCellStore';

export function OrganellePanel() {
  const selectedId = useCellStore((s) => s.selectedOrganelle);
  const currentCell = useCellStore((s) => s.cellType);
  const selectOrganelle = useCellStore((s) => s.selectOrganelle);
  const setCellType = useCellStore((s) => s.setCellType);

  const [mobileExpanded, setMobileExpanded] = useState(false);
  const [openDetailIdx, setOpenDetailIdx] = useState<number | null>(null);

  const organelle = selectedId ? ORGANELLES[selectedId] : null;

  return (
    <AnimatePresence>
      {organelle && (
        <motion.aside
          key={organelle.id}
          initial={{ opacity: 0, x: 32, y: 24 }}
          animate={{ opacity: 1, x: 0, y: 0 }}
          exit={{ opacity: 0, x: 32, y: 24 }}
          transition={{ type: 'spring', damping: 28, stiffness: 280 }}
          className={`pointer-events-auto absolute z-30 flex flex-col border-white/10 bg-slate-900/92 shadow-2xl backdrop-blur-xl
            inset-x-0 bottom-0 rounded-t-3xl border-t
            md:inset-x-auto md:bottom-4 md:right-4 md:top-20 md:w-[400px] md:rounded-2xl md:border
            ${mobileExpanded ? 'h-[82dvh] md:h-auto' : 'max-h-[46dvh] md:max-h-none'}
          `}
        >
          {/* Mobile drag handle & header */}
          <div className="flex flex-col border-b border-white/10 px-5 pb-3.5 pt-2.5 md:pt-4">
            <div className="mb-2 flex justify-center md:hidden">
              <button
                type="button"
                onClick={() => setMobileExpanded((v) => !v)}
                className="h-1.5 w-12 rounded-full bg-slate-600/80"
                aria-label="Expandir ou recolher painel"
              />
            </div>

            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span
                    className="h-3 w-3 shrink-0 rounded-full shadow-sm"
                    style={{ backgroundColor: organelle.color }}
                  />
                  <h2 className="truncate font-display text-lg font-bold text-white">
                    {organelle.name}
                  </h2>
                </div>
                <p className="mt-0.5 text-xs text-slate-400">{organelle.subtitle}</p>
              </div>

              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={() => setMobileExpanded((v) => !v)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white md:hidden"
                  aria-label={mobileExpanded ? 'Recolher' : 'Expandir'}
                >
                  {mobileExpanded ? (
                    <Minimize2 className="h-4 w-4" />
                  ) : (
                    <Maximize2 className="h-4 w-4" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    selectOrganelle(null);
                    setMobileExpanded(false);
                    setOpenDetailIdx(null);
                  }}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
                  aria-label="Fechar painel"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Presence badges (click to switch cell!) */}
            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] text-slate-500">Presente em:</span>
              {organelle.presentIn.map((type) => {
                const meta = CELL_METADATA[type];
                const isCurrent = type === currentCell;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setCellType(type)}
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition-colors ${
                      isCurrent
                        ? 'border-white/30 bg-white/15 text-white'
                        : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    {meta.shortName}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Scrollable Content */}
          <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4 text-sm leading-relaxed text-slate-300">
            {/* Key Functions */}
            <div className="rounded-xl border border-white/10 bg-slate-950/60 p-3.5">
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-cyan-300">
                Funções Principais
              </h3>
              <ul className="space-y-1.5">
                {organelle.keyFunctions.map((fn, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-xs text-slate-200">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-400" />
                    <span>{fn}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Main Educational Paragraphs */}
            <div className="space-y-3">
              {organelle.paragraphs.map((text, idx) => (
                <p key={idx}>{text}</p>
              ))}
            </div>

            {/* Expandable Deep-Dive Accordions */}
            {organelle.details && organelle.details.length > 0 && (
              <div className="space-y-2">
                {organelle.details.map((detail, idx) => {
                  const isOpen = openDetailIdx === idx;
                  return (
                    <div
                      key={detail.title}
                      className="overflow-hidden rounded-xl border border-white/10 bg-slate-950/50"
                    >
                      <button
                        type="button"
                        onClick={() => setOpenDetailIdx(isOpen ? null : idx)}
                        className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left text-xs font-semibold text-white hover:bg-white/5"
                      >
                        <span>{detail.title}</span>
                        {isOpen ? (
                          <ChevronUp className="h-4 w-4 shrink-0 text-cyan-400" />
                        ) : (
                          <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />
                        )}
                      </button>
                      {isOpen && (
                        <div className="space-y-2.5 border-t border-white/10 px-4 py-3 text-xs text-slate-300">
                          {detail.paragraphs.map((p, pIdx) => (
                            <p key={pIdx}>{p}</p>
                          ))}
                          {detail.youtubeId && (
                            <div className="aspect-video overflow-hidden rounded-lg border border-white/10">
                              <iframe
                                className="h-full w-full"
                                src={`https://www.youtube.com/embed/${detail.youtubeId}`}
                                title={detail.title}
                                loading="lazy"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                allowFullScreen
                              />
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Embedded YouTube Videos */}
            {organelle.youtubeIds && organelle.youtubeIds.length > 0 && (
              <div className="space-y-2.5">
                <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  <PlayCircle className="h-4 w-4 text-cyan-400" />
                  <span>Vídeo Complementar</span>
                </h3>
                {organelle.youtubeIds.map((vid) => (
                  <div
                    key={vid}
                    className="aspect-video overflow-hidden rounded-xl border border-white/10 bg-slate-950"
                  >
                    <iframe
                      className="h-full w-full"
                      src={`https://www.youtube.com/embed/${vid}`}
                      title={`Vídeo sobre ${organelle.name}`}
                      loading="lazy"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                ))}
              </div>
            )}

            {/* Glossary Links */}
            {organelle.glossaryLinks && organelle.glossaryLinks.length > 0 && (
              <div className="border-t border-white/10 pt-3">
                <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Saiba Mais
                </h3>
                <div className="flex flex-wrap gap-2">
                  {organelle.glossaryLinks.map((link) => (
                    <a
                      key={link.term}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-cyan-300 transition-colors hover:border-cyan-400/40 hover:bg-cyan-500/10"
                    >
                      <span>{link.term}</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
