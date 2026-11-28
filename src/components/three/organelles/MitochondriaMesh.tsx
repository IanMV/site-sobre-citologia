import { useMemo } from 'react';
import * as THREE from 'three';

interface HighlightProps {
  highlighted?: boolean;
}

export function MitochondriaMesh({ highlighted = false }: HighlightProps) {
  const cristaeGeo = useMemo(() => {
    const points: THREE.Vector3[] = [];
    const folds = 7;
    for (let i = 0; i <= folds; i++) {
      const t = i / folds;
      const x = THREE.MathUtils.lerp(-0.42, 0.42, t);
      const y = i % 2 === 0 ? 0.13 : -0.13;
      const z = Math.sin(t * Math.PI) * 0.06;
      points.push(new THREE.Vector3(x, y, z));
    }
    const curve = new THREE.CatmullRomCurve3(points);
    return new THREE.TubeGeometry(curve, 56, 0.042, 10, false);
  }, []);

  return (
    <group>
      {/* Outer membrane capsule (translucent cutaway feel) */}
      <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
        <capsuleGeometry args={[0.24, 0.56, 12, 24]} />
        <meshPhysicalMaterial
          color="#ea580c"
          emissive="#c2410c"
          emissiveIntensity={highlighted ? 0.65 : 0.25}
          roughness={0.28}
          transparent
          opacity={0.78}
        />
      </mesh>

      {/* Inner matrix glow */}
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <capsuleGeometry args={[0.18, 0.48, 8, 16]} />
        <meshStandardMaterial
          color="#fdba74"
          transparent
          opacity={0.35}
          roughness={0.5}
        />
      </mesh>

      {/* Cristae zig-zag folds */}
      <mesh geometry={cristaeGeo}>
        <meshStandardMaterial
          color="#fed7aa"
          emissive="#f97316"
          emissiveIntensity={highlighted ? 0.85 : 0.4}
          roughness={0.3}
        />
      </mesh>
    </group>
  );
}
