import { useLayoutEffect, useRef } from 'react';
import * as THREE from 'three';

const BARREL_TRANSFORMS = [
  { pos: new THREE.Vector3(-0.16, 0.02, 0), rot: new THREE.Euler(0.2, 0, 0.15) },
  { pos: new THREE.Vector3(0.17, -0.06, 0.09), rot: new THREE.Euler(Math.PI / 2, 0.25, 0.1) },
];

const NO_RAYCAST = () => null;

/**
 * Anatomically faithful 9x3 microtubule triplet barrels collapsed from 74 draw calls
 * down to 3 InstancedMeshes + 1 lightweight invisible hit-proxy.
 */
export function CentriolesMesh() {
  const outerTubulesRef = useRef<THREE.InstancedMesh>(null);
  const midTubulesRef = useRef<THREE.InstancedMesh>(null);
  const spokesRef = useRef<THREE.InstancedMesh>(null);

  useLayoutEffect(() => {
    if (!outerTubulesRef.current || !midTubulesRef.current || !spokesRef.current) return;

    const barrelMat = new THREE.Matrix4();
    const tripletMat = new THREE.Matrix4();
    const localMat = new THREE.Matrix4();
    const finalMat = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const s = new THREE.Vector3(1, 1, 1);
    const p = new THREE.Vector3();
    const spokeQuat = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, Math.PI / 2));

    let outerIdx = 0;
    let midIdx = 0;
    let spokeIdx = 0;

    for (const barrel of BARREL_TRANSFORMS) {
      q.setFromEuler(barrel.rot);
      barrelMat.compose(barrel.pos, q, s);

      for (let i = 0; i < 9; i++) {
        const angle = (i / 9) * Math.PI * 2;
        const radius = 0.125;
        q.setFromEuler(new THREE.Euler(0, -angle + 0.42, 0));
        p.set(Math.cos(angle) * radius, 0, Math.sin(angle) * radius);
        tripletMat.compose(p, q, s);
        tripletMat.premultiply(barrelMat);

        // 3 tubules per triplet (2 outer #eab308 + 1 middle #fde047)
        for (let subIdx = 0; subIdx < 3; subIdx++) {
          const offset = (subIdx - 1) * 0.022;
          p.set(offset, 0, 0);
          localMat.compose(p, new THREE.Quaternion(), s);
          finalMat.multiplyMatrices(tripletMat, localMat);
          if (subIdx === 1) {
            midTubulesRef.current.setMatrixAt(midIdx++, finalMat);
          } else {
            outerTubulesRef.current.setMatrixAt(outerIdx++, finalMat);
          }
        }

        // Radial cartwheel spoke
        p.set(-0.05, 0, 0);
        localMat.compose(p, spokeQuat, s);
        finalMat.multiplyMatrices(tripletMat, localMat);
        spokesRef.current.setMatrixAt(spokeIdx++, finalMat);
      }
    }

    outerTubulesRef.current.instanceMatrix.needsUpdate = true;
    midTubulesRef.current.instanceMatrix.needsUpdate = true;
    spokesRef.current.instanceMatrix.needsUpdate = true;
  }, []);

  return (
    <group>
      {/* Fast 12-triangle invisible hit-box for instant raycasting */}
      <mesh userData={{ hitProxy: true }}>
        <boxGeometry args={[0.64, 0.48, 0.48]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} colorWrite={false} />
      </mesh>

      {/* 36 Outer Tubules (1 draw call) */}
      <instancedMesh
        ref={outerTubulesRef}
        args={[undefined, undefined, 36]}
        raycast={NO_RAYCAST}
      >
        <cylinderGeometry args={[0.012, 0.012, 0.42, 8]} />
        <meshStandardMaterial
          color="#eab308"
          emissive="#ca8a04"
          emissiveIntensity={0.32}
          roughness={0.24}
        />
      </instancedMesh>

      {/* 18 Center Tubules (1 draw call) */}
      <instancedMesh
        ref={midTubulesRef}
        args={[undefined, undefined, 18]}
        raycast={NO_RAYCAST}
      >
        <cylinderGeometry args={[0.012, 0.012, 0.42, 8]} />
        <meshStandardMaterial
          color="#fde047"
          emissive="#ca8a04"
          emissiveIntensity={0.34}
          roughness={0.22}
        />
      </instancedMesh>

      {/* 18 Radial Spokes (1 draw call) */}
      <instancedMesh ref={spokesRef} args={[undefined, undefined, 18]} raycast={NO_RAYCAST}>
        <cylinderGeometry args={[0.004, 0.004, 0.1, 5]} />
        <meshStandardMaterial color="#fef08a" transparent opacity={0.6} />
      </instancedMesh>

      {/* 2 Central Cartwheel Hubs */}
      {BARREL_TRANSFORMS.map((b, idx) => (
        <mesh
          key={idx}
          position={[b.pos.x, b.pos.y, b.pos.z]}
          rotation={[b.rot.x, b.rot.y, b.rot.z]}
          raycast={NO_RAYCAST}
        >
          <cylinderGeometry args={[0.024, 0.024, 0.36, 10]} />
          <meshStandardMaterial
            color="#fef9c3"
            emissive="#eab308"
            emissiveIntensity={0.5}
            roughness={0.3}
          />
        </mesh>
      ))}
    </group>
  );
}
