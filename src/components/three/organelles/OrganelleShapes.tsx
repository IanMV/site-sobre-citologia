import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  useLysosomeGeometries,
  usePeroxisomeGeometries,
} from '@/components/three/organelles/sharedGeometries';

const NO_RAYCAST = () => null;

const LYSOSOME_ENZYMES: { pos: [number, number, number]; r: number }[] = [
  { pos: [0.08, 0.06, 0.05], r: 0.042 },
  { pos: [-0.08, -0.05, 0.06], r: 0.036 },
  { pos: [0.02, -0.09, -0.06], r: 0.038 },
  { pos: [-0.06, 0.09, -0.05], r: 0.032 },
  { pos: [0.1, -0.04, -0.04], r: 0.028 },
  { pos: [0, 0.02, 0.11], r: 0.03 },
];

const PEROXISOME_GRANULES: [number, number, number][] = [
  [0.11, 0.06, 0.04],
  [-0.1, -0.07, 0.06],
  [0.04, -0.11, -0.05],
  [-0.07, 0.09, -0.07],
];

const VACUOLE_BUBBLES: [number, number, number][] = [
  [0.25, 0.18, 0.2],
  [-0.3, -0.12, 0.25],
  [0.12, -0.28, -0.18],
  [-0.18, 0.26, -0.22],
];

export function LysosomeMesh() {
  const enzymesRef = useRef<THREE.InstancedMesh>(null);
  const geos = useLysosomeGeometries();

  useLayoutEffect(() => {
    if (!enzymesRef.current) return;
    const dummy = new THREE.Object3D();
    LYSOSOME_ENZYMES.forEach((e, idx) => {
      dummy.position.set(e.pos[0], e.pos[1], e.pos[2]);
      dummy.scale.setScalar(e.r);
      dummy.updateMatrix();
      enzymesRef.current!.setMatrixAt(idx, dummy.matrix);
    });
    enzymesRef.current.instanceMatrix.needsUpdate = true;
  }, []);

  return (
    <group>
      <mesh geometry={geos.outerSphere} castShadow>
        <meshStandardMaterial
          color="#ec4899"
          emissive="#db2777"
          emissiveIntensity={0.28}
          roughness={0.18}
          transparent
          opacity={0.62}
          depthWrite={false}
        />
      </mesh>
      <mesh geometry={geos.innerSphere} raycast={NO_RAYCAST}>
        <meshStandardMaterial
          color="#f472b6"
          transparent
          opacity={0.28}
          depthWrite={false}
        />
      </mesh>
      <instancedMesh
        ref={enzymesRef}
        args={[geos.enzymeSphere, undefined, LYSOSOME_ENZYMES.length]}
        raycast={NO_RAYCAST}
      >
        <meshStandardMaterial
          color="#fce7f3"
          emissive="#f472b6"
          emissiveIntensity={0.55}
          roughness={0.25}
        />
      </instancedMesh>
    </group>
  );
}

export function PeroxisomeMesh() {
  const granulesRef = useRef<THREE.InstancedMesh>(null);
  const geos = usePeroxisomeGeometries();

  useLayoutEffect(() => {
    if (!granulesRef.current) return;
    const dummy = new THREE.Object3D();
    PEROXISOME_GRANULES.forEach((pos, idx) => {
      dummy.position.set(pos[0], pos[1], pos[2]);
      dummy.updateMatrix();
      granulesRef.current!.setMatrixAt(idx, dummy.matrix);
    });
    granulesRef.current.instanceMatrix.needsUpdate = true;
  }, []);

  return (
    <group>
      <mesh geometry={geos.outerSphere} castShadow>
        <meshStandardMaterial
          color="#a855f7"
          emissive="#9333ea"
          emissiveIntensity={0.28}
          roughness={0.18}
          transparent
          opacity={0.58}
          depthWrite={false}
        />
      </mesh>
      <mesh
        geometry={geos.coreOctahedron}
        rotation={[0.5, 0.6, 0.2]}
        raycast={NO_RAYCAST}
      >
        <meshStandardMaterial
          color="#f3e8ff"
          emissive="#c084fc"
          emissiveIntensity={0.52}
          roughness={0.15}
          metalness={0.15}
        />
      </mesh>
      <instancedMesh
        ref={granulesRef}
        args={[geos.granuleSphere, undefined, PEROXISOME_GRANULES.length]}
        raycast={NO_RAYCAST}
      >
        <meshStandardMaterial color="#e9d5ff" emissive="#a855f7" emissiveIntensity={0.5} />
      </instancedMesh>
    </group>
  );
}

