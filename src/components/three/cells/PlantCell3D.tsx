import { useMemo } from 'react';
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

export function PlantCell3D() {
  const selected = useCellStore((s) => s.selectedOrganelle);
  const hovered = useCellStore((s) => s.hoveredOrganelle);
  const cutawayMode = useCellStore((s) => s.cutawayMode);

  const isHighlighted = (id: string) => selected === id || hovered === id;

  const ribosomePositions = useMemo<[number, number, number][]>(
    () => [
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
    ],
    [],
  );

  return (
    <group>
      {/* Rigid Hexagonal Cell Wall (cutaway open-top prism or full translucent) */}
      <OrganelleWrapper
        id="parede-celular"
        disableHoverScale
        labelOffset={[0, -2.35, 0]}
      >
        <group>
          {/* Outer hexagonal wall shell */}
          <mesh position={[0, cutawayMode ? -0.45 : 0, 0]} receiveShadow>
            <cylinderGeometry
              args={[
                3.15,
                3.15,
                cutawayMode ? 2.15 : 3.2,
                6,
                1,
                cutawayMode,
              ]}
            />
            <meshPhysicalMaterial
              color="#059669"
              emissive="#047857"
              emissiveIntensity={isHighlighted('parede-celular') ? 0.52 : 0.18}
              roughness={0.32}
              clearcoat={0.4}
              transparent
              opacity={cutawayMode ? 0.62 : 0.24}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
          {/* Hexagonal double-wall cutaway top rim (2.jpg isometric section feel) */}
          {cutawayMode && (
            <>
              <mesh position={[0, 0.62, 0]} rotation={[Math.PI / 2, 0, Math.PI / 6]}>
                <torusGeometry args={[3.04, 0.085, 10, 6]} />
                <meshPhysicalMaterial
                  color="#34d399"
                  emissive="#059669"
                  emissiveIntensity={isHighlighted('parede-celular') ? 0.7 : 0.3}
                  roughness={0.26}
                  clearcoat={0.5}
                />
              </mesh>
              <mesh position={[0, -1.52, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <circleGeometry args={[3.15, 6]} />
                <meshPhysicalMaterial
                  color="#064e3b"
                  emissive="#047857"
                  emissiveIntensity={isHighlighted('parede-celular') ? 0.45 : 0.14}
                  roughness={0.42}
                  transparent
                  opacity={0.72}
                  side={THREE.DoubleSide}
                />
              </mesh>
            </>
          )}
        </group>
      </OrganelleWrapper>

      {/* Inner Plasma Membrane lining the wall */}
      <OrganelleWrapper
        id="membrana-plasmatica"
        disableHoverScale
        labelOffset={[-2.4, -1.35, 1.6]}
      >
        <mesh position={[0, cutawayMode ? -0.42 : 0, 0]}>
          <cylinderGeometry
            args={[2.92, 2.92, cutawayMode ? 2.02 : 3.0, 6, 1, cutawayMode]}
          />
          <meshPhysicalMaterial
            color="#38bdf8"
            emissive="#0284c7"
            emissiveIntensity={isHighlighted('membrana-plasmatica') ? 0.45 : 0.12}
            roughness={0.2}
            transparent
            opacity={0.24}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      </OrganelleWrapper>

      {/* Cytoplasm Base */}
      <OrganelleWrapper id="citoplasma" disableHoverScale labelOffset={[0, -1.35, 2.1]}>
        <mesh position={[0, -1.38, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[2.86, 6]} />
          <meshStandardMaterial
            color="#0ea5e9"
            emissive="#0369a1"
            emissiveIntensity={isHighlighted('citoplasma') ? 0.4 : 0.08}
            transparent
            opacity={0.28}
            side={THREE.DoubleSide}
          />
        </mesh>
      </OrganelleWrapper>

      {/* Large Central Vacuole (signature plant organelle) */}
      <OrganelleWrapper
        id="vacuolos"
        position={[0.95, 0.1, -0.15]}
        labelOffset={[0, 1.25, 0]}
      >
        <VacuoleMesh highlighted={isHighlighted('vacuolos')} large />
      </OrganelleWrapper>

      {/* Nucleus (pushed to the side by the central vacuole) */}
      <OrganelleWrapper
        id="nucleo"
        position={[-1.35, 0.45, -0.35]}
        scale={0.86}
        labelOffset={[0, 1.05, 0]}
      >
        <NucleusMesh highlighted={isHighlighted('nucleo')} />
      </OrganelleWrapper>

      {/* Rough ER */}
      <OrganelleWrapper
        id="rer"
        position={[-1.35, 0.45, -0.35]}
        rotation={[0, 1.85, 0]}
        scale={0.86}
        labelOffset={[-0.9, 0.7, 0.8]}
      >
        <RoughERMesh highlighted={isHighlighted('rer')} />
      </OrganelleWrapper>

      {/* Smooth ER */}
      <OrganelleWrapper
        id="rel"
        position={[-1.85, -0.15, 0.95]}
        scale={0.85}
        labelOffset={[0, 0.5, 0]}
      >
        <SmoothERMesh highlighted={isHighlighted('rel')} />
      </OrganelleWrapper>

      {/* Chloroplasts (3 photosynthetic organelles) */}
      <OrganelleWrapper
        id="cloroplasto"
        position={[1.55, -0.65, 1.1]}
        rotation={[0.2, -0.45, 0.15]}
        labelOffset={[0, 0.45, 0]}
      >
        <ChloroplastMesh highlighted={isHighlighted('cloroplasto')} />
      </OrganelleWrapper>
      <OrganelleWrapper
        id="cloroplasto"
        position={[-0.35, 0.85, 1.35]}
        rotation={[-0.2, 0.65, -0.1]}
        scale={0.92}
        showLabelAnchor={false}
      >
        <ChloroplastMesh highlighted={isHighlighted('cloroplasto')} />
      </OrganelleWrapper>
      <OrganelleWrapper
        id="cloroplasto"
        position={[1.95, 0.55, -1.1]}
        rotation={[0.3, 1.1, 0.2]}
        scale={0.88}
        showLabelAnchor={false}
      >
        <ChloroplastMesh highlighted={isHighlighted('cloroplasto')} />
      </OrganelleWrapper>

      {/* Mitochondria (2 instances) */}
      <OrganelleWrapper
        id="mitocondria"
        position={[-1.45, -0.75, 0.9]}
        rotation={[0.25, 0.4, -0.2]}
        scale={0.88}
        labelOffset={[0, 0.45, 0]}
      >
        <MitochondriaMesh highlighted={isHighlighted('mitocondria')} />
      </OrganelleWrapper>
      <OrganelleWrapper
        id="mitocondria"
        position={[0.35, -0.95, -1.55]}
        rotation={[-0.2, -0.8, 0.1]}
        scale={0.82}
        showLabelAnchor={false}
      >
        <MitochondriaMesh highlighted={isHighlighted('mitocondria')} />
      </OrganelleWrapper>

      {/* Golgi Apparatus */}
      <OrganelleWrapper
        id="golgi"
        position={[-0.25, -0.85, 1.45]}
        rotation={[0.3, -0.2, 0.1]}
        scale={0.85}
        labelOffset={[0, 0.5, 0]}
      >
        <GolgiMesh highlighted={isHighlighted('golgi')} />
      </OrganelleWrapper>

      {/* Peroxisomes */}
      <OrganelleWrapper
        id="peroxissomos"
        position={[0.85, 0.85, 1.25]}
        labelOffset={[0, 0.36, 0]}
      >
        <PeroxisomeMesh highlighted={isHighlighted('peroxissomos')} />
      </OrganelleWrapper>

      {/* Ribosomes */}
      <OrganelleWrapper id="ribossomos" disableHoverScale labelOffset={[-0.6, 1.05, 1.4]}>
        <RibosomesMesh
          highlighted={isHighlighted('ribossomos')}
          positions={ribosomePositions}
        />
      </OrganelleWrapper>
    </group>
  );
}
