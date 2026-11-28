import { useMemo } from 'react';
import * as THREE from 'three';

interface HighlightProps {
  highlighted?: boolean;
}

export function RoughERMesh({ highlighted = false }: HighlightProps) {
  const { cisternaeGeos, bridges, ribosomeOffsets } = useMemo(() => {
    const geos: THREE.TubeGeometry[] = [];
    const bridgeGeos: THREE.TubeGeometry[] = [];
    const pts: [number, number, number][] = [];

    const layers = [
      { radius: 1.08, y: -0.22, start: -0.78, end: 0.92 },
      { radius: 1.24, y: 0.0, start: -0.84, end: 0.98 },
      { radius: 1.4, y: 0.22, start: -0.74, end: 0.86 },
      { radius: 1.2, y: 0.4, start: -0.58, end: 0.68 },
    ];

    layers.forEach((layer, layerIdx) => {
      const curvePts: THREE.Vector3[] = [];
      const steps = 16;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const angle = THREE.MathUtils.lerp(layer.start, layer.end, t);
        const wave = Math.sin(t * Math.PI * 3 + layerIdx) * 0.04;
        const r = layer.radius + wave;
        const x = Math.cos(angle) * r;
        const z = Math.sin(angle) * r;
        const y = layer.y + Math.cos(t * Math.PI * 2) * 0.035;
        curvePts.push(new THREE.Vector3(x, y, z));

        // Stud ribosomes cleanly on the outer membrane face
        if (i % 2 === 1) {
          pts.push([
            Math.cos(angle) * (r + 0.072),
            y + (i % 4 === 1 ? 0.035 : -0.035),
            Math.sin(angle) * (r + 0.072),
          ]);
        }
      }
      const curve = new THREE.CatmullRomCurve3(curvePts);
      geos.push(new THREE.TubeGeometry(curve, 56, 0.068, 16, false));

      // Connect adjacent cisternae with rounded inter-cisternal bridges
      if (layerIdx < layers.length - 1) {
        const next = layers[layerIdx + 1];
        const midAngle = layerIdx % 2 === 0 ? -0.15 : 0.35;
        const bCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(
            Math.cos(midAngle) * layer.radius,
            layer.y,
            Math.sin(midAngle) * layer.radius,
          ),
          new THREE.Vector3(
            Math.cos(midAngle) * ((layer.radius + next.radius) / 2),
            (layer.y + next.y) / 2,
            Math.sin(midAngle) * ((layer.radius + next.radius) / 2),
          ),
          new THREE.Vector3(
            Math.cos(midAngle) * next.radius,
            next.y,
            Math.sin(midAngle) * next.radius,
          ),
        ]);
        bridgeGeos.push(new THREE.TubeGeometry(bCurve, 16, 0.04, 12, false));
      }
    });

    return { cisternaeGeos: geos, bridges: bridgeGeos, ribosomeOffsets: pts };
  }, []);

  return (
    <group>
      {/* Flattened Rounded Cisternae Sheets */}
      {cisternaeGeos.map((geo, idx) => (
        <mesh key={idx} geometry={geo} scale={[1, 1.45, 1]} castShadow>
          <meshPhysicalMaterial
            color="#0891b2"
            emissive="#06b6d4"
            emissiveIntensity={highlighted ? 0.65 : 0.22}
            roughness={0.26}
            clearcoat={0.35}
          />
        </mesh>
      ))}

      {/* Inter-cisternal connecting bridges */}
      {bridges.map((geo, idx) => (
        <mesh key={idx} geometry={geo}>
          <meshPhysicalMaterial
            color="#0e7490"
            emissive="#06b6d4"
            emissiveIntensity={highlighted ? 0.55 : 0.18}
            roughness={0.3}
          />
        </mesh>
      ))}

      {/* Studded 2-Subunit Ribosomes */}
      {ribosomeOffsets.map((pos, idx) => (
        <group key={idx} position={pos}>
          <mesh>
            <sphereGeometry args={[0.032, 10, 10]} />
            <meshStandardMaterial
              color="#fda4af"
              emissive="#fb7185"
              emissiveIntensity={0.45}
            />
          </mesh>
          <mesh position={[0, 0.028, 0]}>
            <sphereGeometry args={[0.02, 8, 8]} />
            <meshStandardMaterial color="#fecdd3" />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function SmoothERMesh({ highlighted = false }: HighlightProps) {
  const { tubes, bulbs } = useMemo(() => {
    const defs = [
      [
        new THREE.Vector3(-0.38, -0.22, 0.02),
        new THREE.Vector3(-0.14, 0.16, 0.2),
        new THREE.Vector3(0.2, -0.04, 0.08),
        new THREE.Vector3(0.42, 0.24, -0.1),
      ],
      [
        new THREE.Vector3(-0.28, 0.28, -0.16),
        new THREE.Vector3(0.02, 0.06, 0.18),
        new THREE.Vector3(0.34, -0.26, 0.12),
      ],
      [
        new THREE.Vector3(-0.18, -0.34, 0.14),
        new THREE.Vector3(0.14, 0.18, -0.16),
        new THREE.Vector3(-0.04, 0.36, 0.08),
      ],
      [
        new THREE.Vector3(-0.36, 0.04, -0.18),
        new THREE.Vector3(-0.05, -0.18, -0.06),
        new THREE.Vector3(0.28, 0.12, 0.22),
      ],
      [
        new THREE.Vector3(0.08, -0.34, -0.14),
        new THREE.Vector3(0.26, -0.06, -0.22),
        new THREE.Vector3(0.12, 0.32, -0.06),
      ],
    ];

    const tubeGeos = defs.map(
      (pts) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.058, 14, false),
    );
    // Rounded terminal caps at tube endpoints
    const terminalBulbs: [number, number, number][] = defs.flatMap((pts) => [
      [pts[0].x, pts[0].y, pts[0].z],
      [pts[pts.length - 1].x, pts[pts.length - 1].y, pts[pts.length - 1].z],
    ]);

    return { tubes: tubeGeos, bulbs: terminalBulbs };
  }, []);

  return (
    <group>
      {tubes.map((geo, idx) => (
        <mesh key={idx} geometry={geo} castShadow>
          <meshPhysicalMaterial
            color="#14b8a6"
            emissive="#0d9488"
            emissiveIntensity={highlighted ? 0.65 : 0.24}
            roughness={0.22}
            clearcoat={0.4}
          />
        </mesh>
      ))}
      {bulbs.map((pos, idx) => (
        <mesh key={idx} position={pos}>
          <sphereGeometry args={[0.064, 14, 14]} />
          <meshPhysicalMaterial
            color="#2dd4bf"
            emissive="#0d9488"
            emissiveIntensity={highlighted ? 0.7 : 0.28}
            roughness={0.22}
            clearcoat={0.4}
          />
        </mesh>
      ))}
    </group>
  );
}
