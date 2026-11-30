import { lazy, Suspense, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { HammerheadSharkScene } from '@/components/intro/scenes/HammerheadSharkScene';
import { releaseIntroTextures } from '@/components/intro/scenes/canvasTextures';
import {
  COLONY_LOCK_POS,
  COLONY_SCAN_1,
  COLONY_SCAN_2,
  INTRO_TIMELINE,
  MAG_STEPS,
  SCALES_LOCK_POS,
  SCALES_SCAN_1,
  SCALES_SCAN_2,
  SHARK_LOCK_POS,
  STAGE_TELEMETRY,
  type IntroStage,
} from '@/components/intro/introConfig';
import { useViewportProfile } from '@/hooks/useViewportProfile';

const loadSharkScalesScene = () =>
  import('@/components/intro/scenes/SharkScalesScene').then((m) => ({
    default: m.SharkScalesScene,
  }));

const loadCellColonyScene = () =>
  import('@/components/intro/scenes/CellColonyScene').then((m) => ({
    default: m.CellColonyScene,
  }));

const SharkScalesScene = lazy(loadSharkScalesScene);
const CellColonyScene = lazy(loadCellColonyScene);

interface SharkZoomIntroProps {
  onComplete: () => void;
  onPrepare3D?: () => void;
}

function ForensicScannerFrame({
  xPercent,
  yPercent,
  vw,
  vh,
  label,
  code,
  locked,
  isMobile = false,
  blurCenter = false,
  expanded = false,
  revealing = false,
  sizePx = 160,
  enterDelay = 0,
}: {
  xPercent: number;
  yPercent: number;
  vw: number;
  vh: number;
  label: string;
  code: string;
  locked: boolean;
  isMobile?: boolean;
  blurCenter?: boolean;
  expanded?: boolean;
  revealing?: boolean;
  sizePx?: number;
  enterDelay?: number;
}) {
  const showChrome = !expanded && !revealing;
  const isScanning = !locked && !expanded && !revealing;
  const showLocalBlur = blurCenter && !expanded && !revealing;

  const offsetX = ((xPercent - 50) / 100) * vw;
  const offsetY = ((yPercent - 50) / 100) * vh;
  const expandScaleX = Math.max(1, vw / sizePx);
  const expandScaleY = Math.max(1, vh / sizePx);

  const centerBlurPx = isMobile ? 12 : 20;
  const localBackdrop = `blur(${centerBlurPx}px) brightness(1.16) saturate(1.22)`;

  const boxShadowStyle =
    expanded || revealing
      ? 'none'
      : blurCenter
        ? '0 0 42px rgba(153,204,255,0.45), inset 0 0 28px rgba(153,204,255,0.18)'
        : locked
          ? '0 0 32px rgba(255,255,255,0.34)'
          : '0 0 18px rgba(102,153,255,0.2)';

  const borderColor =
    expanded || revealing
      ? 'rgba(255, 255, 255, 0.25)'
      : locked || blurCenter
        ? '#ffffff'
        : 'rgba(153, 204, 255, 0.82)';

  return (
    <motion.div
      style={{
        width: sizePx,
        height: sizePx,
        left: '50%',
        top: '50%',
        marginLeft: -sizePx * 0.5,
        marginTop: -sizePx * 0.5,
      }}
      initial={{
        x: offsetX,
        y: offsetY,
        scaleX: 1.48,
        scaleY: 1.48,
        opacity: 0,
      }}
      animate={{
        x: expanded || revealing ? 0 : offsetX,
        y: expanded || revealing ? 0 : offsetY,
        scaleX: expanded || revealing ? expandScaleX : locked ? 1 : 1.12,
        scaleY: expanded || revealing ? expandScaleY : locked ? 1 : 1.12,
        opacity: revealing ? 0 : 1,
      }}
      exit={
        expanded || revealing
          ? {
              opacity: 0,
              transition: { duration: 0.72, ease: [0.16, 1, 0.3, 1] },
            }
          : { scaleX: 3.4, scaleY: 3.4, opacity: 0 }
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
      className="pointer-events-none absolute z-30 will-change-transform"
    >
      <div
        className="relative h-full w-full transition-shadow duration-300"
        style={{ boxShadow: boxShadowStyle }}
      >
        {/* Non-scaling crisp 1.5px vector border (zero layout resize, zero border distortion on scale) */}
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
          aria-hidden="true"
        >
          <rect
            x="0"
            y="0"
            width="100"
            height="100"
            fill="none"
            stroke={borderColor}
            strokeWidth="1.5"
            strokeDasharray={isScanning ? '6 4' : undefined}
            vectorEffect="non-scaling-stroke"
          />
        </svg>

        {/* Fixed-size local lens (only active on the static sizePx box before full-screen expansion) */}
        <div
          className="absolute inset-0 overflow-hidden transition-opacity duration-300"
          style={{
            opacity: showLocalBlur ? 1 : 0,
            backdropFilter: showLocalBlur ? localBackdrop : undefined,
            WebkitBackdropFilter: showLocalBlur ? localBackdrop : undefined,
            background:
              'radial-gradient(circle at 50% 50%, rgba(153, 204, 255, 0.16) 0%, rgba(6, 14, 32, 0.26) 80%)',
          }}
        />

        {/* Active vertical laser scanline while searching for target */}
        {isScanning && (
          <div className="absolute inset-0 overflow-hidden">
            <div className="forensic-scanline h-1/4 w-full" />
          </div>
        )}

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

export function SharkZoomIntro({ onComplete, onPrepare3D }: SharkZoomIntroProps) {
  const { isMobile, reducedMotion } = useViewportProfile();
  const [stage, setStage] = useState<IntroStage>('shark-swim');
  const [viewport, setViewport] = useState(() => ({
    vw: typeof window !== 'undefined' ? window.innerWidth : 1280,
    vh: typeof window !== 'undefined' ? window.innerHeight : 800,
  }));

  // Preload Stages 2 & 3 right after Stage 1 paints, and release cached 2D textures on unmount
  useEffect(() => {
    const rafId = requestAnimationFrame(() => {
      void loadSharkScalesScene();
      void loadCellColonyScene();
    });

    let resizeRaf = 0;
    const onResize = () => {
      if (resizeRaf) cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(() => {
        setViewport({ vw: window.innerWidth, vh: window.innerHeight });
      });
    };
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      if (resizeRaf) cancelAnimationFrame(resizeRaf);
      window.removeEventListener('resize', onResize);
      releaseIntroTextures();
    };
  }, []);

  useEffect(() => {
    if (stage === 'colony-expand' || stage === 'final-zoom') {
      onPrepare3D?.();
    }
  }, [stage, onPrepare3D]);

  useEffect(() => {
    if (reducedMotion) {
      const quick = window.setTimeout(onComplete, 900);
      return () => window.clearTimeout(quick);
    }

    const timers: number[] = [];
    let elapsed = 0;

    for (let i = 0; i < INTRO_TIMELINE.length; i++) {
      elapsed += INTRO_TIMELINE[i].durationMs;
      const nextStep = INTRO_TIMELINE[i + 1];
      if (nextStep) {
        timers.push(window.setTimeout(() => setStage(nextStep.stage), elapsed));
      } else {
        timers.push(window.setTimeout(() => onComplete(), elapsed));
      }
    }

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

  const expandBlurPx = isMobile ? 16 : 28;
  const fullBackdrop = `blur(${expandBlurPx}px) brightness(1.08) saturate(1.12)`;
  const mountFullLens = isBlurring || isExpanding || isFinalReveal;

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
            style={{
              transformOrigin: `${SHARK_LOCK_POS.x}% ${SHARK_LOCK_POS.y}%`,
              willChange: 'transform, filter, opacity',
            }}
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
            className="absolute inset-0"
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
            style={{
              transformOrigin: `${SCALES_LOCK_POS.x}% ${SCALES_LOCK_POS.y}%`,
              willChange: 'transform, filter, opacity',
            }}
            initial={{
              opacity: 0,
              scale: 1.09,
              filter: `blur(${isMobile ? 14 : 26}px) brightness(1.22) contrast(1.06)`,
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
            className="absolute inset-0"
          >
            <Suspense fallback={null}>
              <SharkScalesScene
                active={!isScalesLocked}
                focusPoint={{ x: activeScalePos.x / 100, y: activeScalePos.y / 100 }}
              />
            </Suspense>
          </motion.div>
        )}
      </AnimatePresence>

      {/* STAGE 3: Living Cell Colony -> Rack-focus emergence -> Scans -> Lock -> Center blur -> Expand */}
      <AnimatePresence>
        {isColonyPhase && (
          <motion.div
            key="colony-scene"
            style={{
              transformOrigin: `${COLONY_LOCK_POS.x}% ${COLONY_LOCK_POS.y}%`,
              willChange: 'transform, filter, opacity',
            }}
            initial={{
              opacity: 0,
              scale: 1.09,
              filter: `blur(${isMobile ? 14 : 26}px) brightness(1.22) contrast(1.06)`,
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
            className="absolute inset-0"
          >
            <Suspense fallback={null}>
              <CellColonyScene
                active={stage === 'colony-scan-1' || stage === 'colony-scan-2'}
                focusPoint={{ x: activeColonyPos.x / 100, y: activeColonyPos.y / 100 }}
                targetPoint={{ x: COLONY_LOCK_POS.x / 100, y: COLONY_LOCK_POS.y / 100 }}
              />
            </Suspense>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Fixed-geometry full-screen optical blur overlay (animated solely via opacity, zero backdrop resize!) */}
      {mountFullLens && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: isExpanding ? 1 : 0 }}
          transition={{
            duration: isFinalReveal ? 0.78 : 0.54,
            delay: isFinalReveal ? 0.15 : 0,
            ease: [0.16, 1, 0.3, 1],
          }}
          className="pointer-events-none absolute inset-0 z-25 will-change-[opacity]"
          style={{
            backdropFilter: fullBackdrop,
            WebkitBackdropFilter: fullBackdrop,
            background:
              'radial-gradient(circle at 50% 50%, rgba(110, 170, 255, 0.10) 0%, rgba(4, 10, 24, 0.30) 75%)',
          }}
        />
      )}

      {/* Brief optical condenser bloom bridging each scene handoff */}
      <AnimatePresence>
        {swapBloomKey && (
          <motion.div
            key={swapBloomKey}
            initial={{ opacity: 0.26, scale: 0.92 }}
            animate={{ opacity: 0, scale: 1.14 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none absolute inset-0 z-25 will-change-transform"
            style={{
              background:
                'radial-gradient(circle at 50% 50%, rgba(186, 224, 255, 0.42) 0%, rgba(102, 153, 255, 0.14) 45%, transparent 78%)',
            }}
          />
        )}
      </AnimatePresence>

      {/* Overlay Scanner Frames (100% GPU transform positioned) */}
      <AnimatePresence>
        {isSharkLocked && (
          <ForensicScannerFrame
            key="shark-frame"
            xPercent={SHARK_LOCK_POS.x}
            yPercent={SHARK_LOCK_POS.y}
            vw={viewport.vw}
            vh={viewport.vh}
            code="#99CCFF // DERME"
            label="ESCAMAS PLACOIDES"
            locked
            isMobile={isMobile}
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
            vw={viewport.vw}
            vh={viewport.vh}
            code="#6699FF // EPITÉLIO"
            label="COLÔNIA CELULAR"
            locked={isScalesLocked}
            isMobile={isMobile}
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
            vw={viewport.vw}
            vh={viewport.vh}
            code="#FFFFFF // 4000X"
            label="CÉLULA ANIMAL 3D"
            locked={isColonyLocked || isFinalReveal}
            isMobile={isMobile}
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
                      initial={false}
                      animate={{ scaleX: active ? 1 : 0 }}
                      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                      className={`h-full w-full origin-left will-change-transform ${
                        current ? 'bg-white' : 'bg-[#6699ff]'
                      }`}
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
