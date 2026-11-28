import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { useCellStore } from '@/store/useCellStore';

interface ChromatidTarget {
  pos: [number, number, number];
  rot: [number, number, number];
  scale: number;
}

const CHROMO_COLORS = ['#c4f000', '#6699ff', '#e879f9', '#38bdf8'];

function ChromatidBar({
  color,
  target,
  decondensed,
}: {
  color: string;
  target: ChromatidTarget;
  decondensed: boolean;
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
      <mesh position={[0, 0.14, 0]} rotation={[0, 0, 0.12]}>
        <capsuleGeometry args={[0.055, 0.22, 8, 12]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={decondensed ? 0.25 : 0.75}
          roughness={0.25}
        />
      </mesh>
      <mesh position={[0, -0.14, 0]} rotation={[0, 0, -0.12]}>
        <capsuleGeometry args={[0.055, 0.22, 8, 12]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={decondensed ? 0.25 : 0.75}
          roughness={0.25}
        />
      </mesh>
      {/* Centromere bead */}
      <mesh>
        <sphereGeometry args={[0.068, 12, 12]} />
        <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0.7} />
      </mesh>
    </group>
  );
}

function AnimatedCellLobe({
  targetPos,
  targetScale,
  opacity,
  color = '#3b82f6',
}: {
  targetPos: [number, number, number];
  targetScale: [number, number, number];
  opacity: number;
  color?: string;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const matRef = useRef<THREE.MeshPhysicalMaterial>(null);

  useFrame((_, delta) => {
    const speed = Math.min(1, delta * 3.8);
    if (meshRef.current) {
      meshRef.current.position.x = THREE.MathUtils.lerp(
        meshRef.current.position.x,
        targetPos[0],
        speed,
      );
      meshRef.current.position.y = THREE.MathUtils.lerp(
        meshRef.current.position.y,
        targetPos[1],
        speed,
      );
      meshRef.current.position.z = THREE.MathUtils.lerp(
        meshRef.current.position.z,
        targetPos[2],
        speed,
      );
      meshRef.current.scale.x = THREE.MathUtils.lerp(
        meshRef.current.scale.x,
        targetScale[0],
        speed,
      );
      meshRef.current.scale.y = THREE.MathUtils.lerp(
        meshRef.current.scale.y,
        targetScale[1],
        speed,
      );
      meshRef.current.scale.z = THREE.MathUtils.lerp(
        meshRef.current.scale.z,
        targetScale[2],
        speed,
      );
    }
    if (matRef.current) {
      matRef.current.opacity = THREE.MathUtils.lerp(matRef.current.opacity, opacity, speed);
    }
  });

  return (
    <mesh ref={meshRef}>
      <sphereGeometry args={[1, 40, 32]} />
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
  targetPos,
  targetRadius,
  targetOpacity,
}: {
  targetPos: [number, number, number];
  targetRadius: number;
  targetOpacity: number;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const matRef = useRef<THREE.MeshPhysicalMaterial>(null);

  useFrame((_, delta) => {
    const speed = Math.min(1, delta * 4);
    if (meshRef.current) {
      meshRef.current.position.x = THREE.MathUtils.lerp(
        meshRef.current.position.x,
        targetPos[0],
        speed,
      );
      meshRef.current.position.y = THREE.MathUtils.lerp(
        meshRef.current.position.y,
        targetPos[1],
        speed,
      );
      meshRef.current.position.z = THREE.MathUtils.lerp(
        meshRef.current.position.z,
        targetPos[2],
        speed,
      );
      meshRef.current.scale.setScalar(
        THREE.MathUtils.lerp(meshRef.current.scale.x, targetRadius, speed),
      );
    }
    if (matRef.current) {
      matRef.current.opacity = THREE.MathUtils.lerp(
        matRef.current.opacity,
        targetOpacity,
        speed,
      );
    }
  });

  return (
    <mesh ref={meshRef}>
      <sphereGeometry args={[1, 28, 24]} />
      <meshPhysicalMaterial
        ref={matRef}
        color="#a855f7"
        emissive="#7e22ce"
        emissiveIntensity={0.45}
        roughness={0.3}
        wireframe={false}
        transparent
        opacity={targetOpacity}
        depthWrite={false}
      />
    </mesh>
  );
}

function CentriolePole({
  targetPos,
  visible,
}: {
  targetPos: [number, number, number];
  visible: boolean;
}) {
  const ref = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (!ref.current) return;
    const speed = Math.min(1, delta * 4.5);
    ref.current.position.x = THREE.MathUtils.lerp(ref.current.position.x, targetPos[0], speed);
    ref.current.position.y = THREE.MathUtils.lerp(ref.current.position.y, targetPos[1], speed);
    ref.current.position.z = THREE.MathUtils.lerp(ref.current.position.z, targetPos[2], speed);
    const s = visible ? 1 : 0.001;
    ref.current.scale.setScalar(THREE.MathUtils.lerp(ref.current.scale.x, s, speed));
  });

  return (
    <group ref={ref}>
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.09, 0.09, 0.34, 10]} />
        <meshStandardMaterial color="#c4f000" emissive="#c4f000" emissiveIntensity={0.85} />
      </mesh>
      <mesh position={[0, 0.14, 0]}>
        <cylinderGeometry args={[0.09, 0.09, 0.34, 10]} />
        <meshStandardMaterial color="#c4f000" emissive="#c4f000" emissiveIntensity={0.85} />
      </mesh>
    </group>
  );
}

