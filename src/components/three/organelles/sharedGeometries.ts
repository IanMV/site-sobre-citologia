import { useEffect, useMemo } from 'react';
import * as THREE from 'three';

interface CacheEntry<T> {
  value: T;
  refs: number;
  dispose: (value: T) => void;
  disposeTimer: number | null;
}

const resourceCache = new Map<string, CacheEntry<unknown>>();

/**
 * Reference-counted shared Three.js geometry cache.
 * - Eliminates duplicate BufferGeometry tessellations & VBOs across repeated organelles
 *   (e.g. 3x Mitochondria, 3x Chloroplast, 2x Lysosome, 2x Peroxisome, 8x Chromatids).
 * - Deferred macrotask disposal keeps geometries warm across StrictMode remounts and
 *   specimen switches (e.g. Animal -> Plant), while freeing 100% of VRAM once unused.
 */
export function useSharedGeometries<T>(
  key: string,
  factory: () => T,
  dispose: (value: T) => void,
): T {
  const value = useMemo(() => {
    let entry = resourceCache.get(key) as CacheEntry<T> | undefined;
    if (!entry) {
      entry = {
        value: factory(),
        refs: 0,
        dispose,
        disposeTimer: null,
      };
      resourceCache.set(key, entry as CacheEntry<unknown>);
    } else if (entry.disposeTimer !== null) {
      window.clearTimeout(entry.disposeTimer);
      entry.disposeTimer = null;
    }
    return entry.value;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  useEffect(() => {
    let entry = resourceCache.get(key) as CacheEntry<T> | undefined;
    if (!entry) {
      entry = {
        value,
        refs: 0,
        dispose,
        disposeTimer: null,
      };
      resourceCache.set(key, entry as CacheEntry<unknown>);
    }
    if (entry.disposeTimer !== null) {
      window.clearTimeout(entry.disposeTimer);
      entry.disposeTimer = null;
    }
    entry.refs += 1;

    return () => {
      const current = resourceCache.get(key) as CacheEntry<T> | undefined;
      if (!current) return;
      current.refs -= 1;
      if (current.refs <= 0 && current.disposeTimer === null) {
        current.disposeTimer = window.setTimeout(() => {
          current.disposeTimer = null;
          if (current.refs <= 0) {
            resourceCache.delete(key);
            current.dispose(current.value);
          }
        }, 0);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, value]);

  return value;
}

export interface MitochondriaSharedGeos {
  outerCapsule: THREE.CapsuleGeometry;
  innerCapsule: THREE.CapsuleGeometry;
  coreCapsule: THREE.CapsuleGeometry;
  cristaeTube: THREE.TubeGeometry;
  atpSphere: THREE.SphereGeometry;
  mtDnaTorus: THREE.TorusGeometry;
  atpGranules: [number, number, number][];
}

export function useMitochondriaGeometries(): MitochondriaSharedGeos {
  return useSharedGeometries(
    'organelle:mitochondria',
    () => {
      const points: THREE.Vector3[] = [];
      const folds = 11;
      for (let i = 0; i <= folds; i++) {
        const t = i / folds;
        const x = THREE.MathUtils.lerp(-0.43, 0.43, t);
        const envelope = Math.sin(t * Math.PI);
        const y = (i % 2 === 0 ? 0.145 : -0.145) * (0.55 + envelope * 0.55);
        const z = Math.sin(t * Math.PI * 2) * 0.04;
        points.push(new THREE.Vector3(x, y, z));
      }
      const curve = new THREE.CatmullRomCurve3(points);
      const cristaeTube = new THREE.TubeGeometry(curve, 64, 0.032, 10, false);

      const atpGranules: [number, number, number][] = [];
      for (let i = 1; i < 16; i++) {
        const p = curve.getPoint(i / 16);
        atpGranules.push([p.x, p.y, p.z + 0.035]);
      }

      return {
        outerCapsule: new THREE.CapsuleGeometry(0.25, 0.58, 14, 24),
        innerCapsule: new THREE.CapsuleGeometry(0.21, 0.53, 12, 20),
        coreCapsule: new THREE.CapsuleGeometry(0.16, 0.46, 8, 16),
        cristaeTube,
        atpSphere: new THREE.SphereGeometry(0.018, 8, 8),
        mtDnaTorus: new THREE.TorusGeometry(0.065, 0.012, 8, 18),
        atpGranules,
      };
    },
    (geos) => {
      geos.outerCapsule.dispose();
      geos.innerCapsule.dispose();
      geos.coreCapsule.dispose();
      geos.cristaeTube.dispose();
      geos.atpSphere.dispose();
      geos.mtDnaTorus.dispose();
    },
  );
}

export const CHLOROPLAST_GRANA_STACKS = [
  { pos: [-0.28, -0.01, 0.05] as [number, number, number], discs: 5 },
  { pos: [-0.08, 0.02, -0.09] as [number, number, number], discs: 6 },
  { pos: [0.1, -0.02, 0.08] as [number, number, number], discs: 5 },
  { pos: [0.29, 0.01, -0.03] as [number, number, number], discs: 5 },
  { pos: [0.02, 0.0, 0.17] as [number, number, number], discs: 4 },
];

export interface ChloroplastSharedGeos {
  outerSphere: THREE.SphereGeometry;
  innerSphere: THREE.SphereGeometry;
  discCylinder: THREE.CylinderGeometry;
  lamellae: THREE.TubeGeometry[];
  starchSphere: THREE.SphereGeometry;
  cpDnaTorus: THREE.TorusGeometry;
}

export function useChloroplastGeometries(): ChloroplastSharedGeos {
  return useSharedGeometries(
    'organelle:chloroplast',
    () => {
      const pairs: [number, number][] = [
        [0, 1],
        [1, 2],
        [2, 3],
        [0, 4],
        [4, 2],
      ];
      const lamellae = pairs.map(([a, b]) => {
        const p1 = new THREE.Vector3(...CHLOROPLAST_GRANA_STACKS[a].pos);
        const p2 = new THREE.Vector3(...CHLOROPLAST_GRANA_STACKS[b].pos);
        const mid = p1.clone().add(p2).multiplyScalar(0.5);
        mid.y += 0.02;
        return new THREE.TubeGeometry(
          new THREE.QuadraticBezierCurve3(p1, mid, p2),
          12,
          0.014,
          6,
          false,
        );
      });

      return {
        outerSphere: new THREE.SphereGeometry(0.42, 32, 24),
        innerSphere: new THREE.SphereGeometry(0.41, 24, 18),
        discCylinder: new THREE.CylinderGeometry(0.082, 0.082, 0.032, 16),
        lamellae,
        starchSphere: new THREE.SphereGeometry(0.055, 10, 10),
        cpDnaTorus: new THREE.TorusGeometry(0.055, 0.01, 6, 16),
      };
    },
    (geos) => {
      geos.outerSphere.dispose();
      geos.innerSphere.dispose();
      geos.discCylinder.dispose();
      geos.lamellae.forEach((g) => g.dispose());
      geos.starchSphere.dispose();
      geos.cpDnaTorus.dispose();
    },
  );
}

export interface LysosomeSharedGeos {
  outerSphere: THREE.SphereGeometry;
  innerSphere: THREE.SphereGeometry;
  enzymeSphere: THREE.SphereGeometry;
}

export function useLysosomeGeometries(): LysosomeSharedGeos {
  return useSharedGeometries(
    'organelle:lysosome',
    () => ({
      outerSphere: new THREE.SphereGeometry(0.25, 28, 22),
      innerSphere: new THREE.SphereGeometry(0.21, 18, 16),
      enzymeSphere: new THREE.SphereGeometry(1, 10, 10),
    }),
    (geos) => {
      geos.outerSphere.dispose();
      geos.innerSphere.dispose();
      geos.enzymeSphere.dispose();
    },
  );
}

export interface PeroxisomeSharedGeos {
  outerSphere: THREE.SphereGeometry;
  coreOctahedron: THREE.OctahedronGeometry;
  granuleSphere: THREE.SphereGeometry;
}

export function usePeroxisomeGeometries(): PeroxisomeSharedGeos {
  return useSharedGeometries(
    'organelle:peroxisome',
    () => ({
      outerSphere: new THREE.SphereGeometry(0.22, 26, 20),
      coreOctahedron: new THREE.OctahedronGeometry(0.105, 0),
      granuleSphere: new THREE.SphereGeometry(0.022, 8, 8),
    }),
    (geos) => {
      geos.outerSphere.dispose();
      geos.coreOctahedron.dispose();
      geos.granuleSphere.dispose();
    },
  );
}
