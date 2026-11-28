import { Suspense, useEffect, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Float, OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import { CELL_METADATA, ORGANELLES } from '@/data/organelles';
import { useCellStore } from '@/store/useCellStore';
import { AnimalCell3D } from '@/components/three/cells/AnimalCell3D';
import { PlantCell3D } from '@/components/three/cells/PlantCell3D';
import { ProkaryoteCell3D } from '@/components/three/cells/ProkaryoteCell3D';
import { CellDivision3D } from '@/components/three/cells/CellDivision3D';
import { StarParticleField } from '@/components/three/StarParticleField';

function CameraRig() {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera } = useThree();
  const viewMode = useCellStore((s) => s.viewMode);
  const cellType = useCellStore((s) => s.cellType);
  const selectedOrganelle = useCellStore((s) => s.selectedOrganelle);
  const resetSignal = useCellStore((s) => s.resetSignal);

  const desiredPos = useRef(new THREE.Vector3(0, 3.6, 8.2));
  const desiredTarget = useRef(new THREE.Vector3(0, 0, 0));
  const desiredFov = useRef(42);
  const isTransitioning = useRef(false);

  useEffect(() => {
    if (viewMode === 'division') {
      desiredPos.current.set(0, 1.3, 9.4);
      desiredTarget.current.set(0, -0.2, 0);
      desiredFov.current = 42;
      isTransitioning.current = true;
      return;
    }

    const hasFocus = Boolean(
      selectedOrganelle && ORGANELLES[selectedOrganelle].cameraTargets[cellType],
    );
    const focus = hasFocus
      ? ORGANELLES[selectedOrganelle!].cameraTargets[cellType]!
      : CELL_METADATA[cellType].defaultCamera;

    desiredPos.current.set(...focus.position);
    desiredTarget.current.set(...focus.target);
    desiredFov.current = hasFocus ? 35 : 42;
    isTransitioning.current = true;
  }, [viewMode, cellType, selectedOrganelle, resetSignal]);

  useFrame((_, delta) => {
    if (!isTransitioning.current || !controlsRef.current) return;
    const speed = Math.min(1, delta * 5.2);
    camera.position.lerp(desiredPos.current, speed);
    controlsRef.current.target.lerp(desiredTarget.current, speed);
    controlsRef.current.update();

    if (camera instanceof THREE.PerspectiveCamera) {
      const nextFov = THREE.MathUtils.lerp(camera.fov, desiredFov.current, speed);
      if (Math.abs(nextFov - camera.fov) > 0.02) {
        camera.fov = nextFov;
        camera.updateProjectionMatrix();
      }
    }

    if (
      camera.position.distanceTo(desiredPos.current) < 0.04 &&
      controlsRef.current.target.distanceTo(desiredTarget.current) < 0.04 &&
      (!(camera instanceof THREE.PerspectiveCamera) ||
        Math.abs(camera.fov - desiredFov.current) < 0.1)
    ) {
      isTransitioning.current = false;
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.07}
      minDistance={2.8}
      maxDistance={16}
      rotateSpeed={0.75}
      zoomSpeed={0.85}
      onStart={() => {
        isTransitioning.current = false;
      }}
    />
  );
}

function ActiveScene() {
  const viewMode = useCellStore((s) => s.viewMode);
  const cellType = useCellStore((s) => s.cellType);
  const selectedOrganelle = useCellStore((s) => s.selectedOrganelle);
  const hoveredOrganelle = useCellStore((s) => s.hoveredOrganelle);

  const isIdle = selectedOrganelle === null && hoveredOrganelle === null;

  if (viewMode === 'division') {
    return (
      <>
        <Float speed={0.8} rotationIntensity={0.03} floatIntensity={0.08}>
          <CellDivision3D />
        </Float>
        <StarParticleField paused={false} />
      </>
    );
  }

  return (
    <>
      <Float
        speed={isIdle ? 1.1 : 0}
        rotationIntensity={isIdle ? 0.06 : 0}
        floatIntensity={isIdle ? 0.12 : 0}
      >
        {cellType === 'animal' && <AnimalCell3D />}
        {cellType === 'plant' && <PlantCell3D />}
        {cellType === 'prokaryote' && <ProkaryoteCell3D />}
      </Float>
      <StarParticleField paused={!isIdle} />
    </>
  );
}

export function CellCanvas() {
  const selectOrganelle = useCellStore((s) => s.selectOrganelle);

  return (
    <div className="relative h-full w-full touch-none">
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [0, 3.6, 8.2], fov: 42 }}
        onPointerMissed={() => selectOrganelle(null)}
        gl={{ antialias: true, alpha: true }}
      >
        {/* Pitch abyssal black void (3.jpg + 1.jpg) */}
        <color attach="background" args={['#020306']} />
        <fog attach="fog" args={['#020306', 13, 25]} />

        {/* Cold chiaroscuro overhead key light (3.jpg) + cobalt chemistry rim lights (2.jpg + 4.jpg) */}
        <hemisphereLight args={['#99ccff', '#020617', 0.72]} />
        <ambientLight intensity={0.28} />
        <directionalLight position={[4, 9, 5]} intensity={1.55} color="#f8fafc" castShadow />
        <directionalLight position={[-7, -3, -5]} intensity={0.95} color="#2563eb" />
        <pointLight position={[0, 4.5, 3]} intensity={0.75} color="#99ccff" />
        <pointLight position={[-4, -2, 4]} intensity={0.55} color="#1d4ed8" />

        <Suspense fallback={null}>
          <ActiveScene />

          <ContactShadows
            position={[0, -3.12, 0]}
            opacity={0.42}
            scale={12}
            blur={2.6}
            far={5}
            color="#1d4ed8"
          />
        </Suspense>

        <CameraRig />
      </Canvas>
    </div>
  );
}
