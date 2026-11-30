import { useEffect, useRef } from 'react';
import {
  drawFourPointStar,
  getFibrousTextureCanvas,
  getOrganicNoiseCanvas,
} from '@/components/intro/scenes/canvasTextures';
import { attachResponsiveCanvas } from '@/components/intro/scenes/useCanvasViewport';

export interface HammerheadSharkSceneProps {
  swimming: boolean;
}

/**
 * Editable visual & biomechanical parameters for the Chiaroscuro Hammerhead Shark
 */
const SHARK_CONFIG = {
  spineSegments: 24,
  swimFrequency: 4.1,
  waveSpatialFreq: 0.32,
  headSway: 5.5,
  tailWhip: 44,
  baseLengthRatio: 0.65,
  bgColor: '#020306',
};

function getBodyHalfWidth(t: number, unit: number): number {
  if (t < 0.08) return unit * (0.04 + t * 0.27);
  if (t < 0.31) return unit * (0.062 + Math.sin(((t - 0.08) / 0.23) * Math.PI * 0.5) * 0.042);
  if (t < 0.78) {
    const u = (t - 0.31) / 0.47;
    return unit * (0.104 * Math.pow(1 - u, 1.28) + 0.013);
  }
  const u = (t - 0.78) / 0.22;
  return unit * (0.014 * (1 - u * 0.72));
}

