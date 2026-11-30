import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Pause,
  Play,
} from 'lucide-react';
import { CELL_DIVISION } from '@/data/topics';
import { useViewportProfile } from '@/hooks/useViewportProfile';

export interface DivisionStepItem {
  step: number;
  title: string;
  summary: string;
  description: string;
}

interface DivisionControlsBarProps {
  visible: boolean;
  divisionType: 'mitosis' | 'meiosis';
  divisionPhaseIndex: number;
  isDivisionPlaying: boolean;
  onPrevPhase: () => void;
  onNextPhase: () => void;
  onTogglePlaying: () => void;
  onSelectPhase: (idx: number) => void;
}

export function DivisionControlsBar({
  visible,
  divisionType,
  divisionPhaseIndex,
  isDivisionPlaying,
  onPrevPhase,
  onNextPhase,
  onTogglePlaying,
  onSelectPhase,
}: DivisionControlsBarProps) {
  const { isCompactHeight } = useViewportProfile();
  const [divisionNotesOpen, setDivisionNotesOpen] = useState(() => !isCompactHeight);

  const divisionSteps = useMemo<DivisionStepItem[]>(() => {
    const interphase: DivisionStepItem = {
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

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="division-player"
          initial={{ opacity: 0, y: 48 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 48 }}
          transition={{ type: 'spring', stiffness: 320, damping: 28 }}
          className="pointer-events-none absolute inset-x-0 bottom-2 z-20 flex justify-center px-2.5 pb-[env(safe-area-inset-bottom)] sm:bottom-3 sm:px-3"
        >
          <div className="reticle-box pointer-events-auto w-full max-w-3xl border border-white/20 bg-[#020306]/94 p-3 shadow-2xl backdrop-blur-md sm:p-4 md:backdrop-blur-xl">
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${divisionType}-${divisionPhaseIndex}`}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.18 }}
                  className="min-w-0 flex-1"
                >
                  <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-[#99ccff]">
                    <span aria-hidden="true" className="text-white">
                      ✦
                    </span>
                    <span>
                      FASE {String(divisionPhaseIndex).padStart(2, '0')} /{' '}
                      {String(divisionSteps.length - 1).padStart(2, '0')}
                    </span>
                  </div>
                  <h2 className="mt-0.5 truncate font-display text-sm font-bold uppercase text-white sm:text-lg">
                    {currentDivisionStep.title}
                  </h2>
                </motion.div>
              </AnimatePresence>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={onPrevPhase}
                  className="flex min-h-[42px] min-w-[42px] items-center justify-center gap-1 border border-white/20 bg-white/5 px-2.5 font-mono text-[11px] uppercase text-slate-200 transition-colors hover:border-white hover:text-white active:bg-white/15"
                  title="Reverter para fase anterior"
                >
                  <ChevronLeft className="h-4 w-4" />
                  <span className="hidden sm:inline">Reverter</span>
                </button>

                <button
                  type="button"
                  aria-pressed={isDivisionPlaying}
                  onClick={onTogglePlaying}
                  className={`flex min-h-[42px] items-center justify-center gap-1.5 border px-3 font-mono text-[11px] font-semibold uppercase transition-colors ${
                    isDivisionPlaying
                      ? 'border-white bg-white text-black'
                      : 'border-[#6699ff] bg-[#3b82f6]/20 text-[#99ccff] hover:bg-[#3b82f6]/35'
                  }`}
                >
                  {isDivisionPlaying ? (
                    <>
                      <Pause className="h-4 w-4" />
                      <span>Pausar</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4" />
                      <span>Animar</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={onNextPhase}
                  className="flex min-h-[42px] min-w-[42px] items-center justify-center gap-1 border border-white/20 bg-white/5 px-2.5 font-mono text-[11px] uppercase text-slate-200 transition-colors hover:border-white hover:text-white active:bg-white/15"
                  title="Avançar para próxima fase"
                >
                  <span className="hidden sm:inline">Avançar</span>
                  <ChevronRight className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  aria-expanded={divisionNotesOpen}
                  onClick={() => setDivisionNotesOpen((v) => !v)}
                  className="flex min-h-[42px] min-w-[42px] items-center justify-center border border-white/15 text-slate-400 hover:text-white"
                  aria-label="Alternar notas da fase"
                >
                  {divisionNotesOpen ? (
                    <ChevronDown className="h-4 w-4" />
                  ) : (
                    <ChevronUp className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <div className="mt-2.5 flex snap-x gap-1 overflow-x-auto pb-1">
              {divisionSteps.map((step, idx) => {
                const active = idx === divisionPhaseIndex;
                return (
                  <button
                    key={step.title}
                    type="button"
                    aria-current={active ? 'step' : undefined}
                    onClick={() => onSelectPhase(idx)}
                    className={`min-h-[34px] shrink-0 snap-start border px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider transition-all ${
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

            <AnimatePresence initial={false}>
              {divisionNotesOpen && (
                <motion.p
                  key={`note-${divisionType}-${divisionPhaseIndex}`}
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2 }}
                  className="mt-2 overflow-hidden border-t border-white/10 pt-2 text-xs leading-relaxed text-slate-300"
                >
                  {currentDivisionStep.description}
                </motion.p>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
