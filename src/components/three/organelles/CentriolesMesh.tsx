interface HighlightProps {
  highlighted?: boolean;
}

function CentrioleBarrel({ highlighted }: HighlightProps) {
  const rods = Array.from({ length: 9 }, (_, i) => {
    const angle = (i / 9) * Math.PI * 2;
    return [Math.cos(angle) * 0.11, 0, Math.sin(angle) * 0.11] as [number, number, number];
  });

  return (
    <group>
      {rods.map((pos, idx) => (
        <mesh key={idx} position={pos} castShadow>
          <cylinderGeometry args={[0.025, 0.025, 0.38, 8]} />
          <meshStandardMaterial
            color="#facc15"
            emissive="#eab308"
            emissiveIntensity={highlighted ? 0.7 : 0.28}
            roughness={0.3}
          />
        </mesh>
      ))}
    </group>
  );
}

export function CentriolesMesh({ highlighted = false }: HighlightProps) {
  return (
    <group>
      <group position={[-0.14, 0, 0]} rotation={[0.2, 0, 0.15]}>
        <CentrioleBarrel highlighted={highlighted} />
      </group>
      <group position={[0.16, -0.05, 0.08]} rotation={[Math.PI / 2, 0.25, 0.1]}>
        <CentrioleBarrel highlighted={highlighted} />
      </group>
    </group>
  );
}
