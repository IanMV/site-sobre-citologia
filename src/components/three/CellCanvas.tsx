import { Suspense, useEffect, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Float, OrbitControls, Sparkles } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import { CELL_METADATA, ORGANELLES } from '@/data/organelles';
import { useCellStore } from '@/store/useCellStore';
import { AnimalCell3D } from '@/components/three/cells/AnimalCell3D';
import { PlantCell3D } from '@/components/three/cells/PlantCell3D';
import { ProkaryoteCell3D } from '@/components/three/cells/ProkaryoteCell3D';

function CameraRig() {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera } = useThree();
  const cellType = useCellStore((s) => s.cellType);
  const selectedOrganelle = useCellStore((s) => s.selectedOrganelle);
  const resetSignal = useCellStore((s) => s.resetSignal);

  const desiredPos = useRef(new THREE.Vector3(0, 3.6, 8.2));
  const desiredTarget = useRef(new THREE.Vector3(0, 0, 0));
  const isTransitioning = useRef(false);

  useEffect(() => {
    const focus =
      selectedOrganelle && ORGANELLES[selectedOrganelle].cameraTargets[cellType]
        ? ORGANELLES[selectedOrganelle].cameraTargets[cellType]!
        : CELL_METADATA[cellType].defaultCamera;

    desiredPos.current.set(...focus.position);
    desiredTarget.current.set(...focus.target);
    isTransitioning.current = true;
  }, [cellType, selectedOrganelle, resetSignal]);

  useFrame((_, delta) => {
    if (!isTransitioning.current || !controlsRef.current) return;
    const speed = Math.min(1, delta * 4.5);
    camera.position.lerp(desiredPos.current, speed);
    controlsRef.current.target.lerp(desiredTarget.current, speed);
    controlsRef.current.update();

    if (
      camera.position.distanceTo(desiredPos.current) < 0.04 &&
      controlsRef.current.target.distanceTo(desiredTarget.current) < 0.04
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
      minDistance={2.6}
      maxDistance={15}
      rotateSpeed={0.75}
      zoomSpeed={0.85}
      onStart={() => {
        isTransitioning.current = false;
      }}
    />
  );
}

function ActiveCellScene() {
  const cellType = useCellStore((s) => s.cellType);

  return (
    <Float speed={1.1} rotationIntensity={0.07} floatIntensity={0.14}>
      {cellType === 'animal' && <AnimalCell3D />}
      {cellType === 'plant' && <PlantCell3D />}
      {cellType === 'prokaryote' && <ProkaryoteCell3D />}
    </Float>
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
        <color attach="background" args={['#020617']} />
        <fog attach="fog" args={['#020617', 12, 24]} />

        {/* Microscopic Studio Lighting */}
        <hemisphereLight args={['#bae6fd', '#0f172a', 0.85]} />
        <ambientLight intensity={0.45} />
        <directionalLight position={[6, 8, 6]} intensity={1.35} castShadow />
        <directionalLight position={[-6, -4, -5]} intensity={0.45} color="#38bdf8" />
        <pointLight position={[0, 4, 3]} intensity={0.6} color="#a78bfa" />

        <Suspense fallback={null}>
          <ActiveCellScene />
          <Sparkles
            count={45}
            scale={11}
            size={1.6}
            speed={0.25}
            opacity={0.25}
            color="#7dd3fc"
          />
          <ContactShadows
            position={[0, -3.15, 0]}
            opacity={0.35}
            scale={12}
            blur={2.4}
            far={5}
            color="#0284c7"
          />
        </Suspense>

        <CameraRig />
      </Canvas>
    </div>
  );
}