export function VacuoleMesh({ large = false }: { large?: boolean }) {
  const bubblesRef = useRef<THREE.InstancedMesh>(null);
  const scale: [number, number, number] = large ? [1.45, 1.05, 1.15] : [0.34, 0.3, 0.32];

  useLayoutEffect(() => {
    if (!bubblesRef.current) return;
    const dummy = new THREE.Object3D();
    VACUOLE_BUBBLES.forEach((pos, idx) => {
      dummy.position.set(pos[0], pos[1], pos[2]);
      dummy.updateMatrix();
      bubblesRef.current!.setMatrixAt(idx, dummy.matrix);
    });
    bubblesRef.current.instanceMatrix.needsUpdate = true;
  }, []);

  return (
    <group scale={scale}>
      <mesh castShadow>
        <sphereGeometry args={[1, 32, 24]} />
        <meshPhysicalMaterial
          color="#22d3ee"
          emissive="#0891b2"
          emissiveIntensity={0.22}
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
      <mesh raycast={NO_RAYCAST}>
        <sphereGeometry args={[0.92, 22, 16]} />
        <meshStandardMaterial
          color="#a5f3fc"
          transparent
          opacity={0.14}
          depthWrite={false}
        />
      </mesh>
      <instancedMesh
        ref={bubblesRef}
        args={[undefined, undefined, VACUOLE_BUBBLES.length]}
        raycast={NO_RAYCAST}
      >
        <sphereGeometry args={[0.065, 10, 10]} />
        <meshStandardMaterial color="#ecfeff" transparent opacity={0.45} roughness={0.1} />
      </instancedMesh>
    </group>
  );
}

export function RibosomesMesh({ positions }: { positions: [number, number, number][] }) {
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
        <sphereGeometry args={[0.056, 10, 10]} />
        <meshStandardMaterial
          color="#fb7185"
          emissive="#f43f5e"
          emissiveIntensity={0.35}
          roughness={0.26}
        />
      </instancedMesh>
      <instancedMesh
        ref={smallRef}
        args={[undefined, undefined, positions.length]}
        raycast={NO_RAYCAST}
      >
        <sphereGeometry args={[0.05, 8, 8]} />
        <meshStandardMaterial
          color="#fecdd3"
          emissive="#fb7185"
          emissiveIntensity={0.28}
          roughness={0.3}
        />
      </instancedMesh>
    </group>
  );
}

export function NucleoidMesh() {
  return (
    <group>
      {/* Low-poly bounding hit-proxy (140 triangles instead of 2,400!) */}
      <mesh scale={[1.05, 0.88, 0.88]} userData={{ hitProxy: true }}>
        <sphereGeometry args={[0.72, 10, 8]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} colorWrite={false} />
      </mesh>
      <mesh rotation={[0.3, 0.4, 0.1]} castShadow raycast={NO_RAYCAST}>
        <torusKnotGeometry args={[0.62, 0.058, 100, 12, 3, 5]} />
        <meshStandardMaterial
          color="#f59e0b"
          emissive="#d97706"
          emissiveIntensity={0.34}
          roughness={0.24}
          metalness={0.08}
        />
      </mesh>
      <mesh rotation={[-0.4, 0.9, 0.3]} raycast={NO_RAYCAST}>
        <torusKnotGeometry args={[0.56, 0.028, 84, 10, 2, 7]} />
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

export function PlasmidsMesh() {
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
            <torusGeometry args={[0.14, 0.024, 10, 24]} />
            <meshStandardMaterial
              color="#fb923c"
              emissive="#ea580c"
              emissiveIntensity={0.42}
              roughness={0.22}
            />
          </mesh>
          <mesh rotation={[0.18, 0.18, 0]} raycast={NO_RAYCAST}>
            <torusGeometry args={[0.115, 0.012, 8, 20]} />
            <meshStandardMaterial color="#ffedd5" emissive="#fb923c" emissiveIntensity={0.5} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function FlagellumMesh() {
  const rotorRef = useRef<THREE.Group>(null);

  const tubeGeo = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 32; i++) {
      const t = i / 32;
      const x = 0.18 + t * 2.85;
      const y = Math.sin(t * Math.PI * 3.8) * 0.28 * Math.min(1, t * 2.2);
      const z = Math.cos(t * Math.PI * 3.8) * 0.22 * Math.min(1, t * 2.2);
      pts.push(new THREE.Vector3(x, y, z));
    }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 64, 0.042, 10, false);
  }, []);

  useEffect(() => {
    return () => {
      tubeGeo.dispose();
    };
  }, [tubeGeo]);

  useFrame((state) => {
    if (!rotorRef.current) return;
    rotorRef.current.rotation.x = state.clock.elapsedTime * 1.45;
  });

  return (
    <group>
      {/* Static low-poly capsule hit-proxy along the spinning flagellum (96 triangles instead of 1,280!) */}
      <mesh
        position={[1.55, 0, 0]}
        rotation={[0, 0, Math.PI / 2]}
        userData={{ hitProxy: true }}
      >
        <capsuleGeometry args={[0.3, 2.65, 4, 8]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} colorWrite={false} />
      </mesh>
      <mesh position={[0, 0, 0]} rotation={[0, Math.PI / 2, 0]} raycast={NO_RAYCAST}>
        <torusGeometry args={[0.13, 0.032, 10, 20]} />
        <meshStandardMaterial
          color="#6ee7b7"
          emissive="#10b981"
          emissiveIntensity={0.35}
          roughness={0.25}
        />
      </mesh>
      <mesh position={[0.1, 0, 0]} rotation={[0, Math.PI / 2, 0]} raycast={NO_RAYCAST}>
        <torusGeometry args={[0.1, 0.026, 10, 20]} />
        <meshStandardMaterial color="#a7f3d0" roughness={0.25} />
      </mesh>

      <group ref={rotorRef}>
        <mesh geometry={tubeGeo} raycast={NO_RAYCAST}>
          <meshStandardMaterial
            color="#34d399"
            emissive="#10b981"
            emissiveIntensity={0.34}
            roughness={0.22}
          />
        </mesh>
      </group>
    </group>
  );
}
