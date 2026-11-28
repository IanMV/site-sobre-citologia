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
      initial={{ scale: 1.75, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 4.5, opacity: 0 }}
      transition={{ type: 'spring', stiffness: 250, damping: 22 }}
      className={`pointer-events-none relative flex items-center justify-center ${sizeClass}`}
    >
      <div className="relative h-full w-full border-[1.5px] border-white shadow-[0_0_28px_rgba(255,255,255,0.28)]">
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
        <div className="absolute -top-5 left-5 whitespace-nowrap font-mono text-[10px] tracking-widest text-white/90">
          {code}
        </div>
        <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap bg-[#020306]/90 px-2 py-0.5 font-mono text-[10px] uppercase tracking-widest text-[#99ccff]">
          ✦ {label}
        </div>
      </div>
    </motion.div>
  );
}

/**
 * Monochrome top-down Hammerhead Shark SVG inspired by 3.jpg
 * with sinuous swimming animation that pauses cleanly on lock-on.
 */
function HammerheadSharkSVG({ swimming }: { swimming: boolean }) {
  return (
    <motion.svg
      viewBox="0 0 360 620"
      className="h-[68vh] w-auto max-w-[85vw] drop-shadow-[0_0_45px_rgba(153,204,255,0.18)]"
      fill="none"
      animate={
        swimming
          ? {
              y: [18, -14, 18],
              rotate: [-2.2, 2.2, -2.2],
            }
          : { y: 0, rotate: 0 }
      }
      transition={
        swimming
          ? { duration: 1.7, repeat: Infinity, ease: 'easeInOut' }
          : { duration: 0.35, ease: 'easeOut' }
      }
    >
      <defs>
        <linearGradient id="sharkBodyGrad" x1="0.5" y1="0" x2="0.5" y2="1">
          <stop offset="0%" stopColor="#d4d8e0" />
          <stop offset="22%" stopColor="#8b95a5" />
          <stop offset="55%" stopColor="#475569" />
          <stop offset="88%" stopColor="#1e293b" />
          <stop offset="100%" stopColor="#64748b" />
        </linearGradient>
        <radialGradient id="sharkHighlight" cx="0.46" cy="0.22" r="0.38">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.88" />
          <stop offset="45%" stopColor="#cbd5e1" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#020306" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Pectoral Fins */}
      <motion.path
        d="M150 205 C100 225, 62 262, 52 288 C86 280, 126 266, 156 248 Z"
        fill="#334155"
        stroke="rgba(255,255,255,0.18)"
        strokeWidth="1"
        animate={swimming ? { rotate: [-3, 3, -3] } : { rotate: 0 }}
        style={{ transformOrigin: '150px 225px' }}
        transition={{ duration: 1.3, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.path
        d="M210 205 C260 225, 298 262, 308 288 C274 280, 234 266, 204 248 Z"
        fill="#475569"
        stroke="rgba(255,255,255,0.22)"
        strokeWidth="1"
        animate={swimming ? { rotate: [3, -3, 3] } : { rotate: 0 }}
        style={{ transformOrigin: '210px 225px' }}
        transition={{ duration: 1.3, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* Tail / Caudal Section with sinuous wave */}
      <motion.g
        animate={swimming ? { rotate: [-6, 6, -6] } : { rotate: 0 }}
        style={{ transformOrigin: '180px 360px' }}
        transition={
          swimming
            ? { duration: 1.05, repeat: Infinity, ease: 'easeInOut' }
            : { duration: 0.3 }
        }
      >
        <path
          d="M160 350 C162 415, 168 475, 177 528 C179 555, 183 585, 194 606 C198 578, 195 544, 191 516 C195 470, 198 415, 200 350 Z"
          fill="url(#sharkBodyGrad)"
        />
        {/* Pelvic fins */}
        <path d="M164 385 L138 412 L166 408 Z" fill="#1e293b" />
        <path d="M196 385 L222 412 L194 408 Z" fill="#334155" />
      </motion.g>

      {/* Main Torso + Hammerhead Cephalofoil */}
      <path
        d="M180 72
           C154 72, 128 62, 102 68
           C84 72, 76 86, 82 98
           C92 112, 128 112, 146 118
           C150 152, 145 220, 152 290
           C155 322, 158 345, 160 362
           L200 362
           C202 345, 205 322, 208 290
           C215 220, 210 152, 214 118
           C232 112, 268 112, 278 98
           C284 86, 276 72, 258 68
           C232 62, 206 72, 180 72 Z"
        fill="url(#sharkBodyGrad)"
      />

      {/* Dramatic Chiaroscuro Overhead Highlight (3.jpg) */}
      <path
        d="M180 72
           C154 72, 128 62, 102 68
           C84 72, 76 86, 82 98
           C92 112, 128 112, 146 118
           C150 152, 145 220, 152 290
           C155 322, 158 345, 160 362
           L200 362
           C202 345, 205 322, 208 290
           C215 220, 210 152, 214 118
           C232 112, 268 112, 278 98
           C284 86, 276 72, 258 68
           C232 62, 206 72, 180 72 Z"
        fill="url(#sharkHighlight)"
      />

      {/* Prominent Tall Dorsal Fin */}
      <path
        d="M180 198 C186 244, 204 295, 224 334 C198 312, 184 288, 176 262 Z"
        fill="#0f172a"
        stroke="rgba(255,255,255,0.45)"
        strokeWidth="1.2"
      />
    </motion.svg>
  );
}

/**
 * Stage 2: Shark Dermal Denticles (Microscopic Placoid Scales)
 */
function SharkScalesSVG() {
  const rows = 9;
  const cols = 12;
  const scales: { x: number; y: number; key: string }[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = c * 74 + (r % 2 === 0 ? 0 : 37);
      const y = r * 66;
      scales.push({ x, y, key: `${r}-${c}` });
    }
  }

  return (
    <svg
      viewBox="0 0 860 580"
      className="h-full w-full object-cover opacity-90"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <linearGradient id="denticleGrad" x1="0.5" y1="0" x2="0.5" y2="1">
          <stop offset="0%" stopColor="#94a3b8" stopOpacity="0.82" />
          <stop offset="45%" stopColor="#1e293b" stopOpacity="0.92" />
          <stop offset="100%" stopColor="#020306" stopOpacity="0.98" />
        </linearGradient>
      </defs>
      <rect width="860" height="580" fill="#020306" />
      {scales.map((s) => (
        <g key={s.key} transform={`translate(${s.x}, ${s.y})`}>
          {/* Interlocking grooved placoid scale */}
          <path
            d="M36 4 L68 30 L52 68 L36 78 L20 68 L4 30 Z"
            fill="url(#denticleGrad)"
            stroke="rgba(153,204,255,0.32)"
            strokeWidth="1.2"
          />
          {/* Characteristic dermal ridges */}
          <line x1="36" y1="10" x2="36" y2="70" stroke="rgba(255,255,255,0.45)" strokeWidth="1.4" />
          <line x1="23" y1="20" x2="27" y2="62" stroke="rgba(153,204,255,0.28)" strokeWidth="1" />
          <line x1="49" y1="20" x2="45" y2="62" stroke="rgba(153,204,255,0.28)" strokeWidth="1" />
        </g>
      ))}
    </svg>
  );
}

/**
 * Stage 3: Packed Animal Tissue Cell Colony (Clustered Cells with Nuclei)
 */
function CellColonySVG() {
  const cells = [
    // Center target cell (where the 3rd white frame locks!)
    { cx: 430, cy: 290, rx: 78, ry: 72, rot: 8, highlight: true },
    // Surrounding densely packed colony cells
    { cx: 285, cy: 255, rx: 74, ry: 66, rot: -14 },
    { cx: 575, cy: 265, rx: 76, ry: 68, rot: 18 },
    { cx: 360, cy: 155, rx: 72, ry: 62, rot: 24 },
    { cx: 515, cy: 148, rx: 70, ry: 64, rot: -12 },
    { cx: 345, cy: 425, rx: 74, ry: 65, rot: -20 },
    { cx: 510, cy: 432, rx: 76, ry: 66, rot: 14 },
    { cx: 200, cy: 140, rx: 68, ry: 60, rot: 10 },
    { cx: 665, cy: 145, rx: 72, ry: 62, rot: -18 },
    { cx: 185, cy: 385, rx: 74, ry: 68, rot: 22 },
    { cx: 675, cy: 395, rx: 72, ry: 64, rot: -10 },
    { cx: 130, cy: 265, rx: 66, ry: 64, rot: 6 },
    { cx: 735, cy: 270, rx: 68, ry: 62, rot: -15 },
    { cx: 430, cy: 50, rx: 70, ry: 54, rot: 5 },
    { cx: 430, cy: 535, rx: 72, ry: 58, rot: -8 },
  ];

  return (
    <svg
      viewBox="0 0 860 580"
      className="h-full w-full object-cover"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <radialGradient id="colonyCellFill" cx="0.45" cy="0.4" r="0.6">
          <stop offset="0%" stopColor="#6699ff" stopOpacity="0.34" />
          <stop offset="68%" stopColor="#1d4ed8" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#99ccff" stopOpacity="0.58" />
        </radialGradient>
        <radialGradient id="colonyNucleus" cx="0.42" cy="0.4" r="0.55">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.92" />
          <stop offset="45%" stopColor="#6699ff" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#1e3a8a" stopOpacity="0.95" />
        </radialGradient>
      </defs>
      <rect width="860" height="580" fill="#020306" />

      {cells.map((c, idx) => (
        <g key={idx} transform={`translate(${c.cx}, ${c.cy}) rotate(${c.rot})`}>
          {/* Cell membrane */}
          <ellipse
            cx="0"
            cy="0"
            rx={c.rx}
            ry={c.ry}
            fill="url(#colonyCellFill)"
            stroke={c.highlight ? '#ffffff' : 'rgba(153,204,255,0.55)'}
            strokeWidth={c.highlight ? 2.2 : 1.3}
          />
          {/* Cytoplasmic organelle speckles */}
          <circle cx={-c.rx * 0.42} cy={c.ry * 0.28} r="4.5" fill="rgba(255,255,255,0.45)" />
          <circle cx={c.rx * 0.44} cy={-c.ry * 0.25} r="5.5" fill="rgba(153,204,255,0.55)" />
          <circle cx={c.rx * 0.25} cy={c.ry * 0.42} r="3.5" fill="rgba(102,153,255,0.6)" />
          {/* Cell nucleus */}
          <circle
            cx="0"
            cy="0"
            r={c.rx * 0.34}
            fill="url(#colonyNucleus)"
            stroke="rgba(255,255,255,0.5)"
            strokeWidth="1"
          />
          {/* Nucleolus */}
          <circle cx="4" cy="-3" r={c.rx * 0.11} fill="#ffffff" opacity="0.9" />
        </g>
      ))}
    </svg>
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
    const timers: number[] = [
      window.setTimeout(() => setStage('shark-lock'), 1550),
      window.setTimeout(() => setStage('scales-view'), 2500),
      window.setTimeout(() => setStage('scales-lock'), 3450),
      window.setTimeout(() => setStage('colony-view'), 4400),
      window.setTimeout(() => setStage('colony-lock'), 5350),
      window.setTimeout(() => setStage('final-zoom'), 6250),
      window.setTimeout(() => onComplete(), 7100),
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
      {/* Subtle Blueprint Grid + Grain */}
      <div className="forensic-grid pointer-events-none absolute inset-0 z-20 opacity-60" />
      <div className="forensic-grain pointer-events-none absolute inset-0 z-20" />
      <div className="abyssal-vignette pointer-events-none absolute inset-0 z-20" />

      {/* STAGE 1: Swimming Hammerhead Shark */}
      <AnimatePresence>
        {isSharkPhase && (
          <motion.div
            key="shark-layer"
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 4.2 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0 flex items-center justify-center"
          >
            <HammerheadSharkSVG swimming={stage === 'shark-swim'} />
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

      {/* STAGE 2: Microscopic Shark Skin Scales */}
      <AnimatePresence>
        {isScalesPhase && (
          <motion.div
            key="scales-layer"
            initial={{ opacity: 0, scale: 0.45 }}
            animate={{ opacity: 1, scale: 1.04 }}
            exit={{ opacity: 0, scale: 4.2 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0 flex items-center justify-center"
          >
            <SharkScalesSVG />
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

      {/* STAGE 3 & 4: Packed Cell Colony -> Single Cell Final Zoom */}
      <AnimatePresence>
        {isColonyPhase && (
          <motion.div
            key="colony-layer"
            initial={{ opacity: 0, scale: 0.45 }}
            animate={{
              opacity: stage === 'final-zoom' ? 0 : 1,
              scale: stage === 'final-zoom' ? 4.8 : 1.02,
            }}
            transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0 flex items-center justify-center"
          >
            <CellColonySVG />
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
      <div className="pointer-events-none absolute left-4 top-4 z-30 border-l-2 border-white bg-[#020306]/80 px-3 py-2 font-mono backdrop-blur-md">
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
        className="absolute right-4 top-4 z-30 border border-white/25 bg-[#020306]/80 px-3 py-1.5 font-mono text-[10px] uppercase tracking-widest text-slate-300 backdrop-blur-md transition-colors hover:border-white hover:text-white"
      >
        Pular Intro [ESC]
      </button>
    </motion.div>
  );
}
