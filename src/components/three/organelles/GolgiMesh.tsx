interface HighlightProps {
  highlighted?: boolean;
}

export function GolgiMesh({ highlighted = false }: HighlightProps) {
  const layers = [
    { y: -0.24, radius: 0.42, arc: Math.PI * 0.72 },
    { y: -0.12, radius: 0.48, arc: Math.PI * 0.78 },
    { y: 0, radius: 0.52, arc: Math.PI * 0.82 },
    { y: 0.12, radius: 0.46, arc: Math.PI * 0.76 },
    { y: 0.24, radius: 0.38, arc: Math.PI * 0.68 },
  ];

  const vesicles: [number, number, number][] = [
    [0.58, 0.18, 0.12],
    [0.64, -0.05, -0.08],
    [-0.52, 0.12, 0.24],
    [-0.48, -0.18, 0.18],
    [0.42, 0.32, 0.15],
  ];

  return (
    <group>
      {layers.map((layer, idx) => (
        <mesh
          key={idx}
          position={[0, layer.y, 0]}
          rotation={[Math.PI / 2, 0, -layer.arc / 2]}
          castShadow
        >
          <torusGeometry args={[layer.radius, 0.055, 12, 28, layer.arc]} />
          <meshStandardMaterial
            color="#eab308"
            emissive="#ca8a04"
            emissiveIntensity={highlighted ? 0.65 : 0.25}
            roughness={0.32}
          />
        </mesh>
      ))}

      {/* Secretory Vesicles budding off */}
      {vesicles.map((pos, idx) => (
        <mesh key={idx} position={pos}>
          <sphereGeometry args={[0.075, 14, 14]} />
          <meshStandardMaterial
            color="#fde047"
            emissive="#eab308"
            emissiveIntensity={highlighted ? 0.7 : 0.3}
            roughness={0.25}
          />
        </mesh>
      ))}
    </group>
  );
}
