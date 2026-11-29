import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';

const NO_RAYCAST = () => null;

export function MitochondriaMesh() {
  const atpRef = useRef<THREE.InstancedMesh>(null);

  const { cristaeGeo, atpGranules } = useMemo(() => {
    const points: THREE.Vector3[] = [];
    const folds = 11;
    for (let i = 0; i <= folds; i++) {
      const t = i / folds;
      const x = THREE.MathUtils.lerp(-0.43, 0.43, t);
      const envelope = Math.sin(t * Math.PI);
      const y = (i % 2 === 0 ? 0.145 : -0.145) * (0.55 + envelope * 0.55);
      const z = Math.sin(t * Math.PI * 2) * 0.04;
      points.push(new THREE.Vector3(x, y, z));
    }
    const curve = new THREE.CatmullRomCurve3(points);
    const geo = new THREE.TubeGeometry(curve, 64, 0.032, 10, false);

    const granules: [number, number, number][] = [];
    for (let i = 1; i < 16; i++) {
      const p = curve.getPoint(i / 16);
      granules.push([p.x, p.y, p.z + 0.035]);
    }
    return { cristaeGeo: geo, atpGranules: granules };
  }, []);

  useEffect(() => {
    return () => {
      cristaeGeo.dispose();
    };
  }, [cristaeGeo]);

  useLayoutEffect(() => {
    if (!atpRef.current) return;
    const dummy = new THREE.Object3D();
    atpGranules.forEach((pos, idx) => {
      dummy.position.set(pos[0], pos[1], pos[2]);
      dummy.updateMatrix();
      atpRef.current!.setMatrixAt(idx, dummy.matrix);
    });
    atpRef.current.instanceMatrix.needsUpdate = true;
  }, [atpGranules]);

  return (
    <group>
      {/* Outer Smooth Rounded Membrane (captures raycasts cleanly) */}
      <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
        <capsuleGeometry args={[0.25, 0.58, 14, 24]} />
        <meshPhysicalMaterial
          color="#ea580c"
          emissive="#c2410c"
          emissiveIntensity={0.25}
          roughness={0.2}
          clearcoat={0.45}
          clearcoatRoughness={0.2}
          transparent
          opacity={0.56}
          depthWrite={false}
        />
      </mesh>

      {/* Inner Membrane Lining */}
      <mesh rotation={[0, 0, Math.PI / 2]} raycast={NO_RAYCAST}>
        <capsuleGeometry args={[0.21, 0.53, 12, 20]} />
        <meshStandardMaterial
          color="#fb923c"
          emissive="#ea580c"
          emissiveIntensity={0.18}
          roughness={0.32}
          transparent
          opacity={0.34}
          depthWrite={false}
        />
      </mesh>

      {/* Mitochondrial Matrix Core Glow */}
      <mesh rotation={[0, 0, Math.PI / 2]} raycast={NO_RAYCAST}>
        <capsuleGeometry args={[0.16, 0.46, 8, 16]} />
        <meshStandardMaterial
          color="#fed7aa"
          transparent
          opacity={0.24}
          roughness={0.45}
          depthWrite={false}
        />
      </mesh>

      {/* Serpentine Cristae Folds */}
      <mesh geometry={cristaeGeo} raycast={NO_RAYCAST}>
        <meshStandardMaterial
          color="#ffedd5"
          emissive="#f97316"
          emissiveIntensity={0.48}
          roughness={0.24}
        />
      </mesh>

      {/* Instanced ATP Synthase Particles (15 meshes -> 1 draw call!) */}
      <instancedMesh
        ref={atpRef}
        args={[undefined, undefined, atpGranules.length]}
        raycast={NO_RAYCAST}
      >
        <sphereGeometry args={[0.018, 8, 8]} />
        <meshStandardMaterial
          color="#fef08a"
          emissive="#facc15"
          emissiveIntensity={0.85}
        />
      </instancedMesh>

      {/* Circular Mitochondrial DNA (mtDNA) Ring */}
      <mesh position={[0.12, 0, 0.08]} rotation={[0.5, 0.3, 0.2]} raycast={NO_RAYCAST}>
        <torusGeometry args={[0.065, 0.012, 8, 18]} />
        <meshStandardMaterial
          color="#ffffff"
          emissive="#fdba74"
          emissiveIntensity={0.8}
        />
      </mesh>
    </group>
  );
}
