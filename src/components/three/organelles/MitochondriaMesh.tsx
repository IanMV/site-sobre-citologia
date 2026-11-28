import { useMemo } from 'react';
import * as THREE from 'three';

interface HighlightProps {
  highlighted?: boolean;
}

export function MitochondriaMesh({ highlighted = false }: HighlightProps) {
  // Smooth serpentine inner cristae folds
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
    const geo = new THREE.TubeGeometry(curve, 96, 0.032, 14, false);

    // ATP synthase granules dotted along the inner cristae
    const granules: [number, number, number][] = [];
    for (let i = 1; i < 16; i++) {
      const p = curve.getPoint(i / 16);
      granules.push([p.x, p.y, p.z + 0.035]);
    }
    return { cristaeGeo: geo, atpGranules: granules };
  }, []);

  return (
    <group>
      {/* Outer Smooth Rounded Membrane (high-res translucent capsule) */}
      <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
        <capsuleGeometry args={[0.25, 0.58, 20, 36]} />
        <meshPhysicalMaterial
          color="#ea580c"
          emissive="#c2410c"
          emissiveIntensity={highlighted ? 0.65 : 0.25}
          roughness={0.2}
          clearcoat={0.45}
          clearcoatRoughness={0.2}
          transparent
          opacity={0.56}
          depthWrite={false}
        />
      </mesh>

      {/* Inner Membrane Lining */}
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <capsuleGeometry args={[0.21, 0.53, 16, 28]} />
        <meshPhysicalMaterial
          color="#fb923c"
          emissive="#ea580c"
          emissiveIntensity={highlighted ? 0.45 : 0.18}
          roughness={0.32}
          transparent
          opacity={0.34}
          depthWrite={false}
        />
      </mesh>

      {/* Mitochondrial Matrix Core Glow */}
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <capsuleGeometry args={[0.16, 0.46, 12, 20]} />
        <meshStandardMaterial
          color="#fed7aa"
          transparent
          opacity={0.24}
          roughness={0.45}
          depthWrite={false}
        />
      </mesh>

      {/* Serpentine Cristae Folds */}
      <mesh geometry={cristaeGeo} castShadow>
        <meshPhysicalMaterial
          color="#ffedd5"
          emissive="#f97316"
          emissiveIntensity={highlighted ? 0.9 : 0.48}
          roughness={0.24}
          clearcoat={0.3}
        />
      </mesh>

      {/* ATP Synthase Particles along Cristae */}
      {atpGranules.map((pos, idx) => (
        <mesh key={idx} position={pos}>
          <sphereGeometry args={[0.018, 10, 10]} />
          <meshStandardMaterial
            color="#fef08a"
            emissive="#facc15"
            emissiveIntensity={0.85}
          />
        </mesh>
      ))}

      {/* Circular Mitochondrial DNA (mtDNA) Ring */}
      <mesh position={[0.12, 0, 0.08]} rotation={[0.5, 0.3, 0.2]}>
        <torusGeometry args={[0.065, 0.012, 10, 24]} />
        <meshStandardMaterial
          color="#ffffff"
          emissive="#fdba74"
          emissiveIntensity={0.8}
        />
      </mesh>
    </group>
  );
}
