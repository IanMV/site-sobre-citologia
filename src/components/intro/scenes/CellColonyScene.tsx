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

const COLONY_CONFIG = {
  bgColor: '#020306',
  wobbleSpeed: 1.85,
  driftAmp: 9.5,
  nucleusFibers: 30,
  cytoSpriteSize: 192,
  cytoBaseRadius: 84,
  cytoLutSteps: 12,
};

const VESICLE_BUCKET_STYLES = [
  'rgba(186, 230, 253, 0.20)',
  'rgba(186, 230, 253, 0.28)',
  'rgba(186, 230, 253, 0.36)',
] as const;

interface ColonyCell {
  nx: number;
  ny: number;
  baseRadius: number;
  phase: number;
  driftSpeed: number;
  wobbleRatio: number;
  tint: number;
  spinDir: number;
  isTarget?: boolean;
}

function createDenseColonyCells(
  targetNx: number,
  targetNy: number,
  isMobile: boolean,
): ColonyCell[] {
  const cells: ColonyCell[] = [];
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

      if (Math.hypot(nx - targetNx, ny - targetNy) < 0.095) continue;

      const baseRadius = 68 + ((idx * 23) % 34);
      const wobbleAmp = 2.6 + (idx % 3) * 0.9;

      cells.push({
        nx,
        ny,
        baseRadius,
        phase: idx * 1.17,
        driftSpeed: 0.75 + (idx % 5) * 0.14,
        wobbleRatio: wobbleAmp / baseRadius,
        tint: ((idx * 37) % 100) / 100,
        spinDir: idx % 2 === 0 ? 1 : -1,
      });
    }
  }

  cells.push({
    nx: targetNx,
    ny: targetNy,
    baseRadius: 82,
    phase: 0.6,
    driftSpeed: 0.85,
    wobbleRatio: 2.8 / 82,
    tint: 0.95,
    spinDir: 1,
    isTarget: true,
  });

  return cells;
}

/**
 * Pre-renders translucent fluorescent cytoplasm membrane sprites across 12 brightness/tint steps,
 * eliminating ~3,780 RadialGradient allocations and ~4,500 trig polygon vertices per second.
 */
function createCytoplasmSpriteLUT(): HTMLCanvasElement[] {
  const size = COLONY_CONFIG.cytoSpriteSize;
  const half = size * 0.5;
  const R = COLONY_CONFIG.cytoBaseRadius;
  const steps = 48;
  const sprites: HTMLCanvasElement[] = [];

  for (let i = 0; i < COLONY_CONFIG.cytoLutSteps; i++) {
    const level = i / (COLONY_CONFIG.cytoLutSteps - 1);
    const shapePhase = (i % 3) * 2.09;
    const off = document.createElement('canvas');
    off.width = size;
    off.height = size;
    const sctx = off.getContext('2d')!;

    sctx.beginPath();
    for (let s = 0; s <= steps; s++) {
      const a = (s / steps) * Math.PI * 2;
      const dr =
        Math.sin(a * 3 + shapePhase) * 2.9 +
        Math.cos(a * 5 - shapePhase) * 1.4;
      const x = half + Math.cos(a) * (R + dr);
      const y = half + Math.sin(a) * (R + dr * 0.94);
      if (s === 0) sctx.moveTo(x, y);
      else sctx.lineTo(x, y);
    }
    sctx.closePath();

    const coreA = 0.1 + level * 0.18;
    const midA = 0.18 + level * 0.23;
    const rimA = 0.36 + level * 0.56;

    const cytoGrad = sctx.createRadialGradient(
      half - R * 0.12,
      half - R * 0.12,
      R * 0.16,
      half,
      half,
      R * 1.05,
    );
    cytoGrad.addColorStop(0, `rgba(147, 197, 253, ${coreA.toFixed(3)})`);
    cytoGrad.addColorStop(0.65, `rgba(37, 99, 235, ${midA.toFixed(3)})`);
    cytoGrad.addColorStop(0.91, `rgba(153, 204, 255, ${rimA.toFixed(3)})`);
    cytoGrad.addColorStop(1, `rgba(255, 255, 255, ${Math.min(0.9, rimA * 0.85).toFixed(3)})`);

    sctx.fillStyle = cytoGrad;
    sctx.fill();
    sprites.push(off);
  }

  return sprites;
}

/**
 * Pre-renders the radiating fibrous nucleus sprite once onto an offscreen canvas,
 * eliminating ~240 radial gradients and ~2,000 fiber strokes per frame!
 */
