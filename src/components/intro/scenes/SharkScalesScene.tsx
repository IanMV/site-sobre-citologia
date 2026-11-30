import { useEffect, useRef } from 'react';
import {
  getFibrousTextureCanvas,
  getOrganicNoiseCanvas,
} from '@/components/intro/scenes/canvasTextures';
import { attachResponsiveCanvas } from '@/components/intro/scenes/useCanvasViewport';

export interface SharkScalesSceneProps {
  active: boolean;
  /** Normalized focus point (0..1, 0..1) where the forensic scanner illuminates the target scale */
  focusPoint?: { x: number; y: number };
}

const SCALES_CONFIG = {
  scaleWidth: 74,
  scaleHeight: 82,
  colSpacing: 70,
  rowSpacing: 52,
  bgColor: '#020306',
  shimmerSpeed: 1.35,
  lutSteps: 10,
};

function traceScalePath(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.beginPath();
  ctx.moveTo(0, -h * 0.5);
  ctx.bezierCurveTo(w * 0.44, -h * 0.2, w * 0.54, h * 0.14, w * 0.36, h * 0.36);
  ctx.lineTo(w * 0.16, h * 0.27);
  ctx.lineTo(0, h * 0.55);
  ctx.lineTo(-w * 0.16, h * 0.27);
  ctx.lineTo(-w * 0.36, h * 0.36);
  ctx.bezierCurveTo(-w * 0.54, h * 0.14, -w * 0.44, -h * 0.2, 0, -h * 0.5);
  ctx.closePath();
}

function createScaleSpriteLUT(
  w: number,
  h: number,
  dpr: number,
): { sprites: HTMLCanvasElement[]; drawW: number; drawH: number } {
  const pad = 12;
  const drawW = w + pad * 2;
  const drawH = h + pad * 2;
  const sprites: HTMLCanvasElement[] = [];

  for (let i = 0; i < SCALES_CONFIG.lutSteps; i++) {
    const lightBoost = i / (SCALES_CONFIG.lutSteps - 1);
    const off = document.createElement('canvas');
    off.width = Math.ceil(drawW * dpr);
    off.height = Math.ceil(drawH * dpr);
    const sctx = off.getContext('2d')!;
    sctx.scale(dpr, dpr);
    sctx.translate(drawW * 0.5, drawH * 0.5);

    // Pre-baked soft shadow (only computed ONCE at init instead of 300x per frame!)
    sctx.save();
    sctx.shadowColor = 'rgba(0, 0, 0, 0.9)';
    sctx.shadowBlur = 9;
    sctx.shadowOffsetY = 5;
    traceScalePath(sctx, w, h);

    const grad = sctx.createLinearGradient(-w * 0.35, -h * 0.5, w * 0.38, h * 0.55);
    const hi = Math.round(118 + lightBoost * 112);
    const mid = Math.round(34 + lightBoost * 46);
    grad.addColorStop(0, `rgb(${hi}, ${Math.min(255, hi + 12)}, ${Math.min(255, hi + 28)})`);
    grad.addColorStop(0.4, `rgb(${mid}, ${mid + 12}, ${mid + 32})`);
    grad.addColorStop(0.82, '#091020');
    grad.addColorStop(1, '#020306');

    sctx.fillStyle = grad;
    sctx.fill();
    sctx.restore();

    // 5 sculpted hydrodynamic ridges
    sctx.lineCap = 'round';
    sctx.strokeStyle = 'rgba(2, 6, 18, 0.78)';
    sctx.lineWidth = 3.2;
    sctx.beginPath();
    sctx.moveTo(2.2, -h * 0.4);
    sctx.lineTo(2.2, h * 0.46);
    sctx.stroke();

    sctx.strokeStyle = `rgba(241, 245, 249, ${0.22 + lightBoost * 0.58})`;
    sctx.lineWidth = 1.65;
    sctx.beginPath();
    sctx.moveTo(0, -h * 0.42);
    sctx.lineTo(0, h * 0.47);
    sctx.stroke();

    sctx.strokeStyle = `rgba(186, 230, 253, ${0.14 + lightBoost * 0.36})`;
    sctx.lineWidth = 1.15;
    sctx.beginPath();
    sctx.moveTo(-w * 0.15, -h * 0.28);
    sctx.quadraticCurveTo(-w * 0.19, h * 0.06, -w * 0.24, h * 0.3);
    sctx.moveTo(w * 0.15, -h * 0.28);
    sctx.quadraticCurveTo(w * 0.19, h * 0.06, w * 0.24, h * 0.3);
    sctx.stroke();

    sctx.strokeStyle = `rgba(102, 153, 255, ${0.1 + lightBoost * 0.24})`;
    sctx.lineWidth = 0.85;
    sctx.beginPath();
    sctx.moveTo(-w * 0.3, -h * 0.14);
    sctx.quadraticCurveTo(-w * 0.34, h * 0.08, -w * 0.34, h * 0.28);
    sctx.moveTo(w * 0.3, -h * 0.14);
    sctx.quadraticCurveTo(w * 0.34, h * 0.08, w * 0.34, h * 0.28);
    sctx.stroke();

    sprites.push(off);
  }

  return { sprites, drawW, drawH };
}

