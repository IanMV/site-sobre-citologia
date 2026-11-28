import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function createFourPointStarTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.clearRect(0, 0, size, size);

  const cx = size / 2;
  const cy = size / 2;

  // Soft outer glow
  const glow = ctx.createRadialGradient(cx, cy, 2, cx, cy, size * 0.44);
  glow.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
  glow.addColorStop(0.28, 'rgba(153, 204, 255, 0.45)');
  glow.addColorStop(1, 'rgba(59, 130, 246, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, size, size);

  // Sharp 4-point star silhouette (matches 4.jpg ✦ sparkles)
  const outer = size * 0.46;
  const inner = size * 0.095;
  ctx.beginPath();
  ctx.moveTo(cx, cy - outer);
  ctx.quadraticCurveTo(cx + inner, cy - inner, cx + outer, cy);
  ctx.quadraticCurveTo(cx + inner, cy + inner, cx, cy + outer);
  ctx.quadraticCurveTo(cx - inner, cy + inner, cx - outer, cy);
  ctx.quadraticCurveTo(cx - inner, cy - inner, cx, cy - outer);
  ctx.closePath();

  ctx.fillStyle = '#ffffff';
  ctx.fill();

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

export function StarParticleField({ paused = false }: { paused?: boolean }) {
  const pointsRef = useRef<THREE.Points>(null);
  const orbitsRef = useRef<THREE.Group>(null);

  const starTexture = useMemo(() => createFourPointStarTexture(), []);

  const { positions, colors } = useMemo(() => {
    const count = 190;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);

    const palette = [
      new THREE.Color('#ffffff'),
      new THREE.Color('#99ccff'),
      new THREE.Color('#6699ff'),
      new THREE.Color('#2563eb'),
    ];

    let seed = 2026;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };

    for (let i = 0; i < count; i++) {
      // Distribute in a deep spherical cloud around the cell (radius 3.4 to 9.5)
      const r = 3.3 + rand() * 6.4;
      const theta = rand() * Math.PI * 2;
      const phi = Math.acos(2 * rand() - 1);

      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.cos(phi) * 0.82;
      pos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

      const c = palette[Math.floor(rand() * palette.length)];
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }

    return { positions: pos, colors: col };
  }, []);

  useFrame((_, delta) => {
    if (paused) return;
    if (pointsRef.current) {
      pointsRef.current.rotation.y += delta * 0.032;
      pointsRef.current.rotation.x += delta * 0.01;
    }
    if (orbitsRef.current) {
      orbitsRef.current.rotation.y -= delta * 0.04;
      orbitsRef.current.rotation.z += delta * 0.015;
    }
  });

  return (
    <group>
      {/* 4-point star particle cloud (4.jpg) */}
      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[positions, 3]}
          />
          <bufferAttribute
            attach="attributes-color"
            args={[colors, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          map={starTexture}
          size={0.38}
          vertexColors
          transparent
          opacity={0.85}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          sizeAttenuation
        />
      </points>

      {/* Delicate cobalt molecular orbital rings (4.jpg) */}
      <group ref={orbitsRef}>
        <mesh rotation={[Math.PI * 0.38, 0.2, 0]}>
          <torusGeometry args={[4.1, 0.008, 8, 96]} />
          <meshBasicMaterial color="#3b82f6" transparent opacity={0.28} />
        </mesh>
        <mesh rotation={[Math.PI * 0.62, -0.5, 0.3]}>
          <torusGeometry args={[4.6, 0.007, 8, 96]} />
          <meshBasicMaterial color="#99ccff" transparent opacity={0.18} />
        </mesh>
        <mesh rotation={[Math.PI * 0.5, 0, 0]} position={[0, -3.1, 0]}>
          <ringGeometry args={[3.5, 3.53, 84]} />
          <meshBasicMaterial color="#6699ff" transparent opacity={0.3} side={THREE.DoubleSide} />
        </mesh>
      </group>
    </group>
  );
}