function createNucleusSprite(isTarget: boolean): HTMLCanvasElement {
  const size = 144;
  const off = document.createElement('canvas');
  off.width = size;
  off.height = size;
  const sctx = off.getContext('2d')!;
  const cx = size * 0.5;
  const cy = size * 0.5;
  const nucR = size * 0.27;

  const halo = sctx.createRadialGradient(cx, cy, nucR * 0.55, cx, cy, nucR * 1.65);
  halo.addColorStop(0, 'rgba(30, 58, 138, 0.58)');
  halo.addColorStop(0.6, 'rgba(59, 130, 246, 0.16)');
  halo.addColorStop(1, 'rgba(2, 3, 6, 0)');
  sctx.beginPath();
  sctx.arc(cx, cy, nucR * 1.65, 0, Math.PI * 2);
  sctx.fillStyle = halo;
  sctx.fill();

  sctx.strokeStyle = isTarget ? 'rgba(224, 242, 254, 0.46)' : 'rgba(186, 230, 253, 0.32)';
  sctx.lineWidth = 1.1;
  sctx.beginPath();
  for (let f = 0; f < COLONY_CONFIG.nucleusFibers; f++) {
    const a = (f / COLONY_CONFIG.nucleusFibers) * Math.PI * 2;
    const len = nucR * (1.24 + ((f * 13) % 5) * 0.08);
    sctx.moveTo(cx + Math.cos(a) * nucR * 0.72, cy + Math.sin(a) * nucR * 0.72);
    sctx.lineTo(cx + Math.cos(a) * len, cy + Math.sin(a) * len);
  }
  sctx.stroke();

  const nucGrad = sctx.createRadialGradient(
    cx - nucR * 0.22,
    cy - nucR * 0.22,
    nucR * 0.08,
    cx,
    cy,
    nucR,
  );
  nucGrad.addColorStop(0, isTarget ? '#f0f9ff' : '#93c5fd');
  nucGrad.addColorStop(0.36, '#1e40af');
  nucGrad.addColorStop(0.82, '#0b1533');
  nucGrad.addColorStop(1, '#02040a');

  sctx.beginPath();
  sctx.arc(cx, cy, nucR, 0, Math.PI * 2);
  sctx.fillStyle = nucGrad;
  sctx.fill();

  const nucDot = sctx.createRadialGradient(
    cx + nucR * 0.18,
    cy - nucR * 0.14,
    0.5,
    cx + nucR * 0.18,
    cy - nucR * 0.14,
    nucR * 0.3,
  );
  nucDot.addColorStop(0, isTarget ? 'rgba(255,255,255,0.96)' : 'rgba(224,242,254,0.72)');
  nucDot.addColorStop(1, 'rgba(59,130,246,0)');
  sctx.beginPath();
  sctx.arc(cx + nucR * 0.18, cy - nucR * 0.14, nucR * 0.3, 0, Math.PI * 2);
  sctx.fillStyle = nucDot;
  sctx.fill();

  return off;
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
    const cytoSprites = createCytoplasmSpriteLUT();
    const normalNucSprite = createNucleusSprite(false);
    const targetNucSprite = createNucleusSprite(true);

    let cachedMobile = window.innerWidth < 768;
    let cells = createDenseColonyCells(targetPoint.x, targetPoint.y, cachedMobile);
    let cellCx = new Float32Array(cells.length);
    let cellCy = new Float32Array(cells.length);
    let cellR = new Float32Array(cells.length);
    let cellBoost = new Float32Array(cells.length);

    const moteCount = cachedMobile ? 14 : 24;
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
      const { width, height, dpr, isMobile } = viewport.getState();
      if (width === 0 || height === 0) return;

      if (isMobile !== cachedMobile) {
        cachedMobile = isMobile;
        cells = createDenseColonyCells(targetPoint.x, targetPoint.y, isMobile);
        cellCx = new Float32Array(cells.length);
        cellCy = new Float32Array(cells.length);
        cellR = new Float32Array(cells.length);
        cellBoost = new Float32Array(cells.length);
      }

      const dt = Math.min((now - lastTs) / 1000, 0.05);
      lastTs = now;

      const targetSpeed = activeRef.current ? 1 : 0;
      speedFactor += (targetSpeed - speedFactor) * Math.min(1, dt * 6.5);
      if (!activeRef.current && speedFactor < 0.008) speedFactor = 0;
      clock += dt * COLONY_CONFIG.wobbleSpeed * speedFactor;

      const dx = focusRef.current.x - smoothFx;
      const dy = focusRef.current.y - smoothFy;
      smoothFx += dx * Math.min(1, dt * 8);
      smoothFy += dy * Math.min(1, dt * 8);

      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = COLONY_CONFIG.bgColor;
      ctx.fillRect(0, 0, width, height);

      const minDim = Math.min(width, height);
      const scaleFactor = Math.max(0.76, Math.min(1.22, minDim / 720));
      const fx = width * smoothFx;
      const fy = height * smoothFy;
      const maxDist = Math.hypot(width, height) * 0.55;
      const cellCount = cells.length;

      for (let i = 0; i < cellCount; i++) {
        const cell = cells[i];
        const ampMul = cell.isTarget ? 0.35 : 1;
        const driftX =
          Math.sin(clock * cell.driftSpeed + cell.phase) *
          COLONY_CONFIG.driftAmp *
          scaleFactor *
          ampMul;
        const driftY =
          Math.cos(clock * cell.driftSpeed * 0.85 + cell.phase * 1.2) *
          COLONY_CONFIG.driftAmp *
          scaleFactor *
          ampMul;

        const cx = cell.nx * width + driftX;
        const cy = cell.ny * height + driftY;
        const dist = Math.hypot(cx - fx, cy - fy) / maxDist;
        const focusBoost = Math.max(0, 1 - dist * 1.35);

        cellCx[i] = cx;
        cellCy[i] = cy;
        cellR[i] = cell.baseRadius * scaleFactor;
        cellBoost[i] = cell.isTarget ? Math.max(0.75, focusBoost) : focusBoost * 0.55;
      }

      // PASS 1 ('screen'): Blit all living undulating cytoplasmic membranes in a single blend pass
      ctx.globalCompositeOperation = 'screen';
      const spriteSize = COLONY_CONFIG.cytoSpriteSize;
      const halfSprite = spriteSize * 0.5;
      const invBaseR = 1 / COLONY_CONFIG.cytoBaseRadius;
      const maxLutIdx = COLONY_CONFIG.cytoLutSteps - 1;

      for (let i = 0; i < cellCount; i++) {
        const cell = cells[i];
        const R = cellR[i];
        const intensity = Math.min(1, cell.tint * 0.44 + cellBoost[i] * 0.56);
        const lutIdx = Math.round(intensity * maxLutIdx);

        const rot = cell.phase + clock * 0.16 * cell.spinDir;
        const cosR = Math.cos(rot) * dpr;
        const sinR = Math.sin(rot) * dpr;
        const baseScale = R * invBaseR;
        const sx = baseScale * (1 + Math.sin(clock * 1.15 + cell.phase) * cell.wobbleRatio);
        const sy = baseScale * (1 + Math.cos(clock * 0.92 + cell.phase) * cell.wobbleRatio);

        ctx.setTransform(
          cosR * sx,
          sinR * sx,
          -sinR * sy,
          cosR * sy,
          cellCx[i] * dpr,
          cellCy[i] * dpr,
        );
        ctx.drawImage(cytoSprites[lutIdx], -halfSprite, -halfSprite, spriteSize, spriteSize);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // PASS 2 ('source-over'): Batch cytoplasmic vesicles across 3 brightness buckets (3 fills total!)
      ctx.globalCompositeOperation = 'source-over';
      const vesicleCount = isMobile ? 7 : 10;
      for (let bucket = 0; bucket < 3; bucket++) {
        ctx.beginPath();
        let hasAny = false;

        for (let i = 0; i < cellCount; i++) {
          const boost = cellBoost[i];
          const cellBucket = boost > 0.52 ? 2 : boost > 0.2 ? 1 : 0;
          if (cellBucket !== bucket) continue;
          hasAny = true;

          const cell = cells[i];
          const cx = cellCx[i];
          const cy = cellCy[i];
          const R = cellR[i];

          for (let g = 0; g < vesicleCount; g++) {
            const ga =
              (g / vesicleCount) * Math.PI * 2 +
              cell.phase +
              clock * 0.22 * (g % 2 === 0 ? 1 : -1);
            const gd = R * (0.44 + ((g * 7) % 4) * 0.11);
            const gx = cx + Math.cos(ga) * gd;
            const gy = cy + Math.sin(ga) * gd;
            const gr = (1.6 + (g % 3) * 1.15) * scaleFactor;
            ctx.moveTo(gx + gr, gy);
            ctx.arc(gx, gy, gr, 0, Math.PI * 2);
          }
        }

        if (hasAny) {
          ctx.fillStyle = VESICLE_BUCKET_STYLES[bucket];
          ctx.fill();
        }
      }

      // PASS 3 ('source-over'): Blit pre-rendered fibrous radiating nuclei
      for (let i = 0; i < cellCount; i++) {
        const cell = cells[i];
        const nucDrawSize = (cellR[i] * 0.31) / 0.27;
        const nucX = cellCx[i] + Math.sin(clock * 0.75 + cell.phase) * 3.2 * scaleFactor;
        const nucY = cellCy[i] + Math.cos(clock * 0.62 + cell.phase) * 3.2 * scaleFactor;
        ctx.drawImage(
          cell.isTarget ? targetNucSprite : normalNucSprite,
          nucX - nucDrawSize * 0.5,
          nucY - nucDrawSize * 0.5,
          nucDrawSize,
          nucDrawSize,
        );
      }

      // Single full-screen organic micro-grain & fiber pass
      if (fiberPattern) {
        ctx.fillStyle = fiberPattern;
        ctx.fillRect(0, 0, width, height);
      }
      if (noisePattern) {
        ctx.fillStyle = noisePattern;
        ctx.fillRect(0, 0, width, height);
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
      for (const sprite of cytoSprites) {
        sprite.width = 0;
        sprite.height = 0;
      }
      normalNucSprite.width = 0;
      normalNucSprite.height = 0;
      targetNucSprite.width = 0;
      targetNucSprite.height = 0;
    };
  }, [targetPoint.x, targetPoint.y]);

  return <canvas ref={canvasRef} className="block h-full w-full" />;
}
