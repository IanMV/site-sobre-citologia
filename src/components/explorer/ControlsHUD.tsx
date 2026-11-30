import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BookOpen,
  Dna,
  Eye,
  Film,
  FolderOpen,
  GitBranch,
  Layers,
  List,
  Microscope,
  RotateCcw,
} from 'lucide-react';
import { CELL_METADATA, getOrganellesByCell, ORGANELLE_INDEX } from '@/data/organelleIndex';
import { useCellStore } from '@/store/useCellStore';
import type { CellType } from '@/types/cytology';

const OrganelleIndexModal = lazy(() =>
  import('@/components/explorer/OrganelleIndexModal').then((m) => ({
    default: m.OrganelleIndexModal,
  })),
);

const DivisionControlsBar = lazy(() =>
  import('@/components/explorer/DivisionControlsBar').then((m) => ({
    default: m.DivisionControlsBar,
  })),
);

const CELL_TYPES: CellType[] = ['animal', 'plant', 'prokaryote'];

const TAXONOMY_META: Record<
  CellType,
  { kingdom: string; domain: string; size: string; code: string }
> = {
  animal: {
    kingdom: 'ANIMALIA',
    domain: 'EUKARYOTA',
    size: '~25 µm',
    code: 'CYT-01 // C·H·O·N',
  },
  plant: {
    kingdom: 'PLANTAE',
    domain: 'EUKARYOTA',
    size: '~100 µm',
    code: 'CYT-02 // CELLULOSE',
  },
  prokaryote: {
    kingdom: 'BACTERIA',
    domain: 'PROKARYOTA',
    size: '~2.5 µm',
    code: 'CYT-03 // PLASMID',
  },
};

function FourPointStar({ className = 'h-3 w-3' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 0C12.9 7.8 16.2 11.1 24 12C16.2 12.9 12.9 16.2 12 24C11.1 16.2 7.8 12.9 0 12C7.8 11.1 11.1 7.8 12 0Z" />
    </svg>
  );
}