export function HammerheadSharkScene({ swimming }: HammerheadSharkSceneProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const swimmingRef = useRef(swimming);
  swimmingRef.current = swimming;
  const wakeRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (swimming) {
      wakeRef.current?.();
    }
  }, [swimming]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const noisePattern = ctx.createPattern(getOrganicNoiseCanvas(), 'repeat');
    const fiberPattern = ctx.createPattern(getFibrousTextureCanvas(), 'repeat');

    const starCount = window.innerWidth < 768 ? 20 : 34;
    const stars = Array.from({ length: starCount }, (_, i) => ({
      x: ((i * 73.13 + 11) % 100) / 100,
      y: ((i * 41.77 + 7) % 100) / 100,
      size: 2.0 + (i % 4) * 1.35,
      speed: 0.06 + (i % 5) * 0.028,
      alpha: 0.12 + (i % 4) * 0.11,
      blue: i % 2 === 0,
    }));

    const segs = SHARK_CONFIG.spineSegments;
    const spine = Array.from({ length: segs + 1 }, (_, i) => ({
      x: 0,
      y: 0,
      angle: 0,
      hw: 0,
      t: i / segs,
    }));
    const leftPts = Array.from({ length: segs + 1 }, () => ({ x: 0, y: 0 }));
    const rightPts = Array.from({ length: segs + 1 }, () => ({ x: 0, y: 0 }));

    let animId = 0;
    let lastTs = performance.now();
    let swimTime = 0;
    let speedFactor = 1;

    const scheduleNext = () => {
      if (!animId) {
        lastTs = performance.now();
        animId = requestAnimationFrame(render);
      }
    };

    const viewport = attachResponsiveCanvas(canvas, ctx, scheduleNext);

    const render = (now: number) => {
      animId = 0;
      const { width, height } = viewport.getState();
      if (width === 0 || height === 0) return;

      const dt = Math.min((now - lastTs) / 1000, 0.05);
      lastTs = now;

      const targetSpeed = swimmingRef.current ? 1 : 0;
      speedFactor += (targetSpeed - speedFactor) * Math.min(1, dt * 7.5);
      if (!swimmingRef.current && speedFactor < 0.008) speedFactor = 0;

      swimTime += dt * speedFactor;

      // 1. Deep Abyssal Pitch-Black Background
      ctx.fillStyle = SHARK_CONFIG.bgColor;
      ctx.fillRect(0, 0, width, height);

      const cone = ctx.createRadialGradient(
        width * 0.5,
        height * 0.36,
        8,
        width * 0.5,
        height * 0.45,
        Math.max(width, height) * 0.48,
      );
      cone.addColorStop(0, 'rgba(153, 204, 255, 0.12)');
      cone.addColorStop(0.38, 'rgba(30, 58, 138, 0.09)');
      cone.addColorStop(1, 'rgba(2, 3, 6, 0)');
      ctx.fillStyle = cone;
      ctx.fillRect(0, 0, width, height);

      // 2. Drifting 4-point star abyssal particles
      for (const s of stars) {
        s.y = (s.y + dt * s.speed * speedFactor) % 1;
        drawFourPointStar(
          ctx,
          s.x * width,
          s.y * height,
          s.size,
          s.blue
            ? `rgba(102, 153, 255, ${s.alpha})`
            : `rgba(241, 245, 249, ${s.alpha * 0.85})`,
        );
      }

      // 3. Kinematic Spine (in-place update, zero per-frame array/object allocation)
      const sharkLen = Math.min(height * SHARK_CONFIG.baseLengthRatio, width * 0.92, 570);
      const startY = height * 0.5 - sharkLen * 0.46;
      const centerX = width * 0.5;

      for (let i = 0; i <= segs; i++) {
        const node = spine[i];
        const t = node.t;
        const amp =
          SHARK_CONFIG.headSway * (1 - t) +
          SHARK_CONFIG.tailWhip * Math.pow(t, 1.85) * (sharkLen / 500);
        const phase = swimTime * SHARK_CONFIG.swimFrequency - i * SHARK_CONFIG.waveSpatialFreq;
        node.x = centerX + Math.sin(phase) * amp;
        node.y = startY + t * sharkLen;
        node.hw = getBodyHalfWidth(t, sharkLen);
      }

      for (let i = 0; i <= segs; i++) {
        const prev = spine[Math.max(0, i - 1)];
        const next = spine[Math.min(segs, i + 1)];
        spine[i].angle = Math.atan2(next.y - prev.y, next.x - prev.x);
      }

      // 4. Chiaroscuro Paired Fins with wet rim sheen
      const drawFinPair = (
        idx: number,
        span: number,
        sweepBack: number,
        rootWidth: number,
        brightness: number,
      ) => {
        const node = spine[idx];
        const nx = Math.cos(node.angle + Math.PI / 2);
        const ny = Math.sin(node.angle + Math.PI / 2);
        const tx = Math.cos(node.angle);
        const ty = Math.sin(node.angle);

        for (const side of [-1, 1]) {
          const rootX = node.x + nx * side * (node.hw * 0.68);
          const rootY = node.y + ny * side * (node.hw * 0.68);
          const tipX = rootX + nx * side * span + tx * sweepBack;
          const tipY = rootY + ny * side * span + ty * sweepBack;
          const backX = node.x + tx * rootWidth + nx * side * (node.hw * 0.6);
          const backY = node.y + ty * rootWidth + ny * side * (node.hw * 0.6);

          ctx.save();
          ctx.beginPath();
          ctx.moveTo(rootX, rootY);
          ctx.quadraticCurveTo(
            rootX + nx * side * span * 0.62 + tx * sweepBack * 0.22,
            rootY + ny * side * span * 0.62 + ty * sweepBack * 0.22,
            tipX,
            tipY,
          );
          ctx.quadraticCurveTo(
            backX + nx * side * span * 0.3 + tx * sweepBack * 0.5,
            backY + ny * side * span * 0.3 + ty * sweepBack * 0.5,
            backX,
            backY,
          );
          ctx.closePath();

          const fGrad = ctx.createLinearGradient(rootX, rootY, tipX, tipY);
          const c1 = Math.round(88 * brightness);
          const c2 = Math.round(30 * brightness);
          fGrad.addColorStop(0, `rgb(${c1}, ${c1 + 9}, ${c1 + 22})`);
          fGrad.addColorStop(0.62, `rgb(${c2}, ${c2 + 6}, ${c2 + 16})`);
          fGrad.addColorStop(1, '#04070f');
          ctx.fillStyle = fGrad;
          ctx.fill();

          if (noisePattern) {
            ctx.clip();
            ctx.fillStyle = noisePattern;
            ctx.fillRect(0, 0, width, height);
          }
          ctx.restore();
        }
      };

      drawFinPair(6, sharkLen * 0.23, sharkLen * 0.125, sharkLen * 0.115, 1.0);
      drawFinPair(14, sharkLen * 0.085, sharkLen * 0.065, sharkLen * 0.065, 0.72);

      // Asymmetric Caudal Fin
      const tailBase = spine[18];
      const tailMid = spine[21];
      const tailTip = spine[segs];
      const tailNx = Math.cos(tailMid.angle + Math.PI / 2);
      const tailNy = Math.sin(tailMid.angle + Math.PI / 2);

      ctx.beginPath();
      ctx.moveTo(tailBase.x, tailBase.y);
      ctx.quadraticCurveTo(
        tailMid.x + tailNx * sharkLen * 0.055,
        tailMid.y + tailNy * sharkLen * 0.055,
        tailTip.x + tailNx * sharkLen * 0.02,
        tailTip.y + tailNy * sharkLen * 0.02,
      );
      ctx.quadraticCurveTo(
        tailMid.x - tailNx * sharkLen * 0.032,
        tailMid.y - tailNy * sharkLen * 0.032,
        tailBase.x - tailNx * sharkLen * 0.058,
        tailBase.y + sharkLen * 0.048,
      );
      ctx.closePath();
      const tailGrad = ctx.createLinearGradient(tailBase.x, tailBase.y, tailTip.x, tailTip.y);
      tailGrad.addColorStop(0, '#1e293b');
      tailGrad.addColorStop(0.55, '#475569');
      tailGrad.addColorStop(1, '#cbd5e1');
      ctx.fillStyle = tailGrad;
      ctx.fill();

      // 5. Volumetric Torso with Dermal Micro-Grain + Rippling Water Caustic Bands
      for (let i = 0; i <= segs; i++) {
        const s = spine[i];
        const nx = Math.cos(s.angle + Math.PI / 2);
        const ny = Math.sin(s.angle + Math.PI / 2);
        leftPts[i].x = s.x - nx * s.hw;
        leftPts[i].y = s.y - ny * s.hw;
        rightPts[i].x = s.x + nx * s.hw;
        rightPts[i].y = s.y + ny * s.hw;
      }

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(leftPts[0].x, leftPts[0].y);
      for (let i = 1; i < leftPts.length; i++) ctx.lineTo(leftPts[i].x, leftPts[i].y);
      for (let i = rightPts.length - 1; i >= 0; i--) ctx.lineTo(rightPts[i].x, rightPts[i].y);
      ctx.closePath();

      const midNode = spine[8];
      const cylGrad = ctx.createLinearGradient(
        midNode.x - sharkLen * 0.11,
        midNode.y,
        midNode.x + sharkLen * 0.11,
        midNode.y,
      );
      cylGrad.addColorStop(0, '#050912');
      cylGrad.addColorStop(0.24, '#334155');
      cylGrad.addColorStop(0.5, '#dce4ee');
      cylGrad.addColorStop(0.76, '#334155');
      cylGrad.addColorStop(1, '#050912');
      ctx.fillStyle = cylGrad;
      ctx.fill();

      ctx.clip();
      const lenGrad = ctx.createLinearGradient(0, startY, 0, startY + sharkLen);
      lenGrad.addColorStop(0, 'rgba(241, 245, 249, 0.3)');
      lenGrad.addColorStop(0.38, 'rgba(148, 163, 184, 0.05)');
      lenGrad.addColorStop(1, 'rgba(2, 3, 6, 0.74)');
      ctx.fillStyle = lenGrad;
      ctx.fillRect(0, 0, width, height);

      // Multi-layer organic skin grain + fine striations
      if (noisePattern) {
        ctx.fillStyle = noisePattern;
        ctx.fillRect(0, 0, width, height);
      }
      if (fiberPattern) {
        ctx.fillStyle = fiberPattern;
        ctx.fillRect(0, 0, width, height);
      }

      // Subtle rippling underwater caustic ribbons across wet dorsal skin
      for (let c = 0; c < 4; c++) {
        const cy = startY + ((swimTime * 36 + c * (sharkLen * 0.26)) % sharkLen);
        const caustGrad = ctx.createRadialGradient(
          centerX,
          cy,
          2,
          centerX,
          cy,
          sharkLen * 0.14,
        );
        caustGrad.addColorStop(0, 'rgba(186, 230, 253, 0.18)');
        caustGrad.addColorStop(1, 'rgba(186, 230, 253, 0)');
        ctx.fillStyle = caustGrad;
        ctx.fillRect(centerX - sharkLen * 0.2, cy - sharkLen * 0.14, sharkLen * 0.4, sharkLen * 0.28);
      }

      // Soft overhead specular dorsal highlight (multi-pass translucent strokes, zero ctx.filter!)
      ctx.beginPath();
      ctx.moveTo(spine[0].x, spine[0].y);
      for (let i = 1; i < 16; i++) ctx.lineTo(spine[i].x, spine[i].y);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      ctx.strokeStyle = 'rgba(226, 232, 240, 0.09)';
      ctx.lineWidth = sharkLen * 0.084;
      ctx.stroke();

      ctx.strokeStyle = 'rgba(241, 245, 249, 0.16)';
      ctx.lineWidth = sharkLen * 0.054;
      ctx.stroke();

      ctx.strokeStyle = 'rgba(248, 250, 252, 0.28)';
      ctx.lineWidth = sharkLen * 0.026;
      ctx.stroke();

      // Subtle lateral gill slits
      for (const gIdx of [3.6, 4.1, 4.6, 5.1]) {
        const base = spine[Math.floor(gIdx)];
        const frac = gIdx - Math.floor(gIdx);
        const next = spine[Math.ceil(gIdx)];
        const gx = base.x + (next.x - base.x) * frac;
        const gy = base.y + (next.y - base.y) * frac;
        const ghw = base.hw * 0.88;
        ctx.strokeStyle = 'rgba(2, 3, 6, 0.68)';
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.moveTo(gx - ghw, gy);
        ctx.lineTo(gx - ghw * 0.72, gy + 3);
        ctx.moveTo(gx + ghw, gy);
        ctx.lineTo(gx + ghw * 0.72, gy + 3);
        ctx.stroke();
      }
      ctx.restore();

      // 6. Sculpted Hammerhead Cephalofoil with subtle lateral eye sockets & micro-grain
      const head = spine[0];
      ctx.save();
      ctx.translate(head.x, head.y + sharkLen * 0.02);
      ctx.rotate(head.angle - Math.PI / 2);

      const hw = sharkLen * 0.175;
      const hh = sharkLen * 0.044;
      ctx.beginPath();
      ctx.moveTo(0, -hh * 0.85);
      ctx.bezierCurveTo(hw * 0.45, -hh * 1.15, hw * 0.92, -hh * 0.7, hw, 0);
      ctx.bezierCurveTo(hw * 0.98, hh * 0.8, hw * 0.5, hh * 0.72, hw * 0.24, hh * 1.05);
      ctx.lineTo(-hw * 0.24, hh * 1.05);
      ctx.bezierCurveTo(-hw * 0.5, hh * 0.72, -hw * 0.98, hh * 0.8, -hw, 0);
      ctx.bezierCurveTo(-hw * 0.92, -hh * 0.7, -hw * 0.45, -hh * 1.15, 0, -hh * 0.85);
      ctx.closePath();

      const headGrad = ctx.createRadialGradient(0, -hh * 0.25, 2, 0, hh * 0.1, hw * 1.05);
      headGrad.addColorStop(0, '#f8fafc');
      headGrad.addColorStop(0.32, '#cbd5e1');
      headGrad.addColorStop(0.7, '#475569');
      headGrad.addColorStop(1, '#0b1120');
      ctx.fillStyle = headGrad;
      ctx.fill();

      // Subtle eyes at outer cephalofoil tips
      ctx.fillStyle = '#020617';
      ctx.beginPath();
      ctx.ellipse(-hw * 0.94, -hh * 0.1, 2.2, 3.4, 0, 0, Math.PI * 2);
      ctx.ellipse(hw * 0.94, -hh * 0.1, 2.2, 3.4, 0, 0, Math.PI * 2);
      ctx.fill();

      if (noisePattern) {
        ctx.clip();
        ctx.fillStyle = noisePattern;
        ctx.fillRect(-hw, -hh * 1.5, hw * 2, hh * 3);
      }
      ctx.restore();

      // 7. Sculpted Dorsal Fin with fast offset cast shadow (zero per-frame shadowBlur!)
      const dStart = spine[6];
      const dMid = spine[8];
      const dEnd = spine[11];
      const dRoll = Math.sin(swimTime * SHARK_CONFIG.swimFrequency - 2.1) * sharkLen * 0.02;

      const traceDorsal = (ox: number, oy: number) => {
        ctx.beginPath();
        ctx.moveTo(dStart.x + ox, dStart.y + oy);
        ctx.quadraticCurveTo(
          dMid.x + sharkLen * 0.046 + dRoll + ox,
          dMid.y + sharkLen * 0.02 + oy,
          dEnd.x + sharkLen * 0.062 + dRoll + ox,
          dEnd.y + sharkLen * 0.03 + oy,
        );
        ctx.quadraticCurveTo(
          dMid.x + sharkLen * 0.008 + ox,
          dMid.y + sharkLen * 0.032 + oy,
          dEnd.x + ox,
          dEnd.y + oy,
        );
        ctx.closePath();
      };

      traceDorsal(6, 6);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
      ctx.fill();

      traceDorsal(0, 0);
      const dGrad = ctx.createLinearGradient(
        dStart.x,
        dStart.y,
        dEnd.x + sharkLen * 0.06,
        dEnd.y,
      );
      dGrad.addColorStop(0, '#cbd5e1');
      dGrad.addColorStop(0.32, '#1e293b');
      dGrad.addColorStop(1, '#020617');
      ctx.fillStyle = dGrad;
      ctx.fill();

      if (swimmingRef.current || speedFactor > 0) {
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
