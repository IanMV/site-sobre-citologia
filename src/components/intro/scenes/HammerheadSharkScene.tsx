import { useEffect, useRef } from 'react';

export interface HammerheadSharkSceneProps {
  swimming: boolean;
}

/**
 * Editable visual & biomechanical parameters for the Hammerhead Shark
 */
const SHARK_CONFIG = {
  spineSegments: 22,
  swimFrequency: 4.1,
  waveSpatialFreq: 0.34,
  headSway: 6,
  tailWhip: 44,
  baseLengthRatio: 0.62, // relative to viewport height
  bgColor: '#020306',
  bodyTopColor: '#cbd5e1',
  bodyMidColor: '#64748b',
  bodyShadowColor: '#1e293b',
  rimHighlight: 'rgba(153, 204, 255, 0.45)',
};

// Anatomical half-width profile along the spine (0 = snout/neck, 1 = caudal tail tip)
function getBodyHalfWidth(t: number, unit: number): number {
  if (t < 0.08) return unit * (0.042 + t * 0.28);
  if (t < 0.32) return unit * (0.064 + Math.sin(((t - 0.08) / 0.24) * Math.PI * 0.5) * 0.042);
  if (t < 0.78) {
    const u = (t - 0.32) / 0.46;
    return unit * (0.106 * Math.pow(1 - u, 1.25) + 0.014);
  }
  // Caudal peduncle tapering into long upper caudal fin lobe
  const u = (t - 0.78) / 0.22;
  return unit * (0.015 * (1 - u * 0.72));
}

