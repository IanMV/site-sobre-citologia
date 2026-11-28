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
          initial={{ opacity: 0, x: 32, y: 20 }}
          animate={{ opacity: 1, x: 0, y: 0 }}
          exit={{ opacity: 0, x: 32, y: 20 }}
          transition={{ type: 'spring', damping: 28, stiffness: 280 }}
          className={`reticle-box pointer-events-auto absolute z-30 flex flex-col border-[#ebe4cf]/20 bg-[#09070b]/95 shadow-2xl backdrop-blur-xl
            inset-x-0 bottom-0 border-t
            md:inset-x-auto md:bottom-4 md:right-4 md:top-20 md:w-[410px] md:border
            ${mobileExpanded ? 'h-[82dvh] md:h-auto' : 'max-h-[48dvh] md:max-h-none'}
          `}
        >
          {/* Header */}
          <div className="marbled-header flex flex-col border-b border-[#ebe4cf]/15 px-5 pb-3.5 pt-2.5 md:pt-4">
            <div className="mb-2 flex justify-center md:hidden">
              <button
                type="button"
                onClick={() => setMobileExpanded((v) => !v)}
                className="h-1 w-12 bg-[#eab308]/70"
                aria-label="Expandir ou recolher laudo"
              />
            </div>

            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-[#eab308]">
                  <span>LAUDO // LÂMINA</span>
                  <span className="text-[#dc2626]">•</span>
                  <span style={{ color: organelle.color }}>{organelle.color.toUpperCase()}</span>
                </div>
                <div className="mt-1 flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 shrink-0"
                    style={{ backgroundColor: organelle.color }}
                  />
                  <h2 className="truncate font-display text-lg font-bold uppercase tracking-wide text-[#ebe4cf]">
                    {organelle.name}
                  </h2>
                </div>
                <p className="mt-0.5 text-xs text-[#c084fc]/85">{organelle.subtitle}</p>
              </div>

              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={() => setMobileExpanded((v) => !v)}
                  className="p-1.5 text-slate-400 hover:bg-white/10 hover:text-white md:hidden"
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
                  className="p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
                  aria-label="Fechar laudo"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Presence badges */}
            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              <span className="font-mono text-[10px] uppercase text-slate-500">
                DETECTADA EM:
              </span>
              {organelle.presentIn.map((type) => {
                const meta = CELL_METADATA[type];
                const isCurrent = type === currentCell;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setCellType(type)}
                    className={`border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider transition-colors ${
                      isCurrent
                        ? 'border-[#6699ff] bg-[#6699ff]/20 text-white'
                        : 'border-white/15 bg-white/5 text-slate-400 hover:text-white'
                    }`}
                  >
                    {meta.shortName}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Scrollable Body */}
          <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4 text-sm leading-relaxed text-slate-300">
            {/* Key Functions */}
            <div className="border border-white/10 bg-black/50 p-3.5">
              <h3 className="mb-2 font-mono text-[10px] font-semibold uppercase tracking-widest text-[#6699ff]">
                FUNÇÕES IDENTIFICADAS
              </h3>
              <ul className="space-y-1.5">
                {organelle.keyFunctions.map((fn, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-xs text-slate-200">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#c4f000]" />
                    <span>{fn}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Paragraphs */}
            <div className="space-y-3 text-[13px]">
              {organelle.paragraphs.map((text, idx) => (
                <p key={idx}>{text}</p>
              ))}
            </div>

            {/* Deep-Dive Accordions */}
            {organelle.details && organelle.details.length > 0 && (
              <div className="space-y-2">
                {organelle.details.map((detail, idx) => {
                  const isOpen = openDetailIdx === idx;
                  return (
                    <div
                      key={detail.title}
                      className="border border-white/10 bg-black/45"
                    >
                      <button
                        type="button"
                        onClick={() => setOpenDetailIdx(isOpen ? null : idx)}
                        className="flex w-full items-center justify-between gap-2 px-3.5 py-2.5 text-left font-mono text-xs font-semibold uppercase text-white hover:bg-white/5"
                      >
                        <span>{detail.title}</span>
                        {isOpen ? (
                          <ChevronUp className="h-4 w-4 shrink-0 text-[#c4f000]" />
                        ) : (
                          <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />
                        )}
                      </button>
                      {isOpen && (
                        <div className="space-y-2.5 border-t border-white/10 px-3.5 py-3 text-xs text-slate-300">
                          {detail.paragraphs.map((p, pIdx) => (
                            <p key={pIdx}>{p}</p>
                          ))}
                          {detail.youtubeId && (
                            <div className="aspect-video overflow-hidden border border-white/10">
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

            {/* Embedded Videos */}
            {organelle.youtubeIds && organelle.youtubeIds.length > 0 && (
              <div className="space-y-2.5">
                <h3 className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-widest text-slate-400">
                  <PlayCircle className="h-3.5 w-3.5 text-[#c4f000]" />
                  <span>REGISTRO EM VÍDEO</span>
                </h3>
                {organelle.youtubeIds.map((vid) => (
                  <div
                    key={vid}
                    className="aspect-video overflow-hidden border border-white/10 bg-black"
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
                <h3 className="mb-2 font-mono text-[10px] font-semibold uppercase tracking-widest text-slate-500">
                  REFERÊNCIAS CRUZADAS
                </h3>
                <div className="flex flex-wrap gap-2">
                  {organelle.glossaryLinks.map((link) => (
                    <a
                      key={link.term}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 border border-white/15 bg-white/5 px-2.5 py-1 font-mono text-[11px] text-[#99ccff] transition-colors hover:border-[#c4f000] hover:text-[#c4f000]"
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