function DesktopHoverReadout() {
  const hoveredOrganelle = useCellStore((s) => s.hoveredOrganelle);
  const hoveredMeta = hoveredOrganelle ? ORGANELLE_INDEX[hoveredOrganelle] : null;

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-4 z-10 hidden justify-center px-4 md:flex">
      <AnimatePresence mode="wait">
        {hoveredMeta ? (
          <motion.div
            key={hoveredMeta.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.14 }}
            className="flex items-center gap-2 border border-white/40 bg-[#020306]/92 px-4 py-1.5 font-mono text-[10px] uppercase tracking-widest text-white shadow-xl backdrop-blur-md"
          >
            <span
              className="h-2 w-2 shrink-0"
              style={{ backgroundColor: hoveredMeta.color }}
            />
            <span>{hoveredMeta.name}</span>
            <span className="text-slate-600">//</span>
            <span className="text-[#99ccff]">CLIQUE PARA LAUDO</span>
          </motion.div>
        ) : (
          <motion.div
            key="idle-hint"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.14 }}
            className="flex items-center gap-2 border border-white/15 bg-[#020306]/85 px-4 py-1.5 font-mono text-[10px] uppercase tracking-widest text-slate-300 backdrop-blur-md"
          >
            <FourPointStar className="h-2.5 w-2.5 text-[#99ccff]" />
            <span>ARRASTE PARA GIRAR • ZOOM • CLIQUE NA ORGANELA</span>
            <FourPointStar className="h-2.5 w-2.5 text-[#99ccff]" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function ControlsHUD({ onReplayIntro }: { onReplayIntro?: () => void }) {
  const viewMode = useCellStore((s) => s.viewMode);
  const cellType = useCellStore((s) => s.cellType);
  const selectedOrganelle = useCellStore((s) => s.selectedOrganelle);
  const inspectedOrganelles = useCellStore((s) => s.inspectedOrganelles);
  const cutawayMode = useCellStore((s) => s.cutawayMode);
  const divisionType = useCellStore((s) => s.divisionType);
  const divisionPhaseIndex = useCellStore((s) => s.divisionPhaseIndex);
  const isDivisionPlaying = useCellStore((s) => s.isDivisionPlaying);
  const activeDossier = useCellStore((s) => s.activeDossier);

  const setViewMode = useCellStore((s) => s.setViewMode);
  const setCellType = useCellStore((s) => s.setCellType);
  const selectOrganelle = useCellStore((s) => s.selectOrganelle);
  const toggleCutaway = useCellStore((s) => s.toggleCutaway);
  const triggerResetCamera = useCellStore((s) => s.triggerResetCamera);
  const setDivisionType = useCellStore((s) => s.setDivisionType);
  const setDivisionPhaseIndex = useCellStore((s) => s.setDivisionPhaseIndex);
  const nextDivisionPhase = useCellStore((s) => s.nextDivisionPhase);
  const prevDivisionPhase = useCellStore((s) => s.prevDivisionPhase);
  const toggleDivisionPlaying = useCellStore((s) => s.toggleDivisionPlaying);
  const setDivisionPlaying = useCellStore((s) => s.setDivisionPlaying);
  const setActiveDossier = useCellStore((s) => s.setActiveDossier);

  const [indexOpen, setIndexOpen] = useState(false);
  const [dossierMenuOpen, setDossierMenuOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [indexChunkLoaded, setIndexChunkLoaded] = useState(false);
  const [divisionChunkLoaded, setDivisionChunkLoaded] = useState(false);

  useEffect(() => {
    if (indexOpen) setIndexChunkLoaded(true);
  }, [indexOpen]);

  useEffect(() => {
    if (viewMode === 'division') setDivisionChunkLoaded(true);
  }, [viewMode]);

  useEffect(() => {
    if (viewMode !== 'division' || !isDivisionPlaying) return;
    const id = window.setInterval(() => {
      nextDivisionPhase();
    }, 2800);
    return () => window.clearInterval(id);
  }, [viewMode, isDivisionPlaying, nextDivisionPhase]);

  const allCellOrganelles = useMemo(() => getOrganellesByCell(cellType), [cellType]);

  const organelles = useMemo(() => {
    if (!query.trim()) return allCellOrganelles;
    const q = query.toLowerCase();
    return allCellOrganelles.filter(
      (o) =>
        o.name.toLowerCase().includes(q) ||
        o.shortName?.toLowerCase().includes(q) ||
        o.subtitle.toLowerCase().includes(q),
    );
  }, [allCellOrganelles, query]);

  const inspectedInCell = useMemo(
    () =>
      allCellOrganelles.filter((o) => inspectedOrganelles.includes(o.id)).length,
    [allCellOrganelles, inspectedOrganelles],
  );
  const activeMeta = CELL_METADATA[cellType];
  const taxonomy = TAXONOMY_META[cellType];
  const showMobileDock =
    viewMode === 'specimen' && !selectedOrganelle && !activeDossier && !indexOpen;

  return (
    <>
      {/* Cold Blueprint Grid + Analog Grain + Abyssal Chiaroscuro Vignette */}
      <div className="forensic-grid pointer-events-none absolute inset-0 z-10" />
      <div className="forensic-grain pointer-events-none absolute inset-0 z-10" />
      <div className="abyssal-vignette pointer-events-none absolute inset-0 z-10" />

      {/* Desktop Decorative Margin Telemetry */}
      <div className="pointer-events-none absolute bottom-16 left-4 z-10 hidden flex-col items-center gap-2 font-mono text-[9px] text-[#99ccff]/45 lg:flex">
        <span>01</span>
        <div className="h-8 w-px bg-white/20" />
        <FourPointStar className="h-3 w-3 text-white/70" />
        <div className="h-8 w-px bg-[#6699ff]/35" />
        <span>02</span>
        <div className="h-8 w-px bg-white/20" />
        <span>04</span>
      </div>

      <div className="pointer-events-none absolute bottom-4 right-4 z-10 hidden items-center gap-3 font-mono text-[9px] tracking-widest text-white/45 xl:flex">
        <span className="text-[#99ccff]/60">+ + +</span>
        <FourPointStar className="h-2.5 w-2.5 text-[#99ccff]/80" />
        <svg viewBox="0 0 64 14" className="h-3.5 w-16 fill-white/45" aria-hidden="true">
          <rect x="0" y="0" width="2" height="14" />
          <rect x="4" y="0" width="1" height="14" />
          <rect x="7" y="0" width="3" height="14" />
          <rect x="12" y="0" width="1" height="14" />
          <rect x="15" y="0" width="2" height="14" />
          <rect x="20" y="0" width="4" height="14" />
          <rect x="26" y="0" width="1" height="14" />
          <rect x="29" y="0" width="2" height="14" />
          <rect x="34" y="0" width="1" height="14" />
          <rect x="37" y="0" width="3" height="14" />
          <rect x="43" y="0" width="2" height="14" />
          <rect x="47" y="0" width="1" height="14" />
          <rect x="51" y="0" width="3" height="14" />
          <rect x="56" y="0" width="1" height="14" />
          <rect x="59" y="0" width="2" height="14" />
        </svg>
        <span>0 — 50 µm</span>
      </div>

      {/* Desktop Top-Left Forensic Case Stamp */}
      <div className="pointer-events-none absolute left-3 top-3 z-20 hidden flex-col gap-1 border-l-2 border-white bg-[#020306]/80 px-3 py-2 backdrop-blur-md lg:flex">
        <div className="flex items-center gap-1.5 font-mono text-[10px] tracking-widest text-[#99ccff]">
          <Microscope className="h-3.5 w-3.5" />
          <span>CASE #CYT-2026</span>
          <FourPointStar className="h-2.5 w-2.5 text-white" />
        </div>
        <div className="font-display text-sm font-bold uppercase tracking-wider text-white">
          {viewMode === 'specimen'
            ? activeMeta.name
            : `DIVISÃO // ${divisionType === 'mitosis' ? 'MITOSE' : 'MEIOSE'}`}
        </div>
        <div className="font-mono text-[10px] text-slate-400">
          {viewMode === 'specimen'
            ? `${taxonomy.code} • ${taxonomy.size}`
            : 'MOLECULAR DYNAMICS // REVERSÍVEL'}
        </div>
      </div>

      {/* Desktop Top-Right Blueprint Taxonomic Block */}
      <div className="pointer-events-none absolute right-3 top-3 z-20 hidden border border-white/15 bg-[#020306]/75 px-3 py-2 font-mono text-[10px] text-slate-400 backdrop-blur-md xl:block">
        <div className="flex items-center justify-between gap-6">
          <span className="text-[#6699ff]">DOMAIN</span>
          <span className="text-white">{taxonomy.domain}</span>
        </div>
        <div className="mt-0.5 flex items-center justify-between gap-6">
          <span className="text-[#6699ff]">KINGDOM</span>
          <span className="text-white">{taxonomy.kingdom}</span>
        </div>
        <div className="mt-2 flex items-center gap-1.5 text-[9px] text-slate-400">
          <span>0</span>
          <div className="h-1.5 w-16 border-x border-b border-white/60" />
          <span>50 µm</span>
        </div>
      </div>

      {/* Mobile-First Top Bar: Compact 2-tier on mobile, single unified bar on md+ */}
      <div className="pointer-events-none absolute inset-x-0 top-2 z-20 flex flex-col items-center gap-1.5 px-2.5 pt-[env(safe-area-inset-top)] md:top-3">
        <div className="reticle-box pointer-events-auto flex w-full max-w-md flex-col gap-1 border border-white/20 bg-[#020306]/90 p-1 shadow-2xl backdrop-blur-xl md:w-auto md:max-w-none md:flex-row md:items-center">
          {/* Primary Mode Switch with sliding layoutId highlight */}
          <div className="grid grid-cols-2 gap-1 md:flex">
            <button
              type="button"
              aria-pressed={viewMode === 'specimen'}
              onClick={() => {
                setViewMode('specimen');
                setDossierMenuOpen(false);
              }}
              className={`relative min-h-[38px] px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider transition-colors md:min-h-0 ${
                viewMode === 'specimen' ? 'text-black' : 'text-slate-400 hover:text-white'
              }`}
            >
              {viewMode === 'specimen' && (
                <motion.span
                  layoutId="mode-active-pill"
                  transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  className="absolute inset-0 bg-white"
                />
              )}
              <span className="relative z-10">Espécimes 3D</span>
            </button>
            <button
              type="button"
              aria-pressed={viewMode === 'division'}
              onClick={() => {
                setViewMode('division');
                setDossierMenuOpen(false);
                setIndexOpen(false);
              }}
              className={`relative flex min-h-[38px] items-center justify-center gap-1.5 px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider transition-colors md:min-h-0 ${
                viewMode === 'division' ? 'text-black' : 'text-slate-400 hover:text-white'
              }`}
            >
              {viewMode === 'division' && (
                <motion.span
                  layoutId="mode-active-pill"
                  transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  className="absolute inset-0 bg-[#6699ff]"
                />
              )}
              <GitBranch className="relative z-10 h-3.5 w-3.5" />
              <span className="relative z-10">Divisão 3D</span>
            </button>
          </div>

          <span className="mx-1 hidden h-4 w-px bg-white/15 md:inline-block" />

          {/* Sub-selector: Cell Types OR Mitosis/Meiosis */}
          <div className="flex items-center justify-center gap-1 overflow-x-auto">
            {viewMode === 'specimen' ? (
              CELL_TYPES.map((type) => {
                const meta = CELL_METADATA[type];
                const active = cellType === type;
                return (
                  <button
                    key={type}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setCellType(type)}
                    className={`relative flex min-h-[34px] flex-1 items-center justify-center gap-1.5 whitespace-nowrap px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider transition-colors md:min-h-0 md:flex-none md:py-1.5 md:text-[11px] ${
                      active ? 'text-white' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="cell-active-pill"
                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                        className="absolute inset-0 border border-[#99ccff]/70 bg-[#3b82f6]/20"
                      />
                    )}
                    <FourPointStar
                      className={`relative z-10 h-2.5 w-2.5 ${active ? 'text-[#99ccff]' : 'text-slate-600'}`}
                    />
                    <span className="relative z-10">{meta.shortName}</span>
                  </button>
                );
              })
            ) : (
              <>
                <button
                  type="button"
                  aria-pressed={divisionType === 'mitosis'}
                  onClick={() => setDivisionType('mitosis')}
                  className={`relative min-h-[34px] flex-1 px-3 py-1 font-mono text-[10px] uppercase tracking-wider transition-colors md:min-h-0 md:flex-none md:py-1.5 md:text-[11px] ${
                    divisionType === 'mitosis' ? 'text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {divisionType === 'mitosis' && (
                    <motion.span
                      layoutId="division-active-pill"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      className="absolute inset-0 border border-white/70 bg-white/15"
                    />
                  )}
                  <span className="relative z-10">Mitose</span>
                </button>
                <button
                  type="button"
                  aria-pressed={divisionType === 'meiosis'}
                  onClick={() => setDivisionType('meiosis')}
                  className={`relative min-h-[34px] flex-1 px-3 py-1 font-mono text-[10px] uppercase tracking-wider transition-colors md:min-h-0 md:flex-none md:py-1.5 md:text-[11px] ${
                    divisionType === 'meiosis'
                      ? 'text-[#99ccff]'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {divisionType === 'meiosis' && (
                    <motion.span
                      layoutId="division-active-pill"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      className="absolute inset-0 border border-[#6699ff]/70 bg-[#3b82f6]/20"
                    />
                  )}
                  <span className="relative z-10">Meiose</span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Desktop Left Vertical Tool Rack (hidden on mobile; replaced by Thumb-Zone Bottom Dock) */}
      <div className="pointer-events-auto absolute left-3 top-24 z-20 hidden flex-col gap-1.5 md:flex lg:top-28">
        {viewMode === 'specimen' && (
          <button
            type="button"
            aria-expanded={indexOpen}
            onClick={() => setIndexOpen((v) => !v)}
            title="Índice de organelas"
            className={`flex items-center gap-2 border px-2.5 py-2 font-mono text-[11px] uppercase tracking-wider backdrop-blur-md transition-all ${
              indexOpen
                ? 'border-white bg-white/15 text-white'
                : 'border-white/15 bg-[#020306]/85 text-slate-300 hover:border-[#6699ff]/60 hover:text-white'
            }`}
          >
            <List className="h-3.5 w-3.5" />
            <span>Evidências ({allCellOrganelles.length})</span>
          </button>
        )}

        {viewMode === 'specimen' && (
          <button
            type="button"
            aria-pressed={cutawayMode}
            onClick={toggleCutaway}
            title={cutawayMode ? 'Ver membrana inteira' : 'Ver corte transversal'}
            className={`flex items-center gap-2 border px-2.5 py-2 font-mono text-[11px] uppercase tracking-wider backdrop-blur-md transition-all ${
              cutawayMode
                ? 'border-[#6699ff]/80 bg-[#3b82f6]/15 text-[#99ccff]'
                : 'border-white/15 bg-[#020306]/85 text-slate-300 hover:border-white/35'
            }`}
          >
            {cutawayMode ? <Layers className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            <span>{cutawayMode ? 'Corte' : 'Inteira'}</span>
          </button>
        )}

        <button
          type="button"
          onClick={triggerResetCamera}
          title="Resetar câmera"
          className="flex items-center gap-2 border border-white/15 bg-[#020306]/85 px-2.5 py-2 font-mono text-[11px] uppercase tracking-wider text-slate-300 backdrop-blur-md transition-all hover:border-white/40 hover:text-white"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset</span>
        </button>

        <div className="my-1 h-px w-full bg-white/15" />

        <button
          type="button"
          aria-pressed={activeDossier === 'euk-prok'}
          onClick={() => setActiveDossier('euk-prok')}
          className={`flex items-center gap-2 border px-2.5 py-2 font-mono text-[11px] uppercase tracking-wider backdrop-blur-md transition-all ${
            activeDossier === 'euk-prok'
              ? 'border-white bg-white/15 text-white'
              : 'border-white/15 bg-[#020306]/85 text-slate-300 hover:border-[#6699ff]/60 hover:text-white'
          }`}
        >
          <Dna className="h-3.5 w-3.5" />
          <span>Euc × Proc</span>
        </button>

        <button
          type="button"
          aria-pressed={activeDossier === 'junctions'}
          onClick={() => setActiveDossier('junctions')}
          className={`flex items-center gap-2 border px-2.5 py-2 font-mono text-[11px] uppercase tracking-wider backdrop-blur-md transition-all ${
            activeDossier === 'junctions'
              ? 'border-white bg-white/15 text-white'
              : 'border-white/15 bg-[#020306]/85 text-slate-300 hover:border-[#6699ff]/60 hover:text-white'
          }`}
        >
          <Layers className="h-3.5 w-3.5" />
          <span>Junções</span>
        </button>

        <button
          type="button"
          aria-pressed={activeDossier === 'references'}
          onClick={() => setActiveDossier('references')}
          className={`flex items-center gap-2 border px-2.5 py-2 font-mono text-[11px] uppercase tracking-wider backdrop-blur-md transition-all ${
            activeDossier === 'references'
              ? 'border-white bg-white/15 text-white'
              : 'border-white/15 bg-[#020306]/85 text-slate-300 hover:border-[#6699ff]/60 hover:text-white'
          }`}
        >
          <BookOpen className="h-3.5 w-3.5" />
          <span>Fontes</span>
        </button>

        {onReplayIntro && (
          <button
            type="button"
            onClick={onReplayIntro}
            title="Rever animação de introdução"
            className="flex items-center gap-2 border border-white/15 bg-[#020306]/85 px-2.5 py-2 font-mono text-[11px] uppercase tracking-wider text-slate-400 backdrop-blur-md transition-all hover:border-white/40 hover:text-white"
          >
            <Film className="h-3.5 w-3.5" />
            <span>Intro</span>
          </button>
        )}
      </div>

      {/* MOBILE-FIRST THUMB-ZONE BOTTOM DOCK (< md) with smooth AnimatePresence */}
      <AnimatePresence>
        {showMobileDock && (
          <motion.div
            key="mobile-dock"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 40 }}
            transition={{ type: 'spring', stiffness: 340, damping: 28 }}
            className="pointer-events-none absolute inset-x-0 bottom-3 z-20 flex flex-col items-center gap-2 px-3 pb-[env(safe-area-inset-bottom)] md:hidden"
          >
            {/* Compact Dossier Popover above Bottom Dock */}
            <AnimatePresence>
              {dossierMenuOpen && (
                <motion.div
                  key="dossier-popover"
                  initial={{ opacity: 0, y: 14, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.96 }}
                  transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                  className="reticle-box pointer-events-auto grid w-full max-w-sm grid-cols-3 gap-1 border border-white/20 bg-[#020306]/95 p-1.5 shadow-2xl backdrop-blur-xl"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setActiveDossier('euk-prok');
                      setDossierMenuOpen(false);
                    }}
                    className="flex min-h-[44px] flex-col items-center justify-center gap-1 border border-white/10 bg-white/5 px-2 font-mono text-[10px] uppercase text-slate-200 active:bg-white/15"
                  >
                    <Dna className="h-4 w-4 text-[#99ccff]" />
                    <span>Euc×Proc</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveDossier('junctions');
                      setDossierMenuOpen(false);
                    }}
                    className="flex min-h-[44px] flex-col items-center justify-center gap-1 border border-white/10 bg-white/5 px-2 font-mono text-[10px] uppercase text-slate-200 active:bg-white/15"
                  >
                    <Layers className="h-4 w-4 text-[#99ccff]" />
                    <span>Junções</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveDossier('references');
                      setDossierMenuOpen(false);
                    }}
                    className="flex min-h-[44px] flex-col items-center justify-center gap-1 border border-white/10 bg-white/5 px-2 font-mono text-[10px] uppercase text-slate-200 active:bg-white/15"
                  >
                    <BookOpen className="h-4 w-4 text-[#99ccff]" />
                    <span>Fontes</span>
                  </button>
                  {onReplayIntro && (
                    <button
                      type="button"
                      onClick={() => {
                        setDossierMenuOpen(false);
                        onReplayIntro();
                      }}
                      className="col-span-3 flex min-h-[38px] items-center justify-center gap-2 border border-white/10 bg-black/50 px-2 font-mono text-[10px] uppercase tracking-wider text-slate-300 active:bg-white/15"
                    >
                      <Film className="h-3.5 w-3.5 text-[#99ccff]" />
                      <span>Rever Animação de Intro</span>
                    </button>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            {/* 4 Thumb-Friendly Action Buttons (>= 44px touch targets) */}
            <div className="reticle-box pointer-events-auto grid w-full max-w-sm grid-cols-4 gap-1 border border-white/20 bg-[#020306]/92 p-1 shadow-2xl backdrop-blur-xl">
              <button
                type="button"
                onClick={() => {
                  setDossierMenuOpen(false);
                  setIndexOpen(true);
                }}
                className="flex min-h-[46px] flex-col items-center justify-center gap-1 font-mono text-[10px] uppercase text-slate-200 active:bg-white/10"
              >
                <List className="h-4 w-4 text-[#99ccff]" />
                <span>Lista</span>
              </button>

              <button
                type="button"
                aria-pressed={cutawayMode}
                onClick={toggleCutaway}
                className={`flex min-h-[46px] flex-col items-center justify-center gap-1 font-mono text-[10px] uppercase active:bg-white/10 ${
                  cutawayMode ? 'bg-[#3b82f6]/15 text-[#99ccff]' : 'text-slate-300'
                }`}
              >
                {cutawayMode ? <Layers className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                <span>{cutawayMode ? 'Corte' : 'Inteira'}</span>
              </button>

              <button
                type="button"
                onClick={triggerResetCamera}
                className="flex min-h-[46px] flex-col items-center justify-center gap-1 font-mono text-[10px] uppercase text-slate-200 active:bg-white/10"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Reset</span>
              </button>

              <button
                type="button"
                aria-expanded={dossierMenuOpen}
                onClick={() => setDossierMenuOpen((v) => !v)}
                className={`flex min-h-[46px] flex-col items-center justify-center gap-1 font-mono text-[10px] uppercase active:bg-white/10 ${
                  dossierMenuOpen ? 'bg-white text-black' : 'text-slate-200'
                }`}
              >
                <FolderOpen className="h-4 w-4" />
                <span>Dossiês</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Collapsible Organelle Evidence Index */}
      {(indexChunkLoaded || (indexOpen && viewMode === 'specimen')) && (
        <Suspense fallback={null}>
          <OrganelleIndexModal
            open={indexOpen && viewMode === 'specimen'}
            cellName={activeMeta.name}
            organelles={organelles}
            totalCount={allCellOrganelles.length}
            inspectedCount={inspectedInCell}
            selectedOrganelle={selectedOrganelle}
            inspectedOrganelles={inspectedOrganelles}
            query={query}
            onQueryChange={setQuery}
            onSelectOrganelle={selectOrganelle}
            onClose={() => setIndexOpen(false)}
          />
        </Suspense>
      )}

      {/* Bottom Interactive Cell Division Player */}
      {(divisionChunkLoaded || viewMode === 'division') && (
        <Suspense fallback={null}>
          <DivisionControlsBar
            visible={viewMode === 'division'}
            divisionType={divisionType}
            divisionPhaseIndex={divisionPhaseIndex}
            isDivisionPlaying={isDivisionPlaying}
            onPrevPhase={() => {
              setDivisionPlaying(false);
              prevDivisionPhase();
            }}
            onNextPhase={() => {
              setDivisionPlaying(false);
              nextDivisionPhase();
            }}
            onTogglePlaying={toggleDivisionPlaying}
            onSelectPhase={(idx) => {
              setDivisionPlaying(false);
              setDivisionPhaseIndex(idx);
            }}
          />
        </Suspense>
      )}

      {/* Desktop Bottom Live Hover Readout / Gesture Hint (isolated subscription) */}
      {viewMode === 'specimen' && !selectedOrganelle && !activeDossier && (
        <DesktopHoverReadout />
      )}
    </>
  );
}
