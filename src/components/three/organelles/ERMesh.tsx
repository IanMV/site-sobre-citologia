import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';

const NO_RAYCAST = () => null;

export function RoughERMesh() {
  const riboLargeRef = useRef<THREE.InstancedMesh>(null);
  const riboSmallRef = useRef<THREE.InstancedMesh>(null);

  const { cisternaeGeos, bridges, ribosomeOffsets, hitProxyGeo } = useMemo(() => {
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

        if (i % 2 === 1) {
          pts.push([
            Math.cos(angle) * (r + 0.072),
            y + (i % 4 === 1 ? 0.035 : -0.035),
            Math.sin(angle) * (r + 0.072),
          ]);
        }
      }
      const curve = new THREE.CatmullRomCurve3(curvePts);
      geos.push(new THREE.TubeGeometry(curve, 40, 0.068, 12, false));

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
        bridgeGeos.push(new THREE.TubeGeometry(bCurve, 12, 0.04, 8, false));
      }
    });

    const proxyPts: THREE.Vector3[] = [];
    for (let i = 0; i <= 8; i++) {
      const a = THREE.MathUtils.lerp(-0.84, 0.98, i / 8);
      proxyPts.push(new THREE.Vector3(Math.cos(a) * 1.24, 0.09, Math.sin(a) * 1.24));
    }
    const proxyGeo = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3(proxyPts),
      8,
      0.26,
      5,
      false,
    );

    return {
      cisternaeGeos: geos,
      bridges: bridgeGeos,
      ribosomeOffsets: pts,
      hitProxyGeo: proxyGeo,
    };
  }, []);

  useEffect(() => {
    return () => {
      cisternaeGeos.forEach((g) => g.dispose());
      bridges.forEach((g) => g.dispose());
      hitProxyGeo.dispose();
    };
  }, [cisternaeGeos, bridges, hitProxyGeo]);

  useLayoutEffect(() => {
    if (!riboLargeRef.current || !riboSmallRef.current) return;
    const dummy = new THREE.Object3D();
    ribosomeOffsets.forEach((pos, idx) => {
      dummy.position.set(pos[0], pos[1], pos[2]);
      dummy.updateMatrix();
      riboLargeRef.current!.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(pos[0], pos[1] + 0.028, pos[2]);
      dummy.updateMatrix();
      riboSmallRef.current!.setMatrixAt(idx, dummy.matrix);
    });
    riboLargeRef.current.instanceMatrix.needsUpdate = true;
    riboSmallRef.current.instanceMatrix.needsUpdate = true;
  }, [ribosomeOffsets]);

  return (
    <group>
      {/* Low-poly curved hit-proxy (80 triangles instead of 3,840!) */}
      <mesh geometry={hitProxyGeo} scale={[1, 1.45, 1]} userData={{ hitProxy: true }}>
        <meshBasicMaterial transparent opacity={0} depthWrite={false} colorWrite={false} />
      </mesh>

      {cisternaeGeos.map((geo, idx) => (
        <mesh
          key={idx}
          geometry={geo}
          scale={[1, 1.45, 1]}
          castShadow
          raycast={NO_RAYCAST}
        >
          <meshStandardMaterial
            color="#0891b2"
            emissive="#06b6d4"
            emissiveIntensity={0.22}
            roughness={0.26}
            metalness={0.08}
          />
        </mesh>
      ))}

      {bridges.map((geo, idx) => (
        <mesh key={idx} geometry={geo} raycast={NO_RAYCAST}>
          <meshStandardMaterial
            color="#0e7490"
            emissive="#06b6d4"
            emissiveIntensity={0.18}
            roughness={0.3}
          />
        </mesh>
      ))}

      {/* Instanced 2-Subunit Ribosomes (64 meshes -> 2 draw calls!) */}
      <instancedMesh
        ref={riboLargeRef}
        args={[undefined, undefined, ribosomeOffsets.length]}
        raycast={NO_RAYCAST}
      >
        <sphereGeometry args={[0.032, 8, 8]} />
        <meshStandardMaterial color="#fda4af" emissive="#fb7185" emissiveIntensity={0.45} />
      </instancedMesh>
      <instancedMesh
        ref={riboSmallRef}
        args={[undefined, undefined, ribosomeOffsets.length]}
        raycast={NO_RAYCAST}
      >
        <sphereGeometry args={[0.02, 6, 6]} />
        <meshStandardMaterial color="#fecdd3" />
      </instancedMesh>
    </group>
  );
}

export function SmoothERMesh() {
  const bulbsRef = useRef<THREE.InstancedMesh>(null);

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
      (pts) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 28, 0.058, 10, false),
    );
    const terminalBulbs: [number, number, number][] = defs.flatMap((pts) => [
      [pts[0].x, pts[0].y, pts[0].z],
      [pts[pts.length - 1].x, pts[pts.length - 1].y, pts[pts.length - 1].z],
    ]);

    return { tubes: tubeGeos, bulbs: terminalBulbs };
  }, []);

  useEffect(() => {
    return () => {
      tubes.forEach((g) => g.dispose());
    };
  }, [tubes]);

  useLayoutEffect(() => {
    if (!bulbsRef.current) return;
    const dummy = new THREE.Object3D();
    bulbs.forEach((pos, idx) => {
      dummy.position.set(pos[0], pos[1], pos[2]);
      dummy.updateMatrix();
      bulbsRef.current!.setMatrixAt(idx, dummy.matrix);
    });
    bulbsRef.current.instanceMatrix.needsUpdate = true;
  }, [bulbs]);

  return (
    <group>
      {/* Fast bounding sphere hit-proxy (140 triangles instead of 2,800!) */}
      <mesh userData={{ hitProxy: true }}>
        <sphereGeometry args={[0.44, 10, 8]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} colorWrite={false} />
      </mesh>

      {tubes.map((geo, idx) => (
        <mesh key={idx} geometry={geo} castShadow raycast={NO_RAYCAST}>
          <meshStandardMaterial
            color="#14b8a6"
            emissive="#0d9488"
            emissiveIntensity={0.24}
            roughness={0.22}
            metalness={0.06}
          />
        </mesh>
      ))}
      <instancedMesh
        ref={bulbsRef}
        args={[undefined, undefined, bulbs.length]}
        raycast={NO_RAYCAST}
      >
        <sphereGeometry args={[0.064, 10, 10]} />
        <meshStandardMaterial
          color="#2dd4bf"
          emissive="#0d9488"
          emissiveIntensity={0.28}
          roughness={0.22}
        />
      </instancedMesh>
    </group>
  );
}
