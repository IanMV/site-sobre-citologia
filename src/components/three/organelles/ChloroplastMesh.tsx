interface HighlightProps {
  highlighted?: boolean;
}

export function ChloroplastMesh({ highlighted = false }: HighlightProps) {
  const granaStacks: [number, number, number][] = [
    [-0.22, 0, 0.02],
    [0.02, 0.03, -0.04],
    [0.24, -0.02, 0.03],
  ];

  return (
    <group>
      {/* Translucent green outer double-membrane */}
      <mesh scale={[1.35, 0.72, 0.85]} castShadow>
        <sphereGeometry args={[0.42, 24, 20]} />
        <meshPhysicalMaterial
          color="#16a34a"
          emissive="#15803d"
          emissiveIntensity={highlighted ? 0.65 : 0.25}
          roughness={0.25}
          transparent
          opacity={0.72}
        />
      </mesh>

      {/* Internal Thylakoid Stacks (Grana) */}
      {granaStacks.map((pos, stackIdx) => (
        <group key={stackIdx} position={pos}>
          {[-0.09, -0.03, 0.03, 0.09].map((dy, discIdx) => (
            <mesh key={discIdx} position={[0, dy, 0]}>
              <cylinderGeometry args={[0.09, 0.09, 0.036, 14]} />
              <meshStandardMaterial
                color="#4ade80"
                emissive="#22c55e"
                emissiveIntensity={highlighted ? 0.7 : 0.35}
                roughness={0.3}
              />
            </mesh>
          ))}
        </group>
      ))}

      {/* Connecting stroma lamella */}
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.018, 0.018, 0.5, 8]} />
        <meshStandardMaterial color="#86efac" />
      </mesh>
    </group>
  );
}
