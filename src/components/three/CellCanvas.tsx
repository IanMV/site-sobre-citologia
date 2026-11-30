import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Float, OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import { CELL_METADATA, ORGANELLE_INDEX } from '@/data/organelleIndex';
import { useCellStore } from '@/store/useCellStore';
import { useViewportProfile } from '@/hooks/useViewportProfile';
import { AnimalCell3D } from '@/components/three/cells/AnimalCell3D';
import { StarParticleField } from '@/components/three/StarParticleField';

const PlantCell3D = lazy(() =>
  import('@/components/three/cells/PlantCell3D').then((m) => ({
    default: m.PlantCell3D,
  })),
);

const ProkaryoteCell3D = lazy(() =>
  import('@/components/three/cells/ProkaryoteCell3D').then((m) => ({
    default: m.ProkaryoteCell3D,
  })),
);

const CellDivision3D = lazy(() =>
  import('@/components/three/cells/CellDivision3D').then((m) => ({
    default: m.CellDivision3D,
  })),
);

function Model3DFallback() {
  const meshRef = useRef<THREE.Mesh>(null);
  useFrame((_, delta) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 1.4;
      meshRef.current.rotation.x += delta * 0.6;
    }
  });
  return (
    <mesh ref={meshRef}>
      <icosahedronGeometry args={[1.4, 1]} />
      <meshBasicMaterial color="#6699ff" wireframe transparent opacity={0.45} />
    </mesh>
  );
}

interface CellCanvasProps {
  paused?: boolean;
}

function CameraRig({
  isMobile,
  isPortrait,
}: {
  isMobile: boolean;
  isPortrait: boolean;
}) {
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
    const portraitDistMul = isPortrait ? 1.36 : 1;

    if (viewMode === 'division') {
      desiredPos.current.set(0, isPortrait ? 1.5 : 1.3, 9.4 * portraitDistMul);
      desiredTarget.current.set(0, isPortrait ? -0.85 : -0.2, 0);
      desiredFov.current = isPortrait ? 46 : 42;
      isTransitioning.current = true;
      return;
    }

    const hasFocus = Boolean(
      selectedOrganelle && ORGANELLE_INDEX[selectedOrganelle].cameraTargets[cellType],
    );
    const focus = hasFocus
      ? ORGANELLE_INDEX[selectedOrganelle!].cameraTargets[cellType]!
      : CELL_METADATA[cellType].defaultCamera;

    const pos = new THREE.Vector3(...focus.position);
    const target = new THREE.Vector3(...focus.target);

    if (hasFocus) {
      if (isMobile) {
        // Shift target downward so the focused organelle + white frame sit cleanly ABOVE the Bottom Sheet
        target.y -= 0.58;
        pos.sub(target).multiplyScalar(isPortrait ? 1.25 : 1.05).add(target);
      } else {
        // On desktop, shift slightly so the focused organelle sits cleanly LEFT of the 410px right panel
        target.x += 0.45;
      }
    } else if (isPortrait) {
      // Pull camera back on portrait screens so the entire cell fits with generous breathing room
      pos.multiplyScalar(portraitDistMul);
    }

    desiredPos.current.copy(pos);
    desiredTarget.current.copy(target);
    desiredFov.current = hasFocus ? (isPortrait ? 38 : 35) : isPortrait ? 45 : 42;
    isTransitioning.current = true;
  }, [viewMode, cellType, selectedOrganelle, resetSignal, isMobile, isPortrait]);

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
      dampingFactor={0.08}
      minDistance={2.8}
      maxDistance={18}
      rotateSpeed={isMobile ? 0.85 : 0.75}
      zoomSpeed={0.85}
      onStart={() => {
        isTransitioning.current = false;
      }}
    />
  );
}

