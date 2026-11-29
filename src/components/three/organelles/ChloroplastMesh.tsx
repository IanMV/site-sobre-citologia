import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';

const NO_RAYCAST = () => null;

const GRANA_STACKS = [
  { pos: [-0.28, -0.01, 0.05] as [number, number, number], discs: 5 },
  { pos: [-0.08, 0.02, -0.09] as [number, number, number], discs: 6 },
  { pos: [0.1, -0.02, 0.08] as [number, number, number], discs: 5 },
  { pos: [0.29, 0.01, -0.03] as [number, number, number], discs: 5 },
  { pos: [0.02, 0.0, 0.17] as [number, number, number], discs: 4 },
];

const TOTAL_DISCS = GRANA_STACKS.reduce((sum, s) => sum + s.discs, 0);

export function ChloroplastMesh() {
  const discsRef = useRef<THREE.InstancedMesh>(null);

  const lamellae = useMemo(() => {
    const pairs: [number, number][] = [
      [0, 1],
      [1, 2],
      [2, 3],
      [0, 4],
      [4, 2],
    ];
    return pairs.map(([a, b]) => {
      const p1 = new THREE.Vector3(...GRANA_STACKS[a].pos);
      const p2 = new THREE.Vector3(...GRANA_STACKS[b].pos);
      const mid = p1.clone().add(p2).multiplyScalar(0.5);
      mid.y += 0.02;
      return new THREE.TubeGeometry(
        new THREE.QuadraticBezierCurve3(p1, mid, p2),
        12,
        0.014,
        6,
        false,
      );
    });
  }, []);

  useEffect(() => {
    return () => {
      lamellae.forEach((g) => g.dispose());
    };
  }, [lamellae]);

  useLayoutEffect(() => {
    if (!discsRef.current) return;
    const dummy = new THREE.Object3D();
    let idx = 0;
    for (const stack of GRANA_STACKS) {
      for (let d = 0; d < stack.discs; d++) {
        const dy = (d - (stack.discs - 1) / 2) * 0.044;
        dummy.position.set(stack.pos[0], stack.pos[1] + dy, stack.pos[2]);
        dummy.updateMatrix();
        discsRef.current.setMatrixAt(idx++, dummy.matrix);
      }
    }
    discsRef.current.instanceMatrix.needsUpdate = true;
  }, []);

  return (
    <group>
      {/* Outer Smooth Biconvex Lens Membrane (captures raycasts cleanly) */}
      <mesh scale={[1.4, 0.74, 0.9]} castShadow>
        <sphereGeometry args={[0.42, 32, 24]} />
        <meshPhysicalMaterial
          color="#16a34a"
          emissive="#15803d"
          emissiveIntensity={0.24}
          roughness={0.18}
          clearcoat={0.45}
          transparent
          opacity={0.54}
          depthWrite={false}
        />
      </mesh>

      {/* Inner Chloroplast Envelope */}
      <mesh scale={[1.31, 0.67, 0.82]} raycast={NO_RAYCAST}>
        <sphereGeometry args={[0.41, 24, 18]} />
        <meshStandardMaterial
          color="#4ade80"
          emissive="#16a34a"
          emissiveIntensity={0.16}
          roughness={0.3}
          transparent
          opacity={0.28}
          depthWrite={false}
        />
      </mesh>

      {/* Instanced Thylakoid Stacks / Grana (25 meshes -> 1 draw call!) */}
      <instancedMesh
        ref={discsRef}
        args={[undefined, undefined, TOTAL_DISCS]}
        raycast={NO_RAYCAST}
      >
        <cylinderGeometry args={[0.082, 0.082, 0.032, 16]} />
        <meshStandardMaterial
          color="#22c55e"
          emissive="#16a34a"
          emissiveIntensity={0.35}
          roughness={0.26}
        />
      </instancedMesh>

      {/* Connecting Stroma Lamellae */}
      {lamellae.map((geo, idx) => (
        <mesh key={idx} geometry={geo} raycast={NO_RAYCAST}>
          <meshStandardMaterial color="#86efac" emissive="#22c55e" emissiveIntensity={0.35} />
        </mesh>
      ))}

      {/* Starch Granule + Circular Chloroplast DNA */}
      <mesh position={[-0.18, -0.06, -0.14]} scale={[1.3, 0.8, 1]} raycast={NO_RAYCAST}>
        <sphereGeometry args={[0.055, 10, 10]} />
        <meshStandardMaterial color="#ecfccb" roughness={0.35} />
      </mesh>
      <mesh position={[0.18, 0.08, -0.12]} rotation={[0.4, 0.6, 0]} raycast={NO_RAYCAST}>
        <torusGeometry args={[0.055, 0.01, 6, 16]} />
        <meshStandardMaterial color="#dcfce7" emissive="#86efac" emissiveIntensity={0.7} />
      </mesh>
    </group>
  );
}
