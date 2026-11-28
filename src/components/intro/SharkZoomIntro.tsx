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
  | 'scales-scan-1'
  | 'scales-scan-2'
  | 'scales-lock'
  | 'colony-scan-1'
  | 'colony-scan-2'
  | 'colony-lock'
  | 'final-zoom';

// Off-center forensic scanning & lock-on coordinates (never dead-center!)
const SHARK_LOCK_POS = { x: 52, y: 42 };
const SCALES_SCAN_1 = { x: 34, y: 58 };
const SCALES_SCAN_2 = { x: 56, y: 62 };
const SCALES_LOCK_POS = { x: 63, y: 38 };

const COLONY_SCAN_1 = { x: 64, y: 40 };
const COLONY_SCAN_2 = { x: 54, y: 66 };
const COLONY_LOCK_POS = { x: 38, y: 56 };

function ForensicScannerFrame({
  xPercent,
  yPercent,
  label,
  code,
  locked,
  sizeClass = 'h-32 w-32 sm:h-40 sm:w-40',
}: {
  xPercent: number;
  yPercent: number;
  label: string;
  code: string;
  locked: boolean;
  sizeClass?: string;
}) {
  return (
    <motion.div
      initial={{ left: `${xPercent}%`, top: `${yPercent}%`, scale: 1.55, opacity: 0 }}
      animate={{
        left: `${xPercent}%`,
        top: `${yPercent}%`,
        scale: locked ? 1 : 1.14,
        opacity: 1,
      }}
      exit={{ scale: 3.6, opacity: 0 }}
      transition={{ type: 'spring', stiffness: 260, damping: 24 }}
      className={`pointer-events-none absolute z-30 -translate-x-1/2 -translate-y-1/2 will-change-transform ${sizeClass}`}
    >
      <div
        className={`relative h-full w-full border-[1.5px] transition-colors duration-200 ${
          locked
            ? 'border-white shadow-[0_0_32px_rgba(255,255,255,0.34)]'
            : 'border-[#99ccff]/80 border-dashed shadow-[0_0_18px_rgba(102,153,255,0.2)]'
        }`}
      >
        {/* Overlapping corner & edge mini-squares (1.jpg) */}
        <motion.div
          animate={{ scale: locked ? 1 : 0.75 }}
          className="absolute -left-3 -top-3 h-6 w-6 border-[1.5px] border-white bg-[#020306]/45"
        />
        <motion.div
          animate={{ scale: locked ? 1 : 0.75 }}
          className="absolute -bottom-3 -right-3 h-6 w-6 border-[1.5px] border-white bg-[#020306]/45"
        />
        <motion.div
          animate={{ opacity: locked ? 1 : 0.4 }}
          className="absolute -right-1.5 top-1/2 h-3 w-3 -translate-y-1/2 border border-white bg-[#020306]/50"
        />

        <div className="absolute -top-5 left-5 whitespace-nowrap font-mono text-[10px] tracking-widest text-white/95 drop-shadow">
          {locked ? code : 'SCANNING TARGET...'}
        </div>
        <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap bg-[#020306]/90 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-widest text-[#99ccff]">
          {locked ? `✦ ${label}` : 'BUSCANDO AMOSTRA'}
        </div>
      </div>
    </motion.div>
  );
}

const STAGE_TELEMETRY: Record<IntroStage, { mag: string; target: string }> = {
  'shark-swim': { mag: '1X', target: 'SPHYRNA MOKARRAN // ORGANISMO' },
  'shark-lock': { mag: '1X → 80X', target: 'ALVO TRAVADO // DERME DORSAL' },
  'scales-scan-1': { mag: '80X', target: 'VARRENDO ESCAMAS PLACOIDES...' },
  'scales-scan-2': { mag: '80X', target: 'SELECIONANDO DENTÍCULO...' },
  'scales-lock': { mag: '80X → 600X', target: 'ALVO TRAVADO // EPITÉLIO' },
  'colony-scan-1': { mag: '600X', target: 'VARRENDO COLÔNIA CELULAR...' },
  'colony-scan-2': { mag: '600X', target: 'SELECIONANDO CÉLULA VIVA...' },
  'colony-lock': { mag: '600X → 4000X', target: 'ALVO TRAVADO // CÉLULA INDIVIDUAL' },
  'final-zoom': { mag: '4000X', target: 'CARREGANDO MODELO 3D // CÉLULA ANIMAL' },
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
      window.setTimeout(() => setStage('shark-lock'), 2000),
      window.setTimeout(() => setStage('scales-scan-1'), 2900),
      window.setTimeout(() => setStage('scales-scan-2'), 3550),
      window.setTimeout(() => setStage('scales-lock'), 4150),
      window.setTimeout(() => setStage('colony-scan-1'), 5050),
      window.setTimeout(() => setStage('colony-scan-2'), 5750),
      window.setTimeout(() => setStage('colony-lock'), 6400),
      window.setTimeout(() => setStage('final-zoom'), 7300),
      window.setTimeout(() => onComplete(), 8100),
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
  const isScalesPhase =
    stage === 'scales-scan-1' || stage === 'scales-scan-2' || stage === 'scales-lock';
  const isColonyPhase =
    stage === 'colony-scan-1' ||
    stage === 'colony-scan-2' ||
    stage === 'colony-lock' ||
    stage === 'final-zoom';

  const activeScalePos =
    stage === 'scales-scan-1'
      ? SCALES_SCAN_1
      : stage === 'scales-scan-2'
        ? SCALES_SCAN_2
        : SCALES_LOCK_POS;

  const activeColonyPos =
    stage === 'colony-scan-1'
      ? COLONY_SCAN_1
      : stage === 'colony-scan-2'
        ? COLONY_SCAN_2
        : COLONY_LOCK_POS;

  return (
    <motion.div
      initial={{ opacity: 1 }}
      animate={{ opacity: stage === 'final-zoom' ? 0 : 1 }}
      transition={{ duration: 0.8, ease: 'easeInOut' }}
      className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-[#020306]"
    >
      <div className="forensic-grid pointer-events-none absolute inset-0 z-20 opacity-45" />
      <div className="forensic-grain pointer-events-none absolute inset-0 z-20" />
      <div className="abyssal-vignette pointer-events-none absolute inset-0 z-20" />

      {/* STAGE 1: Articulated Hammerhead Shark -> Freezes & zooms into off-center dorsal skin */}
      <AnimatePresence>
        {isSharkPhase && (
          <motion.div
            key="shark-scene"
            style={{ transformOrigin: `${SHARK_LOCK_POS.x}% ${SHARK_LOCK_POS.y}%` }}
            initial={{ opacity: 0, scale: 0.96, filter: 'blur(4px)' }}
            animate={{
              opacity: 1,
              scale: stage === 'shark-lock' ? 1.08 : 1,
              filter: 'blur(0px)',
            }}
            exit={{ opacity: 0, scale: 3.8, filter: 'blur(6px)' }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0 will-change-transform"
          >
            <HammerheadSharkScene swimming={stage === 'shark-swim' && !reducedMotion} />
            <AnimatePresence>
              {stage === 'shark-lock' && (
                <ForensicScannerFrame
                  key="shark-frame"
                  xPercent={SHARK_LOCK_POS.x}
                  yPercent={SHARK_LOCK_POS.y}
                  code="#99CCFF // DERME"
                  label="ESCAMAS PLACOIDES"
                  locked
                  sizeClass="h-28 w-28 sm:h-36 sm:w-36"
                />
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>

      {/* STAGE 2: Placoid Scales -> Scans off-center scales -> Rack-focus zoom into locked scale */}
      <AnimatePresence>
        {isScalesPhase && (
          <motion.div
            key="scales-scene"
            style={{ transformOrigin: `${SCALES_LOCK_POS.x}% ${SCALES_LOCK_POS.y}%` }}
            initial={{ opacity: 0, scale: 0.72, filter: 'blur(6px)' }}
            animate={{
              opacity: 1,
              scale: stage === 'scales-lock' ? 1.08 : 1.01,
              filter: 'blur(0px)',
            }}
            exit={{ opacity: 0, scale: 4.0, filter: 'blur(7px)' }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0 will-change-transform"
          >
            <SharkScalesScene
              active={stage !== 'scales-lock'}
              focusPoint={{ x: activeScalePos.x / 100, y: activeScalePos.y / 100 }}
            />
            <ForensicScannerFrame
              key="scales-frame"
              xPercent={activeScalePos.x}
              yPercent={activeScalePos.y}
              code="#6699FF // EPITÉLIO"
              label="COLÔNIA CELULAR"
              locked={stage === 'scales-lock'}
              sizeClass="h-32 w-32 sm:h-40 sm:w-40"
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* STAGE 3 & 4: Living Tightly Packed Cell Colony -> Scans off-center cells -> Rack-focus zoom into 3D Cell */}
      <AnimatePresence>
        {isColonyPhase && (
          <motion.div
            key="colony-scene"
            style={{ transformOrigin: `${COLONY_LOCK_POS.x}% ${COLONY_LOCK_POS.y}%` }}
            initial={{ opacity: 0, scale: 0.72, filter: 'blur(6px)' }}
            animate={{
              opacity: stage === 'final-zoom' ? 0 : 1,
              scale:
                stage === 'final-zoom'
                  ? 4.6
                  : stage === 'colony-lock'
                    ? 1.09
                    : 1.01,
              filter: stage === 'final-zoom' ? 'blur(7px)' : 'blur(0px)',
            }}
            transition={{ duration: 0.82, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0 will-change-transform"
          >
            <CellColonyScene
              active={stage === 'colony-scan-1' || stage === 'colony-scan-2'}
              focusPoint={{ x: activeColonyPos.x / 100, y: activeColonyPos.y / 100 }}
            />
            {stage !== 'final-zoom' && (
              <ForensicScannerFrame
                key="colony-frame"
                xPercent={activeColonyPos.x}
                yPercent={activeColonyPos.y}
                code="#FFFFFF // 4000X"
                label="CÉLULA ANIMAL 3D"
                locked={stage === 'colony-lock'}
                sizeClass="h-36 w-36 sm:h-44 sm:w-44"
              />
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile-First Safe-Area Telemetry & Skip Bar */}
      <div className="pointer-events-none absolute inset-x-3 top-3 z-40 flex items-start justify-between gap-2 pt-[env(safe-area-inset-top)] sm:inset-x-4 sm:top-4">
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
