import { useLayoutEffect, useRef } from 'react';
import * as THREE from 'three';
import {
  CHLOROPLAST_GRANA_STACKS,
  useChloroplastGeometries,
} from '@/components/three/organelles/sharedGeometries';

const NO_RAYCAST = () => null;

const TOTAL_DISCS = CHLOROPLAST_GRANA_STACKS.reduce((sum, s) => sum + s.discs, 0);

export function ChloroplastMesh() {
  const discsRef = useRef<THREE.InstancedMesh>(null);
  const geos = useChloroplastGeometries();

  useLayoutEffect(() => {
    if (!discsRef.current) return;
    const dummy = new THREE.Object3D();
    let idx = 0;
    for (const stack of CHLOROPLAST_GRANA_STACKS) {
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
      <mesh geometry={geos.outerSphere} scale={[1.4, 0.74, 0.9]} castShadow>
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
      <mesh geometry={geos.innerSphere} scale={[1.31, 0.67, 0.82]} raycast={NO_RAYCAST}>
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
        args={[geos.discCylinder, undefined, TOTAL_DISCS]}
        raycast={NO_RAYCAST}
      >
        <meshStandardMaterial
          color="#22c55e"
          emissive="#16a34a"
          emissiveIntensity={0.35}
          roughness={0.26}
        />
      </instancedMesh>

      {/* Connecting Stroma Lamellae */}
      {geos.lamellae.map((geo, idx) => (
        <mesh key={idx} geometry={geo} raycast={NO_RAYCAST}>
          <meshStandardMaterial color="#86efac" emissive="#22c55e" emissiveIntensity={0.35} />
        </mesh>
      ))}

      {/* Starch Granule + Circular Chloroplast DNA */}
      <mesh
        geometry={geos.starchSphere}
        position={[-0.18, -0.06, -0.14]}
        scale={[1.3, 0.8, 1]}
        raycast={NO_RAYCAST}
      >
        <meshStandardMaterial color="#ecfccb" roughness={0.35} />
      </mesh>
      <mesh
        geometry={geos.cpDnaTorus}
        position={[0.18, 0.08, -0.12]}
        rotation={[0.4, 0.6, 0]}
        raycast={NO_RAYCAST}
      >
        <meshStandardMaterial color="#dcfce7" emissive="#86efac" emissiveIntensity={0.7} />
      </mesh>
    </group>
  );
}
