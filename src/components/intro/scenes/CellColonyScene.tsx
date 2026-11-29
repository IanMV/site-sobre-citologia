import { useEffect, useRef } from 'react';
import {
  drawFourPointStar,
  getFibrousTextureCanvas,
  getOrganicNoiseCanvas,
} from '@/components/intro/scenes/canvasTextures';
import { attachResponsiveCanvas } from '@/components/intro/scenes/useCanvasViewport';

export interface CellColonySceneProps {
  active: boolean;
  /** Normalized off-center focus point (0..1, 0..1) where the forensic scanner illuminates */
  focusPoint?: { x: number; y: number };
  /** Normalized off-center target cell lock position (0..1, 0..1) */
  targetPoint?: { x: number; y: number };
}

/**
 * Editable parameters for the Tightly Packed Living Cell Colony
 * Dense overlapping translucent circular cells (7.jpg density + cold cobalt fluorescence)
 */
const COLONY_CONFIG = {
  bgColor: '#020306',
  wobbleSpeed: 1.85,
  driftAmp: 9.5,
  nucleusFibers: 34,
};

interface ColonyCell {
  nx: number; // normalized viewport position (0..1)
  ny: number;
  baseRadius: number;
  phase: number;
  driftSpeed: number;
  wobbleAmp: number;
  tint: number;
  isTarget?: boolean;
}

function createDenseColonyCells(
  targetNx: number,
  targetNy: number,
  isMobile: boolean,
): ColonyCell[] {
  const cells: ColonyCell[] = [];
  // Tight organic hex-jittered tissue sheet; sparser grid on mobile for smooth 60fps
  const cols = isMobile ? 6 : 8;
  const rows = isMobile ? 5 : 6;
  let idx = 0;

  for (let r = -1; r <= rows; r++) {
    for (let c = -1; c <= cols; c++) {
      idx++;
      const baseX = (c + (r % 2 === 0 ? 0.25 : 0.75)) / cols;
      const baseY = (r + 0.4) / rows;
      const jx = Math.sin(idx * 17.3) * 0.032;
      const jy = Math.cos(idx * 11.9) * 0.036;
      const nx = baseX + jx;
      const ny = baseY + jy;

      // Avoid covering the exact off-center target cell directly
      if (Math.hypot(nx - targetNx, ny - targetNy) < 0.095) continue;

      cells.push({
        nx,
        ny,
        baseRadius: 68 + ((idx * 23) % 34),
        phase: idx * 1.17,
        driftSpeed: 0.75 + (idx % 5) * 0.14,
        wobbleAmp: 2.6 + (idx % 3) * 0.9,
        tint: ((idx * 37) % 100) / 100,
      });
    }
  }

  // Prominent off-center target cell placed precisely where the forensic block locks!
  cells.push({
    nx: targetNx,
    ny: targetNy,
    baseRadius: 82,
    phase: 0.6,
    driftSpeed: 0.85,
    wobbleAmp: 2.8,
    tint: 0.95,
    isTarget: true,
  });

  return cells;
}

