import { useMemo } from 'react';
import * as THREE from 'three';

interface HighlightProps {
  highlighted?: boolean;
}

export function NucleusMesh({ highlighted = false }: HighlightProps) {
  const pores = useMemo(() => {
    const items: { pos: [number, number, number]; quat: THREE.Quaternion }[] = [];
    const count = 28;
    const up = new THREE.Vector3(0, 0, 1);

    for (let i = 0; i < count; i++) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const x = Math.sin(phi) * Math.cos(theta);
      const y = Math.cos(phi);
      const z = Math.sin(phi) * Math.sin(theta);

      // Keep pores out of the open cutaway quadrant
      if (x > -0.05 && y > -0.05 && z > -0.05) continue;

      const normal = new THREE.Vector3(x, y, z).normalize();
      const quat = new THREE.Quaternion().setFromUnitVectors(up, normal);
      items.push({
        pos: [x * 0.935, y * 0.935, z * 0.935],
        quat,
      });
    }
    return items;
  }, []);

  return (
    <group>
      {/* Outer Nuclear Membrane (high-res smooth cutaway) */}
      <mesh castShadow receiveShadow>
        <sphereGeometry args={[0.93, 56, 44, Math.PI * 0.5, Math.PI * 1.5, 0, Math.PI]} />
        <meshPhysicalMaterial
          color="#2563eb"
          emissive="#1e3a8a"
          emissiveIntensity={highlighted ? 0.65 : 0.25}
          roughness={0.22}
          metalness={0.08}
          clearcoat={0.35}
          clearcoatRoughness={0.25}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Inner Nuclear Lamina Shell (creates visible double-membrane cutaway thickness) */}
      <mesh>
        <sphereGeometry args={[0.86, 48, 36, Math.PI * 0.5, Math.PI * 1.5, 0, Math.PI]} />
        <meshPhysicalMaterial
          color="#60a5fa"
          emissive="#1d4ed8"
          emissiveIntensity={highlighted ? 0.45 : 0.18}
          roughness={0.35}
          transparent
          opacity={0.72}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Nucleoplasm translucent volume */}
      <mesh>
        <sphereGeometry args={[0.83, 36, 28]} />
        <meshPhysicalMaterial
          color="#99ccff"
          transparent
          opacity={0.18}
          roughness={0.3}
          depthWrite={false}
        />
      </mesh>

      {/* Dense Nucleolus Core with Fibrillar Sub-centers */}
      <group position={[0.04, 0.04, 0.04]}>
        <mesh>
          <sphereGeometry args={[0.31, 36, 28]} />
          <meshPhysicalMaterial
            color="#e0f2fe"
            emissive="#6699ff"
            emissiveIntensity={highlighted ? 0.95 : 0.52}
            roughness={0.22}
            clearcoat={0.4}
          />
        </mesh>
        <mesh position={[0.11, 0.08, 0.14]}>
          <sphereGeometry args={[0.11, 18, 16]} />
          <meshStandardMaterial
            color="#ffffff"
            emissive="#93c5fd"
            emissiveIntensity={0.7}
            roughness={0.25}
          />
        </mesh>
        <mesh position={[-0.12, -0.09, 0.12]}>
          <sphereGeometry args={[0.09, 18, 16]} />
          <meshStandardMaterial
            color="#bfdbfe"
            emissive="#3b82f6"
            emissiveIntensity={0.6}
            roughness={0.3}
          />
        </mesh>
      </group>

      {/* Intertwined Chromatin / DNA Filaments */}
      <mesh rotation={[0.4, 0.8, 0.2]}>
        <torusKnotGeometry args={[0.53, 0.028, 128, 12, 2, 3]} />
        <meshStandardMaterial
          color="#dbeafe"
          emissive="#6699ff"
          emissiveIntensity={highlighted ? 0.65 : 0.35}
          roughness={0.32}
        />
      </mesh>
      <mesh rotation={[-0.6, 0.3, 0.9]}>
        <torusKnotGeometry args={[0.62, 0.018, 110, 10, 3, 5]} />
        <meshStandardMaterial
          color="#93c5fd"
          emissive="#2563eb"
          emissiveIntensity={0.3}
          roughness={0.4}
          transparent
          opacity={0.75}
        />
      </mesh>

      {/* Nuclear Pore Complexes (ringed channels oriented to surface normal) */}
      {pores.map((pore, idx) => (
        <group key={idx} position={pore.pos} quaternion={pore.quat}>
          <mesh>
            <torusGeometry args={[0.052, 0.016, 10, 16]} />
            <meshStandardMaterial
              color="#bfdbfe"
              emissive="#3b82f6"
              emissiveIntensity={0.3}
              roughness={0.25}
            />
          </mesh>
          <mesh position={[0, 0, -0.005]}>
            <circleGeometry args={[0.036, 12]} />
            <meshBasicMaterial color="#0b132b" />
          </mesh>
        </group>
      ))}
    </group>
  );
}
