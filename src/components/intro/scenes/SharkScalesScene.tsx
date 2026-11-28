import { useEffect, useRef } from 'react';
import { getOrganicNoiseCanvas } from '@/components/intro/scenes/canvasTextures';

export interface SharkScalesSceneProps {
  active: boolean;
}

/**
 * Editable parameters for the Chiaroscuro Shark Dermal Denticles (Placoid Scales)
 */
const SCALES_CONFIG = {
  scaleWidth: 72,
  scaleHeight: 80,
  colSpacing: 72,
  rowSpacing: 54,
  bgColor: '#020306',
  shimmerSpeed: 1.25,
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

  // Ambient occlusion shadow beneath each interlocking scale
  ctx.shadowColor = 'rgba(0, 0, 0, 0.92)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 5;

  ctx.beginPath();
  ctx.moveTo(0, -h * 0.5);
  ctx.bezierCurveTo(w * 0.44, -h * 0.2, w * 0.53, h * 0.14, w * 0.35, h * 0.36);
  ctx.lineTo(w * 0.16, h * 0.27);
  ctx.lineTo(0, h * 0.54);
  ctx.lineTo(-w * 0.16, h * 0.27);
  ctx.lineTo(-w * 0.35, h * 0.36);
  ctx.bezierCurveTo(-w * 0.53, h * 0.14, -w * 0.44, -h * 0.2, 0, -h * 0.5);
  ctx.closePath();

  // Asymmetric metallic mineral shading (lit top-left, deep cobalt-black bottom-right)
  const grad = ctx.createLinearGradient(-w * 0.35, -h * 0.5, w * 0.35, h * 0.55);
  const hi = Math.round(128 + lightBoost * 98);
  const mid = Math.round(38 + lightBoost * 40);
  grad.addColorStop(0, `rgb(${hi}, ${Math.min(255, hi + 10)}, ${Math.min(255, hi + 24)})`);
  grad.addColorStop(0.42, `rgb(${mid}, ${mid + 12}, ${mid + 30})`);
  grad.addColorStop(0.82, '#0a1122');
  grad.addColorStop(1, '#020306');

  ctx.fillStyle = grad;
  ctx.fill();

  // Turn off shadow for crisp internal hydrodynamic ridges
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;

  // Central sculpted ridge (lit face + adjacent shadow groove for 3D relief)
  ctx.lineCap = 'round';
  ctx.strokeStyle = `rgba(2, 6, 18, 0.72)`;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(2, -h * 0.4);
  ctx.lineTo(2, h * 0.45);
  ctx.stroke();

  ctx.strokeStyle = `rgba(226, 232, 240, ${0.22 + lightBoost * 0.52})`;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(0, -h * 0.42);
  ctx.lineTo(0, h * 0.46);
  ctx.stroke();

  // Lateral paired hydrodynamic ridges
  ctx.strokeStyle = `rgba(153, 204, 255, ${0.14 + lightBoost * 0.34})`;
  ctx.lineWidth = 1.15;
  ctx.beginPath();
  ctx.moveTo(-w * 0.18, -h * 0.24);
  ctx.quadraticCurveTo(-w * 0.22, h * 0.08, -w * 0.27, h * 0.31);
  ctx.moveTo(w * 0.18, -h * 0.24);
  ctx.quadraticCurveTo(w * 0.22, h * 0.08, w * 0.27, h * 0.31);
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

    const noisePattern = ctx.createPattern(getOrganicNoiseCanvas(), 'repeat');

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

          const dist = Math.hypot(x - cx, y - cy) / maxDist;
          const sheen = 0.5 + 0.5 * Math.sin(shimmerTime + x * 0.009 - y * 0.007);
          const lightBoost = Math.max(0, (1 - dist * 0.92) * (0.45 + sheen * 0.55));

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

      // Subtle mineral micro-grain overlay
      if (noisePattern) {
        ctx.fillStyle = noisePattern;
        ctx.fillRect(0, 0, width, height);
      }

      // Cold optical depth-of-field vignette fading edges into #020306
      const vig = ctx.createRadialGradient(cx, cy, maxDist * 0.18, cx, cy, maxDist * 0.92);
      vig.addColorStop(0, 'rgba(102, 153, 255, 0.06)');
      vig.addColorStop(0.55, 'rgba(2, 3, 6, 0.38)');
      vig.addColorStop(1, 'rgba(2, 3, 6, 0.95)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, width, height);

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
