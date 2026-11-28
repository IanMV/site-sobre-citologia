import { useMemo } from 'react';
import * as THREE from 'three';
import { OrganelleWrapper } from '@/components/three/OrganelleWrapper';
import {
  FlagellumMesh,
  NucleoidMesh,
  PlasmidsMesh,
  RibosomesMesh,
} from '@/components/three/organelles/OrganelleShapes';
import { useCellStore } from '@/store/useCellStore';

export function ProkaryoteCell3D() {
  const selected = useCellStore((s) => s.selectedOrganelle);
  const hovered = useCellStore((s) => s.hoveredOrganelle);
  const cutawayMode = useCellStore((s) => s.cutawayMode);

  const isHighlighted = (id: string) => selected === id || hovered === id;

  const ribosomePositions = useMemo<[number, number, number][]>(
    () => [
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
    ],
    [],
  );

  return (
    <group position={[-0.6, 0, 0]}>
      {/* Bacterial Cell Wall (Bacillus capsule in cutaway) */}
      <OrganelleWrapper
        id="parede-celular"
        disableHoverScale
        labelOffset={[0, -1.65, 0]}
      >
        <mesh rotation={[0, 0, Math.PI / 2]} receiveShadow>
          <cylinderGeometry
            args={[
              1.35,
              1.35,
              3.4,
              36,
              1,
              false,
              cutawayMode ? Math.PI * 0.2 : 0,
              cutawayMode ? Math.PI * 1.45 : Math.PI * 2,
            ]}
          />
          <meshPhysicalMaterial
            color="#d97706"
            emissive="#b45309"
            emissiveIntensity={isHighlighted('parede-celular') ? 0.5 : 0.16}
            roughness={0.42}
            transparent
            opacity={cutawayMode ? 0.62 : 0.28}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
        {/* Rounded end caps */}
        <mesh position={[-1.7, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <sphereGeometry args={[1.35, 28, 20, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshPhysicalMaterial
            color="#d97706"
            emissive="#b45309"
            emissiveIntensity={isHighlighted('parede-celular') ? 0.5 : 0.16}
            roughness={0.42}
            transparent
            opacity={cutawayMode ? 0.62 : 0.28}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
        <mesh position={[1.7, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
          <sphereGeometry args={[1.35, 28, 20, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshPhysicalMaterial
            color="#d97706"
            emissive="#b45309"
            emissiveIntensity={isHighlighted('parede-celular') ? 0.5 : 0.16}
            roughness={0.42}
            transparent
            opacity={cutawayMode ? 0.62 : 0.28}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      </OrganelleWrapper>

      {/* Inner Plasma Membrane */}
      <OrganelleWrapper
        id="membrana-plasmatica"
        disableHoverScale
        labelOffset={[-1.8, -1.35, 0.8]}
      >
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry
            args={[
              1.18,
              1.18,
              3.25,
              32,
              1,
              true,
              cutawayMode ? Math.PI * 0.2 : 0,
              cutawayMode ? Math.PI * 1.45 : Math.PI * 2,
            ]}
          />
          <meshPhysicalMaterial
            color="#38bdf8"
            emissive="#0284c7"
            emissiveIntensity={isHighlighted('membrana-plasmatica') ? 0.45 : 0.14}
            roughness={0.25}
            transparent
            opacity={0.28}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      </OrganelleWrapper>

      {/* Cytoplasm translucent interior */}
      <OrganelleWrapper id="citoplasma" disableHoverScale labelOffset={[-0.2, -1.1, 1.1]}>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry
            args={[1.12, 1.12, 3.1, 24, 1, false, Math.PI * 0.35, Math.PI * 1.15]}
          />
          <meshStandardMaterial
            color="#0ea5e9"
            emissive="#0369a1"
            emissiveIntensity={isHighlighted('citoplasma') ? 0.35 : 0.08}
            transparent
            opacity={0.18}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      </OrganelleWrapper>

      {/* Nucleoid (Circular DNA region without nuclear envelope) */}
      <OrganelleWrapper
        id="nucleoide"
        position={[-0.2, 0.1, 0]}
        labelOffset={[0, 0.95, 0]}
      >
        <NucleoidMesh highlighted={isHighlighted('nucleoide')} />
      </OrganelleWrapper>

      {/* Plasmids (extra DNA rings) */}
      <OrganelleWrapper
        id="plasmideos"
        position={[1.3, 0.25, 0.35]}
        labelOffset={[0, 0.55, 0]}
      >
        <PlasmidsMesh highlighted={isHighlighted('plasmideos')} />
      </OrganelleWrapper>

      {/* Ribosomes (only organelle present in prokaryotes) */}
      <OrganelleWrapper id="ribossomos" disableHoverScale labelOffset={[0.8, 0.8, 0.5]}>
        <RibosomesMesh
          highlighted={isHighlighted('ribossomos')}
          positions={ribosomePositions}
        />
      </OrganelleWrapper>

      {/* Bacterial Flagellum */}
      <OrganelleWrapper
        id="flagelo"
        position={[3.0, 0, 0]}
        labelOffset={[1.2, 0.55, 0]}
        disableHoverScale
      >
        <FlagellumMesh highlighted={isHighlighted('flagelo')} />
      </OrganelleWrapper>
    </group>
  );
}
