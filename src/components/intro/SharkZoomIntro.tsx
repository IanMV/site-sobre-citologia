import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { HammerheadSharkScene } from '@/components/intro/scenes/HammerheadSharkScene';
import { SharkScalesScene } from '@/components/intro/scenes/SharkScalesScene';
import { CellColonyScene } from '@/components/intro/scenes/CellColonyScene';
import { useViewportProfile } from '@/hooks/useViewportProfile';

interface SharkZoomIntroProps {
  onComplete: () => void;
}

type IntroStage =
  | 'shark-swim'
  | 'shark-lock'
  | 'scales-view'
  | 'scales-lock'
  | 'colony-view'
  | 'colony-lock'
  | 'final-zoom';

function WhiteForensicFrame({
  label,
  code,
  sizeClass = 'h-32 w-32 sm:h-40 sm:w-40',
}: {
  label: string;
  code: string;
  sizeClass?: string;
}) {
  return (
    <motion.div
      initial={{ scale: 1.65, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 3.8, opacity: 0 }}
      transition={{ type: 'spring', stiffness: 280, damping: 24 }}
      className={`pointer-events-none relative flex items-center justify-center will-change-transform ${sizeClass}`}
    >
      <div className="relative h-full w-full border-[1.5px] border-white shadow-[0_0_28px_rgba(255,255,255,0.28)]">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.05 }}
          className="absolute -left-3 -top-3 h-6 w-6 border-[1.5px] border-white bg-[#020306]/40"
        />
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.1 }}
          className="absolute -bottom-3 -right-3 h-6 w-6 border-[1.5px] border-white bg-[#020306]/40"
        />
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.14 }}
          className="absolute -right-1.5 top-1/2 h-3 w-3 -translate-y-1/2 border border-white bg-[#020306]/50"
        />
        <div className="absolute -top-5 left-5 whitespace-nowrap font-mono text-[10px] tracking-widest text-white/95 drop-shadow">
          {code}
        </div>
        <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap bg-[#020306]/90 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-widest text-[#99ccff]">
          ✦ {label}
        </div>
      </div>
    </motion.div>
  );
}

const STAGE_TELEMETRY: Record<IntroStage, { mag: string; target: string }> = {
  'shark-swim': { mag: '1X', target: 'SPHYRNA MOKARRAN // ORGANISMO' },
  'shark-lock': { mag: '1X → 80X', target: 'TRAVANDO ALVO // DERME' },
  'scales-view': { mag: '80X', target: 'ESCAMAS PLACOIDES // MICRO-SUPERFÍCIE' },
  'scales-lock': { mag: '80X → 600X', target: 'TRAVANDO ALVO // TECIDO EPITELIAL' },
  'colony-view': { mag: '600X', target: 'COLÔNIA CELULAR // TECIDO ANIMAL' },
  'colony-lock': { mag: '600X → 4000X', target: 'TRAVANDO ALVO // CÉLULA INDIVIDUAL' },
  'final-zoom': { mag: '4000X', target: 'INICIANDO MODELO 3D // CÉLULA ANIMAL' },
};

