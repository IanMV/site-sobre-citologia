let cachedNoiseCanvas: HTMLCanvasElement | null = null;

/**
 * Generates a subtle 128x128 organic dermal/microscopic micro-grain tile
 * to give procedural canvas surfaces realistic tactile depth without flat cartoon look.
 */
export function getOrganicNoiseCanvas(): HTMLCanvasElement {
  if (cachedNoiseCanvas) return cachedNoiseCanvas;

  const size = 128;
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
    const v = Math.floor(110 + rand() * 90);
    data[i] = v;
    data[i + 1] = Math.min(255, v + 8);
    data[i + 2] = Math.min(255, v + 20);
    data[i + 3] = Math.floor(14 + rand() * 24);
  }

  ctx.putImageData(img, 0, 0);
  cachedNoiseCanvas = off;
  return off;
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
