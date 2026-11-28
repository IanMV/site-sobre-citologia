import { Suspense, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Float, OrbitControls, Sparkles } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import { CELL_METADATA, ORGANELLES } from '@/data/organelles';
import { useCellStore } from '@/store/useCellStore';
import { AnimalCell3D } from '@/components/three/cells/AnimalCell3D';
import { PlantCell3D } from '@/components/three/cells/PlantCell3D';
import { ProkaryoteCell3D } from '@/components/three/cells/ProkaryoteCell3D';
import { CellDivision3D } from '@/components/three/cells/CellDivision3D';
import { getMarbledSlideTexture } from '@/components/three/textures/stainTextures';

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

function MicroscopeSlideStage() {
  const marbledTex = useMemo(() => getMarbledSlideTexture(), []);
  const discRef = useRef<THREE.Mesh>(null);
  const selectedOrganelle = useCellStore((s) => s.selectedOrganelle);

  useFrame((_, delta) => {
    if (!discRef.current) return;
    if (!selectedOrganelle) {
      discRef.current.rotation.z += delta * 0.035;
    }
  });

  return (
    <group position={[0, -3.15, 0]}>
      {/* Psychedelic marbled glass slide plate (4.jpg) */}
      <mesh ref={discRef} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[5.4, 64]} />
        <meshBasicMaterial
          map={marbledTex}
          transparent
          opacity={selectedOrganelle ? 0.16 : 0.34}
          depthWrite={false}
        />
      </mesh>
      {/* Histological violet & ochre brass lens rings */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <ringGeometry args={[3.55, 3.6, 72]} />
        <meshBasicMaterial color="#c084fc" transparent opacity={0.42} side={THREE.DoubleSide} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <ringGeometry args={[4.6, 4.64, 72]} />
        <meshBasicMaterial color="#eab308" transparent opacity={0.28} side={THREE.DoubleSide} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
        <ringGeometry args={[5.38, 5.44, 72]} />
        <meshBasicMaterial color="#dc2626" transparent opacity={0.35} side={THREE.DoubleSide} />
      </mesh>
    </group>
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
      <Float speed={0.8} rotationIntensity={0.03} floatIntensity={0.08}>
        <CellDivision3D />
      </Float>
    );
  }

  return (
    <Float
      speed={isIdle ? 1.1 : 0}
      rotationIntensity={isIdle ? 0.06 : 0}
      floatIntensity={isIdle ? 0.12 : 0}
    >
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
        <color attach="background" args={['#09070b']} />
        <fog attach="fog" args={['#09070b', 13, 25]} />

        {/* Histological Violet (3.jpg) + Marbled Crimson & Ochre (4.jpg) Lighting */}
        <hemisphereLight args={['#e9d5ff', '#1c0a18', 0.95]} />
        <ambientLight intensity={0.42} />
        <directionalLight position={[6, 8, 6]} intensity={1.3} color="#fef3c7" castShadow />
        <directionalLight position={[-7, -3, -5]} intensity={0.85} color="#a855f7" />
        <pointLight position={[0, 4.5, 3]} intensity={0.9} color="#c084fc" />
        <pointLight position={[-4.5, -1.5, 3.5]} intensity={0.65} color="#dc2626" />
        <pointLight position={[4.5, -2, 3]} intensity={0.45} color="#eab308" />

        <Suspense fallback={null}>
          <ActiveScene />
          <MicroscopeSlideStage />

          {/* Stippled histological violet & ochre/crimson ink particles */}
          <Sparkles
            count={46}
            scale={12}
            size={1.9}
            speed={0.24}
            opacity={0.36}
            color="#c084fc"
          />
          <Sparkles
            count={24}
            scale={10}
            size={1.5}
            speed={0.18}
            opacity={0.28}
            color="#eab308"
          />
          <Sparkles
            count={18}
            scale={11}
            size={1.4}
            speed={0.22}
            opacity={0.26}
            color="#ef4444"
          />

          <ContactShadows
            position={[0, -3.12, 0]}
            opacity={0.45}
            scale={12}
            blur={2.4}
            far={5}
            color="#7e22ce"
          />
        </Suspense>

        <CameraRig />
      </Canvas>
    </div>
  );
}
