import { useMemo } from 'react';
import * as THREE from 'three';
import { getHistologicalStainTexture } from '@/components/three/textures/stainTextures';

interface HighlightProps {
  highlighted?: boolean;
}

export function NucleusMesh({ highlighted = false }: HighlightProps) {
  const stainTex = useMemo(() => getHistologicalStainTexture(), []);
  const pores = useMemo(() => {
    const pts: [number, number, number][] = [];
    const count = 22;
    for (let i = 0; i < count; i++) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      // Keep pores on the outer shell (avoid cutaway quadrant)
      const x = Math.sin(phi) * Math.cos(theta);
      const y = Math.cos(phi);
      const z = Math.sin(phi) * Math.sin(theta);
      if (x > 0 && y > 0 && z > 0) continue;
      pts.push([x * 0.93, y * 0.93, z * 0.93]);
    }
    return pts;
  }, []);

  return (
    <group>
      {/* Cutaway Nuclear Envelope (3/4 sphere) */}
      <mesh castShadow receiveShadow>
        <sphereGeometry args={[0.92, 40, 32, Math.PI * 0.5, Math.PI * 1.5, 0, Math.PI]} />
        <meshPhysicalMaterial
          map={stainTex}
          color="#9333ea"
          emissive="#581c87"
          emissiveIntensity={highlighted ? 0.65 : 0.28}
          roughness={0.38}
          metalness={0.05}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Inner Nuclear Matrix (translucent) */}
      <mesh>
        <sphereGeometry args={[0.84, 28, 24]} />
        <meshStandardMaterial
          color="#c084fc"
          transparent
          opacity={0.26}
          roughness={0.5}
        />
      </mesh>

      {/* Deep Histological Multi-lobed Nucleolus Core (3.jpg) */}
      <mesh position={[0.08, 0.08, 0.06]}>
        <sphereGeometry args={[0.28, 24, 20]} />
        <meshStandardMaterial
          color="#3b0764"
          emissive="#7e22ce"
          emissiveIntensity={highlighted ? 0.75 : 0.35}
          roughness={0.35}
        />
      </mesh>
      <mesh position={[-0.16, -0.1, 0.12]}>
        <sphereGeometry args={[0.18, 20, 18]} />
        <meshStandardMaterial
          color="#4c1d95"
          emissive="#9333ea"
          emissiveIntensity={highlighted ? 0.7 : 0.3}
          roughness={0.35}
        />
      </mesh>

      {/* Chromatin Strands */}
      <mesh rotation={[0.4, 0.8, 0.2]}>
        <torusKnotGeometry args={[0.52, 0.035, 72, 8, 2, 3]} />
        <meshStandardMaterial
          color="#ddd6fe"
          emissive="#8b5cf6"
          emissiveIntensity={0.35}
          roughness={0.4}
        />
      </mesh>

      {/* Nuclear Pores */}
      {pores.map((pos, idx) => (
        <mesh key={idx} position={pos}>
          <sphereGeometry args={[0.045, 8, 8]} />
          <meshStandardMaterial color="#c4b5fd" roughness={0.3} />
        </mesh>
      ))}
    </group>
  );
}