function drawFluorescentCell(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  cell: ColonyCell,
  t: number,
  scaleFactor: number,
  noisePattern: CanvasPattern | null,
  fiberPattern: CanvasPattern | null,
  focusBoost: number,
  isMobile: boolean,
) {
  const R = cell.baseRadius * scaleFactor;
  const wobble = cell.wobbleAmp * scaleFactor;
  const steps = isMobile ? 28 : 42;

  ctx.save();

  // 1. Living undulating circular membrane path
  ctx.beginPath();
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const dr =
      Math.sin(a * 3 + t * 1.15 + cell.phase) * wobble +
      Math.cos(a * 5 - t * 0.9 + cell.phase) * (wobble * 0.48);
    const x = cx + Math.cos(a) * (R + dr);
    const y = cy + Math.sin(a) * (R + dr * 0.93);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();

  const boost = cell.isTarget ? Math.max(0.75, focusBoost) : focusBoost * 0.55;
  const cytoGrad = ctx.createRadialGradient(
    cx - R * 0.12,
    cy - R * 0.12,
    R * 0.16,
    cx,
    cy,
    R * 1.05,
  );
  const coreA = 0.1 + cell.tint * 0.08 + boost * 0.1;
  const midA = 0.18 + cell.tint * 0.11 + boost * 0.12;
  const rimA = 0.36 + cell.tint * 0.2 + boost * 0.36;

  cytoGrad.addColorStop(0, `rgba(147, 197, 253, ${coreA})`);
  cytoGrad.addColorStop(0.65, `rgba(37, 99, 235, ${midA})`);
  cytoGrad.addColorStop(0.91, `rgba(153, 204, 255, ${rimA})`);
  cytoGrad.addColorStop(1, `rgba(255, 255, 255, ${Math.min(0.9, rimA * 0.85)})`);

  ctx.globalCompositeOperation = 'screen';
  ctx.fillStyle = cytoGrad;
  ctx.fill();

  // Internal organic micro-grain + cytoskeleton striations + moving cytoplasmic vesicles
  ctx.save();
  ctx.clip();
  ctx.globalCompositeOperation = 'source-over';
  if (noisePattern) {
    ctx.fillStyle = noisePattern;
    ctx.fillRect(cx - R * 1.2, cy - R * 1.2, R * 2.4, R * 2.4);
  }
  if (fiberPattern) {
    ctx.fillStyle = fiberPattern;
    ctx.fillRect(cx - R * 1.2, cy - R * 1.2, R * 2.4, R * 2.4);
  }

  for (let g = 0; g < 11; g++) {
    const ga = (g / 11) * Math.PI * 2 + cell.phase + t * 0.22 * (g % 2 === 0 ? 1 : -1);
    const gd = R * (0.44 + ((g * 7) % 4) * 0.11);
    const gx = cx + Math.cos(ga) * gd;
    const gy = cy + Math.sin(ga) * gd;
    const gr = (1.6 + (g % 3) * 1.15) * scaleFactor;
    ctx.beginPath();
    ctx.arc(gx, gy, gr, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(186, 230, 253, ${0.18 + boost * 0.22})`;
    ctx.fill();
  }
  ctx.restore();

  // 2. Dense Dark-Indigo Fibrous Radiating Nucleus (7.jpg morphology)
  ctx.globalCompositeOperation = 'source-over';
  const nucR = R * 0.31;
  const nucX = cx + Math.sin(t * 0.75 + cell.phase) * 3.2 * scaleFactor;
  const nucY = cy + Math.cos(t * 0.62 + cell.phase) * 3.2 * scaleFactor;

  const halo = ctx.createRadialGradient(nucX, nucY, nucR * 0.55, nucX, nucY, nucR * 1.65);
  halo.addColorStop(0, 'rgba(30, 58, 138, 0.58)');
  halo.addColorStop(0.6, 'rgba(59, 130, 246, 0.16)');
  halo.addColorStop(1, 'rgba(2, 3, 6, 0)');
  ctx.beginPath();
  ctx.arc(nucX, nucY, nucR * 1.65, 0, Math.PI * 2);
  ctx.fillStyle = halo;
  ctx.fill();

  const fiberCount = isMobile ? 16 : COLONY_CONFIG.nucleusFibers;
  ctx.strokeStyle = `rgba(186, 230, 253, ${0.24 + boost * 0.24})`;
  ctx.lineWidth = 0.85;
  ctx.beginPath();
  for (let f = 0; f < fiberCount; f++) {
    const a = (f / fiberCount) * Math.PI * 2 + cell.phase;
    const len = nucR * (1.24 + ((f * 13) % 5) * 0.08);
    ctx.moveTo(nucX + Math.cos(a) * nucR * 0.72, nucY + Math.sin(a) * nucR * 0.72);
    ctx.lineTo(nucX + Math.cos(a) * len, nucY + Math.sin(a) * len);
  }
  ctx.stroke();

  const nucGrad = ctx.createRadialGradient(
    nucX - nucR * 0.22,
    nucY - nucR * 0.22,
    nucR * 0.08,
    nucX,
    nucY,
    nucR,
  );
  nucGrad.addColorStop(0, cell.isTarget ? '#f0f9ff' : '#93c5fd');
  nucGrad.addColorStop(0.36, '#1e40af');
  nucGrad.addColorStop(0.82, '#0b1533');
  nucGrad.addColorStop(1, '#02040a');

  ctx.beginPath();
  ctx.arc(nucX, nucY, nucR, 0, Math.PI * 2);
  ctx.fillStyle = nucGrad;
  ctx.fill();

  const nucDot = ctx.createRadialGradient(
    nucX + nucR * 0.18,
    nucY - nucR * 0.14,
    0.5,
    nucX + nucR * 0.18,
    nucY - nucR * 0.14,
    nucR * 0.3,
  );
  nucDot.addColorStop(0, cell.isTarget ? 'rgba(255,255,255,0.96)' : 'rgba(224,242,254,0.72)');
  nucDot.addColorStop(1, 'rgba(59,130,246,0)');
  ctx.beginPath();
  ctx.arc(nucX + nucR * 0.18, nucY - nucR * 0.14, nucR * 0.3, 0, Math.PI * 2);
  ctx.fillStyle = nucDot;
  ctx.fill();

  ctx.restore();
}

export function CellColonyScene({
  active,
  focusPoint = { x: 0.38, y: 0.56 },
  targetPoint = { x: 0.38, y: 0.56 },
}: CellColonySceneProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const activeRef = useRef(active);
  activeRef.current = active;
  const focusRef = useRef(focusPoint);
  focusRef.current = focusPoint;
  const wakeRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    wakeRef.current?.();
  }, [active, focusPoint.x, focusPoint.y]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const noisePattern = ctx.createPattern(getOrganicNoiseCanvas(), 'repeat');
    const fiberPattern = ctx.createPattern(getFibrousTextureCanvas(), 'repeat');

    const isInitiallyMobile = window.innerWidth < 768;
    const cells = createDenseColonyCells(targetPoint.x, targetPoint.y, isInitiallyMobile);

    const moteCount = isInitiallyMobile ? 14 : 24;
    const motes = Array.from({ length: moteCount }, (_, i) => ({
      x: ((i * 59.3 + 13) % 100) / 100,
      y: ((i * 37.9 + 5) % 100) / 100,
      size: 2 + (i % 3) * 1.4,
      alpha: 0.16 + (i % 4) * 0.11,
      speed: 0.015 + (i % 4) * 0.008,
    }));

    let animId = 0;
    let lastTs = performance.now();
    let clock = 0;
    let speedFactor = 1;
    let smoothFx = focusRef.current.x;
    let smoothFy = focusRef.current.y;

    const scheduleNext = () => {
      if (!animId) {
        lastTs = performance.now();
        animId = requestAnimationFrame(render);
      }
    };

    const viewport = attachResponsiveCanvas(canvas, ctx, scheduleNext);

    const render = (now: number) => {
      animId = 0;
      const { width, height, isMobile } = viewport.getState();
      if (width === 0 || height === 0) return;

      const dt = Math.min((now - lastTs) / 1000, 0.05);
      lastTs = now;

      // Smoothly ease motion to freeze when the forensic block locks
      const targetSpeed = activeRef.current ? 1 : 0;
      speedFactor += (targetSpeed - speedFactor) * Math.min(1, dt * 6.5);
      if (!activeRef.current && speedFactor < 0.008) speedFactor = 0;
      clock += dt * COLONY_CONFIG.wobbleSpeed * speedFactor;

      const dx = focusRef.current.x - smoothFx;
      const dy = focusRef.current.y - smoothFy;
      smoothFx += dx * Math.min(1, dt * 8);
      smoothFy += dy * Math.min(1, dt * 8);

      ctx.fillStyle = COLONY_CONFIG.bgColor;
      ctx.fillRect(0, 0, width, height);

      const minDim = Math.min(width, height);
      const scaleFactor = Math.max(0.76, Math.min(1.22, minDim / 720));
      const fx = width * smoothFx;
      const fy = height * smoothFy;
      const maxDist = Math.hypot(width, height) * 0.55;

      for (const cell of cells) {
        // Living gentle drift so the packed colony feels genuinely alive
        const driftX =
          Math.sin(clock * cell.driftSpeed + cell.phase) *
          COLONY_CONFIG.driftAmp *
          scaleFactor *
          (cell.isTarget ? 0.35 : 1);
        const driftY =
          Math.cos(clock * cell.driftSpeed * 0.85 + cell.phase * 1.2) *
          COLONY_CONFIG.driftAmp *
          scaleFactor *
          (cell.isTarget ? 0.35 : 1);

        const cx = cell.nx * width + driftX;
        const cy = cell.ny * height + driftY;
        const dist = Math.hypot(cx - fx, cy - fy) / maxDist;
        const focusBoost = Math.max(0, 1 - dist * 1.35);

        drawFluorescentCell(
          ctx,
          cx,
          cy,
          cell,
          clock,
          scaleFactor,
          noisePattern,
          fiberPattern,
          focusBoost,
          isMobile,
        );
      }

      for (const m of motes) {
        m.y = (m.y - dt * m.speed * speedFactor + 1) % 1;
        drawFourPointStar(
          ctx,
          m.x * width,
          m.y * height,
          m.size,
          `rgba(153, 204, 255, ${m.alpha})`,
        );
      }

      const settled =
        !activeRef.current &&
        speedFactor === 0 &&
        Math.abs(dx) < 0.001 &&
        Math.abs(dy) < 0.001;
      if (!settled) {
        animId = requestAnimationFrame(render);
      }
    };

    wakeRef.current = scheduleNext;
    scheduleNext();

    return () => {
      wakeRef.current = null;
      if (animId) cancelAnimationFrame(animId);
      viewport.cleanup();
    };
  }, [targetPoint.x, targetPoint.y]);

  return <canvas ref={canvasRef} className="block h-full w-full" />;
}
