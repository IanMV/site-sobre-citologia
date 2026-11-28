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
  X,
} from 'lucide-react';
import { CELL_METADATA, getOrganellesByCell } from '@/data/organelles';
import { CELL_DIVISION } from '@/data/topics';
import { useCellStore } from '@/store/useCellStore';
import type { CellType } from '@/types/cytology';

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

export function ControlsHUD() {
  const viewMode = useCellStore((s) => s.viewMode);
  const cellType = useCellStore((s) => s.cellType);
  const selectedOrganelle = useCellStore((s) => s.selectedOrganelle);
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
  const [query, setQuery] = useState('');
  const [divisionNotesOpen, setDivisionNotesOpen] = useState(true);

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
      {/* Cold Blueprint Grid + Analog Grain + Abyssal Chiaroscuro Vignette (1, 2, 3, 4.jpg) */}
      <div className="forensic-grid pointer-events-none absolute inset-0 z-10" />
      <div className="forensic-grain pointer-events-none absolute inset-0 z-10" />
      <div className="abyssal-vignette pointer-events-none absolute inset-0 z-10" />

      {/* Decorative 4-point star & chemistry ruler telemetry along margins (4.jpg) */}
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
        {/* Compact SVG Barcode (4.jpg) */}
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

      {/* Top-Left Forensic Case Stamp (1.jpg + 4.jpg) */}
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

      {/* Top-Right Blueprint Taxonomic Block (2.jpg) */}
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

      {/* Top-Center Floating Mode & Specimen Switcher */}
      <div className="pointer-events-none absolute inset-x-0 top-3 z-20 flex flex-col items-center gap-2 px-3">
        <div className="reticle-box pointer-events-auto flex flex-wrap items-center justify-center gap-1 border border-white/20 bg-[#020306]/88 p-1 shadow-2xl backdrop-blur-xl">
          <button
            type="button"
            onClick={() => setViewMode('specimen')}
            className={`px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider transition-all ${
              viewMode === 'specimen'
                ? 'bg-white text-black'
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
                ? 'bg-[#6699ff] text-black'
                : 'text-slate-400 hover:bg-white/5 hover:text-white'
            }`}
          >
            <GitBranch className="h-3.5 w-3.5" />
            <span>Divisão 3D</span>
          </button>

          <span className="mx-1 hidden h-4 w-px bg-white/15 sm:inline-block" />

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
                      ? 'border border-[#99ccff]/70 bg-[#3b82f6]/20 text-white'
                      : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                  }`}
                >
                  <FourPointStar
                    className={`h-2.5 w-2.5 ${active ? 'text-[#99ccff]' : 'text-slate-600'}`}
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
                    ? 'border border-white/70 bg-white/15 text-white'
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
                    ? 'border border-[#6699ff]/70 bg-[#3b82f6]/20 text-[#99ccff]'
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
                ? 'border-white bg-white/15 text-white'
                : 'border-white/15 bg-[#020306]/85 text-slate-300 hover:border-[#6699ff]/60 hover:text-white'
            }`}
          >
            <List className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">
              Evidências ({getOrganellesByCell(cellType).length})
            </span>
          </button>
        )}

        {viewMode === 'specimen' && (
          <button
            type="button"
            onClick={toggleCutaway}
            title={cutawayMode ? 'Ver membrana inteira' : 'Ver corte transversal'}
            className={`flex items-center gap-2 border px-2.5 py-2 font-mono text-[11px] uppercase tracking-wider backdrop-blur-md transition-all ${
              cutawayMode
                ? 'border-[#6699ff]/80 bg-[#3b82f6]/15 text-[#99ccff]'
                : 'border-white/15 bg-[#020306]/85 text-slate-300 hover:border-white/35'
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
          className="flex items-center gap-2 border border-white/15 bg-[#020306]/85 px-2.5 py-2 font-mono text-[11px] uppercase tracking-wider text-slate-300 backdrop-blur-md transition-all hover:border-white/40 hover:text-white"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Reset</span>
        </button>

        <div className="my-1 h-px w-full bg-white/15" />

        <button
          type="button"
          onClick={() => setActiveDossier('euk-prok')}
          title="Dossiê: Eucariontes vs Procariontes"
          className={`flex items-center gap-2 border px-2.5 py-2 font-mono text-[11px] uppercase tracking-wider backdrop-blur-md transition-all ${
            activeDossier === 'euk-prok'
              ? 'border-white bg-white/15 text-white'
              : 'border-white/15 bg-[#020306]/85 text-slate-300 hover:border-[#6699ff]/60 hover:text-white'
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
              ? 'border-white bg-white/15 text-white'
              : 'border-white/15 bg-[#020306]/85 text-slate-300 hover:border-[#6699ff]/60 hover:text-white'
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
              ? 'border-white bg-white/15 text-white'
              : 'border-white/15 bg-[#020306]/85 text-slate-300 hover:border-[#6699ff]/60 hover:text-white'
          }`}
        >
          <BookOpen className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Fontes</span>
        </button>
      </div>

      {/* Collapsible Organelle Evidence Index */}
      {indexOpen && viewMode === 'specimen' && (
        <aside className="reticle-box pointer-events-auto absolute bottom-3 left-3 top-24 z-30 flex w-72 max-w-[calc(100vw-1.5rem)] flex-col border border-white/20 bg-[#020306]/95 shadow-2xl backdrop-blur-xl lg:top-28">
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
            <div>
              <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-[#99ccff]">
                <FourPointStar className="h-2.5 w-2.5 text-white" />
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
                className="w-full border border-white/15 bg-black/70 py-2 pl-8 pr-3 font-mono text-[11px] text-slate-100 placeholder:text-slate-600 focus:border-[#6699ff] focus:outline-none"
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
                        ? 'border-white bg-white/10 text-white'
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

      {/* Bottom Interactive Cell Division Player */}
      {viewMode === 'division' && (
        <div className="pointer-events-none absolute inset-x-0 bottom-3 z-20 flex justify-center px-3">
          <div className="reticle-box pointer-events-auto w-full max-w-3xl border border-white/20 bg-[#020306]/92 p-3.5 shadow-2xl backdrop-blur-xl sm:p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-[#99ccff]">
                  <FourPointStar className="h-2.5 w-2.5 text-white" />
                  <span>
                    FASE {String(divisionPhaseIndex).padStart(2, '0')} /{' '}
                    {String(divisionSteps.length - 1).padStart(2, '0')}
                  </span>
                  <span className="text-slate-600">//</span>
                  <span className="text-slate-300">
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

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setDivisionPlaying(false);
                    prevDivisionPhase();
                  }}
                  className="flex items-center gap-1 border border-white/20 bg-white/5 px-2.5 py-1.5 font-mono text-[11px] uppercase text-slate-200 transition-colors hover:border-white hover:text-white"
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
                      ? 'border-white bg-white text-black'
                      : 'border-[#6699ff] bg-[#3b82f6]/20 text-[#99ccff] hover:bg-[#3b82f6]/35'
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
                  className="flex items-center gap-1 border border-white/20 bg-white/5 px-2.5 py-1.5 font-mono text-[11px] uppercase text-slate-200 transition-colors hover:border-white hover:text-white"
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
                        ? 'border-white bg-white font-bold text-black'
                        : idx < divisionPhaseIndex
                          ? 'border-[#6699ff]/50 bg-[#3b82f6]/20 text-[#99ccff]'
                          : 'border-white/10 bg-black/50 text-slate-400 hover:border-white/35 hover:text-white'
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
          <div className="flex items-center gap-2 border border-white/15 bg-[#020306]/85 px-4 py-1.5 font-mono text-[10px] uppercase tracking-widest text-slate-300 backdrop-blur-md">
            <FourPointStar className="h-2.5 w-2.5 text-[#99ccff]" />
            <span>ARRASTE PARA GIRAR • ZOOM • CLIQUE NA ORGANELA</span>
            <FourPointStar className="h-2.5 w-2.5 text-[#99ccff]" />
          </div>
        </div>
      )}
    </>
  );
}
