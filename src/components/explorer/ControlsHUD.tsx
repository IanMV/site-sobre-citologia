import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Dna,
  Eye,
  GitBranch,
  Layers,
  List,
  Microscope,
  Pause,
  Play,
  RotateCcw,
  Search,
  Tag,
  X,
} from 'lucide-react';
import { CELL_METADATA, getOrganellesByCell } from '@/data/organelles';
import { CELL_DIVISION } from '@/data/topics';
import { useCellStore } from '@/store/useCellStore';
import type { CellType } from '@/types/cytology';

const CELL_TYPES: CellType[] = ['animal', 'plant', 'prokaryote'];

const TAXONOMY_META: Record<CellType, { label: string; size: string; stain: string }> = {
  animal: { label: 'EUKARYOTA // ANIMALIA', size: '~25 µm', stain: 'FLUOR-CYTO-01' },
  plant: { label: 'EUKARYOTA // PLANTAE', size: '~100 µm', stain: 'CHLORO-BLUE-02' },
  prokaryote: { label: 'PROKARYOTA // BACTERIA', size: '~2.5 µm', stain: 'GRAM-ACID-03' },
};

export function ControlsHUD() {
  const viewMode = useCellStore((s) => s.viewMode);
  const cellType = useCellStore((s) => s.cellType);
  const selectedOrganelle = useCellStore((s) => s.selectedOrganelle);
  const showLabels = useCellStore((s) => s.showLabels);
  const cutawayMode = useCellStore((s) => s.cutawayMode);
  const divisionType = useCellStore((s) => s.divisionType);
  const divisionPhaseIndex = useCellStore((s) => s.divisionPhaseIndex);
  const isDivisionPlaying = useCellStore((s) => s.isDivisionPlaying);
  const activeDossier = useCellStore((s) => s.activeDossier);

  const setViewMode = useCellStore((s) => s.setViewMode);
  const setCellType = useCellStore((s) => s.setCellType);
  const selectOrganelle = useCellStore((s) => s.selectOrganelle);
  const toggleLabels = useCellStore((s) => s.toggleLabels);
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
  const [query, setQuery] = useState('');
  const [divisionNotesOpen, setDivisionNotesOpen] = useState(true);

  // Auto-play interval for cell division phases
  useEffect(() => {
    if (viewMode !== 'division' || !isDivisionPlaying) return;
    const id = window.setInterval(() => {
      nextDivisionPhase();
    }, 2800);
    return () => window.clearInterval(id);
  }, [viewMode, isDivisionPlaying, nextDivisionPhase]);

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

  const divisionSteps = useMemo(() => {
    const interphase = {
      step: 0,
      title: 'Interfase',
      summary: 'G1, S e G2 — duplicação do DNA e preparo celular',
      description: CELL_DIVISION.interphaseIntro,
    };
    const phases =
      divisionType === 'mitosis'
        ? CELL_DIVISION.mitosis.phases
        : CELL_DIVISION.meiosis.phases;
    return [interphase, ...phases];
  }, [divisionType]);

  const currentDivisionStep = divisionSteps[divisionPhaseIndex] ?? divisionSteps[0];
  const activeMeta = CELL_METADATA[cellType];
  const taxonomy = TAXONOMY_META[cellType];

  return (
    <>
      {/* Non-interactive Forensic Microscope Overlay Frame */}
      <div className="forensic-grid pointer-events-none absolute inset-0 z-10" />
      <div className="forensic-grain pointer-events-none absolute inset-0 z-10" />
      <div className="microscope-vignette pointer-events-none absolute inset-0 z-10" />

      {/* Top-Left Forensic Case Stamp */}
      <div className="pointer-events-none absolute left-3 top-3 z-20 hidden flex-col gap-1 border-l-2 border-[#c4f000] bg-[#05060a]/75 px-3 py-2 backdrop-blur-md lg:flex">
        <div className="flex items-center gap-2 font-mono text-[10px] tracking-widest text-[#c4f000]">
          <Microscope className="h-3.5 w-3.5" />
          <span>CASE #CYT-2026 // LAB-3D</span>
        </div>
        <div className="font-display text-sm font-bold uppercase tracking-wider text-white">
          {viewMode === 'specimen' ? activeMeta.name : `DIVISÃO // ${divisionType === 'mitosis' ? 'MITOSE' : 'MEIOSE'}`}
        </div>
        <div className="font-mono text-[10px] text-slate-400">
          {viewMode === 'specimen' ? `${taxonomy.label} • ${taxonomy.size}` : 'SIMULAÇÃO REVERSÍVEL EM TEMPO REAL'}
        </div>
      </div>

      {/* Top-Right Forensic Telemetry & Scale Block (Blueprint inspired) */}
      <div className="pointer-events-none absolute right-3 top-3 z-20 hidden border border-white/10 bg-[#05060a]/70 px-3 py-2 font-mono text-[10px] text-slate-400 backdrop-blur-md xl:block">
        <div className="flex items-center justify-between gap-6">
          <span className="text-[#6699ff]">STAIN</span>
          <span className="text-slate-200">{taxonomy.stain}</span>
        </div>
        <div className="mt-0.5 flex items-center justify-between gap-6">
          <span className="text-[#6699ff]">MAG</span>
          <span className="text-slate-200">4000X // FLUOR</span>
        </div>
        {/* Technical Scale Bar */}
        <div className="mt-2 flex items-center gap-1.5">
          <span>0</span>
          <div className="h-1.5 w-16 border-x border-b border-[#c4f000]/70" />
          <span>50 µm</span>
        </div>
      </div>

      {/* Top-Center Floating Mode & Specimen Bar */}
      <div className="pointer-events-none absolute inset-x-0 top-3 z-20 flex flex-col items-center gap-2 px-3">
        <div className="reticle-box pointer-events-auto flex flex-wrap items-center justify-center gap-1 border border-white/15 bg-[#05060a]/85 p-1 shadow-2xl backdrop-blur-xl">
          {/* Primary Mode Switch */}
          <button
            type="button"
            onClick={() => setViewMode('specimen')}
            className={`px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider transition-all ${
              viewMode === 'specimen'
                ? 'bg-[#6699ff] text-slate-950'
                : 'text-slate-400 hover:bg-white/5 hover:text-white'
            }`}
          >
            Espécimes 3D
          </button>
          <button
            type="button"
            onClick={() => setViewMode('division')}
            className={`flex items-center gap-1.5 px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider transition-all ${
              viewMode === 'division'
                ? 'bg-[#c4f000] text-slate-950'
                : 'text-slate-400 hover:bg-white/5 hover:text-white'
            }`}
          >
            <GitBranch className="h-3.5 w-3.5" />
            <span>Divisão 3D</span>
          </button>

          <span className="mx-1 hidden h-4 w-px bg-white/15 sm:inline-block" />

          {/* Sub-selector: Cell Types OR Mitosis/Meiosis */}
          {viewMode === 'specimen' ? (
            CELL_TYPES.map((type) => {
              const meta = CELL_METADATA[type];
              const active = cellType === type;
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => setCellType(type)}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 font-mono text-[11px] uppercase tracking-wider transition-all ${
                    active
                      ? 'border border-white/30 bg-white/10 text-white'
                      : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                  }`}
                >
                  <span
                    className="h-1.5 w-1.5"
                    style={{ backgroundColor: meta.accentColor }}
                  />
                  <span>{meta.shortName}</span>
                </button>
              );
            })
          ) : (
            <>
              <button
                type="button"
                onClick={() => setDivisionType('mitosis')}
                className={`px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider transition-all ${
                  divisionType === 'mitosis'
                    ? 'border border-[#c4f000]/60 bg-[#c4f000]/15 text-[#c4f000]'
                    : 'text-slate-400 hover:bg-white/5 hover:text-white'
                }`}
              >
                Mitose
              </button>
              <button
                type="button"
                onClick={() => setDivisionType('meiosis')}
                className={`px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider transition-all ${
                  divisionType === 'meiosis'
                    ? 'border border-[#e879f9]/60 bg-[#e879f9]/15 text-[#e879f9]'
                    : 'text-slate-400 hover:bg-white/5 hover:text-white'
                }`}
              >
                Meiose
              </button>
            </>
          )}
        </div>
      </div>

      {/* Left Vertical Forensic Tool Rack & Dossiers */}
      <div className="pointer-events-auto absolute left-3 top-24 z-20 flex flex-col gap-1.5 lg:top-28">
        {viewMode === 'specimen' && (
          <button
            type="button"
            onClick={() => setIndexOpen((v) => !v)}
            title="Índice de organelas"
            className={`flex items-center gap-2 border px-2.5 py-2 font-mono text-[11px] uppercase tracking-wider backdrop-blur-md transition-all ${
              indexOpen
                ? 'border-[#c4f000] bg-[#c4f000]/15 text-[#c4f000]'
                : 'border-white/15 bg-[#05060a]/80 text-slate-200 hover:border-[#6699ff]/60'
            }`}
          >
            <List className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Evidências ({getOrganellesByCell(cellType).length})</span>
          </button>
        )}

        <button
          type="button"
          onClick={toggleLabels}
          title={showLabels ? 'Ocultar miras 3D' : 'Mostrar miras 3D'}
          className={`flex items-center gap-2 border px-2.5 py-2 font-mono text-[11px] uppercase tracking-wider backdrop-blur-md transition-all ${
            showLabels
              ? 'border-[#6699ff] bg-[#6699ff]/15 text-[#99ccff]'
              : 'border-white/15 bg-[#05060a]/80 text-slate-300 hover:border-white/30'
          }`}
        >
          <Tag className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Miras 3D</span>
        </button>

        {viewMode === 'specimen' && (
          <button
            type="button"
            onClick={toggleCutaway}
            title={cutawayMode ? 'Ver membrana inteira' : 'Ver corte transversal'}
            className={`flex items-center gap-2 border px-2.5 py-2 font-mono text-[11px] uppercase tracking-wider backdrop-blur-md transition-all ${
              cutawayMode
                ? 'border-[#6699ff] bg-[#6699ff]/15 text-[#99ccff]'
                : 'border-white/15 bg-[#05060a]/80 text-slate-300 hover:border-white/30'
            }`}
          >
            {cutawayMode ? <Layers className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            <span className="hidden sm:inline">{cutawayMode ? 'Corte' : 'Inteira'}</span>
          </button>
        )}

        <button
          type="button"
          onClick={triggerResetCamera}
          title="Resetar câmera"
          className="flex items-center gap-2 border border-white/15 bg-[#05060a]/80 px-2.5 py-2 font-mono text-[11px] uppercase tracking-wider text-slate-300 backdrop-blur-md transition-all hover:border-white/30 hover:text-white"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Reset</span>
        </button>

        {/* Forensic Case Dossiers (Replaces conventional site nav!) */}
        <div className="my-1 h-px w-full bg-white/15" />

        <button
          type="button"
          onClick={() => setActiveDossier('euk-prok')}
          title="Dossiê: Eucariontes vs Procariontes"
          className={`flex items-center gap-2 border px-2.5 py-2 font-mono text-[11px] uppercase tracking-wider backdrop-blur-md transition-all ${
            activeDossier === 'euk-prok'
              ? 'border-[#c4f000] bg-[#c4f000]/15 text-[#c4f000]'
              : 'border-white/15 bg-[#05060a]/80 text-slate-300 hover:border-[#c4f000]/50'
          }`}
        >
          <Dna className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Euc × Proc</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveDossier('junctions')}
          title="Dossiê: Junções Celulares"
          className={`flex items-center gap-2 border px-2.5 py-2 font-mono text-[11px] uppercase tracking-wider backdrop-blur-md transition-all ${
            activeDossier === 'junctions'
              ? 'border-[#c4f000] bg-[#c4f000]/15 text-[#c4f000]'
              : 'border-white/15 bg-[#05060a]/80 text-slate-300 hover:border-[#c4f000]/50'
          }`}
        >
          <Layers className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Junções</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveDossier('references')}
          title="Arquivo de Referências"
          className={`flex items-center gap-2 border px-2.5 py-2 font-mono text-[11px] uppercase tracking-wider backdrop-blur-md transition-all ${
            activeDossier === 'references'
              ? 'border-[#c4f000] bg-[#c4f000]/15 text-[#c4f000]'
              : 'border-white/15 bg-[#05060a]/80 text-slate-300 hover:border-[#c4f000]/50'
          }`}
        >
          <BookOpen className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Fontes</span>
        </button>
      </div>

      {/* Collapsible Organelle Evidence Index */}
      {indexOpen && viewMode === 'specimen' && (
        <aside className="reticle-box pointer-events-auto absolute bottom-3 left-3 top-24 z-30 flex w-72 max-w-[calc(100vw-1.5rem)] flex-col border border-white/15 bg-[#05060a]/95 shadow-2xl backdrop-blur-xl lg:top-28">
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
            <div>
              <span className="font-mono text-[10px] uppercase tracking-widest text-[#c4f000]">
                EVIDENCE INDEX
              </span>
              <h2 className="font-display text-sm font-bold uppercase text-white">
                {activeMeta.name}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setIndexOpen(false)}
              className="p-1 text-slate-400 hover:bg-white/10 hover:text-white"
              aria-label="Fechar índice"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="p-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="FILTRAR ESTRUTURA..."
                className="w-full border border-white/15 bg-black/60 py-2 pl-8 pr-3 font-mono text-[11px] text-slate-100 placeholder:text-slate-600 focus:border-[#c4f000] focus:outline-none"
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
                      selectOrganelle(org.id);
                      if (window.innerWidth < 768) {
                        setIndexOpen(false);
                      }
                    }}
                    className={`flex w-full items-center gap-2.5 border px-3 py-2 text-left transition-all ${
                      active
                        ? 'border-[#c4f000] bg-[#c4f000]/10 text-white'
                        : 'border-transparent text-slate-300 hover:border-white/15 hover:bg-white/5'
                    }`}
                  >
                    <span className="font-mono text-[10px] text-slate-500">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span
                      className="h-2 w-2 shrink-0"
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
                  </button>
                </li>
              );
            })}
          </ul>
        </aside>
      )}

      {/* Bottom Interactive Cell Division Controls (Reversible Animation Player!) */}
      {viewMode === 'division' && (
        <div className="pointer-events-none absolute inset-x-0 bottom-3 z-20 flex justify-center px-3">
          <div className="reticle-box pointer-events-auto w-full max-w-3xl border border-white/15 bg-[#05060a]/92 p-3.5 shadow-2xl backdrop-blur-xl sm:p-4">
            {/* Header row: Current Phase + Transport Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-[#c4f000]">
                  <span>
                    FASE {String(divisionPhaseIndex).padStart(2, '0')} /{' '}
                    {String(divisionSteps.length - 1).padStart(2, '0')}
                  </span>
                  <span className="text-slate-600">//</span>
                  <span className="text-[#6699ff]">
                    {divisionType === 'mitosis'
                      ? CELL_DIVISION.mitosis.badge
                      : CELL_DIVISION.meiosis.badge}
                  </span>
                </div>
                <h2 className="mt-0.5 font-display text-base font-bold uppercase text-white sm:text-lg">
                  {currentDivisionStep.title}{' '}
                  <span className="font-sans text-xs font-normal normal-case text-slate-400">
                    — {currentDivisionStep.summary}
                  </span>
                </h2>
              </div>

              {/* Transport buttons: Reverse, Play/Pause, Forward */}
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setDivisionPlaying(false);
                    prevDivisionPhase();
                  }}
                  className="flex items-center gap-1 border border-white/20 bg-white/5 px-2.5 py-1.5 font-mono text-[11px] uppercase text-slate-200 transition-colors hover:border-[#6699ff] hover:text-white"
                  title="Reverter para fase anterior"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Reverter</span>
                </button>

                <button
                  type="button"
                  onClick={toggleDivisionPlaying}
                  className={`flex items-center gap-1.5 border px-3 py-1.5 font-mono text-[11px] font-semibold uppercase transition-colors ${
                    isDivisionPlaying
                      ? 'border-[#c4f000] bg-[#c4f000] text-slate-950'
                      : 'border-[#c4f000]/60 bg-[#c4f000]/15 text-[#c4f000] hover:bg-[#c4f000]/25'
                  }`}
                >
                  {isDivisionPlaying ? (
                    <>
                      <Pause className="h-3.5 w-3.5" />
                      <span>Pausar</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5" />
                      <span>Animar</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setDivisionPlaying(false);
                    nextDivisionPhase();
                  }}
                  className="flex items-center gap-1 border border-white/20 bg-white/5 px-2.5 py-1.5 font-mono text-[11px] uppercase text-slate-200 transition-colors hover:border-[#6699ff] hover:text-white"
                  title="Avançar para próxima fase"
                >
                  <span className="hidden sm:inline">Avançar</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>

                <button
                  type="button"
                  onClick={() => setDivisionNotesOpen((v) => !v)}
                  className="border border-white/15 p-1.5 text-slate-400 hover:text-white"
                  aria-label="Alternar notas da fase"
                >
                  {divisionNotesOpen ? (
                    <ChevronDown className="h-3.5 w-3.5" />
                  ) : (
                    <ChevronUp className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
            </div>

            {/* Interactive Timeline Scrubber */}
            <div className="mt-3 flex gap-1 overflow-x-auto pb-1">
              {divisionSteps.map((step, idx) => {
                const active = idx === divisionPhaseIndex;
                return (
                  <button
                    key={step.title}
                    type="button"
                    onClick={() => {
                      setDivisionPlaying(false);
                      setDivisionPhaseIndex(idx);
                    }}
                    className={`shrink-0 border px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider transition-all ${
                      active
                        ? 'border-[#c4f000] bg-[#c4f000] font-bold text-slate-950'
                        : idx < divisionPhaseIndex
                          ? 'border-[#6699ff]/40 bg-[#6699ff]/15 text-[#99ccff]'
                          : 'border-white/10 bg-black/40 text-slate-400 hover:border-white/30 hover:text-white'
                    }`}
                  >
                    {String(idx).padStart(2, '0')} {step.title}
                  </button>
                );
              })}
            </div>

            {divisionNotesOpen && (
              <p className="mt-2.5 border-t border-white/10 pt-2.5 text-xs leading-relaxed text-slate-300">
                {currentDivisionStep.description}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Subtle Bottom Hint in Specimen Mode */}
      {viewMode === 'specimen' && !selectedOrganelle && !activeDossier && (
        <div className="pointer-events-none absolute inset-x-0 bottom-4 z-10 flex justify-center px-4">
          <div className="border border-white/15 bg-[#05060a]/80 px-4 py-1.5 font-mono text-[10px] uppercase tracking-widest text-slate-300 backdrop-blur-md">
            ARRASTE PARA GIRAR • PINÇA/SCROLL ZOOM • CLIQUE NA ORGANELA PARA LAUDO
          </div>
        </div>
      )}
    </>
  );
}
