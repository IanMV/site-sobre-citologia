import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';

const NO_RAYCAST = () => null;

const VESICLES: { pos: [number, number, number]; r: number }[] = [
  { pos: [0.34, 0.24, 0.46], r: 0.068 },
  { pos: [0.22, -0.02, 0.62], r: 0.078 },
  { pos: [0.32, -0.22, -0.45], r: 0.064 },
  { pos: [0.16, 0.14, -0.58], r: 0.072 },
  { pos: [0.44, 0.36, 0.24], r: 0.056 },
  { pos: [0.52, -0.14, 0.42], r: 0.052 },
];

export function GolgiMesh() {
  const endBulbsRef = useRef<THREE.InstancedMesh>(null);
  const vesicleShellsRef = useRef<THREE.InstancedMesh>(null);
  const vesicleCoresRef = useRef<THREE.InstancedMesh>(null);

  const { cisternae, endBulbs, hitProxyGeo } = useMemo(() => {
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
      for (let i = 0; i <= 16; i++) {
        const a = THREE.MathUtils.lerp(start, end, i / 16);
        pts.push(new THREE.Vector3(Math.cos(a) * cfg.radius, cfg.y, Math.sin(a) * cfg.radius));
      }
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
        36,
        cfg.thickness,
        12,
        false,
      );
    });

    const proxyPts: THREE.Vector3[] = [];
    const halfArc = Math.PI * 0.42;
    for (let i = 0; i <= 8; i++) {
      const a = THREE.MathUtils.lerp(-halfArc, halfArc, i / 8);
      proxyPts.push(new THREE.Vector3(Math.cos(a) * 0.46, 0, Math.sin(a) * 0.46));
    }
    const proxyGeo = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3(proxyPts),
      8,
      0.24,
      5,
      false,
    );

    return { cisternae: geos, endBulbs: bulbs, hitProxyGeo: proxyGeo };
  }, []);

  useEffect(() => {
    return () => {
      cisternae.forEach((g) => g.dispose());
      hitProxyGeo.dispose();
    };
  }, [cisternae, hitProxyGeo]);

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();

    if (endBulbsRef.current) {
      endBulbs.forEach((bulb, idx) => {
        dummy.position.set(bulb.pos[0], bulb.pos[1], bulb.pos[2]);
        dummy.scale.setScalar(bulb.r);
        dummy.updateMatrix();
        endBulbsRef.current!.setMatrixAt(idx, dummy.matrix);
      });
      endBulbsRef.current.instanceMatrix.needsUpdate = true;
    }

    if (vesicleShellsRef.current && vesicleCoresRef.current) {
      VESICLES.forEach((v, idx) => {
        dummy.position.set(v.pos[0], v.pos[1], v.pos[2]);
        dummy.scale.setScalar(v.r);
        dummy.updateMatrix();
        vesicleShellsRef.current!.setMatrixAt(idx, dummy.matrix);

        dummy.scale.setScalar(v.r * 0.48);
        dummy.updateMatrix();
        vesicleCoresRef.current!.setMatrixAt(idx, dummy.matrix);
      });
      vesicleShellsRef.current.instanceMatrix.needsUpdate = true;
      vesicleCoresRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [endBulbs]);

  return (
    <group rotation={[0, -Math.PI / 2, 0]}>
      {/* Low-poly arched hit-proxy (80 triangles instead of 5,184!) */}
      <mesh geometry={hitProxyGeo} userData={{ hitProxy: true }}>
        <meshBasicMaterial transparent opacity={0} depthWrite={false} colorWrite={false} />
      </mesh>

      {/* Smooth Arched Cisternae */}
      {cisternae.map((geo, idx) => (
        <mesh
          key={idx}
          geometry={geo}
          scale={[1, 0.72, 1]}
          castShadow
          raycast={NO_RAYCAST}
        >
          <meshStandardMaterial
            color="#eab308"
            emissive="#ca8a04"
            emissiveIntensity={0.26}
            roughness={0.24}
            metalness={0.08}
          />
        </mesh>
      ))}

      {/* Instanced Bulbous Cisternal Rims (12 meshes -> 1 draw call!) */}
      <instancedMesh
        ref={endBulbsRef}
        args={[undefined, undefined, endBulbs.length]}
        raycast={NO_RAYCAST}
      >
        <sphereGeometry args={[1, 12, 10]} />
        <meshStandardMaterial
          color="#facc15"
          emissive="#ca8a04"
          emissiveIntensity={0.3}
          roughness={0.22}
        />
      </instancedMesh>

      {/* Instanced Budding Secretory Vesicles (12 meshes -> 2 draw calls!) */}
      <instancedMesh
        ref={vesicleShellsRef}
        args={[undefined, undefined, VESICLES.length]}
        raycast={NO_RAYCAST}
      >
        <sphereGeometry args={[1, 14, 12]} />
        <meshStandardMaterial
          color="#fde047"
          emissive="#eab308"
          emissiveIntensity={0.34}
          roughness={0.2}
          transparent
          opacity={0.88}
        />
      </instancedMesh>
      <instancedMesh
        ref={vesicleCoresRef}
        args={[undefined, undefined, VESICLES.length]}
        raycast={NO_RAYCAST}
      >
        <sphereGeometry args={[1, 8, 8]} />
        <meshStandardMaterial color="#ffffff" emissive="#fef08a" emissiveIntensity={0.6} />
      </instancedMesh>
    </group>
  );
}
