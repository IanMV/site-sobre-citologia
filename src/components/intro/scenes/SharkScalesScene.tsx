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

/**
 * Editable parameters for the Chiaroscuro Shark Dermal Denticles (Placoid Scales)
 */
const SCALES_CONFIG = {
  scaleWidth: 74,
  scaleHeight: 82,
  colSpacing: 70,
  rowSpacing: 52,
  bgColor: '#020306',
  shimmerSpeed: 1.35,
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

function drawPlacoidScale(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  lightBoost: number,
) {
  ctx.save();
  ctx.translate(x, y);

  // Fast ambient occlusion shadow without expensive per-shape ctx.shadowBlur (60fps on mobile)
  ctx.save();
  ctx.translate(0, 6);
  ctx.scale(1.04, 1.04);
  traceScalePath(ctx, w, h);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
  ctx.fill();
  ctx.restore();

  traceScalePath(ctx, w, h);

  const grad = ctx.createLinearGradient(-w * 0.35, -h * 0.5, w * 0.38, h * 0.55);
  const hi = Math.round(118 + lightBoost * 112);
  const mid = Math.round(34 + lightBoost * 46);
  grad.addColorStop(0, `rgb(${hi}, ${Math.min(255, hi + 12)}, ${Math.min(255, hi + 28)})`);
  grad.addColorStop(0.4, `rgb(${mid}, ${mid + 12}, ${mid + 32})`);
  grad.addColorStop(0.82, '#091020');
  grad.addColorStop(1, '#020306');

  ctx.fillStyle = grad;
  ctx.fill();

  // 5 sculpted hydrodynamic ridges (1 central keel + 2 mid + 2 outer flutes with groove shadows)
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(2, 6, 18, 0.78)';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(2.2, -h * 0.4);
  ctx.lineTo(2.2, h * 0.46);
  ctx.stroke();

  ctx.strokeStyle = `rgba(241, 245, 249, ${0.22 + lightBoost * 0.58})`;
  ctx.lineWidth = 1.65;
  ctx.beginPath();
  ctx.moveTo(0, -h * 0.42);
  ctx.lineTo(0, h * 0.47);
  ctx.stroke();

  // Mid pair of hydrodynamic flutes
  ctx.strokeStyle = `rgba(186, 230, 253, ${0.14 + lightBoost * 0.36})`;
  ctx.lineWidth = 1.15;
  ctx.beginPath();
  ctx.moveTo(-w * 0.15, -h * 0.28);
  ctx.quadraticCurveTo(-w * 0.19, h * 0.06, -w * 0.24, h * 0.3);
  ctx.moveTo(w * 0.15, -h * 0.28);
  ctx.quadraticCurveTo(w * 0.19, h * 0.06, w * 0.24, h * 0.3);
  ctx.stroke();

  // Subtle outer flutes
  ctx.strokeStyle = `rgba(102, 153, 255, ${0.1 + lightBoost * 0.24})`;
  ctx.lineWidth = 0.85;
  ctx.beginPath();
  ctx.moveTo(-w * 0.3, -h * 0.14);
  ctx.quadraticCurveTo(-w * 0.34, h * 0.08, -w * 0.34, h * 0.28);
  ctx.moveTo(w * 0.3, -h * 0.14);
  ctx.quadraticCurveTo(w * 0.34, h * 0.08, w * 0.34, h * 0.28);
  ctx.stroke();

  ctx.restore();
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
      if (activeRef.current) {
        shimmerTime += dt * SCALES_CONFIG.shimmerSpeed;
      }

      // Smoothly follow the scanning reticle spotlight
      const dx = focusRef.current.x - smoothFx;
      const dy = focusRef.current.y - smoothFy;
      smoothFx += dx * Math.min(1, dt * 8);
      smoothFy += dy * Math.min(1, dt * 8);

      ctx.fillStyle = SCALES_CONFIG.bgColor;
      ctx.fillRect(0, 0, width, height);

      const colSpacing = isMobile ? 84 : SCALES_CONFIG.colSpacing;
      const rowSpacing = isMobile ? 62 : SCALES_CONFIG.rowSpacing;
      const scaleW = isMobile ? 86 : SCALES_CONFIG.scaleWidth;
      const scaleH = isMobile ? 94 : SCALES_CONFIG.scaleHeight;

      const cols = Math.ceil(width / colSpacing) + 2;
      const rows = Math.ceil(height / rowSpacing) + 2;
      const fx = width * smoothFx;
      const fy = height * smoothFy;
      const maxDist = Math.hypot(width, height) * 0.65;

      for (let r = -1; r < rows; r++) {
        for (let c = -1; c < cols; c++) {
          const x = c * colSpacing + (r % 2 === 0 ? 0 : colSpacing * 0.5);
          const y = r * rowSpacing;

          const dist = Math.hypot(x - fx, y - fy) / maxDist;
          const sheen = 0.5 + 0.5 * Math.sin(shimmerTime + x * 0.009 - y * 0.007);
          const lightBoost = Math.max(0, (1 - dist * 1.15) * (0.48 + sheen * 0.52));

          drawPlacoidScale(ctx, x, y, scaleW, scaleH, lightBoost);
        }
      }

      // Layered mineral micro-grain + enamel striations
      if (fiberPattern) {
        ctx.fillStyle = fiberPattern;
        ctx.fillRect(0, 0, width, height);
      }
      if (noisePattern) {
        ctx.fillStyle = noisePattern;
        ctx.fillRect(0, 0, width, height);
      }

      // Dynamic optical focus vignette centered on the active scan target
      const vig = ctx.createRadialGradient(fx, fy, maxDist * 0.12, fx, fy, maxDist * 0.95);
      vig.addColorStop(0, 'rgba(153, 204, 255, 0.08)');
      vig.addColorStop(0.5, 'rgba(2, 3, 6, 0.35)');
      vig.addColorStop(1, 'rgba(2, 3, 6, 0.94)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, width, height);

      // Pause rAF when frozen and spotlight has converged to save mobile CPU/GPU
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
    };
  }, []);

  return <canvas ref={canvasRef} className="block h-full w-full" />;
}
