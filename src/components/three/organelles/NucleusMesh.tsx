import { useMemo } from 'react';
import * as THREE from 'three';

interface HighlightProps {
  highlighted?: boolean;
}

export function NucleusMesh({ highlighted = false }: HighlightProps) {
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
          color="#7c3aed"
          emissive="#5b21b6"
          emissiveIntensity={highlighted ? 0.55 : 0.2}
          roughness={0.35}
          metalness={0.05}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Inner Nuclear Matrix (translucent) */}
      <mesh>
        <sphereGeometry args={[0.84, 28, 24]} />
        <meshStandardMaterial
          color="#a78bfa"
          transparent
          opacity={0.22}
          roughness={0.5}
        />
      </mesh>

      {/* Nucleolus Core */}
      <mesh position={[0.05, 0.05, 0.05]}>
        <sphereGeometry args={[0.34, 28, 24]} />
        <meshStandardMaterial
          color="#e879f9"
          emissive="#c026d3"
          emissiveIntensity={highlighted ? 0.8 : 0.45}
          roughness={0.25}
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
