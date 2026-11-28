import { useEffect, useRef } from 'react';

export interface CellColonySceneProps {
  active: boolean;
}

/**
 * Editable visual & organic motion parameters for the Cell Colony (inspired by 7.jpg)
 * Overlapping translucent circular stained cells with radiating fibrous nuclei.
 */
const COLONY_CONFIG = {
  bgColor: '#020306',
  cellCount: 34,
  wobbleSpeed: 1.5,
  membraneStroke: 'rgba(153, 204, 255, 0.72)',
  centerMembraneStroke: '#ffffff',
  nucleusFibers: 26,
};

interface ColonyCell {
  nx: number; // normalized offset from center (-0.6..0.6)
  ny: number;
  baseRadius: number;
  phase: number;
  wobbleAmp: number;
  tint: number; // 0..1 variation between ice-blue and deep cobalt
  isCenter?: boolean;
}

function createColonyCells(): ColonyCell[] {
  const cells: ColonyCell[] = [];
  // Deterministic organic sunflower/phyllotaxis packing with gentle overlap (like 7.jpg)
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  for (let i = 1; i <= COLONY_CONFIG.cellCount; i++) {
    const r = Math.sqrt(i / COLONY_CONFIG.cellCount) * 0.62;
    const angle = i * goldenAngle;
    const jitterX = Math.sin(i * 12.7) * 0.035;
    const jitterY = Math.cos(i * 9.3) * 0.035;
    cells.push({
      nx: Math.cos(angle) * r * 1.25 + jitterX,
      ny: Math.sin(angle) * r + jitterY,
      baseRadius: 48 + ((i * 19) % 34),
      phase: i * 1.13,
      wobbleAmp: 2.2 + (i % 3) * 0.9,
      tint: ((i * 37) % 100) / 100,
    });
  }

  // Prominent individual cell right in the exact dead center for the final 3D lock-on
  cells.push({
    nx: 0,
    ny: 0,
    baseRadius: 72,
    phase: 0.4,
    wobbleAmp: 2.6,
    tint: 0.9,
    isCenter: true,
  });

  return cells;
}

function drawOrganicCell(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  cell: ColonyCell,
  t: number,
  scaleFactor: number,
) {
  const R = cell.baseRadius * scaleFactor;
  const wobble = cell.wobbleAmp * scaleFactor;
  const steps = 42;

  // 1. Softly undulating organic circular membrane path
  ctx.beginPath();
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const dr =
      Math.sin(a * 3 + t + cell.phase) * wobble +
      Math.cos(a * 5 - t * 0.8 + cell.phase) * (wobble * 0.45);
    const x = cx + Math.cos(a) * (R + dr);
    const y = cy + Math.sin(a) * (R + dr * 0.92);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();

  // Translucent watercolor-stained cytoplasm gradient (cold cobalt & ice-blue)
  const cytoGrad = ctx.createRadialGradient(cx - R * 0.12, cy - R * 0.12, R * 0.1, cx, cy, R);
  const alphaInner = cell.isCenter ? 0.34 : 0.16 + cell.tint * 0.14;
  const alphaEdge = cell.isCenter ? 0.62 : 0.32 + cell.tint * 0.2;
  cytoGrad.addColorStop(0, `rgba(186, 230, 253, ${alphaInner})`);
  cytoGrad.addColorStop(0.68, `rgba(59, 130, 246, ${alphaInner * 0.95})`);
  cytoGrad.addColorStop(1, `rgba(153, 204, 255, ${alphaEdge})`);

  ctx.fillStyle = cytoGrad;
  ctx.fill();

  // Crisp overlapping outer membrane rim (signature of 7.jpg)
  ctx.strokeStyle = cell.isCenter
    ? COLONY_CONFIG.centerMembraneStroke
    : COLONY_CONFIG.membraneStroke;
  ctx.lineWidth = cell.isCenter ? 2.2 : 1.3;
  ctx.stroke();

  // 2. Dense central nucleus with fine radiating chromatin fibers (signature of 7.jpg)
  const nucR = R * 0.32;
  const nucX = cx + Math.sin(t * 0.6 + cell.phase) * 2.2 * scaleFactor;
  const nucY = cy + Math.cos(t * 0.5 + cell.phase) * 2.2 * scaleFactor;

  // Radiating fine chromatin cilia/fibers around nucleus edge
  ctx.strokeStyle = cell.isCenter
    ? 'rgba(191, 219, 254, 0.55)'
    : 'rgba(102, 153, 255, 0.38)';
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  for (let f = 0; f < COLONY_CONFIG.nucleusFibers; f++) {
    const a = (f / COLONY_CONFIG.nucleusFibers) * Math.PI * 2 + cell.phase;
    const len = nucR * (1.28 + ((f * 13) % 5) * 0.08);
    ctx.moveTo(nucX + Math.cos(a) * nucR * 0.8, nucY + Math.sin(a) * nucR * 0.8);
    ctx.lineTo(nucX + Math.cos(a) * len, nucY + Math.sin(a) * len);
  }
  ctx.stroke();

  // Deep dense nucleus body
  const nucGrad = ctx.createRadialGradient(
    nucX - nucR * 0.2,
    nucY - nucR * 0.2,
    nucR * 0.1,
    nucX,
    nucY,
    nucR,
  );
  nucGrad.addColorStop(0, cell.isCenter ? '#e0f2fe' : '#93c5fd');
  nucGrad.addColorStop(0.45, '#1d4ed8');
  nucGrad.addColorStop(1, '#09142e');

  ctx.beginPath();
  ctx.arc(nucX, nucY, nucR, 0, Math.PI * 2);
  ctx.fillStyle = nucGrad;
  ctx.fill();

  // Luminous nucleolus dot
  ctx.beginPath();
  ctx.arc(nucX + nucR * 0.2, nucY - nucR * 0.15, nucR * 0.24, 0, Math.PI * 2);
  ctx.fillStyle = cell.isCenter ? 'rgba(255,255,255,0.92)' : 'rgba(224,242,254,0.68)';
  ctx.fill();
}

export function CellColonyScene({ active }: CellColonySceneProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const activeRef = useRef(active);
  activeRef.current = active;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const cells = createColonyCells();
    let width = 0;
    let height = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1.5 : 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    let animId = 0;
    let lastTs = performance.now();
    let clock = 0;

    const render = (now: number) => {
      const dt = Math.min((now - lastTs) / 1000, 0.05);
      lastTs = now;
      if (activeRef.current) {
        clock += dt * COLONY_CONFIG.wobbleSpeed;
      }

      ctx.fillStyle = COLONY_CONFIG.bgColor;
      ctx.fillRect(0, 0, width, height);

      const minDim = Math.min(width, height);
      const scaleFactor = Math.max(0.75, Math.min(1.25, minDim / 740));
      const spreadX = Math.max(width, 640);
      const spreadY = Math.max(height, 640);
      const centerX = width * 0.5;
      const centerY = height * 0.5;

      for (const cell of cells) {
        const cx = centerX + cell.nx * spreadX;
        const cy = centerY + cell.ny * spreadY;
        drawOrganicCell(ctx, cx, cy, cell, clock, scaleFactor);
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="block h-full w-full" />;
}