function SpindleBeams({
  active,
  verticalSplit,
}: {
  active: boolean;
  verticalSplit: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);

  const lines = useMemo(() => {
    const offsets = [-0.95, -0.35, 0.35, 0.95];
    return offsets.map((y) => {
      const curve = new THREE.QuadraticBezierCurve3(
        new THREE.Vector3(-2.15, 0, 0),
        new THREE.Vector3(0, y * 1.15, 0),
        new THREE.Vector3(2.15, 0, 0),
      );
      return new THREE.TubeGeometry(curve, 24, 0.012, 6, false);
    });
  }, []);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    const speed = Math.min(1, delta * 4);
    const targetScale = active ? 1 : 0.001;
    groupRef.current.scale.setScalar(
      THREE.MathUtils.lerp(groupRef.current.scale.x, targetScale, speed),
    );
  });

  if (verticalSplit) {
    return (
      <group ref={groupRef}>
        {[-1.75, 1.75].map((cx) => (
          <group key={cx} position={[cx, 0, 0]} rotation={[0, 0, Math.PI / 2]} scale={0.62}>
            {lines.map((geo, idx) => (
              <mesh key={idx} geometry={geo}>
                <meshBasicMaterial color="#6699ff" transparent opacity={0.45} />
              </mesh>
            ))}
          </group>
        ))}
      </group>
    );
  }

  return (
    <group ref={groupRef}>
      {lines.map((geo, idx) => (
        <mesh key={idx} geometry={geo}>
          <meshBasicMaterial color="#6699ff" transparent opacity={0.48} />
        </mesh>
      ))}
    </group>
  );
}

export function CellDivision3D() {
  const divisionType = useCellStore((s) => s.divisionType);
  const phase = useCellStore((s) => s.divisionPhaseIndex);
  const showLabels = useCellStore((s) => s.showLabels);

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
          targetPos={n.pos}
          targetRadius={n.radius}
          targetOpacity={n.opacity}
        />
      ))}

      {/* Spindle Fibers */}
      <SpindleBeams active={showSpindle} verticalSplit={isMeiosisII} />

      {/* Centriole Poles */}
      <CentriolePole
        targetPos={isMeiosisII ? [-1.75, 1.85, 0] : [-poleX, phase === 0 ? 1.55 : 0, 0]}
        visible
      />
      <CentriolePole
        targetPos={isMeiosisII ? [1.75, 1.85, 0] : [poleX, phase === 0 ? 1.55 : 0, 0]}
        visible
      />
      <CentriolePole targetPos={[-1.75, -1.85, 0]} visible={isMeiosisII} />
      <CentriolePole targetPos={[1.75, -1.85, 0]} visible={isMeiosisII} />

      {/* Chromosomes / Chromatids */}
      {chromatids.map((c, idx) => (
        <ChromatidBar
          key={idx}
          color={c.color}
          target={c.target}
          decondensed={decondensed}
        />
      ))}

      {/* Forensic Phase Telemetry Marker in 3D */}
      {showLabels && (
        <Html position={[0, -2.65, 0]} center style={{ pointerEvents: 'none' }}>
          <div className="border border-[#c4f000]/40 bg-[#05060a]/85 px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-[#c4f000] backdrop-blur-md">
            {isMeiosis
              ? phase === 8
                ? 'RESULTADO // 4 CÉLULAS HAPLOIDES (n)'
                : phase >= 5
                  ? 'MEIOSE II // DIVISÃO EQUACIONAL'
                  : 'MEIOSE I // DIVISÃO REDUCIONAL'
              : phase === 4
                ? 'RESULTADO // 2 CÉLULAS IDÊNTICAS (2n)'
                : 'MITOSE // DIVISÃO EQUACIONAL'}
          </div>
        </Html>
      )}
    </group>
  );
}
