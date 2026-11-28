import { useMemo } from 'react';
import * as THREE from 'three';
import { OrganelleWrapper } from '@/components/three/OrganelleWrapper';
import { NucleusMesh } from '@/components/three/organelles/NucleusMesh';
import { MitochondriaMesh } from '@/components/three/organelles/MitochondriaMesh';
import { RoughERMesh, SmoothERMesh } from '@/components/three/organelles/ERMesh';
import { GolgiMesh } from '@/components/three/organelles/GolgiMesh';
import { CentriolesMesh } from '@/components/three/organelles/CentriolesMesh';
import {
  LysosomeMesh,
  PeroxisomeMesh,
  RibosomesMesh,
  VacuoleMesh,
} from '@/components/three/organelles/OrganelleShapes';
import { useCellStore } from '@/store/useCellStore';

export function AnimalCell3D() {
  const selected = useCellStore((s) => s.selectedOrganelle);
  const hovered = useCellStore((s) => s.hoveredOrganelle);
  const cutawayMode = useCellStore((s) => s.cutawayMode);

  const isHighlighted = (id: string) => selected === id || hovered === id;

  const ribosomePositions = useMemo<[number, number, number][]>(
    () => [
      [0.3, 0.9, 1.3],
      [-0.5, 1.1, 0.9],
      [1.2, 0.4, 1.5],
      [-1.5, 0.2, 1.3],
      [0.8, -0.9, 1.6],
      [-0.2, -1.2, 1.1],
      [1.7, -0.7, -0.4],
      [-1.8, -0.6, -0.5],
      [0.4, 1.4, -0.8],
      [-0.9, 1.2, -1.0],
      [1.3, 0.8, -1.2],
      [-1.2, -0.9, -1.2],
      [0.1, -0.3, 1.85],
      [1.1, -0.2, 1.2],
      [-0.8, 0.6, 1.55],
      [0.6, 0.5, -1.5],
      [-1.6, 0.7, -0.2],
      [1.9, 0.3, 0.3],
    ],
    [],
  );

  return (
    <group>
      {/* Plasma Membrane (cutaway bowl with surgical glowing cross-section rim) */}
      <OrganelleWrapper
        id="membrana-plasmatica"
        disableHoverScale
        labelOffset={[0, -2.85, 0]}
      >
        <group rotation={[0.35, 0, 0]}>
          <mesh receiveShadow>
            <sphereGeometry
              args={[
                2.85,
                56,
                42,
                0,
                Math.PI * 2,
                cutawayMode ? Math.PI * 0.42 : 0,
                cutawayMode ? Math.PI * 0.58 : Math.PI,
              ]}
            />
            <meshPhysicalMaterial
              color="#3b82f6"
              emissive="#1d4ed8"
              emissiveIntensity={isHighlighted('membrana-plasmatica') ? 0.55 : 0.22}
              roughness={0.18}
              clearcoat={0.45}
              metalness={0.08}
              transparent
              opacity={cutawayMode ? 0.48 : 0.22}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>

          {/* Clean glowing phospholipid cross-section rim in cutaway mode */}
          {cutawayMode && (
            <mesh
              position={[0, Math.cos(Math.PI * 0.42) * 2.85, 0]}
              rotation={[Math.PI / 2, 0, 0]}
            >
              <torusGeometry args={[Math.sin(Math.PI * 0.42) * 2.85, 0.032, 12, 72]} />
              <meshStandardMaterial
                color="#99ccff"
                emissive="#6699ff"
                emissiveIntensity={isHighlighted('membrana-plasmatica') ? 0.9 : 0.45}
                transparent
                opacity={0.78}
              />
            </mesh>
          )}
        </group>
      </OrganelleWrapper>

      {/* Cytoplasm translucent gel base */}
      <OrganelleWrapper id="citoplasma" disableHoverScale labelOffset={[0, -1.8, 2.2]}>
        <mesh position={[0, -0.55, 0]} rotation={[0.35, 0, 0]}>
          <sphereGeometry
            args={[2.68, 36, 28, 0, Math.PI * 2, Math.PI * 0.52, Math.PI * 0.48]}
          />
          <meshPhysicalMaterial
            color="#99ccff"
            emissive="#1e40af"
            emissiveIntensity={isHighlighted('citoplasma') ? 0.4 : 0.14}
            roughness={0.35}
            transparent
            opacity={0.2}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      </OrganelleWrapper>

      {/* Nucleus (Center) */}
      <OrganelleWrapper id="nucleo" position={[0, 0.15, 0]} labelOffset={[0, 1.15, 0]}>
        <NucleusMesh highlighted={isHighlighted('nucleo')} />
      </OrganelleWrapper>

      {/* Rough Endoplasmic Reticulum (Wrapping around nucleus) */}
      <OrganelleWrapper
        id="rer"
        position={[-0.05, 0.15, 0.05]}
        rotation={[0, 2.25, 0]}
        labelOffset={[-1.35, 0.55, 0.3]}
      >
        <RoughERMesh highlighted={isHighlighted('rer')} />
      </OrganelleWrapper>

      {/* Smooth Endoplasmic Reticulum */}
      <OrganelleWrapper
        id="rel"
        position={[-1.7, -0.35, 0.85]}
        rotation={[0.2, 0.5, -0.1]}
        labelOffset={[0, 0.55, 0]}
      >
        <SmoothERMesh highlighted={isHighlighted('rel')} />
      </OrganelleWrapper>

      {/* Mitochondria (3 instances) */}
      <OrganelleWrapper
        id="mitocondria"
        position={[1.65, -0.25, 0.7]}
        rotation={[0.3, -0.45, 0.25]}
        labelOffset={[0, 0.48, 0]}
      >
        <MitochondriaMesh highlighted={isHighlighted('mitocondria')} />
      </OrganelleWrapper>
      <OrganelleWrapper
        id="mitocondria"
        position={[-1.55, -0.75, -0.85]}
        rotation={[-0.25, 0.85, -0.2]}
        scale={0.88}
        showLabelAnchor={false}
      >
        <MitochondriaMesh highlighted={isHighlighted('mitocondria')} />
      </OrganelleWrapper>
      <OrganelleWrapper
        id="mitocondria"
        position={[1.25, -0.95, -1.1]}
        rotation={[0.4, 1.1, 0.15]}
        scale={0.82}
        showLabelAnchor={false}
      >
        <MitochondriaMesh highlighted={isHighlighted('mitocondria')} />
      </OrganelleWrapper>

      {/* Golgi Apparatus */}
      <OrganelleWrapper
        id="golgi"
        position={[0.65, -0.65, 1.35]}
        rotation={[0.35, -0.4, 0.15]}
        labelOffset={[0, 0.55, 0]}
      >
        <GolgiMesh highlighted={isHighlighted('golgi')} />
      </OrganelleWrapper>

      {/* Centrioles */}
      <OrganelleWrapper
        id="centriolos"
        position={[0.95, 0.95, 0.35]}
        rotation={[0.2, 0.3, -0.2]}
        labelOffset={[0, 0.45, 0]}
      >
        <CentriolesMesh highlighted={isHighlighted('centriolos')} />
      </OrganelleWrapper>

      {/* Lysosomes (2 vesicles) */}
      <OrganelleWrapper
        id="lisossomos"
        position={[-0.9, -0.85, 1.35]}
        labelOffset={[0, 0.42, 0]}
      >
        <LysosomeMesh highlighted={isHighlighted('lisossomos')} />
      </OrganelleWrapper>
      <OrganelleWrapper
        id="lisossomos"
        position={[-0.3, -1.15, 1.55]}
        scale={0.78}
        showLabelAnchor={false}
      >
        <LysosomeMesh highlighted={isHighlighted('lisossomos')} />
      </OrganelleWrapper>

      {/* Peroxisomes (2 vesicles) */}
      <OrganelleWrapper
        id="peroxissomos"
        position={[1.45, 0.75, 0.8]}
        labelOffset={[0, 0.38, 0]}
      >
        <PeroxisomeMesh highlighted={isHighlighted('peroxissomos')} />
      </OrganelleWrapper>
      <OrganelleWrapper
        id="peroxissomos"
        position={[1.85, 0.25, -0.55]}
        scale={0.82}
        showLabelAnchor={false}
      >
        <PeroxisomeMesh highlighted={isHighlighted('peroxissomos')} />
      </OrganelleWrapper>

      {/* Small Animal Vacuole */}
      <OrganelleWrapper
        id="vacuolos"
        position={[-1.4, 0.85, 0.35]}
        labelOffset={[0, 0.48, 0]}
      >
        <VacuoleMesh highlighted={isHighlighted('vacuolos')} />
      </OrganelleWrapper>

      {/* Free Ribosomes */}
      <OrganelleWrapper
        id="ribossomos"
        disableHoverScale
        labelOffset={[0.3, 1.1, 1.3]}
      >
        <RibosomesMesh
          highlighted={isHighlighted('ribossomos')}
          positions={ribosomePositions}
        />
      </OrganelleWrapper>
    </group>
  );
}