function ActiveScene({
  isMobile,
  reducedMotion,
}: {
  isMobile: boolean;
  reducedMotion: boolean;
}) {
  const viewMode = useCellStore((s) => s.viewMode);
  const cellType = useCellStore((s) => s.cellType);
  const selectedOrganelle = useCellStore((s) => s.selectedOrganelle);
  const hoveredOrganelle = useCellStore((s) => s.hoveredOrganelle);

  const desiredKey = `${viewMode}:${cellType}`;
  const [renderedKey, setRenderedKey] = useState(desiredKey);
  const stageGroupRef = useRef<THREE.Group>(null);
  const phaseRef = useRef<'idle' | 'exiting' | 'entering'>('idle');
  const progressRef = useRef(1);

  useEffect(() => {
    if (desiredKey === renderedKey) return;
    if (reducedMotion) {
      setRenderedKey(desiredKey);
      return;
    }
    phaseRef.current = 'exiting';
    progressRef.current = 0;
  }, [desiredKey, renderedKey, reducedMotion]);

  useFrame((_, delta) => {
    const grp = stageGroupRef.current;
    if (!grp || phaseRef.current === 'idle') return;
    const dt = Math.min(delta, 0.05);

    if (phaseRef.current === 'exiting') {
      progressRef.current = Math.min(1, progressRef.current + dt * 5.2);
      const t = progressRef.current;
      const easeIn = t * t;
      const s = THREE.MathUtils.lerp(1, 0.48, easeIn);
      grp.scale.setScalar(s);
      grp.rotation.y = THREE.MathUtils.lerp(0, 0.55, easeIn);
      grp.position.z = THREE.MathUtils.lerp(0, -1.5, easeIn);

      if (progressRef.current >= 1) {
        setRenderedKey(desiredKey);
        phaseRef.current = 'entering';
        progressRef.current = 0;
        grp.rotation.y = -0.5;
        grp.position.z = 1.1;
        grp.scale.setScalar(0.54);
      }
    } else if (phaseRef.current === 'entering') {
      progressRef.current = Math.min(1, progressRef.current + dt * 3.4);
      const t = progressRef.current;
      // Smooth easeOutCubic with subtle physical settle
      const easeOut = 1 - Math.pow(1 - t, 3);
      const overshoot = Math.sin(t * Math.PI) * 0.035;
      grp.scale.setScalar(THREE.MathUtils.lerp(0.54, 1, easeOut) + overshoot);
      grp.rotation.y = THREE.MathUtils.lerp(-0.5, 0, easeOut);
      grp.position.z = THREE.MathUtils.lerp(1.1, 0, easeOut);

      if (progressRef.current >= 1) {
        grp.scale.setScalar(1);
        grp.rotation.y = 0;
        grp.position.z = 0;
        phaseRef.current = 'idle';
      }
    }
  });

  const [renderedMode, renderedCell] = renderedKey.split(':') as [
    'specimen' | 'division',
    'animal' | 'plant' | 'prokaryote',
  ];

  const isIdle = selectedOrganelle === null && hoveredOrganelle === null && !reducedMotion;

  return (
    <>
      <group ref={stageGroupRef}>
        {renderedMode === 'division' ? (
          <Float
            speed={reducedMotion ? 0 : 0.8}
            rotationIntensity={0.03}
            floatIntensity={0.08}
          >
            <CellDivision3D />
          </Float>
        ) : (
          <Float
            speed={isIdle ? 0.9 : 0}
            rotationIntensity={isIdle ? 0.05 : 0}
            floatIntensity={isIdle ? 0.1 : 0}
          >
            {renderedCell === 'animal' && <AnimalCell3D />}
            {renderedCell === 'plant' && <PlantCell3D />}
            {renderedCell === 'prokaryote' && <ProkaryoteCell3D />}
          </Float>
        )}
      </group>
      <StarParticleField count={isMobile ? 60 : 95} />
    </>
  );
}

export function CellCanvas({ paused = false }: CellCanvasProps) {
  const selectOrganelle = useCellStore((s) => s.selectOrganelle);
  const { isMobile, isPortrait, reducedMotion } = useViewportProfile();
  const [isPageHidden, setIsPageHidden] = useState(
    () => typeof document !== 'undefined' && document.hidden,
  );

  useEffect(() => {
    const onVisibilityChange = () => setIsPageHidden(document.hidden);
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => document.removeEventListener('visibilitychange', onVisibilityChange);
  }, []);

  const shouldDemandLoop = paused || isPageHidden;

  return (
    <div
      role="region"
      aria-label="Visualizador 3D interativo de citologia"
      className="relative h-full w-full touch-none"
    >
      <Canvas
        frameloop={shouldDemandLoop ? 'demand' : 'always'}
        shadows={!isMobile}
        dpr={isMobile ? [1, 1.25] : [1, 2]}
        camera={{ position: [0, 3.6, isPortrait ? 11.2 : 8.2], fov: isPortrait ? 45 : 42 }}
        onPointerMissed={() => selectOrganelle(null)}
        gl={{ antialias: !isMobile, alpha: true, powerPreference: 'high-performance' }}
      >
        <color attach="background" args={['#020306']} />
        <fog attach="fog" args={['#020306', 14, 28]} />

        <hemisphereLight args={['#b4d8ff', '#0f172a', 0.98]} />
        <directionalLight
          position={[4, 9, 5]}
          intensity={1.55}
          color="#f8fafc"
          castShadow={!isMobile}
          shadow-mapSize={[512, 512]}
          shadow-camera-near={2}
          shadow-camera-far={16}
          shadow-camera-left={-3.8}
          shadow-camera-right={3.8}
          shadow-camera-top={3.8}
          shadow-camera-bottom={-3.8}
        />
        <directionalLight position={[-7, -3, -5]} intensity={1.08} color="#2563eb" />
        <pointLight position={[-1.2, 2.8, 3.8]} intensity={1.05} color="#7dd3fc" />

        <Suspense fallback={<Model3DFallback />}>
          <ActiveScene isMobile={isMobile} reducedMotion={reducedMotion} />

          {/* Static baked shadow (frames={1}) eliminates per-frame shadow re-render overhead */}
          <ContactShadows
            position={[0, -3.12, 0]}
            frames={1}
            resolution={isMobile ? 128 : 256}
            opacity={0.4}
            scale={12}
            blur={2.6}
            far={5}
            color="#1d4ed8"
          />
        </Suspense>

        <CameraRig isMobile={isMobile} isPortrait={isPortrait} />
      </Canvas>
    </div>
  );
}
