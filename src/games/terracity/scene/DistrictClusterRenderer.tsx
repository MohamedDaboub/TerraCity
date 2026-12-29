import { memo, useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as T from 'three';
import { BUILDING_ORDER, BUILDINGS } from '../config/buildings';
import { getVisualTier } from '../engine/formulas';
import { useCityStore } from '../store/useCityStore';
import type { BuildingId, BuildingLevels, VisualTier } from '../types';
import { Batch } from './models/CityCraft';

type Point = [number, number];
const row = (x: number, z: number, step: number, count: number): Point[] =>
  Array.from({ length: count }, (_, i) => [x + i * step, z]);
const west = (z: number): Point[] =>
  [-4.2, 0, 4.2]
    .flatMap(
      (d) =>
        [
          [-44, z + d],
          [-48.3, z + d],
        ] as Point[],
    )
    .concat([
      [-20.6, z - 3],
      [-20.6, z + 2],
    ]);
const east = (z: number): Point[] =>
  [-5, -1.7, 1.7, 5].flatMap(
    (d) =>
      [
        [20.9, z + d],
        [41.1, z + d],
      ] as Point[],
  );
export const blocks = (x: number, z: number): Point[] => [
  ...row(x - 12, z - 13, 8, 4),
  [x - 15, z - 5],
  [x + 15, z - 5],
  [x - 15, z + 3],
  [x + 15, z + 3],
];
// Centres en coordonnées monde, hors des trottoirs et des voies.
export const lots: Record<BuildingId, Point[]> = {
  stadium: blocks(59, 117).map(([x, z]) => [59 + (x - 59) * 0.81, z]),
  park: blocks(21, 117),
  resort: [...row(-86, 88, 5, 4), ...row(-45, 88, 6, 4)],
  culture: [
    ...[-16, -12, -8, -4].flatMap(
      (z) =>
        [
          [50.6, z],
          [69.4, z],
        ] as Point[],
    ),
  ],
  residential: west(12),
  research: west(-10),
  hospital: west(-34),
  defense: [...row(-48, -60, 4, 2), ...row(-48, -56, 4, 2), ...row(-48, -52, 4, 2), [-21, -60], [-21, -54]],
  commercial: east(12),
  cityhall: east(-10),
  station: [...row(25, -40.9, 5, 4), ...row(25, -27.1, 5, 4)],
  business: blocks(-21, 118),
  airport: row(-100, -38, 6, 8),
  port: [...row(14, 32, 5, 3), ...row(53, 32, 5, 5)],
  energy: [...row(-60, 40, 6, 3), ...row(-60, 64, 7, 5)],
  dam: [...row(23, -53, 5, 8)],
};
export const satelliteCount = (tier: VisualTier) => [0, 0, 2, 4, 6, 8, 8][tier];
export function landmarkHeight(id: BuildingId, t: number) {
  const heights: Record<BuildingId, number> = {
    stadium: 2.75 + t * 2.35,
    park: 12.06 + t * 0.38,
    resort: 2.8 + 2.6 * t,
    culture: 3.8 + t * 1.65,
    residential: t < 4 ? 3.9 + 2.75 * t : 4.75 + 3 * t,
    commercial: 6.12 + t * 2.75,
    business: 6.74 + t * 6,
    hospital: 6.3 * (1 + 0.21 * (t - 1)),
    cityhall: 11.75 + 0.7 * (t - 1),
    research: t >= 4 ? 10.7 : 9.7,
    defense: 11.1,
    dam: 10.7,
    port: 12.55,
    station: 11.8 + 0.8 * t,
    airport: 12.5 + 1.6 * t,
    energy: 17,
  };
  return heights[id];
}
export function satelliteWidth(id: BuildingId) {
  const water = id === 'port' || id === 'energy';
  return id === 'business'
    ? 3.88
    : water
      ? 3.8
      : id === 'culture'
        ? 2.45
        : ['commercial', 'cityhall'].includes(id)
          ? 2.08
          : 2.72;
}
export function clusterGeometry(id: BuildingId, t: VisualTier) {
  const b = new Batch(),
    box = b.box.bind(b);
  const glass = t >= 4,
    water = id === 'port' || id === 'energy';
  const hue = BUILDINGS[id].accentHex;
  lots[id].slice(0, satelliteCount(t)).forEach(([x, z], i) => {
    const h = landmarkHeight(id, t) * [0.76, 0.69, 0.8, 0.71, 0.66, 0.68, 0.64, 0.65][i];
    const w = satelliteWidth(id);
    if (id === 'stadium' && t >= 3 && i < 4) {
      box(x, 0.12, z - 3, 4.8, 0.22, 3, '#35ad69');
      for (const a of [-1, 1]) box(x + a * 2, 0.42, z - 3, 0.14, 0.62, 1.4, '#fff5dc');
      box(x, 0.25, z - 3, 0.08, 0.04, 3, '#ffffff');
    }
    const wall = glass
      ? ['business', 'resort', 'stadium', 'park', 'culture'].includes(id)
        ? ['#15597b', hue, '#467581', '#2f8197'][i % 4]
        : '#107f99'
      : i % 2
        ? '#f6c37c'
        : '#fff0cc';
    const roof = glass ? '#ebfaf6' : '#ce552d';
    const d = w * 0.82;
    const top = h - (glass ? 1 : 0.8);
    box(x, water ? -0.42 : 0.09, z, w, water ? 1.26 : 0.18, w, '#ddcead');
    box(x, top / 2, z - 0.18, d, top, d * 0.86, wall);
    for (let y = 0.95; y < top - 0.24; y += glass ? 1.16 : 1.55) {
      box(
        x,
        y,
        z - 0.18,
        d + 0.04,
        0.52,
        d * 0.86 + 0.04,
        glass ? (t >= 5 && Math.floor(y + i) % 3 === 0 ? '#ffde72' : '#6dcadc') : '#25556a',
      );
      if (t >= 3) box(x, y - 0.34, z - 0.18, d + 0.16, 0.12, d * 0.86 + 0.15, '#fff6df');
    }
    for (const a of [-1, 1])
      box(x + a * (d / 2 - 0.08), top / 2, z - 0.18, 0.18, top, d * 0.86 + 0.14, '#fff5dc');
    box(x, top, z - 0.18, d + 0.21, 0.28, d * 0.86 + 0.24, hue);
    if (glass) {
      box(x, top + 0.3, z - 0.18, d * 0.7, 0.42, d * 0.64, roof);
      box(x, top + 0.62, z - 0.18, d * 0.48, 0.22, d * 0.42, '#398169');
      b.disk(x, top + 0.65, z, 0.067, 0.7, '#405268');
      if (t >= 5) box(x, top + 0.94, z, 0.15, 0.12, 0.15, '#ffb32a');
    } else {
      for (const a of [-1, 1])
        box(x + a * d * 0.25, top + 0.43, z - 0.18, d * 0.65, 0.22, d * 0.98, roof, 0, 0, -a * 0.51);
    }
    if (id === 'culture' || (id === 'business' && i % 3 === 0)) {
      for (const a of [-1, 0, 1])
        b.disk(x + a * d * 0.36, top * 0.38, z + d * 0.43, 0.105, top * 0.76, '#ffecbb');
      box(x, top * 0.76, z + d * 0.43, d, 0.23, 0.55, '#ffda82');
    } else if (id === 'resort' || id === 'park') {
      for (const a of [-2, -1, 0, 1, 2])
        box(
          x + (a * d) / 5,
          top * 0.48,
          z + d * 0.43,
          d / 5,
          0.22,
          0.62,
          a % 2 ? '#ffffff' : id === 'park' ? '#ff5258' : '#f1ae42',
          0.22,
        );
      if (glass) b.disk(x, top + 0.55, z - 0.18, 0.58, 0.14, id === 'park' ? '#ffd441' : '#25ddea');
    } else if (id === 'stadium') {
      for (const a of [-1, 1])
        box(x + a * d * 0.31, top / 2, z + d * 0.43, 0.27, top, 0.18, i % 2 ? '#ff663e' : '#ffe689');
    }
    if (t >= 3) {
      b.tree(x - w * 0.4, z + w * 0.33, 0.29, true);
      b.disk(x + w * 0.4, 0.81, z + w * 0.38, 0.044, 1.4, '#254358');
      box(x + w * 0.4, 1.56, z + w * 0.38, 0.24, 0.25, 0.24, '#ffdc62');
      box(x, 0.2, z + w * 0.39, w * 0.56, 0.08, 0.51, '#516579');
      for (const a of [-1, 0, 1]) box(x + a * 0.54, 0.25, z + w * 0.39, 0.04, 0.05, 0.44, '#faf2dd');
    }
  });
  return b.geometry();
}
const Cluster = memo(function Cluster({ id, tier }: { id: BuildingId; tier: VisualTier }) {
  const ref = useRef<T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>>(null);
  const geometry = useMemo(() => clusterGeometry(id, tier), [id, tier]);
  const started = useMemo(() => {
    const s = useCityStore.getState();
    return s.lastUpgradedId === id ? s.lastUpgradedAt : 0;
  }, [id, geometry]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  useFrame(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const t = T.MathUtils.clamp((Date.now() - started) / 850, 0, 1);
    mesh.scale.y = 1 - 0.98 * (1 - t) ** 3;
    mesh.material.emissiveIntensity = 0.58 * Math.sin(Math.PI * t);
  });
  return (
    <mesh
      ref={ref}
      geometry={geometry}
      castShadow
      receiveShadow
      onClick={(e) => {
        if (e.delta > 5) return;
        e.stopPropagation();
        useCityStore.getState().selectBuilding(id);
      }}
    >
      <meshStandardMaterial vertexColors emissive="#ffc032" emissiveIntensity={0} roughness={0.62} />
    </mesh>
  );
});
export function DistrictClusterRenderer({ levels }: { levels: BuildingLevels }) {
  return (
    <>
      {BUILDING_ORDER.map((id) =>
        levels[id] >= 10 ? <Cluster key={id} id={id} tier={getVisualTier(levels[id])} /> : null,
      )}
    </>
  );
}
