import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface HighlightProps {
  highlighted?: boolean;
}

export function LysosomeMesh({ highlighted = false }: HighlightProps) {
  const enzymes: { pos: [number, number, number]; r: number }[] = [
    { pos: [0.08, 0.06, 0.05], r: 0.042 },
    { pos: [-0.08, -0.05, 0.06], r: 0.036 },
    { pos: [0.02, -0.09, -0.06], r: 0.038 },
    { pos: [-0.06, 0.09, -0.05], r: 0.032 },
    { pos: [0.1, -0.04, -0.04], r: 0.028 },
    { pos: [0, 0.02, 0.11], r: 0.03 },
  ];

  return (
    <group>
      {/* Lipid Bilayer Membrane */}
      <mesh castShadow>
        <sphereGeometry args={[0.25, 36, 32]} />
        <meshPhysicalMaterial
          color="#ec4899"
          emissive="#db2777"
          emissiveIntensity={highlighted ? 0.68 : 0.28}
          roughness={0.18}
          clearcoat={0.5}
          transparent
          opacity={0.62}
          depthWrite={false}
        />
      </mesh>
      {/* Inner Acidic Lumen */}
      <mesh>
        <sphereGeometry args={[0.21, 24, 20]} />
        <meshStandardMaterial
          color="#f472b6"
          transparent
          opacity={0.28}
          depthWrite={false}
        />
      </mesh>
      {/* Hydrolytic Enzyme Complexes */}
      {enzymes.map((e, idx) => (
        <mesh key={idx} position={e.pos}>
          <sphereGeometry args={[e.r, 14, 14]} />
          <meshStandardMaterial
            color="#fce7f3"
            emissive="#f472b6"
            emissiveIntensity={0.55}
            roughness={0.25}
          />
        </mesh>
      ))}
    </group>
  );
}

export function PeroxisomeMesh({ highlighted = false }: HighlightProps) {
  return (
    <group>
      {/* Outer Membrane */}
      <mesh castShadow>
        <sphereGeometry args={[0.22, 34, 28]} />
        <meshPhysicalMaterial
          color="#a855f7"
          emissive="#9333ea"
          emissiveIntensity={highlighted ? 0.68 : 0.28}
          roughness={0.18}
          clearcoat={0.48}
          transparent
          opacity={0.58}
          depthWrite={false}
        />
      </mesh>
      {/* Characteristic Crystalline Urate-Oxidase Core */}
      <mesh rotation={[0.5, 0.6, 0.2]} castShadow>
        <octahedronGeometry args={[0.105, 0]} />
        <meshPhysicalMaterial
          color="#f3e8ff"
          emissive="#c084fc"
          emissiveIntensity={highlighted ? 0.85 : 0.52}
          roughness={0.15}
          metalness={0.15}
        />
      </mesh>
      {/* Surrounding Catalase Enzyme Granules */}
      {[
        [0.11, 0.06, 0.04],
        [-0.1, -0.07, 0.06],
        [0.04, -0.11, -0.05],
        [-0.07, 0.09, -0.07],
      ].map((pos, idx) => (
        <mesh key={idx} position={pos as [number, number, number]}>
          <sphereGeometry args={[0.022, 10, 10]} />
          <meshStandardMaterial color="#e9d5ff" emissive="#a855f7" emissiveIntensity={0.5} />
        </mesh>
      ))}
    </group>
  );
}

