import * as THREE from 'three';

let cachedHistology: THREE.CanvasTexture | null = null;
let cachedMarbled: THREE.CanvasTexture | null = null;

/**
 * Procedural granular histological stain texture inspired by 3.jpg
 * (stippled violet/lavender cellular granules & dark-purple chromatin speckles)
 */
export function getHistologicalStainTexture(): THREE.CanvasTexture {
  if (cachedHistology) return cachedHistology;

  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  // Base lavender-violet histological wash
  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    12,
    size / 2,
    size / 2,
    size / 1.4,
  );
  grad.addColorStop(0, '#c084fc');
  grad.addColorStop(0.55, '#9333ea');
  grad.addColorStop(1, '#4c1d95');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Deterministic stippled cytoplasmic granules (like 3.jpg)
  let seed = 42;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  for (let i = 0; i < 650; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 0.8 + rand() * 3.4;
    const dark = rand() > 0.45;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = dark
      ? `rgba(46, 16, 101, ${0.25 + rand() * 0.45})`
      : `rgba(233, 213, 255, ${0.2 + rand() * 0.35})`;
    ctx.fill();
  }

  // Subtle concentric fibrous cytoplasmic ripples
  ctx.strokeStyle = 'rgba(216, 180, 254, 0.16)';
  ctx.lineWidth = 1.2;
  for (let r = 18; r < size; r += 16) {
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.needsUpdate = true;
  cachedHistology = texture;
  return texture;
}

/**
 * Procedural psychedelic Ebru marbled cellular backdrop texture inspired by 4.jpg
 * (cream/parchment cellular droplets with ink-black nuclei in crimson & ochre veins)
 */
export function getMarbledSlideTexture(): THREE.CanvasTexture {
  if (cachedMarbled) return cachedMarbled;

  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  // Ink-black base
  ctx.fillStyle = '#09070b';
  ctx.fillRect(0, 0, size, size);

  let seed = 1337;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  // Swirling crimson & ochre marbled veins (4.jpg)
  for (let i = 0; i < 42; i++) {
    ctx.beginPath();
    const startX = rand() * size;
    const startY = rand() * size;
    ctx.moveTo(startX, startY);
    ctx.bezierCurveTo(
      rand() * size,
      rand() * size,
      rand() * size,
      rand() * size,
      rand() * size,
      rand() * size,
    );
    ctx.strokeStyle =
      i % 3 === 0
        ? 'rgba(220, 38, 38, 0.42)'
        : i % 3 === 1
          ? 'rgba(234, 179, 8, 0.28)'
          : 'rgba(147, 51, 234, 0.34)';
    ctx.lineWidth = 4 + rand() * 14;
    ctx.stroke();
  }

  // Organic parchment/cream cellular rings with ink-black stippled nuclei (4.jpg)
  for (let i = 0; i < 28; i++) {
    const cx = rand() * size;
    const cy = rand() * size;
    const rx = 18 + rand() * 44;
    const ry = rx * (0.72 + rand() * 0.48);
    const rot = rand() * Math.PI;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);

    // Outer parchment cell body
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(235, 228, 207, 0.22)';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(220, 38, 38, 0.35)';
    ctx.stroke();

    // Dark ink-black nucleus core
    ctx.beginPath();
    ctx.arc(0, 0, rx * 0.32, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(9, 7, 11, 0.85)';
    ctx.fill();

    ctx.restore();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.needsUpdate = true;
  cachedMarbled = texture;
  return texture;
}
