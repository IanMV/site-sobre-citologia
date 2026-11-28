import { useMemo } from 'react';
import * as THREE from 'three';

interface HighlightProps {
  highlighted?: boolean;
}

export function ChloroplastMesh({ highlighted = false }: HighlightProps) {
  const granaStacks = useMemo(
    () => [
      { pos: [-0.28, -0.01, 0.05] as [number, number, number], discs: 5 },
      { pos: [-0.08, 0.02, -0.09] as [number, number, number], discs: 6 },
      { pos: [0.1, -0.02, 0.08] as [number, number, number], discs: 5 },
      { pos: [0.29, 0.01, -0.03] as [number, number, number], discs: 5 },
      { pos: [0.02, 0.0, 0.17] as [number, number, number], discs: 4 },
    ],
    [],
  );

  // Stroma lamellae bridges connecting adjacent grana stacks
  const lamellae = useMemo(() => {
    const pairs: [number, number][] = [
      [0, 1],
      [1, 2],
      [2, 3],
      [0, 4],
      [4, 2],
    ];
    return pairs.map(([a, b]) => {
      const p1 = new THREE.Vector3(...granaStacks[a].pos);
      const p2 = new THREE.Vector3(...granaStacks[b].pos);
      const mid = p1.clone().add(p2).multiplyScalar(0.5);
      mid.y += 0.02;
      return new THREE.TubeGeometry(
        new THREE.QuadraticBezierCurve3(p1, mid, p2),
        16,
        0.014,
        8,
        false,
      );
    });
  }, [granaStacks]);

  return (
    <group>
      {/* Outer Smooth Biconvex Lens Membrane */}
      <mesh scale={[1.4, 0.74, 0.9]} castShadow>
        <sphereGeometry args={[0.42, 40, 32]} />
        <meshPhysicalMaterial
          color="#16a34a"
          emissive="#15803d"
          emissiveIntensity={highlighted ? 0.65 : 0.24}
          roughness={0.18}
          clearcoat={0.5}
          transparent
          opacity={0.54}
          depthWrite={false}
        />
      </mesh>

      {/* Inner Chloroplast Envelope */}
      <mesh scale={[1.31, 0.67, 0.82]}>
        <sphereGeometry args={[0.41, 32, 24]} />
        <meshPhysicalMaterial
          color="#4ade80"
          emissive="#16a34a"
          emissiveIntensity={highlighted ? 0.45 : 0.16}
          roughness={0.3}
          transparent
          opacity={0.28}
          depthWrite={false}
        />
      </mesh>

      {/* Internal Thylakoid Stacks (Grana) with rounded discs */}
      {granaStacks.map((stack, stackIdx) => (
        <group key={stackIdx} position={stack.pos}>
          {Array.from({ length: stack.discs }, (_, discIdx) => {
            const dy = (discIdx - (stack.discs - 1) / 2) * 0.044;
            return (
              <mesh key={discIdx} position={[0, dy, 0]} castShadow>
                <cylinderGeometry args={[0.082, 0.082, 0.032, 20]} />
                <meshPhysicalMaterial
                  color="#22c55e"
                  emissive="#16a34a"
                  emissiveIntensity={highlighted ? 0.72 : 0.35}
                  roughness={0.26}
                  clearcoat={0.3}
                />
              </mesh>
            );
          })}
        </group>
      ))}

      {/* Connecting Stroma Lamellae */}
      {lamellae.map((geo, idx) => (
        <mesh key={idx} geometry={geo}>
          <meshStandardMaterial color="#86efac" emissive="#22c55e" emissiveIntensity={0.35} />
        </mesh>
      ))}

      {/* Starch Granule + Circular Chloroplast DNA */}
      <mesh position={[-0.18, -0.06, -0.14]} scale={[1.3, 0.8, 1]}>
        <sphereGeometry args={[0.055, 14, 12]} />
        <meshStandardMaterial color="#ecfccb" roughness={0.35} />
      </mesh>
      <mesh position={[0.18, 0.08, -0.12]} rotation={[0.4, 0.6, 0]}>
        <torusGeometry args={[0.055, 0.01, 8, 20]} />
        <meshStandardMaterial color="#dcfce7" emissive="#86efac" emissiveIntensity={0.7} />
      </mesh>
    </group>
  );
}
