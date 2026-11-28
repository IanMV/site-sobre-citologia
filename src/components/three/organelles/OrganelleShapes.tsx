import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface HighlightProps {
  highlighted?: boolean;
}

export function LysosomeMesh({ highlighted = false }: HighlightProps) {
  return (
    <group>
      <mesh castShadow>
        <sphereGeometry args={[0.24, 22, 20]} />
        <meshPhysicalMaterial
          color="#ec4899"
          emissive="#db2777"
          emissiveIntensity={highlighted ? 0.65 : 0.28}
          roughness={0.25}
          transparent
          opacity={0.85}
        />
      </mesh>
      {/* Acidic digestive enzymes inside */}
      {[
        [0.06, 0.05, 0.04],
        [-0.07, -0.04, 0.05],
        [0.02, -0.07, -0.06],
      ].map((pos, idx) => (
        <mesh key={idx} position={pos as [number, number, number]}>
          <sphereGeometry args={[0.045, 10, 10]} />
          <meshStandardMaterial color="#fbcfe8" emissive="#f472b6" emissiveIntensity={0.4} />
        </mesh>
      ))}
    </group>
  );
}

export function PeroxisomeMesh({ highlighted = false }: HighlightProps) {
  return (
    <group>
      <mesh castShadow>
        <sphereGeometry args={[0.21, 20, 18]} />
        <meshPhysicalMaterial
          color="#a855f7"
          emissive="#9333ea"
          emissiveIntensity={highlighted ? 0.65 : 0.28}
          roughness={0.28}
          transparent
          opacity={0.82}
        />
      </mesh>
      {/* Characteristic crystalline enzyme core */}
      <mesh rotation={[0.5, 0.6, 0.2]}>
        <octahedronGeometry args={[0.095, 0]} />
        <meshStandardMaterial color="#e9d5ff" emissive="#c084fc" emissiveIntensity={0.5} />
      </mesh>
    </group>
  );
}

export function VacuoleMesh({
  highlighted = false,
  large = false,
}: HighlightProps & { large?: boolean }) {
  const scale: [number, number, number] = large ? [1.45, 1.05, 1.15] : [0.32, 0.28, 0.3];
  return (
    <mesh scale={scale} castShadow>
      <sphereGeometry args={[1, 32, 26]} />
      <meshPhysicalMaterial
        color="#22d3ee"
        emissive="#0891b2"
        emissiveIntensity={highlighted ? 0.5 : 0.16}
        roughness={0.12}
        transmission={0.35}
        transparent
        opacity={large ? 0.56 : 0.72}
      />
    </mesh>
  );
}

export function RibosomesMesh({
  highlighted = false,
  positions,
}: HighlightProps & { positions: [number, number, number][] }) {
  const meshRef = useRef<THREE.InstancedMesh>(null);

  useLayoutEffect(() => {
    if (!meshRef.current) return;
    const dummy = new THREE.Object3D();
    positions.forEach((pos, idx) => {
      dummy.position.set(pos[0], pos[1], pos[2]);
      const s = 0.85 + ((idx * 37) % 10) * 0.03;
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      meshRef.current!.setMatrixAt(idx, dummy.matrix);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
  }, [positions]);

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, positions.length]}>
      <sphereGeometry args={[0.055, 10, 10]} />
      <meshStandardMaterial
        color="#fb7185"
        emissive="#f43f5e"
        emissiveIntensity={highlighted ? 0.9 : 0.35}
        roughness={0.3}
      />
    </instancedMesh>
  );
}

export function NucleoidMesh({ highlighted = false }: HighlightProps) {
  return (
    <group>
      <mesh rotation={[0.3, 0.4, 0.1]} castShadow>
        <torusKnotGeometry args={[0.62, 0.075, 110, 12, 3, 5]} />
        <meshStandardMaterial
          color="#f59e0b"
          emissive="#d97706"
          emissiveIntensity={highlighted ? 0.75 : 0.32}
          roughness={0.3}
        />
      </mesh>
    </group>
  );
}

export function PlasmidsMesh({ highlighted = false }: HighlightProps) {
  const rings: { pos: [number, number, number]; rot: [number, number, number] }[] = [
    { pos: [0, 0, 0], rot: [0.6, 0.4, 0] },
    { pos: [0.35, -0.28, 0.2], rot: [1.1, -0.3, 0.5] },
    { pos: [-0.25, 0.28, -0.15], rot: [0.2, 0.9, 0.4] },
  ];

  return (
    <group>
      {rings.map((ring, idx) => (
        <mesh key={idx} position={ring.pos} rotation={ring.rot}>
          <torusGeometry args={[0.14, 0.028, 10, 24]} />
          <meshStandardMaterial
            color="#fb923c"
            emissive="#ea580c"
            emissiveIntensity={highlighted ? 0.85 : 0.4}
            roughness={0.25}
          />
        </mesh>
      ))}
    </group>
  );
}

export function FlagellumMesh({ highlighted = false }: HighlightProps) {
  const groupRef = useRef<THREE.Group>(null);

  const tubeGeo = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 28; i++) {
      const t = i / 28;
      const x = t * 2.9;
      const y = Math.sin(t * Math.PI * 3.5) * 0.28 * t;
      const z = Math.cos(t * Math.PI * 3.5) * 0.22 * t;
      pts.push(new THREE.Vector3(x, y, z));
    }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 64, 0.045, 10, false);
  }, []);

  useFrame((state) => {
    if (!groupRef.current) return;
    groupRef.current.rotation.x = state.clock.elapsedTime * 1.4;
  });

  return (
    <group ref={groupRef}>
      <mesh geometry={tubeGeo}>
        <meshStandardMaterial
          color="#34d399"
          emissive="#10b981"
          emissiveIntensity={highlighted ? 0.75 : 0.3}
          roughness={0.3}
        />
      </mesh>
    </group>
  );
}
