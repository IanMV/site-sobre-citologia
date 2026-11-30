import { useLayoutEffect, useRef } from 'react';
import * as THREE from 'three';
import { useMitochondriaGeometries } from '@/components/three/organelles/sharedGeometries';

const NO_RAYCAST = () => null;

export function MitochondriaMesh() {
  const atpRef = useRef<THREE.InstancedMesh>(null);
  const geos = useMitochondriaGeometries();

  useLayoutEffect(() => {
    if (!atpRef.current) return;
    const dummy = new THREE.Object3D();
    geos.atpGranules.forEach((pos, idx) => {
      dummy.position.set(pos[0], pos[1], pos[2]);
      dummy.updateMatrix();
      atpRef.current!.setMatrixAt(idx, dummy.matrix);
    });
    atpRef.current.instanceMatrix.needsUpdate = true;
  }, [geos.atpGranules]);

  return (
    <group>
      {/* Outer Smooth Rounded Membrane (captures raycasts cleanly) */}
      <mesh geometry={geos.outerCapsule} rotation={[0, 0, Math.PI / 2]} castShadow>
        <meshPhysicalMaterial
          color="#ea580c"
          emissive="#c2410c"
          emissiveIntensity={0.25}
          roughness={0.2}
          clearcoat={0.45}
          clearcoatRoughness={0.2}
          transparent
          opacity={0.56}
          depthWrite={false}
        />
      </mesh>

      {/* Inner Membrane Lining */}
      <mesh
        geometry={geos.innerCapsule}
        rotation={[0, 0, Math.PI / 2]}
        raycast={NO_RAYCAST}
      >
        <meshStandardMaterial
          color="#fb923c"
          emissive="#ea580c"
          emissiveIntensity={0.18}
          roughness={0.32}
          transparent
          opacity={0.34}
          depthWrite={false}
        />
      </mesh>

      {/* Mitochondrial Matrix Core Glow */}
      <mesh
        geometry={geos.coreCapsule}
        rotation={[0, 0, Math.PI / 2]}
        raycast={NO_RAYCAST}
      >
        <meshStandardMaterial
          color="#fed7aa"
          transparent
          opacity={0.24}
          roughness={0.45}
          depthWrite={false}
        />
      </mesh>

      {/* Serpentine Cristae Folds */}
      <mesh geometry={geos.cristaeTube} raycast={NO_RAYCAST}>
        <meshStandardMaterial
          color="#ffedd5"
          emissive="#f97316"
          emissiveIntensity={0.48}
          roughness={0.24}
        />
      </mesh>

      {/* Instanced ATP Synthase Particles (15 meshes -> 1 draw call!) */}
      <instancedMesh
        ref={atpRef}
        args={[geos.atpSphere, undefined, geos.atpGranules.length]}
        raycast={NO_RAYCAST}
      >
        <meshStandardMaterial
          color="#fef08a"
          emissive="#facc15"
          emissiveIntensity={0.85}
        />
      </instancedMesh>

      {/* Circular Mitochondrial DNA (mtDNA) Ring */}
      <mesh
        geometry={geos.mtDnaTorus}
        position={[0.12, 0, 0.08]}
        rotation={[0.5, 0.3, 0.2]}
        raycast={NO_RAYCAST}
      >
        <meshStandardMaterial
          color="#ffffff"
          emissive="#fdba74"
          emissiveIntensity={0.8}
        />
      </mesh>
    </group>
  );
}
