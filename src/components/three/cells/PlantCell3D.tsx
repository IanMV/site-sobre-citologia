import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { OrganelleWrapper } from '@/components/three/OrganelleWrapper';
import { NucleusMesh } from '@/components/three/organelles/NucleusMesh';
import { MitochondriaMesh } from '@/components/three/organelles/MitochondriaMesh';
import { RoughERMesh, SmoothERMesh } from '@/components/three/organelles/ERMesh';
import { GolgiMesh } from '@/components/three/organelles/GolgiMesh';
import { ChloroplastMesh } from '@/components/three/organelles/ChloroplastMesh';
import {
  PeroxisomeMesh,
  RibosomesMesh,
  VacuoleMesh,
} from '@/components/three/organelles/OrganelleShapes';
import { useCellStore } from '@/store/useCellStore';

const RIBOSOME_POSITIONS: [number, number, number][] = [
  [-1.4, 1.1, 1.1],
  [-0.6, 0.9, 1.4],
  [-1.9, -0.3, 1.2],
  [0.4, -1.1, 1.5],
  [1.3, 0.8, 1.2],
  [-0.9, -1.2, 0.6],
  [-2.0, 0.6, -0.4],
  [0.2, 1.2, -1.3],
  [-1.1, -0.9, -1.3],
  [1.6, -0.3, -1.2],
  [-0.3, 0.2, 1.75],
  [1.9, 0.5, 0.5],
];

