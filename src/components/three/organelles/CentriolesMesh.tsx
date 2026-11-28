import { useMemo } from 'react';

interface HighlightProps {
  highlighted?: boolean;
}

/**
 * Anatomically faithful 9x3 microtubule triplet barrel with central cartwheel hub
 */
function CentrioleBarrel({ highlighted }: HighlightProps) {
  const triplets = useMemo(() => {
    return Array.from({ length: 9 }, (_, i) => {
      const angle = (i / 9) * Math.PI * 2;
      const radius = 0.125;
      return {
        x: Math.cos(angle) * radius,
        z: Math.sin(angle) * radius,
        rotY: -angle + 0.42, // Slight blade tilt characteristic of real centrioles
      };
    });
  }, []);

  return (
    <group>
      {/* 9 Microtubule Triplets (27 fine tubules) */}
      {triplets.map((t, idx) => (
        <group key={idx} position={[t.x, 0, t.z]} rotation={[0, t.rotY, 0]}>
          {[-0.022, 0, 0.022].map((offset, subIdx) => (
            <mesh key={subIdx} position={[offset, 0, 0]} castShadow>
              <cylinderGeometry args={[0.012, 0.012, 0.42, 10]} />
              <meshPhysicalMaterial
                color={subIdx === 1 ? '#fde047' : '#eab308'}
                emissive="#ca8a04"
                emissiveIntensity={highlighted ? 0.78 : 0.32}
                roughness={0.22}
                clearcoat={0.35}
              />
            </mesh>
          ))}
          {/* Radial cartwheel spoke */}
          <mesh position={[-0.05, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.004, 0.004, 0.1, 6]} />
            <meshStandardMaterial color="#fef08a" transparent opacity={0.6} />
          </mesh>
        </group>
      ))}

      {/* Central Cartwheel Hub */}
      <mesh>
        <cylinderGeometry args={[0.024, 0.024, 0.36, 12]} />
        <meshStandardMaterial
          color="#fef9c3"
          emissive="#eab308"
          emissiveIntensity={0.5}
          roughness={0.3}
        />
      </mesh>
    </group>
  );
}

export function CentriolesMesh({ highlighted = false }: HighlightProps) {
  return (
    <group>
      <group position={[-0.16, 0.02, 0]} rotation={[0.2, 0, 0.15]}>
        <CentrioleBarrel highlighted={highlighted} />
      </group>
      <group position={[0.17, -0.06, 0.09]} rotation={[Math.PI / 2, 0.25, 0.1]}>
        <CentrioleBarrel highlighted={highlighted} />
      </group>
    </group>
  );
}
