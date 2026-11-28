import { useEffect, useRef } from 'react';
import {
  drawFourPointStar,
  getOrganicNoiseCanvas,
} from '@/components/intro/scenes/canvasTextures';

export interface CellColonySceneProps {
  active: boolean;
}

/**
 * Editable parameters for the Dark-Field Fluorescence Cell Colony
 * Overlapping translucent circular stained cells (7.jpg morphology + 1/2/4.jpg cold cobalt palette)
 */
const COLONY_CONFIG = {
  bgColor: '#020306',
  cellCount: 34,
  wobbleSpeed: 1.35,
  nucleusFibers: 32,
};

interface ColonyCell {
  nx: number;
  ny: number;
  baseRadius: number;
  phase: number;
  wobbleAmp: number;
  tint: number;
  isCenter?: boolean;
}

function createColonyCells(): ColonyCell[] {
  const cells: ColonyCell[] = [];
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
      wobbleAmp: 2.0 + (i % 3) * 0.8,
      tint: ((i * 37) % 100) / 100,
    });
  }

  cells.push({
    nx: 0,
    ny: 0,
    baseRadius: 74,
    phase: 0.4,
    wobbleAmp: 2.4,
    tint: 0.95,
    isCenter: true,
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
) {
  const R = cell.baseRadius * scaleFactor;
  const wobble = cell.wobbleAmp * scaleFactor;
  const steps = 46;

  ctx.save();

  // 1. Organic undulating circular membrane path (no harsh vector stroke — soft Fresnel rim)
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

  // Dark-field fluorescence Fresnel gradient (translucent center, luminous membrane rim)
  const cytoGrad = ctx.createRadialGradient(
    cx - R * 0.1,
    cy - R * 0.1,
    R * 0.18,
    cx,
    cy,
    R * 1.04,
  );
  const coreA = cell.isCenter ? 0.16 : 0.08 + cell.tint * 0.08;
  const midA = cell.isCenter ? 0.28 : 0.16 + cell.tint * 0.1;
  const rimA = cell.isCenter ? 0.72 : 0.34 + cell.tint * 0.22;

  cytoGrad.addColorStop(0, `rgba(147, 197, 253, ${coreA})`);
  cytoGrad.addColorStop(0.68, `rgba(37, 99, 235, ${midA})`);
  cytoGrad.addColorStop(0.92, `rgba(153, 204, 255, ${rimA})`);
  cytoGrad.addColorStop(1, `rgba(255, 255, 255, ${cell.isCenter ? 0.82 : rimA * 0.55})`);

  ctx.globalCompositeOperation = 'screen';
  ctx.fillStyle = cytoGrad;
  ctx.fill();

  // Clip subtle cytoplasmic micro-grain & organelle granules inside the cell
  ctx.save();
  ctx.clip();
  ctx.globalCompositeOperation = 'source-over';
  if (noisePattern) {
    ctx.fillStyle = noisePattern;
    ctx.fillRect(cx - R * 1.2, cy - R * 1.2, R * 2.4, R * 2.4);
  }

  // Scattered soft cytoplasmic vesicles/mitochondria motes
  for (let g = 0; g < 9; g++) {
    const ga = (g / 9) * Math.PI * 2 + cell.phase;
    const gd = R * (0.46 + ((g * 7) % 4) * 0.1);
    const gx = cx + Math.cos(ga) * gd;
    const gy = cy + Math.sin(ga) * gd;
    const gr = (1.6 + (g % 3) * 1.1) * scaleFactor;
    ctx.beginPath();
    ctx.arc(gx, gy, gr, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(186, 230, 253, ${cell.isCenter ? 0.35 : 0.18})`;
    ctx.fill();
  }
  ctx.restore();

  // 2. Dense Dark-Indigo Fibrous Radiating Nucleus (7.jpg morphology in cold cobalt noir)
  ctx.globalCompositeOperation = 'source-over';
  const nucR = R * 0.32;
  const nucX = cx + Math.sin(t * 0.55 + cell.phase) * 2.0 * scaleFactor;
  const nucY = cy + Math.cos(t * 0.48 + cell.phase) * 2.0 * scaleFactor;

  // Soft outer chromatin halo
  const halo = ctx.createRadialGradient(nucX, nucY, nucR * 0.6, nucX, nucY, nucR * 1.65);
  halo.addColorStop(0, 'rgba(30, 58, 138, 0.55)');
  halo.addColorStop(0.6, 'rgba(59, 130, 246, 0.16)');
  halo.addColorStop(1, 'rgba(2, 3, 6, 0)');
  ctx.beginPath();
  ctx.arc(nucX, nucY, nucR * 1.65, 0, Math.PI * 2);
  ctx.fillStyle = halo;
  ctx.fill();

  // Fine radiating chromatin fibers
  ctx.strokeStyle = cell.isCenter
    ? 'rgba(186, 230, 253, 0.42)'
    : 'rgba(102, 153, 255, 0.28)';
  ctx.lineWidth = 0.85;
  ctx.beginPath();
  for (let f = 0; f < COLONY_CONFIG.nucleusFibers; f++) {
    const a = (f / COLONY_CONFIG.nucleusFibers) * Math.PI * 2 + cell.phase;
    const len = nucR * (1.22 + ((f * 13) % 5) * 0.08);
    ctx.moveTo(nucX + Math.cos(a) * nucR * 0.72, nucY + Math.sin(a) * nucR * 0.72);
    ctx.lineTo(nucX + Math.cos(a) * len, nucY + Math.sin(a) * len);
  }
  ctx.stroke();

  // Dense volumetric nucleus sphere
  const nucGrad = ctx.createRadialGradient(
    nucX - nucR * 0.22,
    nucY - nucR * 0.22,
    nucR * 0.08,
    nucX,
    nucY,
    nucR,
  );
  nucGrad.addColorStop(0, cell.isCenter ? '#e0f2fe' : '#93c5fd');
  nucGrad.addColorStop(0.38, '#1e40af');
  nucGrad.addColorStop(0.82, '#0b1533');
  nucGrad.addColorStop(1, '#02040a');

  ctx.beginPath();
  ctx.arc(nucX, nucY, nucR, 0, Math.PI * 2);
  ctx.fillStyle = nucGrad;
  ctx.fill();

  // Soft glowing nucleolus
  const nucDot = ctx.createRadialGradient(
    nucX + nucR * 0.18,
    nucY - nucR * 0.14,
    0.5,
    nucX + nucR * 0.18,
    nucY - nucR * 0.14,
    nucR * 0.3,
  );
  nucDot.addColorStop(0, cell.isCenter ? 'rgba(255,255,255,0.95)' : 'rgba(224,242,254,0.72)');
  nucDot.addColorStop(1, 'rgba(59,130,246,0)');
  ctx.beginPath();
  ctx.arc(nucX + nucR * 0.18, nucY - nucR * 0.14, nucR * 0.3, 0, Math.PI * 2);
  ctx.fillStyle = nucDot;
  ctx.fill();

  ctx.restore();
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

    const noisePattern = ctx.createPattern(getOrganicNoiseCanvas(), 'repeat');
    const cells = createColonyCells();
    const motes = Array.from({ length: 24 }, (_, i) => ({
      x: ((i * 59.3 + 13) % 100) / 100,
      y: ((i * 37.9 + 5) % 100) / 100,
      size: 2 + (i % 3) * 1.4,
      alpha: 0.18 + (i % 4) * 0.12,
    }));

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
        drawFluorescentCell(ctx, cx, cy, cell, clock, scaleFactor, noisePattern);
      }

      // Subtle 4-point fluorescence motes matching the 3D scene
      for (const m of motes) {
        drawFourPointStar(
          ctx,
          m.x * width,
          m.y * height,
          m.size,
          `rgba(153, 204, 255, ${m.alpha})`,
        );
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