export function PlantCell3D() {
  const cutawayMode = useCellStore((s) => s.cutawayMode);

  const shellGeos = useMemo(
    () => ({
      cutawayWall: new THREE.CylinderGeometry(3.15, 3.15, 2.15, 6, 1, true),
      fullWall: new THREE.CylinderGeometry(3.15, 3.15, 3.2, 6, 1, false),
      cutawayMembrane: new THREE.CylinderGeometry(2.92, 2.92, 2.02, 6, 1, true),
      fullMembrane: new THREE.CylinderGeometry(2.92, 2.92, 3.0, 6, 1, false),
    }),
    [],
  );

  useEffect(() => {
    return () => {
      shellGeos.cutawayWall.dispose();
      shellGeos.fullWall.dispose();
      shellGeos.cutawayMembrane.dispose();
      shellGeos.fullMembrane.dispose();
    };
  }, [shellGeos]);

  return (
    <group>
      {/* Rigid Hexagonal Cell Wall (cutaway open-top prism or full translucent) */}
      <OrganelleWrapper id="parede-celular" disableHoverScale>
        <group>
          {/* Outer hexagonal wall shell */}
          <mesh
            geometry={cutawayMode ? shellGeos.cutawayWall : shellGeos.fullWall}
            position={[0, cutawayMode ? -0.45 : 0, 0]}
            receiveShadow
          >
            <meshPhysicalMaterial
              color="#059669"
              emissive="#047857"
              emissiveIntensity={0.18}
              roughness={0.32}
              clearcoat={0.4}
              transparent
              opacity={cutawayMode ? 0.62 : 0.24}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
          {/* Hexagonal double-wall cutaway top rim (2.jpg isometric section feel) */}
          <mesh
            visible={cutawayMode}
            position={[0, 0.62, 0]}
            rotation={[Math.PI / 2, 0, Math.PI / 6]}
            raycast={() => null}
          >
            <torusGeometry args={[3.04, 0.085, 8, 6]} />
            <meshStandardMaterial
              color="#34d399"
              emissive="#059669"
              emissiveIntensity={0.3}
              roughness={0.26}
            />
          </mesh>
          <mesh
            visible={cutawayMode}
            position={[0, -1.52, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
            raycast={() => null}
          >
            <circleGeometry args={[3.15, 6]} />
            <meshStandardMaterial
              color="#064e3b"
              emissive="#047857"
              emissiveIntensity={0.14}
              roughness={0.42}
              transparent
              opacity={0.72}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      </OrganelleWrapper>

      {/* Inner Plasma Membrane lining the wall */}
      <OrganelleWrapper id="membrana-plasmatica" disableHoverScale>
        <mesh
          geometry={cutawayMode ? shellGeos.cutawayMembrane : shellGeos.fullMembrane}
          position={[0, cutawayMode ? -0.42 : 0, 0]}
        >
          <meshStandardMaterial
            color="#38bdf8"
            emissive="#0284c7"
            emissiveIntensity={0.12}
            roughness={0.2}
            transparent
            opacity={0.24}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      </OrganelleWrapper>

      {/* Cytoplasm Base */}
      <OrganelleWrapper id="citoplasma" disableHoverScale>
        <mesh position={[0, -1.38, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[2.86, 6]} />
          <meshStandardMaterial
            color="#0ea5e9"
            emissive="#0369a1"
            emissiveIntensity={0.08}
            transparent
            opacity={0.28}
            side={THREE.DoubleSide}
          />
        </mesh>
      </OrganelleWrapper>

      {/* Large Central Vacuole (signature plant organelle) */}
      <OrganelleWrapper id="vacuolos" position={[0.95, 0.1, -0.15]}>
        <VacuoleMesh large />
      </OrganelleWrapper>

      {/* Nucleus (pushed to the side by the central vacuole) */}
      <OrganelleWrapper id="nucleo" position={[-1.35, 0.45, -0.35]} scale={0.86}>
        <NucleusMesh />
      </OrganelleWrapper>

      {/* Rough ER */}
      <OrganelleWrapper
        id="rer"
        position={[-1.35, 0.45, -0.35]}
        rotation={[0, 1.85, 0]}
        scale={0.86}
      >
        <RoughERMesh />
      </OrganelleWrapper>

      {/* Smooth ER */}
      <OrganelleWrapper id="rel" position={[-1.85, -0.15, 0.95]} scale={0.85}>
        <SmoothERMesh />
      </OrganelleWrapper>

      {/* Chloroplasts (3 photosynthetic organelles sharing 1 geometry set) */}
      <OrganelleWrapper
        id="cloroplasto"
        position={[1.55, -0.65, 1.1]}
        rotation={[0.2, -0.45, 0.15]}
      >
        <ChloroplastMesh />
      </OrganelleWrapper>
      <OrganelleWrapper
        id="cloroplasto"
        position={[-0.35, 0.85, 1.35]}
        rotation={[-0.2, 0.65, -0.1]}
        scale={0.92}
        showLabelAnchor={false}
      >
        <ChloroplastMesh />
      </OrganelleWrapper>
      <OrganelleWrapper
        id="cloroplasto"
        position={[1.95, 0.55, -1.1]}
        rotation={[0.3, 1.1, 0.2]}
        scale={0.88}
        showLabelAnchor={false}
      >
        <ChloroplastMesh />
      </OrganelleWrapper>

      {/* Mitochondria (2 instances sharing 1 geometry set) */}
      <OrganelleWrapper
        id="mitocondria"
        position={[-1.45, -0.75, 0.9]}
        rotation={[0.25, 0.4, -0.2]}
        scale={0.88}
      >
        <MitochondriaMesh />
      </OrganelleWrapper>
      <OrganelleWrapper
        id="mitocondria"
        position={[0.35, -0.95, -1.55]}
        rotation={[-0.2, -0.8, 0.1]}
        scale={0.82}
        showLabelAnchor={false}
      >
        <MitochondriaMesh />
      </OrganelleWrapper>

      {/* Golgi Apparatus */}
      <OrganelleWrapper
        id="golgi"
        position={[-0.25, -0.85, 1.45]}
        rotation={[0.3, -0.2, 0.1]}
        scale={0.85}
      >
        <GolgiMesh />
      </OrganelleWrapper>

      {/* Peroxisomes */}
      <OrganelleWrapper id="peroxissomos" position={[0.85, 0.85, 1.25]}>
        <PeroxisomeMesh />
      </OrganelleWrapper>

      {/* Ribosomes */}
      <OrganelleWrapper id="ribossomos" disableHoverScale>
        <RibosomesMesh positions={RIBOSOME_POSITIONS} />
      </OrganelleWrapper>
    </group>
  );
}