export function SharkZoomIntro({ onComplete }: SharkZoomIntroProps) {
  const { reducedMotion } = useViewportProfile();
  const [stage, setStage] = useState<IntroStage>('shark-swim');

  useEffect(() => {
    if (reducedMotion) {
      const quick = window.setTimeout(onComplete, 900);
      return () => window.clearTimeout(quick);
    }

    const timers: number[] = [
      window.setTimeout(() => setStage('shark-lock'), 2200),
      window.setTimeout(() => setStage('scales-view'), 3150),
      window.setTimeout(() => setStage('scales-lock'), 4150),
      window.setTimeout(() => setStage('colony-view'), 5100),
      window.setTimeout(() => setStage('colony-lock'), 6100),
      window.setTimeout(() => setStage('final-zoom'), 7000),
      window.setTimeout(() => onComplete(), 7750),
    ];

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === ' ') {
        onComplete();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      timers.forEach((t) => window.clearTimeout(t));
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onComplete, reducedMotion]);

  const telemetry = STAGE_TELEMETRY[stage];
  const isSharkPhase = stage === 'shark-swim' || stage === 'shark-lock';
  const isScalesPhase = stage === 'scales-view' || stage === 'scales-lock';
  const isColonyPhase =
    stage === 'colony-view' || stage === 'colony-lock' || stage === 'final-zoom';

  return (
    <motion.div
      initial={{ opacity: 1 }}
      animate={{ opacity: stage === 'final-zoom' ? 0 : 1 }}
      transition={{ duration: 0.75, ease: 'easeInOut' }}
      className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-[#020306]"
    >
      <div className="forensic-grid pointer-events-none absolute inset-0 z-20 opacity-45" />
      <div className="forensic-grain pointer-events-none absolute inset-0 z-20" />
      <div className="abyssal-vignette pointer-events-none absolute inset-0 z-20" />

      {/* STAGE 1: Independent Articulated Hammerhead Shark Scene */}
      <AnimatePresence>
        {isSharkPhase && (
          <motion.div
            key="shark-scene"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: stage === 'shark-lock' ? 1.06 : 1 }}
            exit={{ opacity: 0, scale: 3.8 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0 flex items-center justify-center will-change-transform"
          >
            <HammerheadSharkScene swimming={stage === 'shark-swim' && !reducedMotion} />

            <div className="absolute inset-0 flex items-center justify-center">
              <AnimatePresence>
                {stage === 'shark-lock' && (
                  <WhiteForensicFrame
                    key="shark-frame"
                    code="#99CCFF // DERME"
                    label="ESCAMAS PLACOIDES"
                    sizeClass="h-28 w-28 sm:h-36 sm:w-36"
                  />
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* STAGE 2: Independent Procedural Shark Scales Scene */}
      <AnimatePresence>
        {isScalesPhase && (
          <motion.div
            key="scales-scene"
            initial={{ opacity: 0, scale: 0.62 }}
            animate={{ opacity: 1, scale: 1.04 }}
            exit={{ opacity: 0, scale: 3.8 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0 flex items-center justify-center will-change-transform"
          >
            <SharkScalesScene active={stage === 'scales-view'} />
            <div className="absolute inset-0 flex items-center justify-center">
              <AnimatePresence>
                {stage === 'scales-lock' && (
                  <WhiteForensicFrame
                    key="scales-frame"
                    code="#6699FF // EPITÉLIO"
                    label="COLÔNIA CELULAR"
                    sizeClass="h-32 w-32 sm:h-40 sm:w-40"
                  />
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* STAGE 3 & 4: Independent Organic Cell Colony Scene -> Final Zoom into 3D Cell */}
      <AnimatePresence>
        {isColonyPhase && (
          <motion.div
            key="colony-scene"
            initial={{ opacity: 0, scale: 0.62 }}
            animate={{
              opacity: stage === 'final-zoom' ? 0 : 1,
              scale: stage === 'final-zoom' ? 4.4 : 1.03,
            }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0 flex items-center justify-center will-change-transform"
          >
            <CellColonyScene active={stage === 'colony-view'} />
            <div className="absolute inset-0 flex items-center justify-center">
              <AnimatePresence>
                {stage === 'colony-lock' && (
                  <WhiteForensicFrame
                    key="colony-frame"
                    code="#FFFFFF // 4000X"
                    label="CÉLULA ANIMAL 3D"
                    sizeClass="h-36 w-36 sm:h-44 sm:w-44"
                  />
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile-First Safe-Area Telemetry & Skip Bar */}
      <div className="pointer-events-none absolute inset-x-3 top-3 z-30 flex items-start justify-between gap-2 pt-[env(safe-area-inset-top)] sm:inset-x-4 sm:top-4">
        <div className="max-w-[66%] border-l-2 border-white bg-[#020306]/85 px-2.5 py-1.5 font-mono backdrop-blur-md sm:px-3 sm:py-2">
          <div className="text-[9px] tracking-widest text-[#99ccff] sm:text-[10px]">
            ✦ MAGNIFICAÇÃO // {telemetry.mag}
          </div>
          <div className="mt-0.5 truncate text-[10px] font-semibold uppercase tracking-wider text-white sm:text-xs">
            {telemetry.target}
          </div>
        </div>

        <button
          type="button"
          onClick={onComplete}
          className="pointer-events-auto flex min-h-[44px] items-center border border-white/25 bg-[#020306]/85 px-3 font-mono text-[10px] uppercase tracking-widest text-slate-200 backdrop-blur-md transition-colors hover:border-white hover:text-white active:bg-white/10"
        >
          Pular
        </button>
      </div>
    </motion.div>
  );
}
