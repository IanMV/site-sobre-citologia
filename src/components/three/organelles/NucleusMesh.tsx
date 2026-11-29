import { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';

const NO_RAYCAST = () => null;

export function NucleusMesh() {
  const poreRingsRef = useRef<THREE.InstancedMesh>(null);
  const poreCentersRef = useRef<THREE.InstancedMesh>(null);

  const pores = useMemo(() => {
    const items: { pos: THREE.Vector3; quat: THREE.Quaternion }[] = [];
    const count = 28;
    const up = new THREE.Vector3(0, 0, 1);

    for (let i = 0; i < count; i++) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const x = Math.sin(phi) * Math.cos(theta);
      const y = Math.cos(phi);
      const z = Math.sin(phi) * Math.sin(theta);

      if (x > -0.05 && y > -0.05 && z > -0.05) continue;

      const normal = new THREE.Vector3(x, y, z).normalize();
      const quat = new THREE.Quaternion().setFromUnitVectors(up, normal);
      items.push({
        pos: new THREE.Vector3(x * 0.935, y * 0.935, z * 0.935),
        quat,
      });
    }
    return items;
  }, []);

  useLayoutEffect(() => {
    if (!poreRingsRef.current || !poreCentersRef.current) return;
    const dummy = new THREE.Object3D();
    const offset = new THREE.Vector3();

    pores.forEach((pore, idx) => {
      dummy.position.copy(pore.pos);
      dummy.quaternion.copy(pore.quat);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      poreRingsRef.current!.setMatrixAt(idx, dummy.matrix);

      offset.set(0, 0, -0.005).applyQuaternion(pore.quat).add(pore.pos);
      dummy.position.copy(offset);
      dummy.updateMatrix();
      poreCentersRef.current!.setMatrixAt(idx, dummy.matrix);
    });

    poreRingsRef.current.instanceMatrix.needsUpdate = true;
    poreCentersRef.current.instanceMatrix.needsUpdate = true;
  }, [pores]);

  return (
    <group>
      {/* Outer Nuclear Membrane (captures click/hover raycasts cleanly) */}
      <mesh castShadow receiveShadow>
        <sphereGeometry args={[0.93, 40, 32, Math.PI * 0.5, Math.PI * 1.5, 0, Math.PI]} />
        <meshStandardMaterial
          color="#2563eb"
          emissive="#1e3a8a"
          emissiveIntensity={0.25}
          roughness={0.22}
          metalness={0.08}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Inner Nuclear Lamina Shell */}
      <mesh raycast={NO_RAYCAST}>
        <sphereGeometry args={[0.86, 32, 24, Math.PI * 0.5, Math.PI * 1.5, 0, Math.PI]} />
        <meshStandardMaterial
          color="#60a5fa"
          emissive="#1d4ed8"
          emissiveIntensity={0.18}
          roughness={0.35}
          transparent
          opacity={0.72}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Nucleoplasm translucent volume (also catches clicks inside cutaway quadrant) */}
      <mesh>
        <sphereGeometry args={[0.83, 24, 20]} />
        <meshStandardMaterial
          color="#99ccff"
          transparent
          opacity={0.18}
          roughness={0.3}
          depthWrite={false}
        />
      </mesh>

      {/* Dense Nucleolus Core with Fibrillar Sub-centers */}
      <group position={[0.04, 0.04, 0.04]}>
        <mesh raycast={NO_RAYCAST}>
          <sphereGeometry args={[0.31, 24, 20]} />
          <meshStandardMaterial
            color="#e0f2fe"
            emissive="#6699ff"
            emissiveIntensity={0.52}
            roughness={0.22}
          />
        </mesh>
        <mesh position={[0.11, 0.08, 0.14]} raycast={NO_RAYCAST}>
          <sphereGeometry args={[0.11, 14, 12]} />
          <meshStandardMaterial
            color="#ffffff"
            emissive="#93c5fd"
            emissiveIntensity={0.7}
            roughness={0.25}
          />
        </mesh>
        <mesh position={[-0.12, -0.09, 0.12]} raycast={NO_RAYCAST}>
          <sphereGeometry args={[0.09, 14, 12]} />
          <meshStandardMaterial
            color="#bfdbfe"
            emissive="#3b82f6"
            emissiveIntensity={0.6}
            roughness={0.3}
          />
        </mesh>
      </group>

      {/* Intertwined Chromatin / DNA Filaments */}
      <mesh rotation={[0.4, 0.8, 0.2]} raycast={NO_RAYCAST}>
        <torusKnotGeometry args={[0.53, 0.028, 84, 10, 2, 3]} />
        <meshStandardMaterial
          color="#dbeafe"
          emissive="#6699ff"
          emissiveIntensity={0.35}
          roughness={0.32}
        />
      </mesh>
      <mesh rotation={[-0.6, 0.3, 0.9]} raycast={NO_RAYCAST}>
        <torusKnotGeometry args={[0.62, 0.018, 72, 8, 3, 5]} />
        <meshStandardMaterial
          color="#93c5fd"
          emissive="#2563eb"
          emissiveIntensity={0.3}
          roughness={0.4}
          transparent
          opacity={0.75}
        />
      </mesh>

      {/* Instanced Nuclear Pore Complexes (44 meshes -> 2 draw calls!) */}
      <instancedMesh
        ref={poreRingsRef}
        args={[undefined, undefined, pores.length]}
        raycast={NO_RAYCAST}
      >
        <torusGeometry args={[0.052, 0.016, 8, 12]} />
        <meshStandardMaterial
          color="#bfdbfe"
          emissive="#3b82f6"
          emissiveIntensity={0.3}
          roughness={0.25}
        />
      </instancedMesh>
      <instancedMesh
        ref={poreCentersRef}
        args={[undefined, undefined, pores.length]}
        raycast={NO_RAYCAST}
      >
        <circleGeometry args={[0.036, 10]} />
        <meshBasicMaterial color="#0b132b" />
      </instancedMesh>
    </group>
  );
}