export function VacuoleMesh({
  highlighted = false,
  large = false,
}: HighlightProps & { large?: boolean }) {
  const scale: [number, number, number] = large ? [1.45, 1.05, 1.15] : [0.34, 0.3, 0.32];
  return (
    <group scale={scale}>
      {/* Tonoplast Outer Membrane (optimized clearcoat translucency without extra transmission pass) */}
      <mesh castShadow>
        <sphereGeometry args={[1, 44, 34]} />
        <meshPhysicalMaterial
          color="#22d3ee"
          emissive="#0891b2"
          emissiveIntensity={highlighted ? 0.55 : 0.22}
          roughness={0.12}
          clearcoat={0.85}
          clearcoatRoughness={0.1}
          sheen={0.5}
          sheenColor="#a5f3fc"
          transparent
          opacity={large ? 0.44 : 0.58}
          depthWrite={false}
        />
      </mesh>
      {/* Inner Cell Sap Shimmer & Dissolved Solute Bubbles */}
      <mesh>
        <sphereGeometry args={[0.92, 32, 24]} />
        <meshStandardMaterial
          color="#a5f3fc"
          transparent
          opacity={0.14}
          depthWrite={false}
        />
      </mesh>
      {[
        [0.25, 0.18, 0.2],
        [-0.3, -0.12, 0.25],
        [0.12, -0.28, -0.18],
        [-0.18, 0.26, -0.22],
      ].map((pos, idx) => (
        <mesh key={idx} position={pos as [number, number, number]}>
          <sphereGeometry args={[0.065, 14, 14]} />
          <meshPhysicalMaterial
            color="#ecfeff"
            transparent
            opacity={0.45}
            roughness={0.1}
          />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Two-subunit Ribosomes (large 60S + small 40S subunit) rendered via paired InstancedMeshes
 */
export function RibosomesMesh({
  highlighted = false,
  positions,
}: HighlightProps & { positions: [number, number, number][] }) {
  const largeRef = useRef<THREE.InstancedMesh>(null);
  const smallRef = useRef<THREE.InstancedMesh>(null);

  useLayoutEffect(() => {
    if (!largeRef.current || !smallRef.current) return;
    const dummy = new THREE.Object3D();
    positions.forEach((pos, idx) => {
      const s = 0.85 + ((idx * 37) % 10) * 0.03;
      dummy.position.set(pos[0], pos[1], pos[2]);
      dummy.scale.set(s * 1.1, s * 0.92, s);
      dummy.updateMatrix();
      largeRef.current!.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(pos[0], pos[1] + 0.048 * s, pos[2]);
      dummy.scale.set(s * 0.72, s * 0.65, s * 0.72);
      dummy.updateMatrix();
      smallRef.current!.setMatrixAt(idx, dummy.matrix);
    });
    largeRef.current.instanceMatrix.needsUpdate = true;
    smallRef.current.instanceMatrix.needsUpdate = true;
  }, [positions]);

  return (
    <group>
      <instancedMesh ref={largeRef} args={[undefined, undefined, positions.length]}>
        <sphereGeometry args={[0.056, 14, 14]} />
        <meshPhysicalMaterial
          color="#fb7185"
          emissive="#f43f5e"
          emissiveIntensity={highlighted ? 0.9 : 0.35}
          roughness={0.26}
          clearcoat={0.3}
        />
      </instancedMesh>
      <instancedMesh ref={smallRef} args={[undefined, undefined, positions.length]}>
        <sphereGeometry args={[0.05, 12, 12]} />
        <meshStandardMaterial
          color="#fecdd3"
          emissive="#fb7185"
          emissiveIntensity={highlighted ? 0.8 : 0.28}
          roughness={0.3}
        />
      </instancedMesh>
    </group>
  );
}

export function NucleoidMesh({ highlighted = false }: HighlightProps) {
  return (
    <group>
      {/* Supercoiled Primary Circular Chromosome */}
      <mesh rotation={[0.3, 0.4, 0.1]} castShadow>
        <torusKnotGeometry args={[0.62, 0.058, 160, 16, 3, 5]} />
        <meshPhysicalMaterial
          color="#f59e0b"
          emissive="#d97706"
          emissiveIntensity={highlighted ? 0.78 : 0.34}
          roughness={0.24}
          clearcoat={0.35}
        />
      </mesh>
      {/* Complementary Intertwined DNA Loop */}
      <mesh rotation={[-0.4, 0.9, 0.3]}>
        <torusKnotGeometry args={[0.56, 0.028, 130, 12, 2, 7]} />
        <meshStandardMaterial
          color="#fef08a"
          emissive="#f59e0b"
          emissiveIntensity={0.42}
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
        <group key={idx} position={ring.pos} rotation={ring.rot}>
          <mesh>
            <torusGeometry args={[0.14, 0.024, 14, 32]} />
            <meshPhysicalMaterial
              color="#fb923c"
              emissive="#ea580c"
              emissiveIntensity={highlighted ? 0.85 : 0.42}
              roughness={0.22}
              clearcoat={0.4}
            />
          </mesh>
          <mesh rotation={[0.18, 0.18, 0]}>
            <torusGeometry args={[0.115, 0.012, 10, 28]} />
            <meshStandardMaterial color="#ffedd5" emissive="#fb923c" emissiveIntensity={0.5} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function FlagellumMesh({ highlighted = false }: HighlightProps) {
  const rotorRef = useRef<THREE.Group>(null);

  const tubeGeo = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 36; i++) {
      const t = i / 36;
      const x = 0.18 + t * 2.85;
      const y = Math.sin(t * Math.PI * 3.8) * 0.28 * Math.min(1, t * 2.2);
      const z = Math.cos(t * Math.PI * 3.8) * 0.22 * Math.min(1, t * 2.2);
      pts.push(new THREE.Vector3(x, y, z));
    }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 88, 0.042, 14, false);
  }, []);

  useFrame((state) => {
    if (!rotorRef.current) return;
    rotorRef.current.rotation.x = state.clock.elapsedTime * 1.45;
  });

  return (
    <group>
      {/* Basal Body Rotary Motor Rings anchored in the cell wall */}
      <mesh position={[0, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <torusGeometry args={[0.13, 0.032, 12, 24]} />
        <meshPhysicalMaterial
          color="#6ee7b7"
          emissive="#10b981"
          emissiveIntensity={highlighted ? 0.75 : 0.35}
          roughness={0.25}
        />
      </mesh>
      <mesh position={[0.1, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <torusGeometry args={[0.1, 0.026, 12, 24]} />
        <meshStandardMaterial color="#a7f3d0" roughness={0.25} />
      </mesh>

      {/* Rotating Helical Filament */}
      <group ref={rotorRef}>
        <mesh geometry={tubeGeo}>
          <meshPhysicalMaterial
            color="#34d399"
            emissive="#10b981"
            emissiveIntensity={highlighted ? 0.78 : 0.34}
            roughness={0.22}
            clearcoat={0.4}
          />
        </mesh>
      </group>
    </group>
  );
}
