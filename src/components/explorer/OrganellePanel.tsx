import { useState } from 'react';
import { AnimatePresence, motion, type PanInfo } from 'framer-motion';
import {
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ExternalLink,
  Maximize2,
  Minimize2,
  Play,
  PlayCircle,
  X,
} from 'lucide-react';
import { CELL_METADATA, getOrganellesByCell } from '@/data/organelleIndex';
import { ORGANELLES } from '@/data/organelles';
import { useCellStore } from '@/store/useCellStore';
import { useViewportProfile } from '@/hooks/useViewportProfile';

function YouTubeFacade({ videoId, title }: { videoId: string; title: string }) {
  const [loaded, setLoaded] = useState(false);

  if (loaded) {
    return (
      <div className="aspect-video overflow-hidden border border-white/15 bg-black">
        <iframe
          className="h-full w-full"
          src={`https://www.youtube.com/embed/${videoId}?autoplay=1`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setLoaded(true)}
      className="group relative aspect-video w-full overflow-hidden border border-white/15 bg-black text-left"
      aria-label={`Reproduzir vídeo: ${title}`}
    >
      <img
        src={`https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`}
        alt={title}
        loading="lazy"
        className="h-full w-full object-cover opacity-70 transition-transform duration-300 group-hover:scale-105 group-hover:opacity-90"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#020306]/90 via-[#020306]/25 to-transparent" />
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="flex h-12 w-12 items-center justify-center border border-white/80 bg-[#020306]/80 text-white shadow-xl backdrop-blur-sm transition-transform group-hover:scale-110 group-hover:border-[#99ccff] group-hover:text-[#99ccff]">
          <Play className="ml-0.5 h-5 w-5 fill-current" />
        </span>
      </div>
      <span className="absolute bottom-2 left-2.5 font-mono text-[10px] uppercase tracking-widest text-[#99ccff]">
        ✦ CARREGAR REGISTRO DE VÍDEO
      </span>
    </button>
  );
}

export function OrganellePanel() {
  const selectedId = useCellStore((s) => s.selectedOrganelle);
  const currentCell = useCellStore((s) => s.cellType);
  const selectOrganelle = useCellStore((s) => s.selectOrganelle);
  const selectNextOrganelle = useCellStore((s) => s.selectNextOrganelle);
  const selectPrevOrganelle = useCellStore((s) => s.selectPrevOrganelle);
  const setCellType = useCellStore((s) => s.setCellType);
  const { isMobile } = useViewportProfile();

  const [mobileExpanded, setMobileExpanded] = useState(false);
  const [openDetailIdx, setOpenDetailIdx] = useState<number | null>(null);

  const organelle = selectedId ? ORGANELLES[selectedId] : null;
  const cellOrganelles = getOrganellesByCell(currentCell);
  const currentIndex = selectedId
    ? cellOrganelles.findIndex((o) => o.id === selectedId)
    : -1;

  const handleClose = () => {
    selectOrganelle(null);
    setMobileExpanded(false);
    setOpenDetailIdx(null);
  };

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (!isMobile) return;
    const { offset, velocity } = info;
    if (offset.y < -55 || velocity.y < -420) {
      setMobileExpanded(true);
    } else if (offset.y > 70 || velocity.y > 460) {
      if (mobileExpanded) {
        setMobileExpanded(false);
      } else {
        handleClose();
      }
    }
  };

  return (
    <AnimatePresence>
      {organelle && (
        <motion.aside
          key="organelle-panel"
          role="dialog"
          aria-modal="false"
          aria-labelledby="organelle-panel-title"
          initial={isMobile ? { opacity: 0, y: 90 } : { opacity: 0, x: 32 }}
          animate={{ opacity: 1, x: 0, y: 0 }}
          exit={isMobile ? { opacity: 0, y: 70 } : { opacity: 0, x: 24 }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          className={`reticle-box pointer-events-auto absolute z-30 flex flex-col border-white/20 bg-[#020306]/96 pb-[env(safe-area-inset-bottom)] shadow-2xl backdrop-blur-md will-change-transform
            inset-x-0 bottom-0 border-t
            md:inset-x-auto md:bottom-4 md:right-4 md:top-20 md:w-[410px] md:border md:pb-0 md:backdrop-blur-xl
            ${mobileExpanded ? 'h-[84dvh] md:h-auto' : 'max-h-[44dvh] md:max-h-none'}
          `}
        >
          {/* Swipeable Mobile Handle + Header */}
          <motion.div
            drag={isMobile ? 'y' : false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={0.18}
            onDragEnd={handleDragEnd}
            className="flex flex-col border-b border-white/15 px-4 pb-3 pt-2 md:px-5 md:pb-3.5 md:pt-4"
          >
            <div className="mb-1.5 flex justify-center py-1 md:hidden">
              <button
                type="button"
                onClick={() => setMobileExpanded((v) => !v)}
                className="h-1.5 w-14 bg-white/60"
                aria-label="Arraste ou toque para expandir ou recolher laudo"
              />
            </div>

            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-[#99ccff]">
                  <span>✦ LAUDO FORENSE</span>
                  <span className="text-slate-600">//</span>
                  <span style={{ color: organelle.color }}>{organelle.color.toUpperCase()}</span>
                </div>
                <div className="mt-1 flex items-center gap-2">
                  <span
                    className="h-2.5 w-2.5 shrink-0"
                    style={{ backgroundColor: organelle.color }}
                  />
                  <h2
                    id="organelle-panel-title"
                    className="truncate font-display text-base font-bold uppercase tracking-wide text-white sm:text-lg"
                  >
                    {organelle.name}
                  </h2>
                </div>
                <p className="mt-0.5 text-xs text-slate-400">{organelle.subtitle}</p>
              </div>

              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={() => setMobileExpanded((v) => !v)}
                  className="flex h-10 w-10 items-center justify-center text-slate-400 hover:bg-white/10 hover:text-white md:hidden"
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
                  onClick={handleClose}
                  className="flex h-10 w-10 items-center justify-center text-slate-400 hover:bg-white/10 hover:text-white"
                  aria-label="Fechar laudo"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Presence badges */}
            <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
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
                    className={`min-h-[28px] border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider transition-colors ${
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
          </motion.div>

          {/* Scrollable Body with smooth crossfade on organelle switch */}
          <motion.div
            key={organelle.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="flex-1 space-y-5 overflow-y-auto px-5 py-4 text-sm leading-relaxed text-slate-300"
          >
            {/* Key Functions */}
            <div className="border border-white/10 bg-black/50 p-3.5">
              <h3 className="mb-2 font-mono text-[10px] font-semibold uppercase tracking-widest text-[#6699ff]">
                FUNÇÕES IDENTIFICADAS
              </h3>
              <ul className="space-y-1.5">
                {organelle.keyFunctions.map((fn, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-xs text-slate-200">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#99ccff]" />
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
                        aria-expanded={isOpen}
                        onClick={() => setOpenDetailIdx(isOpen ? null : idx)}
                        className="flex w-full items-center justify-between gap-2 px-3.5 py-2.5 text-left font-mono text-xs font-semibold uppercase text-white hover:bg-white/5"
                      >
                        <span>{detail.title}</span>
                        {isOpen ? (
                          <ChevronUp className="h-4 w-4 shrink-0 text-[#99ccff]" />
                        ) : (
                          <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" />
                        )}
                      </button>
                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                            className="overflow-hidden border-t border-white/10"
                          >
                            <div className="space-y-2.5 px-3.5 py-3 text-xs text-slate-300">
                              {detail.paragraphs.map((p, pIdx) => (
                                <p key={pIdx}>{p}</p>
                              ))}
                              {detail.youtubeId && (
                                <YouTubeFacade
                                  videoId={detail.youtubeId}
                                  title={detail.title}
                                />
                              )}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Embedded Videos */}
            {organelle.youtubeIds && organelle.youtubeIds.length > 0 && (
              <div className="space-y-2.5">
                <h3 className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-widest text-slate-400">
                  <PlayCircle className="h-3.5 w-3.5 text-[#99ccff]" />
                  <span>REGISTRO EM VÍDEO</span>
                </h3>
                {organelle.youtubeIds.map((vid) => (
                  <YouTubeFacade
                    key={vid}
                    videoId={vid}
                    title={`Vídeo sobre ${organelle.name}`}
                  />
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
                      className="inline-flex items-center gap-1 border border-white/15 bg-white/5 px-2.5 py-1 font-mono text-[11px] text-[#99ccff] transition-colors hover:border-white hover:text-white"
                    >
                      <span>{link.term}</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </motion.div>

          {/* Sequential Organelle Tour Footer */}
          {cellOrganelles.length > 1 && (
            <div className="flex items-center justify-between border-t border-white/15 bg-black/70 px-3 py-2">
              <button
                type="button"
                onClick={() => {
                  setOpenDetailIdx(null);
                  selectPrevOrganelle();
                }}
                className="flex min-h-[38px] items-center gap-1 border border-white/15 bg-white/5 px-2.5 font-mono text-[10px] uppercase tracking-wider text-slate-200 transition-colors hover:border-white hover:text-white active:bg-white/15"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                <span>Anterior</span>
              </button>

              <span className="font-mono text-[10px] tracking-widest text-[#99ccff]">
                {String(Math.max(0, currentIndex) + 1).padStart(2, '0')} /{' '}
                {String(cellOrganelles.length).padStart(2, '0')}
              </span>

              <button
                type="button"
                onClick={() => {
                  setOpenDetailIdx(null);
                  selectNextOrganelle();
                }}
                className="flex min-h-[38px] items-center gap-1 border border-white/15 bg-white/5 px-2.5 font-mono text-[10px] uppercase tracking-wider text-slate-200 transition-colors hover:border-white hover:text-white active:bg-white/15"
              >
                <span>Próxima</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
