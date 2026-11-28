import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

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
      initial={{ scale: 1.7, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 4.5, opacity: 0 }}
      transition={{ type: 'spring', stiffness: 250, damping: 22 }}
      className={`pointer-events-none relative flex items-center justify-center ${sizeClass}`}
    >
      <div className="relative h-full w-full border-[1.5px] border-white shadow-[0_0_32px_rgba(255,255,255,0.3)]">
        {/* Overlapping corner & edge mini-squares (1.jpg) */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.06 }}
          className="absolute -left-3 -top-3 h-6 w-6 border-[1.5px] border-white bg-[#020306]/40"
        />
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.12 }}
          className="absolute -bottom-3 -right-3 h-6 w-6 border-[1.5px] border-white bg-[#020306]/40"
        />
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.16 }}
          className="absolute -right-1.5 top-1/2 h-3 w-3 -translate-y-1/2 border border-white bg-[#020306]/50"
        />
        <div className="absolute -top-5 left-5 whitespace-nowrap font-mono text-[10px] tracking-widest text-white/95 drop-shadow">
          {code}
        </div>
        <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap bg-[#020306]/90 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-widest text-[#99ccff] backdrop-blur-sm">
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
  const [stage, setStage] = useState<IntroStage>('shark-swim');

  useEffect(() => {
    // Eagerly preload all 3 photorealistic frames
    ['/intro/shark.jpg', '/intro/scales.jpg', '/intro/colony.jpg'].forEach((src) => {
      const img = new Image();
      img.src = src;
    });

    const timers: number[] = [
      window.setTimeout(() => setStage('shark-lock'), 1750),
      window.setTimeout(() => setStage('scales-view'), 2700),
      window.setTimeout(() => setStage('scales-lock'), 3750),
      window.setTimeout(() => setStage('colony-view'), 4700),
      window.setTimeout(() => setStage('colony-lock'), 5750),
      window.setTimeout(() => setStage('final-zoom'), 6700),
      window.setTimeout(() => onComplete(), 7550),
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
  }, [onComplete]);

  const telemetry = STAGE_TELEMETRY[stage];
  const isSharkPhase = stage === 'shark-swim' || stage === 'shark-lock';
  const isScalesPhase = stage === 'scales-view' || stage === 'scales-lock';
  const isColonyPhase =
    stage === 'colony-view' || stage === 'colony-lock' || stage === 'final-zoom';

  return (
    <motion.div
      initial={{ opacity: 1 }}
      animate={{ opacity: stage === 'final-zoom' ? 0 : 1 }}
      transition={{ duration: 0.85, ease: 'easeInOut' }}
      className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-[#020306]"
    >
      {/* Forensic Grid + Film Grain + Abyssal Vignette */}
      <div className="forensic-grid pointer-events-none absolute inset-0 z-20 opacity-50" />
      <div className="forensic-grain pointer-events-none absolute inset-0 z-20" />
      <div className="abyssal-vignette pointer-events-none absolute inset-0 z-20" />

      {/* STAGE 1: Photorealistic Hammerhead Shark Swimming -> Pauses & Locks */}
      <AnimatePresence>
        {isSharkPhase && (
          <motion.div
            key="shark-layer"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 4.5, filter: 'blur(6px)' }}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0 flex items-center justify-center bg-[#020306]"
          >
            <motion.img
              src="/intro/shark.jpg"
              alt="Tubarão-martelo no abismo"
              className="h-full w-full object-contain sm:max-h-[92vh]"
              animate={
                stage === 'shark-swim'
                  ? {
                      y: [16, -14, 16],
                      x: [-8, 8, -8],
                      rotate: [-1.8, 1.8, -1.8],
                      scale: [1.02, 1.07, 1.02],
                    }
                  : {
                      y: 0,
                      x: 0,
                      rotate: 0,
                      scale: 1.08,
                    }
              }
              transition={
                stage === 'shark-swim'
                  ? { duration: 1.9, repeat: Infinity, ease: 'easeInOut' }
                  : { duration: 0.4, ease: 'easeOut' }
              }
            />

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

      {/* STAGE 2: Photorealistic SEM Shark Skin Placoid Scales */}
      <AnimatePresence>
        {isScalesPhase && (
          <motion.div
            key="scales-layer"
            initial={{ opacity: 0, scale: 0.52, filter: 'blur(8px)' }}
            animate={{ opacity: 1, scale: 1.06, filter: 'blur(0px)' }}
            exit={{ opacity: 0, scale: 4.6, filter: 'blur(6px)' }}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0 flex items-center justify-center"
          >
            <img
              src="/intro/scales.jpg"
              alt="Escamas placoides da pele do tubarão sob microscopia eletrônica"
              className="h-full w-full object-cover"
            />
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

      {/* STAGE 3 & 4: Photorealistic Fluorescence Cell Colony -> Final Zoom into 3D Animal Cell */}
      <AnimatePresence>
        {isColonyPhase && (
          <motion.div
            key="colony-layer"
            initial={{ opacity: 0, scale: 0.52, filter: 'blur(8px)' }}
            animate={{
              opacity: stage === 'final-zoom' ? 0 : 1,
              scale: stage === 'final-zoom' ? 5.2 : 1.04,
              filter: stage === 'final-zoom' ? 'blur(8px)' : 'blur(0px)',
            }}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0 flex items-center justify-center"
          >
            <img
              src="/intro/colony.jpg"
              alt="Colônia de células animais sob microscopia de fluorescência"
              className="h-full w-full object-cover"
            />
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

      {/* Top-Left Live Magnification Telemetry */}
      <div className="pointer-events-none absolute left-4 top-4 z-30 border-l-2 border-white bg-[#020306]/85 px-3 py-2 font-mono backdrop-blur-md">
        <div className="text-[10px] tracking-widest text-[#99ccff]">
          ✦ MAGNIFICAÇÃO // {telemetry.mag}
        </div>
        <div className="mt-0.5 text-xs font-semibold uppercase tracking-wider text-white">
          {telemetry.target}
        </div>
      </div>

      {/* Skip Intro Button */}
      <button
        type="button"
        onClick={onComplete}
        className="absolute right-4 top-4 z-30 border border-white/25 bg-[#020306]/85 px-3 py-1.5 font-mono text-[10px] uppercase tracking-widest text-slate-300 backdrop-blur-md transition-colors hover:border-white hover:text-white"
      >
        Pular Intro [ESC]
      </button>
    </motion.div>
  );
}
