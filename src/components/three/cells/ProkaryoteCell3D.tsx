import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { OrganelleWrapper } from '@/components/three/OrganelleWrapper';
import {
  FlagellumMesh,
  NucleoidMesh,
  PlasmidsMesh,
  RibosomesMesh,
} from '@/components/three/organelles/OrganelleShapes';
import { useCellStore } from '@/store/useCellStore';

const NO_RAYCAST = () => null;

const RIBOSOME_POSITIONS: [number, number, number][] = [
  [-1.4, 0.3, 0.5],
  [-1.1, -0.4, 0.6],
  [-0.7, 0.6, -0.4],
  [0.8, 0.5, 0.5],
  [1.2, -0.3, 0.45],
  [1.5, 0.25, -0.3],
  [0.4, -0.65, 0.4],
  [-0.2, 0.7, 0.55],
  [0.9, -0.5, -0.5],
  [-1.5, -0.1, -0.4],
  [1.7, -0.1, 0.2],
  [-0.9, -0.55, -0.45],
  [0.2, 0.5, -0.65],
  [1.35, 0.55, 0.15],
];

function BacterialPili() {
  const piliRef = useRef<THREE.InstancedMesh>(null);
  const count = 42;

  useLayoutEffect(() => {
    if (!piliRef.current) return;
    const dummy = new THREE.Object3D();
    const up = new THREE.Vector3(0, 1, 0);
    const dir = new THREE.Vector3();

    for (let i = 0; i < count; i++) {
      const t = (i + 0.5) / count;
      const x = -1.55 + t * 3.1;
      const angle = i * 2.39996; // golden angle around cylinder
      const ny = Math.cos(angle);
      const nz = Math.sin(angle);
      const r = 1.48;

      dummy.position.set(x, ny * r, nz * r);
      dir.set(0, ny, nz).normalize();
      dummy.quaternion.setFromUnitVectors(up, dir);
      dummy.scale.set(1, 0.8 + (i % 4) * 0.15, 1);
      dummy.updateMatrix();
      piliRef.current.setMatrixAt(i, dummy.matrix);
    }
    piliRef.current.instanceMatrix.needsUpdate = true;
  }, []);

  return (
    <instancedMesh ref={piliRef} args={[undefined, undefined, count]} raycast={NO_RAYCAST}>
      <cylinderGeometry args={[0.012, 0.022, 0.32, 6]} />
      <meshStandardMaterial
        color="#fcd34d"
        emissive="#d97706"
        emissiveIntensity={0.28}
        transparent
        opacity={0.65}
      />
    </instancedMesh>
  );
}

export function ProkaryoteCell3D() {
  const cutawayMode = useCellStore((s) => s.cutawayMode);

  const shellGeos = useMemo(
    () => ({
      cutawayWall: new THREE.CylinderGeometry(
        1.35,
        1.35,
        3.4,
        36,
        1,
        false,
        Math.PI * 0.2,
        Math.PI * 1.45,
      ),
      fullWall: new THREE.CylinderGeometry(1.35, 1.35, 3.4, 36, 1, false),
      endCapSphere: new THREE.SphereGeometry(1.35, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2),
      cutawayMembrane: new THREE.CylinderGeometry(
        1.18,
        1.18,
        3.25,
        28,
        1,
        true,
        Math.PI * 0.2,
        Math.PI * 1.45,
      ),
      fullMembrane: new THREE.CylinderGeometry(1.18, 1.18, 3.25, 28, 1, true),
    }),
    [],
  );

  useEffect(() => {
    return () => {
      shellGeos.cutawayWall.dispose();
      shellGeos.fullWall.dispose();
      shellGeos.endCapSphere.dispose();
      shellGeos.cutawayMembrane.dispose();
      shellGeos.fullMembrane.dispose();
    };
  }, [shellGeos]);

  return (
    <group position={[-0.6, 0, 0]}>
      {/* Bacterial Cell Wall (Bacillus capsule in cutaway) */}
      <OrganelleWrapper id="parede-celular" disableHoverScale>
        <mesh
          geometry={cutawayMode ? shellGeos.cutawayWall : shellGeos.fullWall}
          rotation={[0, 0, Math.PI / 2]}
          receiveShadow
        >
          <meshPhysicalMaterial
            color="#d97706"
            emissive="#b45309"
            emissiveIntensity={0.18}
            roughness={0.32}
            clearcoat={0.4}
            transparent
            opacity={cutawayMode ? 0.6 : 0.26}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
        <BacterialPili />
        {/* Rounded end caps sharing 1 hemisphere geometry */}
        <mesh
          geometry={shellGeos.endCapSphere}
          position={[-1.7, 0, 0]}
          rotation={[0, 0, Math.PI / 2]}
        >
          <meshStandardMaterial
            color="#d97706"
            emissive="#b45309"
            emissiveIntensity={0.18}
            roughness={0.32}
            transparent
            opacity={cutawayMode ? 0.6 : 0.26}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
        <mesh
          geometry={shellGeos.endCapSphere}
          position={[1.7, 0, 0]}
          rotation={[0, 0, -Math.PI / 2]}
        >
          <meshStandardMaterial
            color="#d97706"
            emissive="#b45309"
            emissiveIntensity={0.18}
            roughness={0.32}
            transparent
            opacity={cutawayMode ? 0.6 : 0.26}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      </OrganelleWrapper>

      {/* Inner Plasma Membrane */}
      <OrganelleWrapper id="membrana-plasmatica" disableHoverScale>
        <mesh
          geometry={cutawayMode ? shellGeos.cutawayMembrane : shellGeos.fullMembrane}
          rotation={[0, 0, Math.PI / 2]}
        >
          <meshStandardMaterial
            color="#38bdf8"
            emissive="#0284c7"
            emissiveIntensity={0.14}
            roughness={0.25}
            transparent
            opacity={0.28}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      </OrganelleWrapper>

      {/* Cytoplasm translucent interior */}
      <OrganelleWrapper id="citoplasma" disableHoverScale>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry
            args={[1.12, 1.12, 3.1, 24, 1, false, Math.PI * 0.35, Math.PI * 1.15]}
          />
          <meshStandardMaterial
            color="#0ea5e9"
            emissive="#0369a1"
            emissiveIntensity={0.08}
            transparent
            opacity={0.18}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      </OrganelleWrapper>

      {/* Nucleoid (Circular DNA region without nuclear envelope) */}
      <OrganelleWrapper id="nucleoide" position={[-0.2, 0.1, 0]}>
        <NucleoidMesh />
      </OrganelleWrapper>

      {/* Plasmids (extra DNA rings) */}
      <OrganelleWrapper id="plasmideos" position={[1.3, 0.25, 0.35]}>
        <PlasmidsMesh />
      </OrganelleWrapper>

      {/* Ribosomes (only organelle present in prokaryotes) */}
      <OrganelleWrapper id="ribossomos" disableHoverScale>
        <RibosomesMesh positions={RIBOSOME_POSITIONS} />
      </OrganelleWrapper>

      {/* Bacterial Flagellum */}
      <OrganelleWrapper id="flagelo" position={[3.0, 0, 0]} disableHoverScale>
        <FlagellumMesh />
      </OrganelleWrapper>
    </group>
  );
}