export function SharkScalesScene({
  active,
  focusPoint = { x: 0.5, y: 0.5 },
}: SharkScalesSceneProps) {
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

    let animId = 0;
    let lastTs = performance.now();
    let shimmerTime = 0;
    let smoothFx = focusRef.current.x;
    let smoothFy = focusRef.current.y;
    let cachedKey = '';
    let lut: { sprites: HTMLCanvasElement[]; drawW: number; drawH: number } | null = null;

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

      const scaleW = isMobile ? 86 : SCALES_CONFIG.scaleWidth;
      const scaleH = isMobile ? 94 : SCALES_CONFIG.scaleHeight;
      const nextKey = `${scaleW}x${scaleH}@${dpr}`;
      if (cachedKey !== nextKey || !lut) {
        cachedKey = nextKey;
        lut = createScaleSpriteLUT(scaleW, scaleH, dpr);
      }

      const dt = Math.min((now - lastTs) / 1000, 0.05);
      lastTs = now;
      if (activeRef.current) {
        shimmerTime += dt * SCALES_CONFIG.shimmerSpeed;
      }

      const dx = focusRef.current.x - smoothFx;
      const dy = focusRef.current.y - smoothFy;
      smoothFx += dx * Math.min(1, dt * 8);
      smoothFy += dy * Math.min(1, dt * 8);

      ctx.fillStyle = SCALES_CONFIG.bgColor;
      ctx.fillRect(0, 0, width, height);

      const colSpacing = isMobile ? 84 : SCALES_CONFIG.colSpacing;
      const rowSpacing = isMobile ? 62 : SCALES_CONFIG.rowSpacing;
      const cols = Math.ceil(width / colSpacing) + 2;
      const rows = Math.ceil(height / rowSpacing) + 2;
      const fx = width * smoothFx;
      const fy = height * smoothFy;
      const maxDist = Math.hypot(width, height) * 0.65;

      const { sprites, drawW, drawH } = lut;
      const halfW = drawW * 0.5;
      const halfH = drawH * 0.5;
      const maxIdx = SCALES_CONFIG.lutSteps - 1;

      // Blit pre-rendered scale sprites (~15x faster than per-scale bezier + gradient + strokes!)
      for (let r = -1; r < rows; r++) {
        const rowOffset = r % 2 === 0 ? 0 : colSpacing * 0.5;
        const y = r * rowSpacing;
        for (let c = -1; c < cols; c++) {
          const x = c * colSpacing + rowOffset;
          const dist = Math.hypot(x - fx, y - fy) / maxDist;
          const sheen = 0.5 + 0.5 * Math.sin(shimmerTime + x * 0.009 - y * 0.007);
          const lightBoost = Math.max(0, Math.min(1, (1 - dist * 1.15) * (0.48 + sheen * 0.52)));
          const spriteIdx = Math.round(lightBoost * maxIdx);
          ctx.drawImage(sprites[spriteIdx], x - halfW, y - halfH, drawW, drawH);
        }
      }

      if (fiberPattern) {
        ctx.fillStyle = fiberPattern;
        ctx.fillRect(0, 0, width, height);
      }
      if (noisePattern) {
        ctx.fillStyle = noisePattern;
        ctx.fillRect(0, 0, width, height);
      }

      const vig = ctx.createRadialGradient(fx, fy, maxDist * 0.12, fx, fy, maxDist * 0.95);
      vig.addColorStop(0, 'rgba(153, 204, 255, 0.08)');
      vig.addColorStop(0.5, 'rgba(2, 3, 6, 0.35)');
      vig.addColorStop(1, 'rgba(2, 3, 6, 0.94)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, width, height);

      const spotlightSettled = Math.abs(dx) < 0.001 && Math.abs(dy) < 0.001;
      if (activeRef.current || !spotlightSettled) {
        animId = requestAnimationFrame(render);
      }
    };

    wakeRef.current = scheduleNext;
    scheduleNext();

    return () => {
      wakeRef.current = null;
      if (animId) cancelAnimationFrame(animId);
      viewport.cleanup();
      if (lut) {
        for (const sprite of lut.sprites) {
          sprite.width = 0;
          sprite.height = 0;
        }
        lut = null;
      }
    };
  }, []);

  return <canvas ref={canvasRef} className="block h-full w-full" />;
}
