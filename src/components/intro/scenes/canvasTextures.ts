let cachedNoiseCanvas: HTMLCanvasElement | null = null;
let cachedFiberCanvas: HTMLCanvasElement | null = null;

/**
 * 256x256 multi-octave organic dermal/microscopic pore & grain texture
 */
export function getOrganicNoiseCanvas(): HTMLCanvasElement {
  if (cachedNoiseCanvas) return cachedNoiseCanvas;

  const size = 256;
  const off = document.createElement('canvas');
  off.width = size;
  off.height = size;
  const ctx = off.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  const data = img.data;

  let seed = 9001;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  for (let i = 0; i < data.length; i += 4) {
    const fine = rand();
    const v = Math.floor(95 + fine * 115);
    data[i] = v;
    data[i + 1] = Math.min(255, v + 10);
    data[i + 2] = Math.min(255, v + 24);
    data[i + 3] = Math.floor(10 + fine * 26);
  }
  ctx.putImageData(img, 0, 0);

  // Add subtle organic micro-pores & mottling blotches
  for (let i = 0; i < 180; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 1.2 + rand() * 3.8;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle =
      i % 2 === 0
        ? `rgba(15, 23, 42, ${0.08 + rand() * 0.14})`
        : `rgba(226, 232, 240, ${0.05 + rand() * 0.1})`;
    ctx.fill();
  }

  cachedNoiseCanvas = off;
  return off;
}

/**
 * 256x256 fine striated enamel/cellular fibrous micro-texture
 */
export function getFibrousTextureCanvas(): HTMLCanvasElement {
  if (cachedFiberCanvas) return cachedFiberCanvas;

  const size = 256;
  const off = document.createElement('canvas');
  off.width = size;
  off.height = size;
  const ctx = off.getContext('2d')!;

  let seed = 4242;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  ctx.clearRect(0, 0, size, size);
  for (let i = 0; i < 220; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const len = 10 + rand() * 28;
    const angle = (rand() - 0.5) * 0.45;
    ctx.strokeStyle =
      i % 3 === 0
        ? `rgba(191, 219, 254, ${0.05 + rand() * 0.08})`
        : `rgba(2, 6, 23, ${0.08 + rand() * 0.12})`;
    ctx.lineWidth = 0.7 + rand() * 0.8;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.sin(angle) * len, y + Math.cos(angle) * len);
    ctx.stroke();
  }

  cachedFiberCanvas = off;
  return off;
}

/**
 * Releases cached offscreen noise/fiber bitmaps once the intro unmounts.
 * Automatically regenerated if the user replays the intro later.
 */
export function releaseIntroTextures(): void {
  if (cachedNoiseCanvas) {
    cachedNoiseCanvas.width = 0;
    cachedNoiseCanvas.height = 0;
    cachedNoiseCanvas = null;
  }
  if (cachedFiberCanvas) {
    cachedFiberCanvas.width = 0;
    cachedFiberCanvas.height = 0;
    cachedFiberCanvas = null;
  }
}

/**
 * Draws the site's signature 4-point star sparkle (✦) matching 4.jpg and StarParticleField.tsx
 */
export function drawFourPointStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  color: string,
) {
  const inner = radius * 0.2;
  ctx.beginPath();
  ctx.moveTo(x, y - radius);
  ctx.quadraticCurveTo(x + inner, y - inner, x + radius, y);
  ctx.quadraticCurveTo(x + inner, y + inner, x, y + radius);
  ctx.quadraticCurveTo(x - inner, y + inner, x - radius, y);
  ctx.quadraticCurveTo(x - inner, y - inner, x, y - radius);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}
