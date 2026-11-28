import { useMemo, useRef, type ReactNode } from 'react';
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { AnimatePresence } from 'framer-motion';
import * as THREE from 'three';
import { ORGANELLES } from '@/data/organelles';
import { useCellStore } from '@/store/useCellStore';
import { ForensicSelectionBlock } from '@/components/three/ForensicSelectionBlock';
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
  showLabelAnchor = true,
  disableHoverScale = false,
  children,
}: OrganelleWrapperProps) {
  const groupRef = useRef<THREE.Group>(null);
  const contentRef = useRef<THREE.Group>(null);
  const htmlAnchorRef = useRef<THREE.Group>(null);
  const blockRef = useRef<HTMLDivElement>(null);

  const { camera, size } = useThree();

  const selectedOrganelle = useCellStore((s) => s.selectedOrganelle);
  const hoveredOrganelle = useCellStore((s) => s.hoveredOrganelle);
  const selectOrganelle = useCellStore((s) => s.selectOrganelle);
  const setHoveredOrganelle = useCellStore((s) => s.setHoveredOrganelle);

  const isPrimarySelected = selectedOrganelle === id && showLabelAnchor;
  const isHiddenByIsolation = selectedOrganelle !== null && !isPrimarySelected;
  const isHovered = hoveredOrganelle === id && !isHiddenByIsolation;
  const data = ORGANELLES[id];

  const baseScale: [number, number, number] = Array.isArray(scale)
    ? scale
    : [scale, scale, scale];

  // Reusable math objects for zero-GC screen-space bounding box projection
  const tempBox = useMemo(() => new THREE.Box3(), []);
  const tempCenter = useMemo(() => new THREE.Vector3(), []);
  const tempCorners = useMemo(
    () => Array.from({ length: 8 }, () => new THREE.Vector3()),
    [],
  );

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    const lerpSpeed = Math.min(1, delta * 9);

    if (isHiddenByIsolation) {
      // Smoothly shrink & hide all non-selected organelles to prevent visual clutter
      groupRef.current.scale.x = THREE.MathUtils.lerp(
        groupRef.current.scale.x,
        0.0001,
        lerpSpeed,
      );
      groupRef.current.scale.y = THREE.MathUtils.lerp(
        groupRef.current.scale.y,
        0.0001,
        lerpSpeed,
      );
      groupRef.current.scale.z = THREE.MathUtils.lerp(
        groupRef.current.scale.z,
        0.0001,
        lerpSpeed,
      );
      if (groupRef.current.scale.x < 0.015) {
        groupRef.current.visible = false;
      }
      return;
    }

    // Restore visibility & target scale
    groupRef.current.visible = true;
    const multiplier = disableHoverScale
      ? 1
      : isPrimarySelected
        ? 1.12
        : isHovered
          ? 1.06
          : 1;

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

    // Project full 3D bounding box to 2D screen pixels so the square frames the ENTIRE organelle
    if (isPrimarySelected && contentRef.current && blockRef.current) {
      tempBox.setFromObject(contentRef.current);
      if (!tempBox.isEmpty()) {
        // Center the Html anchor on the organelle's true bounding box center
        if (htmlAnchorRef.current) {
          tempBox.getCenter(tempCenter);
          groupRef.current.worldToLocal(tempCenter);
          htmlAnchorRef.current.position.copy(tempCenter);
        }

        const { min, max } = tempBox;
        tempCorners[0].set(min.x, min.y, min.z);
        tempCorners[1].set(min.x, min.y, max.z);
        tempCorners[2].set(min.x, max.y, min.z);
        tempCorners[3].set(min.x, max.y, max.z);
        tempCorners[4].set(max.x, min.y, min.z);
        tempCorners[5].set(max.x, min.y, max.z);
        tempCorners[6].set(max.x, max.y, min.z);
        tempCorners[7].set(max.x, max.y, max.z);

        let minX = Infinity;
        let maxX = -Infinity;
        let minY = Infinity;
        let maxY = -Infinity;

        for (let i = 0; i < 8; i++) {
          const p = tempCorners[i].project(camera);
          const sx = (p.x * 0.5 + 0.5) * size.width;
          const sy = (-p.y * 0.5 + 0.5) * size.height;
          if (sx < minX) minX = sx;
          if (sx > maxX) maxX = sx;
          if (sy < minY) minY = sy;
          if (sy > maxY) maxY = sy;
        }

        const padding = 44;
        const maxAllowedW = size.width * 0.78;
        const maxAllowedH = size.height * 0.72;
        const targetW = THREE.MathUtils.clamp(maxX - minX + padding, 130, maxAllowedW);
        const targetH = THREE.MathUtils.clamp(maxY - minY + padding, 130, maxAllowedH);

        blockRef.current.style.width = `${Math.round(targetW)}px`;
        blockRef.current.style.height = `${Math.round(targetH)}px`;
      }
    }
  });

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    if (isHiddenByIsolation) return;
    e.stopPropagation();
    if (e.delta > 6) return;
    selectOrganelle(id);
  };

  const handlePointerOver = (e: ThreeEvent<PointerEvent>) => {
    if (isHiddenByIsolation) return;
    e.stopPropagation();
    setHoveredOrganelle(id);
    document.body.style.cursor = 'pointer';
  };

  const handlePointerOut = (e: ThreeEvent<PointerEvent>) => {
    if (isHiddenByIsolation) return;
    e.stopPropagation();
    if (useCellStore.getState().hoveredOrganelle === id) {
      setHoveredOrganelle(null);
    }
    document.body.style.cursor = 'auto';
  };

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
      <group ref={contentRef}>{children}</group>

      {/* Dynamic Forensic Framing Block wrapping 100% of the isolated organelle */}
      {showLabelAnchor && (
        <group ref={htmlAnchorRef}>
          <Html center zIndexRange={[25, 0]} style={{ pointerEvents: 'none' }}>
            <AnimatePresence>
              {isPrimarySelected && (
                <ForensicSelectionBlock
                  ref={blockRef}
                  key={data.id}
                  name={data.shortName ?? data.name}
                  color={data.color}
                />
              )}
            </AnimatePresence>
          </Html>
        </group>
      )}
    </group>
  );
}
