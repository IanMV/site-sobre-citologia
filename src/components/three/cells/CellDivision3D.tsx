import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useSharedGeometries } from '@/components/three/organelles/sharedGeometries';
import { useCellStore } from '@/store/useCellStore';

const NO_RAYCAST = () => null;

interface ChromatidTarget {
  pos: [number, number, number];
  rot: [number, number, number];
  scale: number;
}

interface DivisionSharedGeos {
  chromatidArm: THREE.CapsuleGeometry;
  centromere: THREE.SphereGeometry;
  cellLobe: THREE.SphereGeometry;
  nuclearEnvelope: THREE.SphereGeometry;
  centrioleBarrel: THREE.CylinderGeometry;
  spindleLines: THREE.TubeGeometry[];
}

function useDivisionGeometries(): DivisionSharedGeos {
  return useSharedGeometries(
    'division:shared',
    () => {
      const offsets = [-0.95, -0.35, 0.35, 0.95];
      const spindleLines = offsets.map((y) => {
        const curve = new THREE.QuadraticBezierCurve3(
          new THREE.Vector3(-2.15, 0, 0),
          new THREE.Vector3(0, y * 1.15, 0),
          new THREE.Vector3(2.15, 0, 0),
        );
        return new THREE.TubeGeometry(curve, 24, 0.012, 6, false);
      });

      return {
        chromatidArm: new THREE.CapsuleGeometry(0.055, 0.22, 8, 12),
        centromere: new THREE.SphereGeometry(0.068, 12, 12),
        cellLobe: new THREE.SphereGeometry(1, 36, 28),
        nuclearEnvelope: new THREE.SphereGeometry(1, 24, 20),
        centrioleBarrel: new THREE.CylinderGeometry(0.09, 0.09, 0.34, 10),
        spindleLines,
      };
    },
    (geos) => {
      geos.chromatidArm.dispose();
      geos.centromere.dispose();
      geos.cellLobe.dispose();
      geos.nuclearEnvelope.dispose();
      geos.centrioleBarrel.dispose();
      geos.spindleLines.forEach((g) => g.dispose());
    },
  );
}

const CHROMO_COLORS = ['#ffffff', '#6699ff', '#99ccff', '#2563eb'];

function ChromatidBar({
  color,
  target,
  decondensed,
  armGeo,
  centromereGeo,
}: {
  color: string;
  target: ChromatidTarget;
  decondensed: boolean;
  armGeo: THREE.BufferGeometry;
  centromereGeo: THREE.BufferGeometry;
}) {
  const ref = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (!ref.current) return;
    const speed = Math.min(1, delta * 4.2);
    const wobble = Math.sin(state.clock.elapsedTime * 1.8 + target.pos[1] * 3) * 0.03;

    ref.current.position.x = THREE.MathUtils.lerp(ref.current.position.x, target.pos[0], speed);
    ref.current.position.y = THREE.MathUtils.lerp(
      ref.current.position.y,
      target.pos[1] + wobble,
      speed,
    );
    ref.current.position.z = THREE.MathUtils.lerp(ref.current.position.z, target.pos[2], speed);

    ref.current.rotation.x = THREE.MathUtils.lerp(ref.current.rotation.x, target.rot[0], speed);
    ref.current.rotation.y = THREE.MathUtils.lerp(ref.current.rotation.y, target.rot[1], speed);
    ref.current.rotation.z = THREE.MathUtils.lerp(ref.current.rotation.z, target.rot[2], speed);

    const s = decondensed ? target.scale * 0.72 : target.scale;
    ref.current.scale.setScalar(THREE.MathUtils.lerp(ref.current.scale.x, s, speed));
  });

  return (
    <group ref={ref}>
      {/* Upper and lower chromatid arms forming a curved rod */}
      <mesh
        geometry={armGeo}
        position={[0, 0.14, 0]}
        rotation={[0, 0, 0.12]}
        raycast={NO_RAYCAST}
      >
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={decondensed ? 0.25 : 0.75}
          roughness={0.25}
        />
      </mesh>
      <mesh
        geometry={armGeo}
        position={[0, -0.14, 0]}
        rotation={[0, 0, -0.12]}
        raycast={NO_RAYCAST}
      >
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={decondensed ? 0.25 : 0.75}
          roughness={0.25}
        />
      </mesh>
      {/* Centromere bead */}
      <mesh geometry={centromereGeo} raycast={NO_RAYCAST}>
        <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.7} />
      </mesh>
    </group>
  );
}

