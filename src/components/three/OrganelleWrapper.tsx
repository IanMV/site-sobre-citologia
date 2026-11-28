import { useRef, type ReactNode } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { ORGANELLES } from '@/data/organelles';
import { useCellStore } from '@/store/useCellStore';
import type { OrganelleId } from '@/types/cytology';

interface OrganelleWrapperProps {
  id: OrganelleId;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number | [number, number, number];
  labelOffset?: [number, number, number];
  showLabelAnchor?: boolean;
  disableHoverScale?: boolean;
  children: ReactNode;
}

export function OrganelleWrapper({
  id,
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  scale = 1,
  labelOffset = [0, 0.7, 0],
  showLabelAnchor = true,
  disableHoverScale = false,
  children,
}: OrganelleWrapperProps) {
  const groupRef = useRef<THREE.Group>(null);
  const selectedOrganelle = useCellStore((s) => s.selectedOrganelle);
  const hoveredOrganelle = useCellStore((s) => s.hoveredOrganelle);
  const showLabels = useCellStore((s) => s.showLabels);
  const selectOrganelle = useCellStore((s) => s.selectOrganelle);
  const setHoveredOrganelle = useCellStore((s) => s.setHoveredOrganelle);

  const isSelected = selectedOrganelle === id;
  const isHovered = hoveredOrganelle === id;
  const data = ORGANELLES[id];

  const baseScale: [number, number, number] = Array.isArray(scale)
    ? scale
    : [scale, scale, scale];

  useFrame((_, delta) => {
    if (!groupRef.current || disableHoverScale) return;
    const multiplier = isSelected ? 1.1 : isHovered ? 1.05 : 1;
    const lerpSpeed = Math.min(1, delta * 8);
    groupRef.current.scale.x = THREE.MathUtils.lerp(
      groupRef.current.scale.x,
      baseScale[0] * multiplier,
      lerpSpeed,
    );
    groupRef.current.scale.y = THREE.MathUtils.lerp(
      groupRef.current.scale.y,
      baseScale[1] * multiplier,
      lerpSpeed,
    );
    groupRef.current.scale.z = THREE.MathUtils.lerp(
      groupRef.current.scale.z,
      baseScale[2] * multiplier,
      lerpSpeed,
    );
  });

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (e.delta > 6) return;
    selectOrganelle(id);
  };

  const handlePointerOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    setHoveredOrganelle(id);
    document.body.style.cursor = 'pointer';
  };

  const handlePointerOut = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    if (useCellStore.getState().hoveredOrganelle === id) {
      setHoveredOrganelle(null);
    }
    document.body.style.cursor = 'auto';
  };

  const shouldShowLabel = showLabelAnchor && (showLabels || isSelected || isHovered);

  return (
    <group
      ref={groupRef}
      position={position}
      rotation={rotation}
      scale={baseScale}
      onClick={handleClick}
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
    >
      {children}

      {shouldShowLabel && (
        <Html
          position={labelOffset}
          center
          distanceFactor={9.5}
          zIndexRange={[20, 0]}
          style={{ pointerEvents: 'none' }}
        >
          <div className="flex flex-col items-center">
            <div
              className={`relative flex items-center gap-1.5 whitespace-nowrap border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider shadow-lg backdrop-blur-md transition-all ${
                isSelected
                  ? 'border-[#c4f000] bg-[#05060a]/95 text-[#c4f000] scale-105'
                  : isHovered
                    ? 'border-[#6699ff] bg-[#05060a]/90 text-white'
                    : 'border-white/25 bg-[#05060a]/80 text-slate-200'
              }`}
            >
              {/* Corner forensic tick */}
              <span
                className="h-1.5 w-1.5 shrink-0"
                style={{ backgroundColor: data.color }}
              />
              <span>{data.shortName ?? data.name}</span>
              <span className="text-[8px] text-slate-500">{data.color.toUpperCase()}</span>
            </div>
            {/* Thin blueprint leader line */}
            <div
              className={`h-3 w-px ${
                isSelected ? 'bg-[#c4f000]' : 'bg-white/35'
              }`}
            />
          </div>
        </Html>
      )}
    </group>
  );
}
