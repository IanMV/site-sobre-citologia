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
  | 'shark-blur'
  | 'shark-expand'
  | 'scales-scan-1'
  | 'scales-scan-2'
  | 'scales-lock'
  | 'scales-blur'
  | 'scales-expand'
  | 'colony-scan-1'
  | 'colony-scan-2'
  | 'colony-lock'
  | 'colony-blur'
  | 'colony-expand'
  | 'final-zoom';

// Off-center forensic scanning & lock-on coordinates (never dead-center!)
const SHARK_LOCK_POS = { x: 52, y: 42 };
const SCALES_SCAN_1 = { x: 34, y: 58 };
const SCALES_SCAN_2 = { x: 56, y: 62 };
const SCALES_LOCK_POS = { x: 63, y: 38 };

const COLONY_SCAN_1 = { x: 64, y: 40 };
const COLONY_SCAN_2 = { x: 54, y: 66 };
const COLONY_LOCK_POS = { x: 38, y: 56 };

const MAG_STEPS = ['1X', '80X', '600X', '4000X'] as const;

function ForensicScannerFrame({
  xPercent,
  yPercent,
  label,
  code,
  locked,
  blurCenter = false,
  expanded = false,
  revealing = false,
  sizePx = 160,
  enterDelay = 0,
}: {
  xPercent: number;
  yPercent: number;
  label: string;
  code: string;
  locked: boolean;
  blurCenter?: boolean;
  expanded?: boolean;
  revealing?: boolean;
  sizePx?: number;
  enterDelay?: number;
}) {
  const blurPx = revealing ? 0 : expanded ? 28 : blurCenter ? 20 : 0;
  const lensBrightness = revealing ? 1 : expanded ? 1.08 : blurCenter ? 1.16 : 1;
  const lensSaturate = revealing ? 1 : expanded ? 1.12 : blurCenter ? 1.22 : 1;
  const showChrome = !expanded && !revealing;
  const isScanning = !locked && !expanded && !revealing;

  const backdropValue = `blur(${blurPx}px) brightness(${lensBrightness}) saturate(${lensSaturate})`;

  return (
    <motion.div
      initial={{
        left: `${xPercent}%`,
        top: `${yPercent}%`,
        width: sizePx,
        height: sizePx,
        scale: 1.48,
        opacity: 0,
      }}
      animate={{
        left: expanded || revealing ? '50%' : `${xPercent}%`,
        top: expanded || revealing ? '50%' : `${yPercent}%`,
        width: expanded || revealing ? '100%' : sizePx,
        height: expanded || revealing ? '100%' : sizePx,
        scale: expanded || revealing ? 1 : locked ? 1 : 1.12,
        opacity: revealing ? 0 : 1,
      }}
      exit={
        expanded || revealing
          ? {
              opacity: 0,
              transition: { duration: 0.72, ease: [0.16, 1, 0.3, 1] },
            }
          : { scale: 3.4, opacity: 0 }
      }
      transition={
        expanded || revealing
          ? {
              duration: revealing ? 0.92 : 0.56,
              ease: [0.22, 1, 0.36, 1],
              opacity: revealing
                ? { duration: 0.75, delay: 0.22, ease: [0.16, 1, 0.3, 1] }
                : { duration: 0.25 },
            }
          : {
              type: 'spring',
              stiffness: 250,
              damping: 24,
              delay: enterDelay,
            }
      }
      className="pointer-events-none absolute z-30 -translate-x-1/2 -translate-y-1/2 will-change-transform"
    >
      <div
        className={`relative h-full w-full border-[1.5px] transition-all duration-300 ${
          expanded || revealing
            ? 'border-white/25 shadow-none'
            : blurCenter
              ? 'border-white shadow-[0_0_42px_rgba(153,204,255,0.45),inset_0_0_28px_rgba(153,204,255,0.18)]'
              : locked
                ? 'border-white shadow-[0_0_32px_rgba(255,255,255,0.34)]'
                : 'border-[#99ccff]/80 border-dashed shadow-[0_0_18px_rgba(102,153,255,0.2)]'
        }`}
      >
        {/* Optical center-blur lens: blurs locked scale/cell, expands to full screen, then unblurs next image */}
        <div
          className="absolute inset-0 overflow-hidden"
          style={{
            backdropFilter: backdropValue,
            WebkitBackdropFilter: backdropValue,
            background:
              blurPx > 0
                ? expanded
                  ? 'radial-gradient(circle at 50% 50%, rgba(110, 170, 255, 0.10) 0%, rgba(4, 10, 24, 0.30) 75%)'
                  : 'radial-gradient(circle at 50% 50%, rgba(153, 204, 255, 0.16) 0%, rgba(6, 14, 32, 0.26) 80%)'
                : 'rgba(2, 3, 6, 0)',
            transitionProperty: 'backdrop-filter, -webkit-backdrop-filter, background',
            transitionDuration: revealing ? '780ms' : expanded ? '540ms' : '420ms',
            transitionDelay: revealing ? '150ms' : '0ms',
            transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          {/* Active vertical laser scanline while searching for target */}
          {isScanning && <div className="forensic-scanline h-1/4 w-full" />}
        </div>

        {/* Crisp lock-on echo pulse when target is acquired */}
        {locked && showChrome && (
          <motion.div
            key="lock-echo"
            initial={{ scale: 0.96, opacity: 0.78 }}
            animate={{ scale: 1.34, opacity: 0 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none absolute inset-0 border border-[#99ccff]"
          />
        )}

        {/* Midpoint optical crosshair ticks that tighten inward on lock */}
        <motion.div
          animate={{ opacity: showChrome ? (locked ? 0.9 : 0.45) : 0, scaleY: locked ? 1 : 0.6 }}
          transition={{ duration: 0.22 }}
          className="absolute -top-1.5 left-1/2 h-3 w-[1.5px] -translate-x-1/2 bg-white"
        />
        <motion.div
          animate={{ opacity: showChrome ? (locked ? 0.9 : 0.45) : 0, scaleY: locked ? 1 : 0.6 }}
          transition={{ duration: 0.22 }}
          className="absolute -bottom-1.5 left-1/2 h-3 w-[1.5px] -translate-x-1/2 bg-white"
        />
        <motion.div
          animate={{ opacity: showChrome ? (locked ? 0.9 : 0.45) : 0, scaleX: locked ? 1 : 0.6 }}
          transition={{ duration: 0.22 }}
          className="absolute -left-1.5 top-1/2 h-[1.5px] w-3 -translate-y-1/2 bg-white"
        />

        {/* Overlapping corner & edge mini-squares (1.jpg) */}
        <motion.div
          animate={{ scale: locked ? 1 : 0.75, opacity: showChrome ? 1 : 0 }}
          transition={{ duration: 0.2 }}
          className="absolute -left-3 -top-3 h-6 w-6 border-[1.5px] border-white bg-[#020306]/45"
        />
        <motion.div
          animate={{ scale: locked ? 1 : 0.75, opacity: showChrome ? 1 : 0 }}
          transition={{ duration: 0.2 }}
          className="absolute -bottom-3 -right-3 h-6 w-6 border-[1.5px] border-white bg-[#020306]/45"
        />
        <motion.div
          animate={{ opacity: showChrome ? (locked ? 1 : 0.4) : 0 }}
          transition={{ duration: 0.2 }}
          className="absolute -right-1.5 top-1/2 h-3 w-3 -translate-y-1/2 border border-white bg-[#020306]/50"
        />

        {/* Live coordinates readout inside frame corner */}
        <motion.div
          animate={{ opacity: showChrome ? 0.85 : 0 }}
          transition={{ duration: 0.2 }}
          className="absolute bottom-1.5 right-2 font-mono text-[8px] tracking-widest text-[#99ccff]/90"
        >
          {`X:${xPercent.toFixed(0)} Y:${yPercent.toFixed(0)}`}
        </motion.div>

        <motion.div
          animate={{ opacity: showChrome ? 1 : 0 }}
          transition={{ duration: 0.2 }}
          className="absolute -top-5 left-5 whitespace-nowrap font-mono text-[10px] tracking-widest text-white/95 drop-shadow"
        >
          {locked ? code : 'SCANNING TARGET...'}
        </motion.div>
        <motion.div
          animate={{ opacity: showChrome ? 1 : 0 }}
          transition={{ duration: 0.2 }}
          className="absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap bg-[#020306]/90 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-widest text-[#99ccff]"
        >
          {blurCenter ? '◎ DESFOCANDO LENTE...' : locked ? `✦ ${label}` : 'BUSCANDO AMOSTRA'}
        </motion.div>
      </div>
    </motion.div>
  );
}

const STAGE_TELEMETRY: Record<IntroStage, { mag: string; target: string; stepIndex: number }> = {
  'shark-swim': { mag: '1X', target: 'SPHYRNA MOKARRAN // ORGANISMO', stepIndex: 0 },
  'shark-lock': { mag: '1X → 80X', target: 'ALVO TRAVADO // DERME DORSAL', stepIndex: 0 },
  'shark-blur': { mag: '1X → 80X', target: 'DESFOCANDO ALVO // DERME DORSAL', stepIndex: 0 },
  'shark-expand': { mag: '80X', target: 'AMPLIANDO AMOSTRA // ESCAMAS', stepIndex: 1 },
  'scales-scan-1': { mag: '80X', target: 'VARRENDO ESCAMAS PLACOIDES...', stepIndex: 1 },
  'scales-scan-2': { mag: '80X', target: 'SELECIONANDO DENTÍCULO...', stepIndex: 1 },
  'scales-lock': { mag: '80X → 600X', target: 'ALVO TRAVADO // EPITÉLIO', stepIndex: 1 },
  'scales-blur': { mag: '80X → 600X', target: 'DESFOCANDO ALVO // ESCAMA', stepIndex: 1 },
  'scales-expand': { mag: '600X', target: 'AMPLIANDO AMOSTRA // EPITÉLIO', stepIndex: 2 },
  'colony-scan-1': { mag: '600X', target: 'VARRENDO COLÔNIA CELULAR...', stepIndex: 2 },
  'colony-scan-2': { mag: '600X', target: 'SELECIONANDO CÉLULA VIVA...', stepIndex: 2 },
  'colony-lock': { mag: '600X → 4000X', target: 'ALVO TRAVADO // CÉLULA INDIVIDUAL', stepIndex: 2 },
  'colony-blur': { mag: '600X → 4000X', target: 'DESFOCANDO ALVO // CÉLULA', stepIndex: 2 },
  'colony-expand': { mag: '4000X', target: 'AMPLIANDO AMOSTRA // CÉLULA 3D', stepIndex: 3 },
  'final-zoom': { mag: '4000X', target: 'FOCANDO MODELO 3D // CÉLULA ANIMAL', stepIndex: 3 },
};

export function SharkZoomIntro({ onComplete }: SharkZoomIntroProps) {
  const { isMobile, reducedMotion } = useViewportProfile();
  const [stage, setStage] = useState<IntroStage>('shark-swim');

  useEffect(() => {
    if (reducedMotion) {
      const quick = window.setTimeout(onComplete, 900);
      return () => window.clearTimeout(quick);
    }

    const timers: number[] = [
      window.setTimeout(() => setStage('shark-lock'), 2000),
      window.setTimeout(() => setStage('shark-blur'), 2600),
      window.setTimeout(() => setStage('shark-expand'), 3020),
      window.setTimeout(() => setStage('scales-scan-1'), 3600),
      window.setTimeout(() => setStage('scales-scan-2'), 4600),
      window.setTimeout(() => setStage('scales-lock'), 5250),
      window.setTimeout(() => setStage('scales-blur'), 5850),
      window.setTimeout(() => setStage('scales-expand'), 6270),
      window.setTimeout(() => setStage('colony-scan-1'), 6850),
      window.setTimeout(() => setStage('colony-scan-2'), 7850),
      window.setTimeout(() => setStage('colony-lock'), 8500),
      window.setTimeout(() => setStage('colony-blur'), 9100),
      window.setTimeout(() => setStage('colony-expand'), 9520),
      window.setTimeout(() => setStage('final-zoom'), 10100),
      window.setTimeout(() => onComplete(), 11080),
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
  const isSharkPhase =
    stage === 'shark-swim' ||
    stage === 'shark-lock' ||
    stage === 'shark-blur' ||
    stage === 'shark-expand';
  const isScalesPhase =
    stage === 'scales-scan-1' ||
    stage === 'scales-scan-2' ||
    stage === 'scales-lock' ||
    stage === 'scales-blur' ||
    stage === 'scales-expand';
  const isColonyPhase =
    stage === 'colony-scan-1' ||
    stage === 'colony-scan-2' ||
    stage === 'colony-lock' ||
    stage === 'colony-blur' ||
    stage === 'colony-expand';
  const isFinalReveal = stage === 'final-zoom';

  const isSharkLocked =
    stage === 'shark-lock' || stage === 'shark-blur' || stage === 'shark-expand';
  const isScalesLocked =
    stage === 'scales-lock' || stage === 'scales-blur' || stage === 'scales-expand';
  const isColonyLocked =
    stage === 'colony-lock' || stage === 'colony-blur' || stage === 'colony-expand';

  const isExpanding =
    stage === 'shark-expand' || stage === 'scales-expand' || stage === 'colony-expand';
  const isBlurring =
    stage === 'shark-blur' || stage === 'scales-blur' || stage === 'colony-blur';
  const isAnyLocked = isSharkLocked || isScalesLocked || isColonyLocked;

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

  const activeFocusPos = isSharkPhase
    ? SHARK_LOCK_POS
    : isScalesPhase
      ? activeScalePos
      : activeColonyPos;

  // Dynamic atmospheric background color shifts smoothly across magnification stages
  const ambientGlowColor = isSharkPhase
    ? 'rgba(20, 62, 145, 0.26)'
    : isScalesPhase
      ? 'rgba(56, 120, 224, 0.22)'
      : 'rgba(96, 168, 255, 0.26)';

  // Brief optical condenser bloom key fired whenever the scene swaps to the next magnification
  const swapBloomKey =
    stage === 'scales-scan-1'
      ? 'bloom-scales'
      : stage === 'colony-scan-1'
        ? 'bloom-colony'
        : stage === 'final-zoom'
          ? 'bloom-final'
          : null;

  return (
    <motion.div
      initial={{ backgroundColor: 'rgba(2, 3, 6, 1)' }}
      animate={{
        backgroundColor: isFinalReveal ? 'rgba(2, 3, 6, 0)' : 'rgba(2, 3, 6, 1)',
      }}
      transition={{ duration: 0.22, ease: 'easeOut' }}
      className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden"
    >
      {/* Dynamic atmospheric background glow shifting smoothly with target & magnification */}
      <motion.div
        animate={{
          opacity: isFinalReveal ? 0 : isExpanding ? 0.95 : 0.72,
          background: `radial-gradient(circle at ${activeFocusPos.x}% ${activeFocusPos.y}%, ${ambientGlowColor} 0%, rgba(2, 5, 16, 0.12) 48%, rgba(2, 3, 6, 0) 76%)`,
        }}
        transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none absolute inset-0 z-10"
      />

      {/* Forensic grid with subtle depth-zoom breathing on each magnification jump */}
      <motion.div
        animate={{
          opacity: isFinalReveal ? 0 : isExpanding ? 0.24 : 0.45,
          scale: isExpanding ? 1.18 : 1 + telemetry.stepIndex * 0.03,
        }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="forensic-grid pointer-events-none absolute inset-0 z-20 will-change-transform"
      />
      <motion.div
        animate={{ opacity: isFinalReveal ? 0 : 1 }}
        transition={{ duration: 0.55 }}
        className="forensic-grain pointer-events-none absolute inset-0 z-20"
      />
      <motion.div
        animate={{ opacity: isFinalReveal ? 0 : 1 }}
        transition={{ duration: 0.55 }}
        className="abyssal-vignette pointer-events-none absolute inset-0 z-20"
      />

      {/* Optical depth-of-field spotlight: dims periphery subtly when locking/blurring a target */}
      <motion.div
        animate={{
          opacity: isFinalReveal || isExpanding ? 0 : isBlurring ? 0.85 : isAnyLocked ? 0.58 : 0.25,
          background: `radial-gradient(circle at ${activeFocusPos.x}% ${activeFocusPos.y}%, transparent 11%, rgba(2, 4, 12, 0.44) 48%, rgba(0, 0, 0, 0.82) 100%)`,
        }}
        transition={{ duration: 0.45, ease: 'easeOut' }}
        className="pointer-events-none absolute inset-0 z-20"
      />

      {/* STAGE 1: Articulated Hammerhead Shark -> Lock -> Center blur -> Expand to full screen */}
      <AnimatePresence>
        {isSharkPhase && (
          <motion.div
            key="shark-scene"
            style={{ transformOrigin: `${SHARK_LOCK_POS.x}% ${SHARK_LOCK_POS.y}%` }}
            initial={{ opacity: 0, scale: 0.96, filter: 'blur(8px) brightness(1.12)' }}
            animate={{
              opacity: 1,
              scale:
                stage === 'shark-expand'
                  ? 1.22
                  : stage === 'shark-blur'
                    ? 1.11
                    : isSharkLocked
                      ? 1.07
                      : 1,
              filter: 'blur(0px) brightness(1)',
            }}
            exit={{ opacity: 0, transition: { duration: 0.2, ease: 'easeOut' } }}
            transition={{
              duration: stage === 'shark-expand' ? 0.58 : 0.78,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="absolute inset-0 will-change-transform"
          >
            <HammerheadSharkScene swimming={stage === 'shark-swim' && !reducedMotion} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* STAGE 2: Placoid Scales -> Rack-focus emergence -> Scans -> Lock -> Center blur -> Expand */}
      <AnimatePresence>
        {isScalesPhase && (
          <motion.div
            key="scales-scene"
            style={{ transformOrigin: `${SCALES_LOCK_POS.x}% ${SCALES_LOCK_POS.y}%` }}
            initial={{
              opacity: 0,
              scale: 1.09,
              filter: 'blur(26px) brightness(1.22) contrast(1.06)',
            }}
            animate={{
              opacity: 1,
              scale:
                stage === 'scales-expand'
                  ? 1.22
                  : stage === 'scales-blur'
                    ? 1.11
                    : isScalesLocked
                      ? 1.07
                      : 1.01,
              filter: 'blur(0px) brightness(1) contrast(1)',
            }}
            exit={{ opacity: 0, transition: { duration: 0.2, ease: 'easeOut' } }}
            transition={{
              duration: stage === 'scales-expand' ? 0.58 : 0.92,
              ease: [0.16, 1, 0.3, 1],
              filter: { duration: 1.04, ease: [0.16, 1, 0.3, 1] },
            }}
            className="absolute inset-0 will-change-transform"
          >
            <SharkScalesScene
              active={!isScalesLocked}
              focusPoint={{ x: activeScalePos.x / 100, y: activeScalePos.y / 100 }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* STAGE 3: Living Cell Colony -> Rack-focus emergence -> Scans -> Lock -> Center blur -> Expand */}
      <AnimatePresence>
        {isColonyPhase && (
          <motion.div
            key="colony-scene"
            style={{ transformOrigin: `${COLONY_LOCK_POS.x}% ${COLONY_LOCK_POS.y}%` }}
            initial={{
              opacity: 0,
              scale: 1.09,
              filter: 'blur(26px) brightness(1.22) contrast(1.06)',
            }}
            animate={{
              opacity: 1,
              scale:
                stage === 'colony-expand'
                  ? 1.22
                  : stage === 'colony-blur'
                    ? 1.11
                    : isColonyLocked
                      ? 1.08
                      : 1.01,
              filter: 'blur(0px) brightness(1) contrast(1)',
            }}
            exit={{ opacity: 0, transition: { duration: 0.2, ease: 'easeOut' } }}
            transition={{
              duration: stage === 'colony-expand' ? 0.58 : 0.92,
              ease: [0.16, 1, 0.3, 1],
              filter: { duration: 1.04, ease: [0.16, 1, 0.3, 1] },
            }}
            className="absolute inset-0 will-change-transform"
          >
            <CellColonyScene
              active={stage === 'colony-scan-1' || stage === 'colony-scan-2'}
              focusPoint={{ x: activeColonyPos.x / 100, y: activeColonyPos.y / 100 }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Brief optical condenser bloom bridging each scene handoff */}
      <AnimatePresence>
        {swapBloomKey && (
          <motion.div
            key={swapBloomKey}
            initial={{ opacity: 0.26, scale: 0.92 }}
            animate={{ opacity: 0, scale: 1.14 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none absolute inset-0 z-25"
            style={{
              background:
                'radial-gradient(circle at 50% 50%, rgba(186, 224, 255, 0.42) 0%, rgba(102, 153, 255, 0.14) 45%, transparent 78%)',
            }}
          />
        )}
      </AnimatePresence>

      {/* Overlay Scanner Frames (independent of scene transforms so center-blur & full-screen expansion stay crisp) */}
      <AnimatePresence>
        {isSharkLocked && (
          <ForensicScannerFrame
            key="shark-frame"
            xPercent={SHARK_LOCK_POS.x}
            yPercent={SHARK_LOCK_POS.y}
            code="#99CCFF // DERME"
            label="ESCAMAS PLACOIDES"
            locked
            blurCenter={stage === 'shark-blur' || stage === 'shark-expand'}
            expanded={stage === 'shark-expand'}
            sizePx={isMobile ? 112 : 144}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isScalesPhase && (
          <ForensicScannerFrame
            key="scales-frame"
            xPercent={activeScalePos.x}
            yPercent={activeScalePos.y}
            code="#6699FF // EPITÉLIO"
            label="COLÔNIA CELULAR"
            locked={isScalesLocked}
            blurCenter={stage === 'scales-blur' || stage === 'scales-expand'}
            expanded={stage === 'scales-expand'}
            sizePx={isMobile ? 128 : 160}
            enterDelay={stage === 'scales-scan-1' ? 0.32 : 0}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {(isColonyPhase || isFinalReveal) && (
          <ForensicScannerFrame
            key="colony-frame"
            xPercent={activeColonyPos.x}
            yPercent={activeColonyPos.y}
            code="#FFFFFF // 4000X"
            label="CÉLULA ANIMAL 3D"
            locked={isColonyLocked || isFinalReveal}
            blurCenter={stage === 'colony-blur' || stage === 'colony-expand'}
            expanded={stage === 'colony-expand'}
            revealing={isFinalReveal}
            sizePx={isMobile ? 144 : 176}
            enterDelay={stage === 'colony-scan-1' ? 0.32 : 0}
          />
        )}
      </AnimatePresence>

      {/* Mobile-First Safe-Area Telemetry & Skip Bar */}
      <motion.div
        animate={{ opacity: isFinalReveal ? 0 : 1 }}
        transition={{ duration: 0.45 }}
        className="pointer-events-none absolute inset-x-3 top-3 z-40 flex items-start justify-between gap-2 pt-[env(safe-area-inset-top)] sm:inset-x-4 sm:top-4"
      >
        <div className="max-w-[68%] border-l-2 border-white bg-[#020306]/85 px-2.5 py-1.5 font-mono backdrop-blur-md sm:px-3 sm:py-2">
          <div className="flex items-center gap-1.5 text-[9px] tracking-widest text-[#99ccff] sm:text-[10px]">
            <span
              className={`inline-block h-1.5 w-1.5 rounded-full transition-colors duration-300 ${
                isBlurring || isExpanding
                  ? 'animate-ping bg-white'
                  : isAnyLocked
                    ? 'bg-white shadow-[0_0_8px_#fff]'
                    : 'animate-pulse bg-[#6699ff]'
              }`}
            />
            <span>MAGNIFICAÇÃO // {telemetry.mag}</span>
          </div>

          <div className="mt-0.5 h-4 overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.div
                key={telemetry.target}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
                className="truncate text-[10px] font-semibold uppercase tracking-wider text-white sm:text-xs"
              >
                {telemetry.target}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* 4-step magnification progress rail */}
          <div className="mt-1.5 flex items-center gap-1">
            {MAG_STEPS.map((label, idx) => {
              const active = idx <= telemetry.stepIndex;
              const current = idx === telemetry.stepIndex;
              return (
                <div key={label} className="flex flex-1 flex-col gap-0.5">
                  <div className="h-[2px] w-full overflow-hidden bg-white/15">
                    <motion.div
                      animate={{ width: active ? '100%' : '0%' }}
                      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                      className={`h-full ${current ? 'bg-white' : 'bg-[#6699ff]'}`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={onComplete}
          className="pointer-events-auto flex min-h-[44px] items-center border border-white/25 bg-[#020306]/85 px-3 font-mono text-[10px] uppercase tracking-widest text-slate-200 backdrop-blur-md transition-colors hover:border-white hover:text-white active:bg-white/10"
        >
          Pular
        </button>
      </motion.div>
    </motion.div>
  );
}