function AnimatedCellLobe({
  geometry,
  targetPos,
  targetScale,
  opacity,
  color = '#3b82f6',
}: {
  geometry: THREE.BufferGeometry;
  targetPos: [number, number, number];
  targetScale: [number, number, number];
  opacity: number;
  color?: string;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const matRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const settledRef = useRef(false);

  useEffect(() => {
    settledRef.current = false;
  }, [targetPos, targetScale, opacity]);

  useFrame((_, delta) => {
    if (settledRef.current || !meshRef.current || !matRef.current) return;
    const speed = Math.min(1, delta * 3.8);
    const m = meshRef.current;
    const mat = matRef.current;

    m.position.x = THREE.MathUtils.lerp(m.position.x, targetPos[0], speed);
    m.position.y = THREE.MathUtils.lerp(m.position.y, targetPos[1], speed);
    m.position.z = THREE.MathUtils.lerp(m.position.z, targetPos[2], speed);
    m.scale.x = THREE.MathUtils.lerp(m.scale.x, targetScale[0], speed);
    m.scale.y = THREE.MathUtils.lerp(m.scale.y, targetScale[1], speed);
    m.scale.z = THREE.MathUtils.lerp(m.scale.z, targetScale[2], speed);
    mat.opacity = THREE.MathUtils.lerp(mat.opacity, opacity, speed);
    m.visible = mat.opacity > 0.004;

    if (
      Math.abs(m.position.x - targetPos[0]) < 0.003 &&
      Math.abs(m.position.y - targetPos[1]) < 0.003 &&
      Math.abs(m.position.z - targetPos[2]) < 0.003 &&
      Math.abs(m.scale.x - targetScale[0]) < 0.003 &&
      Math.abs(m.scale.y - targetScale[1]) < 0.003 &&
      Math.abs(m.scale.z - targetScale[2]) < 0.003 &&
      Math.abs(mat.opacity - opacity) < 0.003
    ) {
      m.position.set(targetPos[0], targetPos[1], targetPos[2]);
      m.scale.set(targetScale[0], targetScale[1], targetScale[2]);
      mat.opacity = opacity;
      m.visible = opacity > 0.004;
      settledRef.current = true;
    }
  });

  return (
    <mesh ref={meshRef} geometry={geometry} visible={opacity > 0.004} raycast={NO_RAYCAST}>
      <meshPhysicalMaterial
        ref={matRef}
        color={color}
        emissive="#1d4ed8"
        emissiveIntensity={0.28}
        roughness={0.18}
        transparent
        opacity={opacity}
        side={THREE.DoubleSide}
        depthWrite={false}
      />
    </mesh>
  );
}

function AnimatedNuclearEnvelope({
  geometry,
  targetPos,
  targetRadius,
  targetOpacity,
}: {
  geometry: THREE.BufferGeometry;
  targetPos: [number, number, number];
  targetRadius: number;
  targetOpacity: number;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const matRef = useRef<THREE.MeshStandardMaterial>(null);
  const settledRef = useRef(false);

  useEffect(() => {
    settledRef.current = false;
  }, [targetPos, targetRadius, targetOpacity]);

  useFrame((_, delta) => {
    if (settledRef.current || !meshRef.current || !matRef.current) return;
    const speed = Math.min(1, delta * 4);
    const m = meshRef.current;
    const mat = matRef.current;

    m.position.x = THREE.MathUtils.lerp(m.position.x, targetPos[0], speed);
    m.position.y = THREE.MathUtils.lerp(m.position.y, targetPos[1], speed);
    m.position.z = THREE.MathUtils.lerp(m.position.z, targetPos[2], speed);
    m.scale.setScalar(THREE.MathUtils.lerp(m.scale.x, targetRadius, speed));
    mat.opacity = THREE.MathUtils.lerp(mat.opacity, targetOpacity, speed);
    m.visible = mat.opacity > 0.004;

    if (
      Math.abs(m.position.x - targetPos[0]) < 0.003 &&
      Math.abs(m.position.y - targetPos[1]) < 0.003 &&
      Math.abs(m.position.z - targetPos[2]) < 0.003 &&
      Math.abs(m.scale.x - targetRadius) < 0.003 &&
      Math.abs(mat.opacity - targetOpacity) < 0.003
    ) {
      m.position.set(targetPos[0], targetPos[1], targetPos[2]);
      m.scale.setScalar(targetRadius);
      mat.opacity = targetOpacity;
      m.visible = targetOpacity > 0.004;
      settledRef.current = true;
    }
  });

  return (
    <mesh
      ref={meshRef}
      geometry={geometry}
      visible={targetOpacity > 0.004}
      raycast={NO_RAYCAST}
    >
      <meshStandardMaterial
        ref={matRef}
        color="#a855f7"
        emissive="#7e22ce"
        emissiveIntensity={0.45}
        roughness={0.3}
        transparent
        opacity={targetOpacity}
        depthWrite={false}
      />
    </mesh>
  );
}

function CentriolePole({
  geometry,
  targetPos,
  visible,
}: {
  geometry: THREE.BufferGeometry;
  targetPos: [number, number, number];
  visible: boolean;
}) {
  const ref = useRef<THREE.Group>(null);
  const settledRef = useRef(false);

  useEffect(() => {
    settledRef.current = false;
  }, [targetPos, visible]);

  useFrame((_, delta) => {
    if (settledRef.current || !ref.current) return;
    const speed = Math.min(1, delta * 4.5);
    const g = ref.current;
    g.position.x = THREE.MathUtils.lerp(g.position.x, targetPos[0], speed);
    g.position.y = THREE.MathUtils.lerp(g.position.y, targetPos[1], speed);
    g.position.z = THREE.MathUtils.lerp(g.position.z, targetPos[2], speed);
    const s = visible ? 1 : 0.001;
    const nextScale = THREE.MathUtils.lerp(g.scale.x, s, speed);
    g.scale.setScalar(nextScale);
    g.visible = nextScale > 0.005;

    if (
      Math.abs(g.position.x - targetPos[0]) < 0.003 &&
      Math.abs(g.position.y - targetPos[1]) < 0.003 &&
      Math.abs(g.position.z - targetPos[2]) < 0.003 &&
      Math.abs(nextScale - s) < 0.003
    ) {
      g.position.set(targetPos[0], targetPos[1], targetPos[2]);
      g.scale.setScalar(s);
      g.visible = visible;
      settledRef.current = true;
    }
  });

  return (
    <group ref={ref} visible={visible}>
      <mesh geometry={geometry} rotation={[0, 0, Math.PI / 2]} raycast={NO_RAYCAST}>
        <meshStandardMaterial color="#e2e8f0" emissive="#99ccff" emissiveIntensity={0.85} />
      </mesh>
      <mesh geometry={geometry} position={[0, 0.14, 0]} raycast={NO_RAYCAST}>
        <meshStandardMaterial color="#e2e8f0" emissive="#99ccff" emissiveIntensity={0.85} />
      </mesh>
    </group>
  );
}

function SpindleBeams({
  lines,
  active,
  verticalSplit,
}: {
  lines: THREE.TubeGeometry[];
  active: boolean;
  verticalSplit: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const settledRef = useRef(false);

  useEffect(() => {
    settledRef.current = false;
  }, [active, verticalSplit]);

  useFrame((_, delta) => {
    if (settledRef.current || !groupRef.current) return;
    const speed = Math.min(1, delta * 4);
    const targetScale = active ? 1 : 0.001;
    const nextScale = THREE.MathUtils.lerp(groupRef.current.scale.x, targetScale, speed);
    groupRef.current.scale.setScalar(nextScale);
    groupRef.current.visible = nextScale > 0.005;

    if (Math.abs(nextScale - targetScale) < 0.003) {
      groupRef.current.scale.setScalar(targetScale);
      groupRef.current.visible = active;
      settledRef.current = true;
    }
  });

  if (verticalSplit) {
    return (
      <group ref={groupRef} visible={active}>
        {[-1.75, 1.75].map((cx) => (
          <group key={cx} position={[cx, 0, 0]} rotation={[0, 0, Math.PI / 2]} scale={0.62}>
            {lines.map((geo, idx) => (
              <mesh key={idx} geometry={geo} raycast={NO_RAYCAST}>
                <meshBasicMaterial color="#6699ff" transparent opacity={0.45} />
              </mesh>
            ))}
          </group>
        ))}
      </group>
    );
  }

  return (
    <group ref={groupRef} visible={active}>
      {lines.map((geo, idx) => (
        <mesh key={idx} geometry={geo} raycast={NO_RAYCAST}>
          <meshBasicMaterial color="#6699ff" transparent opacity={0.48} />
        </mesh>
      ))}
    </group>
  );
}

export function CellDivision3D() {
  const divisionType = useCellStore((s) => s.divisionType);
  const phase = useCellStore((s) => s.divisionPhaseIndex);
  const geos = useDivisionGeometries();

  const isMeiosis = divisionType === 'meiosis';
  const isMeiosisII = isMeiosis && phase >= 5;

  // Compute 4 cell lobes (lobes 0 & 1 used in Mitosis/Meiosis I; all 4 separate in Meiosis II)
  const lobes = useMemo(() => {
    if (!isMeiosis) {
      // Mitosis: 0=Interfase, 1=Prófase, 2=Metáfase, 3=Anáfase, 4=Telófase
      const sepX = phase === 3 ? 0.72 : phase === 4 ? 1.75 : 0;
      const sx = phase === 3 ? 1.85 : phase === 4 ? 1.55 : 2.35;
      const sy = phase === 3 ? 1.75 : phase === 4 ? 1.55 : 2.15;
      return [
        { pos: [-sepX, 0, 0] as [number, number, number], scale: [sx, sy, sy] as [number, number, number], opacity: 0.22 },
        { pos: [sepX, 0, 0] as [number, number, number], scale: [sx, sy, sy] as [number, number, number], opacity: phase >= 3 ? 0.22 : 0 },
        { pos: [-sepX, 0, 0] as [number, number, number], scale: [0.1, 0.1, 0.1] as [number, number, number], opacity: 0 },
        { pos: [sepX, 0, 0] as [number, number, number], scale: [0.1, 0.1, 0.1] as [number, number, number], opacity: 0 },
      ];
    }

    // Meiosis: 0=Interfase, 1=ProfI, 2=MetI, 3=AnaI, 4=TelI, 5=ProfII, 6=MetII, 7=AnaII, 8=TelII
    if (phase <= 4) {
      const sepX = phase === 3 ? 0.75 : phase === 4 ? 1.75 : 0;
      const s = phase === 4 ? 1.5 : phase === 3 ? 1.8 : 2.35;
      return [
        { pos: [-sepX, 0, 0] as [number, number, number], scale: [s, s * 0.94, s * 0.94] as [number, number, number], opacity: 0.22 },
        { pos: [sepX, 0, 0] as [number, number, number], scale: [s, s * 0.94, s * 0.94] as [number, number, number], opacity: phase >= 3 ? 0.22 : 0 },
        { pos: [-sepX, 0, 0] as [number, number, number], scale: [0.1, 0.1, 0.1] as [number, number, number], opacity: 0 },
        { pos: [sepX, 0, 0] as [number, number, number], scale: [0.1, 0.1, 0.1] as [number, number, number], opacity: 0 },
      ];
    }

    // Meiosis II: 2 cells split vertically into 4 haploid cells
    const sepY = phase === 7 ? 0.55 : phase === 8 ? 1.32 : 0;
    const s = phase === 8 ? 1.15 : phase === 7 ? 1.28 : 1.48;
    return [
      { pos: [-1.75, sepY, 0] as [number, number, number], scale: [s, s, s] as [number, number, number], opacity: 0.22 },
      { pos: [1.75, sepY, 0] as [number, number, number], scale: [s, s, s] as [number, number, number], opacity: 0.22 },
      { pos: [-1.75, -sepY, 0] as [number, number, number], scale: [s, s, s] as [number, number, number], opacity: phase >= 7 ? 0.22 : 0 },
      { pos: [1.75, -sepY, 0] as [number, number, number], scale: [s, s, s] as [number, number, number], opacity: phase >= 7 ? 0.22 : 0 },
    ];
  }, [isMeiosis, phase]);

  // Nuclear envelopes state
  const nuclei = useMemo(() => {
    if (!isMeiosis) {
      if (phase === 0) {
        return [
          { pos: [0, 0, 0] as [number, number, number], radius: 1.15, opacity: 0.34 },
          { pos: [0, 0, 0] as [number, number, number], radius: 0.2, opacity: 0 },
          { pos: [0, 0, 0] as [number, number, number], radius: 0.2, opacity: 0 },
          { pos: [0, 0, 0] as [number, number, number], radius: 0.2, opacity: 0 },
        ];
      }
      if (phase === 4) {
        return [
          { pos: [-1.75, 0, 0] as [number, number, number], radius: 0.88, opacity: 0.36 },
          { pos: [1.75, 0, 0] as [number, number, number], radius: 0.88, opacity: 0.36 },
          { pos: [0, 0, 0] as [number, number, number], radius: 0.1, opacity: 0 },
          { pos: [0, 0, 0] as [number, number, number], radius: 0.1, opacity: 0 },
        ];
      }
      return Array.from({ length: 4 }, () => ({
        pos: [0, 0, 0] as [number, number, number],
        radius: 0.2,
        opacity: 0,
      }));
    }

    // Meiosis nuclear envelopes
    if (phase === 0) {
      return [
        { pos: [0, 0, 0] as [number, number, number], radius: 1.15, opacity: 0.34 },
        { pos: [0, 0, 0] as [number, number, number], radius: 0.1, opacity: 0 },
        { pos: [0, 0, 0] as [number, number, number], radius: 0.1, opacity: 0 },
        { pos: [0, 0, 0] as [number, number, number], radius: 0.1, opacity: 0 },
      ];
    }
    if (phase === 4) {
      return [
        { pos: [-1.75, 0, 0] as [number, number, number], radius: 0.82, opacity: 0.34 },
        { pos: [1.75, 0, 0] as [number, number, number], radius: 0.82, opacity: 0.34 },
        { pos: [0, 0, 0] as [number, number, number], radius: 0.1, opacity: 0 },
        { pos: [0, 0, 0] as [number, number, number], radius: 0.1, opacity: 0 },
      ];
    }
    if (phase === 8) {
      return [
        { pos: [-1.75, 1.32, 0] as [number, number, number], radius: 0.64, opacity: 0.36 },
        { pos: [1.75, 1.32, 0] as [number, number, number], radius: 0.64, opacity: 0.36 },
        { pos: [-1.75, -1.32, 0] as [number, number, number], radius: 0.64, opacity: 0.36 },
        { pos: [1.75, -1.32, 0] as [number, number, number], radius: 0.64, opacity: 0.36 },
      ];
    }
    return Array.from({ length: 4 }, () => ({
      pos: [0, 0, 0] as [number, number, number],
      radius: 0.2,
      opacity: 0,
    }));
  }, [isMeiosis, phase]);

  // 8 chromatids (4 pairs: indices 0..3 left-sister, 4..7 right-sister)
  const chromatids = useMemo<{ color: string; target: ChromatidTarget }[]>(() => {
    const ys = [-0.92, -0.32, 0.32, 0.92];

    if (!isMeiosis) {
      return Array.from({ length: 8 }, (_, i) => {
        const pairIdx = i % 4;
        const isRightSister = i >= 4;
        const side = isRightSister ? 1 : -1;
        const y = ys[pairIdx];
        const color = CHROMO_COLORS[pairIdx];

        // Interfase: loose inside central nucleus
        if (phase === 0) {
          return {
            color,
            target: {
              pos: [side * 0.24 + (pairIdx % 2 === 0 ? -0.15 : 0.15), y * 0.45, (pairIdx - 1.5) * 0.18],
              rot: [pairIdx * 0.5, side * 0.4, side * 0.5],
              scale: 0.85,
            },
          };
        }
        // Prófase: condensed X pairs scattered slightly around center
        if (phase === 1) {
          const offsetX = pairIdx % 2 === 0 ? -0.38 : 0.38;
          return {
            color,
            target: {
              pos: [offsetX + side * 0.04, y * 0.72, (pairIdx - 1.5) * 0.16],
              rot: [0.2, 0.15, side * 0.28],
              scale: 1,
            },
          };
        }
        // Metáfase: crisp equatorial alignment at x = 0
        if (phase === 2) {
          return {
            color,
            target: {
              pos: [side * 0.04, y, 0],
              rot: [0, 0, side * 0.26],
              scale: 1.05,
            },
          };
        }
        // Anáfase: sister chromatids pulled to opposite poles (-X and +X)
        if (phase === 3) {
          return {
            color,
            target: {
              pos: [side * 1.25, y * 0.75, 0],
              rot: [0, 0, side * -0.35],
              scale: 0.98,
            },
          };
        }
        // Telófase: inside two newly formed daughter nuclei
        return {
          color,
          target: {
            pos: [side * 1.75 + (pairIdx % 2 === 0 ? -0.14 : 0.14), y * 0.42, (pairIdx - 1.5) * 0.1],
            rot: [0.3, side * 0.4, side * 0.2],
            scale: 0.82,
          },
        };
      });
    }

    // MEIOSIS (8 chromatids = 2 homologous pairs of X chromosomes)
    // pair 0 & 1 = Homologous Pair A (chromo 0 = left cell, chromo 1 = right cell in Meiosis I)
    // pair 2 & 3 = Homologous Pair B (chromo 2 = left cell, chromo 3 = right cell in Meiosis I)
    return Array.from({ length: 8 }, (_, i) => {
      const chromoIdx = i % 4; // 0,1,2,3
      const isSecondChromatid = i >= 4;
      const cSide = isSecondChromatid ? 1 : -1;
      const homoSide = chromoIdx % 2 === 0 ? -1 : 1; // which cell in Meiosis I
      const rowY = chromoIdx < 2 ? 0.55 : -0.55;
      const color = CHROMO_COLORS[chromoIdx];

      if (phase === 0) {
        return {
          color,
          target: {
            pos: [homoSide * 0.25 + cSide * 0.05, rowY * 0.65, (chromoIdx - 1.5) * 0.15],
            rot: [0.3, chromoIdx * 0.4, cSide * 0.3],
            scale: 0.82,
          },
        };
      }
      if (phase === 1) {
        // Prófase I: homologous pairing (bivalents touching for crossing-over!)
        return {
          color,
          target: {
            pos: [homoSide * 0.18 + cSide * 0.04, rowY * 0.85, 0],
            rot: [0, 0.15, cSide * 0.25],
            scale: 1,
          },
        };
      }
      if (phase === 2) {
        // Metáfase I: homologous pairs aligned at equator
        return {
          color,
          target: {
            pos: [homoSide * 0.28 + cSide * 0.04, rowY * 1.15, 0],
            rot: [0, 0, cSide * 0.24],
            scale: 1.02,
          },
        };
      }
      if (phase === 3) {
        // Anáfase I: whole homologous X chromosomes pulled to opposite poles!
        return {
          color,
          target: {
            pos: [homoSide * 1.25 + cSide * 0.04, rowY * 0.85, 0],
            rot: [0, 0, cSide * 0.24],
            scale: 0.98,
          },
        };
      }
      if (phase === 4) {
        // Telófase I: inside 2 haploid-count nuclei (still duplicated X)
        return {
          color,
          target: {
            pos: [homoSide * 1.75 + cSide * 0.04, rowY * 0.62, 0],
            rot: [0.2, 0.2, cSide * 0.22],
            scale: 0.85,
          },
        };
      }
      if (phase === 5) {
        // Prófase II: recondense inside the 2 cells
        return {
          color,
          target: {
            pos: [homoSide * 1.75 + (chromoIdx < 2 ? -0.25 : 0.25) + cSide * 0.04, rowY * 0.25, 0],
            rot: [0, 0, Math.PI / 2 + cSide * 0.22],
            scale: 0.9,
          },
        };
      }
      if (phase === 6) {
        // Metáfase II: align horizontally along y = 0 inside each of the 2 cells
        return {
          color,
          target: {
            pos: [homoSide * 1.75 + (chromoIdx < 2 ? -0.35 : 0.35), cSide * 0.04, 0],
            rot: [0, 0, Math.PI / 2 + cSide * 0.25],
            scale: 0.92,
          },
        };
      }
      if (phase === 7) {
        // Anáfase II: chromatids split vertically toward +Y and -Y poles!
        return {
          color,
          target: {
            pos: [homoSide * 1.75 + (chromoIdx < 2 ? -0.28 : 0.28), cSide * 0.92, 0],
            rot: [0, 0, Math.PI / 2 + cSide * -0.25],
            scale: 0.88,
          },
        };
      }
      // Telófase II: 4 haploid daughter cells!
      return {
        color,
        target: {
          pos: [homoSide * 1.75 + (chromoIdx < 2 ? -0.18 : 0.18), cSide * 1.32, 0],
          rot: [0.2, 0.3, Math.PI / 2],
          scale: 0.76,
        },
      };
    });
  }, [isMeiosis, phase]);

  const showSpindle =
    (!isMeiosis && (phase === 1 || phase === 2 || phase === 3)) ||
    (isMeiosis && (phase === 1 || phase === 2 || phase === 3 || phase === 5 || phase === 6 || phase === 7));

  const decondensed =
    phase === 0 || (!isMeiosis && phase === 4) || (isMeiosis && (phase === 4 || phase === 8));

  const poleX = phase === 0 ? 0.25 : phase === 4 ? 2.55 : 2.2;

  return (
    <group>
      {/* Cell Membrane Lobes */}
      {lobes.map((lobe, idx) => (
        <AnimatedCellLobe
          key={idx}
          geometry={geos.cellLobe}
          targetPos={lobe.pos}
          targetScale={lobe.scale}
          opacity={lobe.opacity}
          color={idx % 2 === 0 ? '#3b82f6' : '#6366f1'}
        />
      ))}

      {/* Nuclear Envelopes */}
      {nuclei.map((n, idx) => (
        <AnimatedNuclearEnvelope
          key={idx}
          geometry={geos.nuclearEnvelope}
          targetPos={n.pos}
          targetRadius={n.radius}
          targetOpacity={n.opacity}
        />
      ))}

      {/* Spindle Fibers */}
      <SpindleBeams
        lines={geos.spindleLines}
        active={showSpindle}
        verticalSplit={isMeiosisII}
      />

      {/* Centriole Poles */}
      <CentriolePole
        geometry={geos.centrioleBarrel}
        targetPos={isMeiosisII ? [-1.75, 1.85, 0] : [-poleX, phase === 0 ? 1.55 : 0, 0]}
        visible
      />
      <CentriolePole
        geometry={geos.centrioleBarrel}
        targetPos={isMeiosisII ? [1.75, 1.85, 0] : [poleX, phase === 0 ? 1.55 : 0, 0]}
        visible
      />
      <CentriolePole
        geometry={geos.centrioleBarrel}
        targetPos={[-1.75, -1.85, 0]}
        visible={isMeiosisII}
      />
      <CentriolePole
        geometry={geos.centrioleBarrel}
        targetPos={[1.75, -1.85, 0]}
        visible={isMeiosisII}
      />

      {/* Chromosomes / Chromatids */}
      {chromatids.map((c, idx) => (
        <ChromatidBar
          key={idx}
          color={c.color}
          target={c.target}
          decondensed={decondensed}
          armGeo={geos.chromatidArm}
          centromereGeo={geos.centromere}
        />
      ))}
    </group>
  );
}
