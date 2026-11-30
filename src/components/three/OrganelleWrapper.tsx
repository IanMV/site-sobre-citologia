import { useEffect, useMemo, useRef, type ReactNode } from 'react';
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { ORGANELLE_INDEX } from '@/data/organelleIndex';
import { useCellStore } from '@/store/useCellStore';
import { ForensicSelectionBlock } from '@/components/three/ForensicSelectionBlock';
import type { OrganelleId } from '@/types/cytology';

interface OrganelleWrapperProps {
  id: OrganelleId;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number | [number, number, number];
  showLabelAnchor?: boolean;
  disableHoverScale?: boolean;
  children: ReactNode;
}

interface TrackedMaterial {
  mat:
    | THREE.MeshStandardMaterial
    | THREE.MeshPhysicalMaterial
    | THREE.MeshBasicMaterial;
  origOpacity: number;
  origTransparent: boolean;
  origDepthWrite: boolean;
  origEmissive: number;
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
  const blockRef = useRef<HTMLDivElement>(null);

  const { camera, size } = useThree();

  // Granular boolean selectors prevent re-rendering all 16 organelles on hover/selection changes
  const isSelected = useCellStore((s) => s.selectedOrganelle === id);
  const hasSelection = useCellStore((s) => s.selectedOrganelle !== null);
  const isHovered = useCellStore((s) => s.hoveredOrganelle === id);
  const selectOrganelle = useCellStore((s) => s.selectOrganelle);
  const setHoveredOrganelle = useCellStore((s) => s.setHoveredOrganelle);

  const isPrimarySelected = isSelected && showLabelAnchor;
  const isDimmedByFocus = hasSelection && !isPrimarySelected;
  const data = ORGANELLE_INDEX[id];

  const baseScale: [number, number, number] = Array.isArray(scale)
    ? scale
    : [scale, scale, scale];

  const isStructuralShell =
    id === 'membrana-plasmatica' || id === 'parede-celular' || id === 'citoplasma';
  const cutawayMode = useCellStore((s) => (isStructuralShell ? s.cutawayMode : false));

  const mobility = useMemo(() => {
    switch (id) {
      case 'nucleo':
      case 'rer':
        return { radius: 0.06, speed: 0.28, rotAmp: 0.06, repickSec: 5.5 };
      case 'vacuolos':
      case 'golgi':
      case 'rel':
      case 'nucleoide':
        return { radius: 0.16, speed: 0.45, rotAmp: 0.16, repickSec: 4.2 };
      case 'ribossomos':
        return { radius: 0.14, speed: 0.55, rotAmp: 0.08, repickSec: 3.5 };
      case 'flagelo':
        return { radius: 0.04, speed: 0.3, rotAmp: 0.04, repickSec: 5.0 };
      default:
        return { radius: 0.34, speed: 0.65, rotAmp: 0.32, repickSec: 3.4 };
    }
  }, [id]);

  // Cached materials & precomputed local bounding box (avoids per-frame .traverse & vertex scan!)
  const trackedMaterialsRef = useRef<TrackedMaterial[]>([]);
  const localBoxRef = useRef<THREE.Box3>(new THREE.Box3());
  const localCornersRef = useRef<THREE.Vector3[]>([]);
  const anchorCenterRef = useRef<[number, number, number]>([0, 0, 0]);
  const smoothSizeRef = useRef({ w: 180, h: 180, appliedW: -1, appliedH: -1 });
  const materialsSettledRef = useRef(false);