export function HammerheadSharkScene({ swimming }: HammerheadSharkSceneProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const swimmingRef = useRef(swimming);
  swimmingRef.current = swimming;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Pre-generate abyssal marine snow particles
    const particles = Array.from({ length: 48 }, (_, i) => ({
      x: ((i * 73.13) % 100) / 100,
      y: ((i * 41.77) % 100) / 100,
      size: 0.8 + (i % 4) * 0.55,
      speed: 0.08 + (i % 5) * 0.035,
      alpha: 0.14 + (i % 4) * 0.1,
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
    let swimTime = 0;
    let speedFactor = 1;

    const render = (now: number) => {
      const dt = Math.min((now - lastTs) / 1000, 0.05);
      lastTs = now;

      // Smoothly brake to a complete freeze-frame on lock-on
      const targetSpeed = swimmingRef.current ? 1 : 0;
      speedFactor += (targetSpeed - speedFactor) * Math.min(1, dt * 7.5);
      if (!swimmingRef.current && speedFactor < 0.008) speedFactor = 0;

      swimTime += dt * speedFactor;

      // 1. Pitch-black abyssal backdrop with subtle cold overhead spotlight
      ctx.fillStyle = SHARK_CONFIG.bgColor;
      ctx.fillRect(0, 0, width, height);

      const spot = ctx.createRadialGradient(
        width * 0.5,
        height * 0.42,
        10,
        width * 0.5,
        height * 0.48,
        Math.max(width, height) * 0.55,
      );
      spot.addColorStop(0, 'rgba(59, 130, 246, 0.12)');
      spot.addColorStop(0.45, 'rgba(15, 23, 42, 0.18)');
      spot.addColorStop(1, 'rgba(2, 3, 6, 0)');
      ctx.fillStyle = spot;
      ctx.fillRect(0, 0, width, height);

      // 2. Drifting abyssal plankton moving downward as the shark glides forward
      for (const p of particles) {
        p.y = (p.y + dt * p.speed * speedFactor) % 1;
        ctx.beginPath();
        ctx.arc(p.x * width, p.y * height, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(153, 204, 255, ${p.alpha})`;
        ctx.fill();
      }

      // 3. Articulated Kinematic Spine Computation
      const sharkLen = Math.min(height * SHARK_CONFIG.baseLengthRatio, width * 0.92, 560);
      const startY = height * 0.5 - sharkLen * 0.46;
      const centerX = width * 0.5;
      const segs = SHARK_CONFIG.spineSegments;

      const spine: { x: number; y: number; angle: number; hw: number; t: number }[] = [];
      for (let i = 0; i <= segs; i++) {
        const t = i / segs;
        const amp =
          SHARK_CONFIG.headSway * (1 - t) +
          SHARK_CONFIG.tailWhip * Math.pow(t, 1.85) * (sharkLen / 500);
        const phase = swimTime * SHARK_CONFIG.swimFrequency - i * SHARK_CONFIG.waveSpatialFreq;
        const x = centerX + Math.sin(phase) * amp;
        const y = startY + t * sharkLen;
        spine.push({ x, y, angle: 0, hw: getBodyHalfWidth(t, sharkLen), t });
      }

      // Compute tangent angles along each vertebra
      for (let i = 0; i <= segs; i++) {
        const prev = spine[Math.max(0, i - 1)];
        const next = spine[Math.min(segs, i + 1)];
        spine[i].angle = Math.atan2(next.y - prev.y, next.x - prev.x);
      }

      // Helper to draw paired articulated fins anchored to a spine vertebra
      const drawFinPair = (
        idx: number,
        span: number,
        sweepBack: number,
        rootWidth: number,
        fillStyle: string,
      ) => {
        const node = spine[idx];
        const nx = Math.cos(node.angle + Math.PI / 2);
        const ny = Math.sin(node.angle + Math.PI / 2);
        const tx = Math.cos(node.angle);
        const ty = Math.sin(node.angle);

        for (const side of [-1, 1]) {
          const rootX = node.x + nx * side * (node.hw * 0.72);
          const rootY = node.y + ny * side * (node.hw * 0.72);
          const tipX = rootX + nx * side * span + tx * sweepBack;
          const tipY = rootY + ny * side * span + ty * sweepBack;
          const backX = node.x + tx * rootWidth + nx * side * (node.hw * 0.65);
          const backY = node.y + ty * rootWidth + ny * side * (node.hw * 0.65);

          ctx.beginPath();
          ctx.moveTo(rootX, rootY);
          ctx.quadraticCurveTo(
            rootX + nx * side * span * 0.62 + tx * sweepBack * 0.25,
            rootY + ny * side * span * 0.62 + ty * sweepBack * 0.25,
            tipX,
            tipY,
          );
          ctx.quadraticCurveTo(
            backX + nx * side * span * 0.32 + tx * sweepBack * 0.52,
            backY + ny * side * span * 0.32 + ty * sweepBack * 0.52,
            backX,
            backY,
          );
          ctx.closePath();
          ctx.fillStyle = fillStyle;
          ctx.fill();
          ctx.strokeStyle = 'rgba(226, 232, 240, 0.24)';
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      };

      // Draw Pectoral & Pelvic fins beneath torso
      drawFinPair(6, sharkLen * 0.22, sharkLen * 0.12, sharkLen * 0.11, '#334155');
      drawFinPair(13, sharkLen * 0.085, sharkLen * 0.065, sharkLen * 0.065, '#1e293b');

      // Draw Asymmetric Caudal Tail Fin (anchored to tail vertebrae 17..22)
      const tailBase = spine[17];
      const tailMid = spine[20];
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
        tailMid.x - tailNx * sharkLen * 0.035,
        tailMid.y - tailNy * sharkLen * 0.035,
        tailBase.x - tailNx * sharkLen * 0.06,
        tailBase.y + sharkLen * 0.045,
      );
      ctx.closePath();
      ctx.fillStyle = '#475569';
      ctx.fill();
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.28)';
      ctx.lineWidth = 1;
      ctx.stroke();

      // 4. Sculpted Torso Contour from Left & Right Spine Offsets
      const leftPts: { x: number; y: number }[] = [];
      const rightPts: { x: number; y: number }[] = [];
      for (const s of spine) {
        const nx = Math.cos(s.angle + Math.PI / 2);
        const ny = Math.sin(s.angle + Math.PI / 2);
        leftPts.push({ x: s.x - nx * s.hw, y: s.y - ny * s.hw });
        rightPts.push({ x: s.x + nx * s.hw, y: s.y + ny * s.hw });
      }

      ctx.beginPath();
      ctx.moveTo(leftPts[0].x, leftPts[0].y);
      for (let i = 1; i < leftPts.length; i++) {
        ctx.lineTo(leftPts[i].x, leftPts[i].y);
      }
      for (let i = rightPts.length - 1; i >= 0; i--) {
        ctx.lineTo(rightPts[i].x, rightPts[i].y);
      }
      ctx.closePath();

      const bodyGrad = ctx.createLinearGradient(
        centerX - sharkLen * 0.14,
        startY,
        centerX + sharkLen * 0.14,
        startY + sharkLen,
      );
      bodyGrad.addColorStop(0, SHARK_CONFIG.bodyTopColor);
      bodyGrad.addColorStop(0.28, '#94a3b8');
      bodyGrad.addColorStop(0.62, SHARK_CONFIG.bodyMidColor);
      bodyGrad.addColorStop(1, SHARK_CONFIG.bodyShadowColor);
      ctx.fillStyle = bodyGrad;
      ctx.fill();
      ctx.strokeStyle = SHARK_CONFIG.rimHighlight;
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // 5. Hammerhead Cephalofoil (T-shaped head rotating smoothly with vertebra 0)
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

      const headGrad = ctx.createRadialGradient(0, -hh * 0.2, 2, 0, 0, hw * 1.1);
      headGrad.addColorStop(0, '#f1f5f9');
      headGrad.addColorStop(0.55, '#94a3b8');
      headGrad.addColorStop(1, '#334155');
      ctx.fillStyle = headGrad;
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
      ctx.lineWidth = 1.1;
      ctx.stroke();
      ctx.restore();

      // 6. Soft Overhead Chiaroscuro Dorsal Ridge Highlight
      ctx.beginPath();
      ctx.moveTo(spine[1].x, spine[1].y);
      for (let i = 2; i < 16; i++) {
        ctx.lineTo(spine[i].x, spine[i].y);
      }
      ctx.strokeStyle = 'rgba(248, 250, 252, 0.34)';
      ctx.lineWidth = sharkLen * 0.032;
      ctx.lineCap = 'round';
      ctx.stroke();

      // 7. Prominent Sculpted Dorsal Fin (vertebrae 6..10)
      const dStart = spine[6];
      const dMid = spine[8];
      const dEnd = spine[10];
      const dRoll = Math.sin(swimTime * SHARK_CONFIG.swimFrequency - 2.1) * sharkLen * 0.022;

      ctx.beginPath();
      ctx.moveTo(dStart.x, dStart.y);
      ctx.quadraticCurveTo(
        dMid.x + sharkLen * 0.048 + dRoll,
        dMid.y + sharkLen * 0.02,
        dEnd.x + sharkLen * 0.06 + dRoll,
        dEnd.y + sharkLen * 0.035,
      );
      ctx.quadraticCurveTo(dMid.x + sharkLen * 0.01, dMid.y + sharkLen * 0.03, dEnd.x, dEnd.y);
      ctx.closePath();
      ctx.fillStyle = '#0f172a';
      ctx.fill();
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.55)';
      ctx.lineWidth = 1.25;
      ctx.stroke();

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
