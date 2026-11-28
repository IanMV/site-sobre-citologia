import { useMemo } from 'react';
import * as THREE from 'three';

interface HighlightProps {
  highlighted?: boolean;
}

export function GolgiMesh({ highlighted = false }: HighlightProps) {
  const { cisternae, endBulbs } = useMemo(() => {
    const configs = [
      { y: -0.28, radius: 0.4, arc: Math.PI * 0.66, thickness: 0.044 },
      { y: -0.17, radius: 0.46, arc: Math.PI * 0.74, thickness: 0.048 },
      { y: -0.06, radius: 0.52, arc: Math.PI * 0.82, thickness: 0.052 },
      { y: 0.06, radius: 0.53, arc: Math.PI * 0.84, thickness: 0.052 },
      { y: 0.17, radius: 0.47, arc: Math.PI * 0.76, thickness: 0.048 },
      { y: 0.28, radius: 0.38, arc: Math.PI * 0.64, thickness: 0.044 },
    ];

    const bulbs: { pos: [number, number, number]; r: number }[] = [];
    const geos = configs.map((cfg) => {
      const start = -cfg.arc / 2;
      const end = cfg.arc / 2;
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i <= 18; i++) {
        const a = THREE.MathUtils.lerp(start, end, i / 18);
        pts.push(new THREE.Vector3(Math.cos(a) * cfg.radius, cfg.y, Math.sin(a) * cfg.radius));
      }
      // Classic Golgi dilated bulbous tips at both ends of each cisterna
      bulbs.push({
        pos: [Math.cos(start) * cfg.radius, cfg.y, Math.sin(start) * cfg.radius],
        r: cfg.thickness * 1.45,
      });
      bulbs.push({
        pos: [Math.cos(end) * cfg.radius, cfg.y, Math.sin(end) * cfg.radius],
        r: cfg.thickness * 1.45,
      });

      return new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3(pts),
        48,
        cfg.thickness,
        16,
        false,
      );
    });

    return { cisternae: geos, endBulbs: bulbs };
  }, []);

  const vesicles: { pos: [number, number, number]; r: number }[] = [
    { pos: [0.34, 0.24, 0.46], r: 0.068 },
    { pos: [0.22, -0.02, 0.62], r: 0.078 },
    { pos: [0.32, -0.22, -0.45], r: 0.064 },
    { pos: [0.16, 0.14, -0.58], r: 0.072 },
    { pos: [0.44, 0.36, 0.24], r: 0.056 },
    { pos: [0.52, -0.14, 0.42], r: 0.052 },
  ];

  return (
    <group rotation={[0, -Math.PI / 2, 0]}>
      {/* Smooth Arched Cisternae */}
      {cisternae.map((geo, idx) => (
        <mesh key={idx} geometry={geo} scale={[1, 0.72, 1]} castShadow>
          <meshPhysicalMaterial
            color="#eab308"
            emissive="#ca8a04"
            emissiveIntensity={highlighted ? 0.68 : 0.26}
            roughness={0.24}
            clearcoat={0.4}
          />
        </mesh>
      ))}

      {/* Dilated Bulbous Cisternal Rims */}
      {endBulbs.map((bulb, idx) => (
        <mesh key={idx} position={bulb.pos}>
          <sphereGeometry args={[bulb.r, 16, 14]} />
          <meshPhysicalMaterial
            color="#facc15"
            emissive="#ca8a04"
            emissiveIntensity={highlighted ? 0.72 : 0.3}
            roughness={0.22}
            clearcoat={0.4}
          />
        </mesh>
      ))}

      {/* Secretory & Transport Vesicles Budding from Trans/Cis Faces */}
      {vesicles.map((v, idx) => (
        <group key={idx} position={v.pos}>
          <mesh>
            <sphereGeometry args={[v.r, 18, 16]} />
            <meshPhysicalMaterial
              color="#fde047"
              emissive="#eab308"
              emissiveIntensity={highlighted ? 0.75 : 0.34}
              roughness={0.2}
              transparent
              opacity={0.88}
              clearcoat={0.5}
            />
          </mesh>
          <mesh>
            <sphereGeometry args={[v.r * 0.48, 10, 10]} />
            <meshStandardMaterial color="#ffffff" emissive="#fef08a" emissiveIntensity={0.6} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