  useEffect(() => {
    const root = contentRef.current;
    if (!root) return;

    const list: TrackedMaterial[] = [];
    root.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh) || obj.userData?.hitProxy) return;
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const mat of mats) {
        if (!mat.colorWrite) continue;
        if (
          mat instanceof THREE.MeshStandardMaterial ||
          mat instanceof THREE.MeshPhysicalMaterial ||
          mat instanceof THREE.MeshBasicMaterial
        ) {
          // Persist true original values ONCE on the material instance so re-renders while dimmed never overwrite them
          if (!mat.userData.__origMat) {
            mat.userData.__origMat = {
              origOpacity: mat.opacity,
              origTransparent: mat.transparent,
              origDepthWrite: mat.depthWrite,
              origEmissive: 'emissiveIntensity' in mat ? mat.emissiveIntensity : 0,
            };
          }
          const orig = mat.userData.__origMat as Omit<TrackedMaterial, 'mat'>;
          list.push({
            mat,
            origOpacity: orig.origOpacity,
            origTransparent: orig.origTransparent,
            origDepthWrite: orig.origDepthWrite,
            origEmissive: orig.origEmissive,
          });
        }
      }
    });
    trackedMaterialsRef.current = list;
    materialsSettledRef.current = false;

    // Precompute local bounding box & 8 corners once on mount
    if (localCornersRef.current.length === 0) {
      root.updateMatrixWorld(true);
      const invParent = new THREE.Matrix4().copy(root.matrixWorld).invert();
      const box = new THREE.Box3();
      const meshBox = new THREE.Box3();
      root.traverse((obj) => {
        if (obj.userData?.hitProxy) return;
        if (obj instanceof THREE.InstancedMesh) {
          obj.computeBoundingBox();
          if (obj.boundingBox) {
            meshBox.copy(obj.boundingBox);
            meshBox.applyMatrix4(obj.matrixWorld).applyMatrix4(invParent);
            box.union(meshBox);
          }
        } else if (obj instanceof THREE.Mesh && obj.geometry) {
          if (!obj.geometry.boundingBox) obj.geometry.computeBoundingBox();
          if (obj.geometry.boundingBox) {
            meshBox.copy(obj.geometry.boundingBox);
            meshBox.applyMatrix4(obj.matrixWorld).applyMatrix4(invParent);
            box.union(meshBox);
          }
        }
      });
      localBoxRef.current.copy(box);

      if (!box.isEmpty()) {
        const { min, max } = box;
        localCornersRef.current = [
          new THREE.Vector3(min.x, min.y, min.z),
          new THREE.Vector3(min.x, min.y, max.z),
          new THREE.Vector3(min.x, max.y, min.z),
          new THREE.Vector3(min.x, max.y, max.z),
          new THREE.Vector3(max.x, min.y, min.z),
          new THREE.Vector3(max.x, min.y, max.z),
          new THREE.Vector3(max.x, max.y, min.z),
          new THREE.Vector3(max.x, max.y, max.z),
        ];
        const center = new THREE.Vector3();
        box.getCenter(center);
        anchorCenterRef.current = [center.x, center.y, center.z];
      }
    }
  }, [id]);

  // Keep structural shell origOpacity synced when cutawayMode toggles
  useEffect(() => {
    if (!isStructuralShell) return;
    for (const entry of trackedMaterialsRef.current) {
      if (!isDimmedByFocus) {
        entry.origOpacity = entry.mat.opacity;
        if (entry.mat.userData.__origMat) {
          entry.mat.userData.__origMat.origOpacity = entry.mat.opacity;
        }
      }
    }
    materialsSettledRef.current = false;
  }, [cutawayMode, isStructuralShell, isDimmedByFocus]);

  // Wake material interpolation whenever focus/hover state changes
  useEffect(() => {
    materialsSettledRef.current = false;
    if (isPrimarySelected) {
      smoothSizeRef.current.appliedW = -1;
      smoothSizeRef.current.appliedH = -1;
    }
  }, [isDimmedByFocus, isPrimarySelected, isHovered]);

  const driftState = useRef({
    timer: 0,
    targetOffset: new THREE.Vector3(0, 0, 0),
    targetRotOffset: new THREE.Vector3(0, 0, 0),
    velocity: new THREE.Vector3(0, 0, 0),
    initialized: false,
  });

  const tempDesired = useMemo(() => new THREE.Vector3(), []);
  const tempCorner = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    const dt = Math.min(delta, 0.05);
    const lerpSpeed = Math.min(1, dt * 9);

    const storeState = useCellStore.getState();
    const isSubmersionActive =
      !isStructuralShell &&
      storeState.selectedOrganelle === null &&
      storeState.hoveredOrganelle === null;

    if (isSubmersionActive) {
      const drift = driftState.current;
      drift.timer -= dt;

      if (!drift.initialized || drift.timer <= 0) {
        drift.initialized = true;
        drift.timer = mobility.repickSec * (0.65 + Math.random() * 0.85);

        const u = Math.random();
        const v = Math.random();
        const theta = u * Math.PI * 2;
        const phi = Math.acos(2 * v - 1);
        const r = mobility.radius * (0.4 + Math.random() * 0.6);

        drift.targetOffset.set(
          r * Math.sin(phi) * Math.cos(theta),
          r * Math.cos(phi) * 0.85,
          r * Math.sin(phi) * Math.sin(theta),
        );

        drift.targetRotOffset.set(
          (Math.random() - 0.5) * 2 * mobility.rotAmp,
          (Math.random() - 0.5) * 2 * mobility.rotAmp,
          (Math.random() - 0.5) * 2 * mobility.rotAmp,
        );
      }

      tempDesired.set(
        position[0] + drift.targetOffset.x,
        position[1] + drift.targetOffset.y,
        position[2] + drift.targetOffset.z,
      );

      const distFromOrigin = tempDesired.length();
      if (distFromOrigin > 2.25 && id !== 'flagelo') {
        tempDesired.multiplyScalar(2.25 / distFromOrigin);
      }

      const accel = mobility.speed * 1.4;
      drift.velocity.x += (tempDesired.x - groupRef.current.position.x) * accel * dt;
      drift.velocity.y += (tempDesired.y - groupRef.current.position.y) * accel * dt;
      drift.velocity.z += (tempDesired.z - groupRef.current.position.z) * accel * dt;

      const damping = Math.exp(-2.1 * dt);
      drift.velocity.multiplyScalar(damping);

      groupRef.current.position.addScaledVector(drift.velocity, dt);

      const rotLerp = Math.min(1, dt * 0.85);
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        rotation[0] + drift.targetRotOffset.x,
        rotLerp,
      );
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        rotation[1] + drift.targetRotOffset.y,
        rotLerp,
      );
      groupRef.current.rotation.z = THREE.MathUtils.lerp(
        groupRef.current.rotation.z,
        rotation[2] + drift.targetRotOffset.z,
        rotLerp,
      );
    } else if (!isStructuralShell && isPrimarySelected) {
      driftState.current.velocity.set(0, 0, 0);
      groupRef.current.position.x = THREE.MathUtils.lerp(
        groupRef.current.position.x,
        position[0],
        lerpSpeed,
      );
      groupRef.current.position.y = THREE.MathUtils.lerp(
        groupRef.current.position.y,
        position[1],
        lerpSpeed,
      );
      groupRef.current.position.z = THREE.MathUtils.lerp(
        groupRef.current.position.z,
        position[2],
        lerpSpeed,
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        rotation[0],
        lerpSpeed,
      );
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        rotation[1],
        lerpSpeed,
      );
      groupRef.current.rotation.z = THREE.MathUtils.lerp(
        groupRef.current.rotation.z,
        rotation[2],
        lerpSpeed,
      );
    }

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

    // Cached material ghosting with early exit once settled (zero steady-state CPU cost)
    if (!materialsSettledRef.current) {
      const matLerp = Math.min(1, dt * 8);
      let allDone = true;

      for (const entry of trackedMaterialsRef.current) {
        const { mat, origOpacity, origTransparent, origDepthWrite, origEmissive } = entry;
        if (isDimmedByFocus) {
          const targetOpacity = isStructuralShell
            ? Math.min(origOpacity, 0.11)
            : isHovered
              ? 0.45
              : 0.18;
          if (!mat.transparent) {
            mat.transparent = true;
          }
          mat.depthWrite = false;
          mat.opacity = THREE.MathUtils.lerp(mat.opacity, targetOpacity, matLerp);
          if (Math.abs(mat.opacity - targetOpacity) > 0.01) allDone = false;

          if ('emissiveIntensity' in mat) {
            const targetEm = isHovered ? 0.25 : 0.03;
            mat.emissiveIntensity = THREE.MathUtils.lerp(
              mat.emissiveIntensity,
              targetEm,
              matLerp,
            );
            if (Math.abs(mat.emissiveIntensity - targetEm) > 0.01) allDone = false;
          }
        } else {
          mat.opacity = THREE.MathUtils.lerp(mat.opacity, origOpacity, matLerp);
          if (Math.abs(mat.opacity - origOpacity) < 0.012) {
            mat.opacity = origOpacity;
            if (mat.transparent !== origTransparent) {
              mat.transparent = origTransparent;
            }
            mat.depthWrite = origDepthWrite;
          } else {
            allDone = false;
          }

          if ('emissiveIntensity' in mat) {
            const targetEm = isPrimarySelected
              ? Math.max(origEmissive, 0.58)
              : isHovered
                ? Math.max(origEmissive, 0.44)
                : origEmissive;
            mat.emissiveIntensity = THREE.MathUtils.lerp(
              mat.emissiveIntensity,
              targetEm,
              matLerp,
            );
            if (Math.abs(mat.emissiveIntensity - targetEm) > 0.012) allDone = false;
          }
        }
      }

      if (allDone) {
        materialsSettledRef.current = true;
      }
    }

    // Project only the 8 precomputed local box corners (fast O(1) instead of scanning all vertices!)
    if (
      isPrimarySelected &&
      contentRef.current &&
      blockRef.current &&
      localCornersRef.current.length === 8
    ) {
      const worldMat = contentRef.current.matrixWorld;
      let minX = Infinity;
      let maxX = -Infinity;
      let minY = Infinity;
      let maxY = -Infinity;

      for (let i = 0; i < 8; i++) {
        tempCorner.copy(localCornersRef.current[i]).applyMatrix4(worldMat).project(camera);
        const sx = (tempCorner.x * 0.5 + 0.5) * size.width;
        const sy = (-tempCorner.y * 0.5 + 0.5) * size.height;
        if (sx < minX) minX = sx;
        if (sx > maxX) maxX = sx;
        if (sy < minY) minY = sy;
        if (sy > maxY) maxY = sy;
      }

      const padding = size.width < 768 ? 32 : 44;
      const targetW = THREE.MathUtils.clamp(maxX - minX + padding, 118, size.width * 0.78);
      const targetH = THREE.MathUtils.clamp(maxY - minY + padding, 118, size.height * 0.56);

      const boxLerp = Math.min(1, dt * 14);
      smoothSizeRef.current.w = THREE.MathUtils.lerp(smoothSizeRef.current.w, targetW, boxLerp);
      smoothSizeRef.current.h = THREE.MathUtils.lerp(smoothSizeRef.current.h, targetH, boxLerp);

      const nextW = Math.round(smoothSizeRef.current.w);
      const nextH = Math.round(smoothSizeRef.current.h);
      if (nextW !== smoothSizeRef.current.appliedW) {
        smoothSizeRef.current.appliedW = nextW;
        blockRef.current.style.width = `${nextW}px`;
      }
      if (nextH !== smoothSizeRef.current.appliedH) {
        smoothSizeRef.current.appliedH = nextH;
        blockRef.current.style.height = `${nextH}px`;
      }
    }
  });

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (e.delta > 6) return;
    selectOrganelle(id);
  };

  const handlePointerOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    if (e.pointerType === 'touch') return;
    if (useCellStore.getState().hoveredOrganelle !== id) {
      setHoveredOrganelle(id);
    }
    document.body.style.cursor = 'pointer';
  };

  const handlePointerOut = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    if (e.pointerType === 'touch') return;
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

      {showLabelAnchor && isPrimarySelected && (
        <group position={anchorCenterRef.current}>
          <Html center zIndexRange={[25, 0]} style={{ pointerEvents: 'none' }}>
            <ForensicSelectionBlock
              ref={blockRef}
              key={data.id}
              name={data.shortName ?? data.name}
              color={data.color}
            />
          </Html>
        </group>
      )}
    </group>
  );
}
