import { useMemo } from 'react';
import * as THREE from 'three';

interface HighlightProps {
  highlighted?: boolean;
}

export function RoughERMesh({ highlighted = false }: HighlightProps) {
  const ribosomeOffsets = useMemo(() => {
    const pts: [number, number, number][] = [];
    for (let layer = 0; layer < 3; layer++) {
      const r = 1.12 + layer * 0.16;
      for (let i = 0; i < 9; i++) {
        const angle = -0.65 + (i / 8) * 1.45;
        const y = (layer - 1) * 0.22 + Math.sin(i * 1.7) * 0.06;
        pts.push([Math.cos(angle) * r, y, Math.sin(angle) * r]);
      }
    }
    return pts;
  }, []);

  return (
    <group>
      {[0, 1, 2].map((layer) => {
        const radius = 1.08 + layer * 0.16;
        return (
          <mesh
            key={layer}
            position={[0, (layer - 1) * 0.2, 0]}
            rotation={[Math.PI / 2, 0, -0.7]}
            castShadow
          >
            <torusGeometry args={[radius, 0.065, 12, 32, Math.PI * 0.55]} />
            <meshStandardMaterial
              color="#0891b2"
              emissive="#06b6d4"
              emissiveIntensity={highlighted ? 0.6 : 0.2}
              roughness={0.35}
            />
          </mesh>
        );
      })}

      {/* Studded Ribosomes */}
      {ribosomeOffsets.map((pos, idx) => (
        <mesh key={idx} position={pos}>
          <sphereGeometry args={[0.032, 8, 8]} />
          <meshStandardMaterial
            color="#fda4af"
            emissive="#fb7185"
            emissiveIntensity={0.4}
          />
        </mesh>
      ))}
    </group>
  );
}

export function SmoothERMesh({ highlighted = false }: HighlightProps) {
  const tubes = useMemo(() => {
    const defs = [
      [
        new THREE.Vector3(-0.35, -0.2, 0),
        new THREE.Vector3(-0.1, 0.15, 0.18),
        new THREE.Vector3(0.22, -0.05, 0.05),
        new THREE.Vector3(0.4, 0.25, -0.1),
      ],
      [
        new THREE.Vector3(-0.25, 0.25, -0.15),
        new THREE.Vector3(0.05, 0.05, 0.15),
        new THREE.Vector3(0.32, -0.25, 0.1),
      ],
      [
        new THREE.Vector3(-0.15, -0.32, 0.12),
        new THREE.Vector3(0.15, 0.18, -0.14),
        new THREE.Vector3(-0.05, 0.35, 0.08),
      ],
    ];
    return defs.map(
      (pts) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 28, 0.068, 10, false),
    );
  }, []);

  return (
    <group>
      {tubes.map((geo, idx) => (
        <mesh key={idx} geometry={geo} castShadow>
          <meshStandardMaterial
            color="#14b8a6"
            emissive="#0d9488"
            emissiveIntensity={highlighted ? 0.65 : 0.22}
            roughness={0.3}
          />
        </mesh>
      ))}
    </group>
  );
}
