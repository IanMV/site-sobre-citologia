import { useEffect, useRef } from 'react';

export interface SharkScalesSceneProps {
  active: boolean;
}

/**
 * Editable parameters for the procedural Shark Dermal Denticles (Placoid Scales)
 */
const SCALES_CONFIG = {
  scaleWidth: 74,
  scaleHeight: 82,
  colSpacing: 76,
  rowSpacing: 58,
  bgColor: '#020306',
  ridgeLight: 'rgba(241, 245, 249, 0.62)',
  cobaltRim: 'rgba(102, 153, 255, 0.34)',
  shimmerSpeed: 1.4,
};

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

  // Subtle shadow beneath interlocking scale
  ctx.beginPath();
  ctx.moveTo(0, -h * 0.5);
  ctx.bezierCurveTo(w * 0.45, -h * 0.2, w * 0.54, h * 0.14, w * 0.36, h * 0.36);
  ctx.lineTo(w * 0.16, h * 0.28);
  ctx.lineTo(0, h * 0.54);
  ctx.lineTo(-w * 0.16, h * 0.28);
  ctx.lineTo(-w * 0.36, h * 0.36);
  ctx.bezierCurveTo(-w * 0.54, h * 0.14, -w * 0.45, -h * 0.2, 0, -h * 0.5);
  ctx.closePath();

  const grad = ctx.createLinearGradient(0, -h * 0.5, 0, h * 0.55);
  const topLum = Math.round(135 + lightBoost * 75);
  const midLum = Math.round(48 + lightBoost * 34);
  grad.addColorStop(0, `rgb(${topLum}, ${topLum + 10}, ${Math.min(255, topLum + 26)})`);
  grad.addColorStop(0.52, `rgb(${midLum}, ${midLum + 12}, ${midLum + 32})`);
  grad.addColorStop(1, '#090d16');

  ctx.fillStyle = grad;
  ctx.fill();

  ctx.strokeStyle = SCALES_CONFIG.cobaltRim;
  ctx.lineWidth = 1.1;
  ctx.stroke();

  // 3 sculpted longitudinal hydrodynamic ridges (trident denticle texture)
  ctx.strokeStyle = SCALES_CONFIG.ridgeLight;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(0, -h * 0.42);
  ctx.lineTo(0, h * 0.46);
  ctx.stroke();

  ctx.strokeStyle = `rgba(191, 219, 254, ${0.28 + lightBoost * 0.3})`;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(-w * 0.18, -h * 0.25);
  ctx.quadraticCurveTo(-w * 0.22, h * 0.08, -w * 0.28, h * 0.32);
  ctx.moveTo(w * 0.18, -h * 0.25);
  ctx.quadraticCurveTo(w * 0.22, h * 0.08, w * 0.28, h * 0.32);
  ctx.stroke();

  ctx.restore();
}

export function SharkScalesScene({ active }: SharkScalesSceneProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const activeRef = useRef(active);
  activeRef.current = active;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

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
    let shimmerTime = 0;

    const render = (now: number) => {
      const dt = Math.min((now - lastTs) / 1000, 0.05);
      lastTs = now;
      if (activeRef.current) {
        shimmerTime += dt * SCALES_CONFIG.shimmerSpeed;
      }

      ctx.fillStyle = SCALES_CONFIG.bgColor;
      ctx.fillRect(0, 0, width, height);

      const cols = Math.ceil(width / SCALES_CONFIG.colSpacing) + 2;
      const rows = Math.ceil(height / SCALES_CONFIG.rowSpacing) + 2;
      const cx = width * 0.5;
      const cy = height * 0.5;
      const maxDist = Math.hypot(cx, cy);

      for (let r = -1; r < rows; r++) {
        for (let c = -1; c < cols; c++) {
          const x =
            c * SCALES_CONFIG.colSpacing + (r % 2 === 0 ? 0 : SCALES_CONFIG.colSpacing * 0.5);
          const y = r * SCALES_CONFIG.rowSpacing;

          // Optical center focus + gentle traveling underwater sheen
          const dist = Math.hypot(x - cx, y - cy) / maxDist;
          const sheen = 0.5 + 0.5 * Math.sin(shimmerTime + x * 0.008 - y * 0.006);
          const lightBoost = Math.max(0, (1 - dist * 0.85) * (0.55 + sheen * 0.45));

          drawPlacoidScale(
            ctx,
            x,
            y,
            SCALES_CONFIG.scaleWidth,
            SCALES_CONFIG.scaleHeight,
            lightBoost,
          );
        }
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
