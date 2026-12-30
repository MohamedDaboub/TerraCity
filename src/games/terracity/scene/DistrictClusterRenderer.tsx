import { southLot } from './layout';
import { memo, useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as T from 'three';
import { BUILDING_ORDER, BUILDINGS } from '../config/buildings';
import { phaseAt, getVisualTier } from '../engine/formulas';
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
    stadium: t === 1 ? 2 : 2.75 + t * 2.35,
    park: t === 1 ? 5.4 : 12.06 + t * 0.38,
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
  if (id === 'resort') return 4.38;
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
// The outer pavilions share the landmark's materials and skyline.
const spire = new T.ConeGeometry(1, 1, 10);
const cupola = new T.SphereGeometry(1, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2);
function pavilion(
  b: Batch,
  id: BuildingId,
  x: number,
  z: number,
  w: number,
  h: number,
  t: number,
  i: number,
) {
  const stone = '#ffebc5',
    blue = '#087e99',
    gold = '#ecaa36',
    tile = '#d8491e';
  const r = w * 0.39;
  b.box(x, 0.12, z, w, 0.24, w, '#87b64b');
  if (id === 'park' || id === 'culture') {
    const castle = id === 'park',
      roof = castle ? 2.54 : 1.04,
      top = h - roof - 0.39;
    b.disk(x, top / 2, z, r, top, stone);
    for (let j = 0; j < 6; j++) {
      const a = (j * Math.PI) / 3;
      b.box(x + r * Math.sin(a), top * 0.55, z + r * Math.cos(a), 0.38, top * 0.49, 0.11, blue, 0, a);
    }
    for (const y of [0.49, top * 0.84, top]) b.disk(x, y, z, r + 0.09, 0.21, gold);
    b.shape(
      castle ? spire : cupola,
      x,
      top + (castle ? roof / 2 : 0),
      z,
      r + 0.14,
      roof,
      r + 0.14,
      castle && i % 2 ? tile : blue,
    );
    b.disk(x, h - 0.21, z, 0.14, 0.42, gold);
  } else if (id === 'resort') {
    const top = h - 1.1;
    b.disk(x, top / 2, z, r, top, blue);
    for (let j = 0; j < 7; j++) {
      const a = (j * 2 * Math.PI) / 7;
      b.disk(x + r * Math.cos(a), top / 2, z + r * Math.sin(a), 0.12, top, stone);
    }
    if (i % 2 === 0) b.box(x, top * 0.38, z + 0.34, w * 0.8, top * 0.76, w * 0.62, stone);
    for (let y = 0.39; y < top; y += 1.69) b.disk(x, y, z, r + 0.17, 0.34, stone);
    b.disk(x, top, z, r + 0.19, 0.34, stone);
    b.shape(spire, x, top + 0.61, z, r + 0.14, 0.97, r + 0.14, tile);
  } else {
    const top = h - 1.45;
    b.box(x, top / 2, z, w * 0.73, top, w * 0.68, stone);
    for (const a of [-1, 1]) {
      b.box(x, top * 0.52, z + a * w * 0.342, w * 0.47, top * 0.88, 0.12, i % 2 ? '#c4182c' : blue);
      b.box(x + a * w * 0.37, top * 0.52, z, 0.12, top * 0.88, w * 0.42, blue);
    }
    for (let y = 0.45; y < top; y += 1.9) b.box(x, y, z, w * 0.81, 0.24, w * 0.76, stone);
    b.box(x, top, z, w * 0.91, 0.31, w * 0.85, gold);
    b.disk(x, top + 0.69, z, 0.08, 1.35, blue);
    b.box(x + 0.46, top + 1.07, z, 0.91, 0.72, 0.12, '#d81c24');
  }
  if (t >= 3) b.tree(x - w * 0.36, z + w * 0.33, 0.56, i % 2 === 0);
  if (t >= 5) b.tree(x + w * 0.36, z - w * 0.33, 0.39);
}
function southDistrict(b: Batch, id: BuildingId, t: VisualTier, phase: number) {
  const { x, z } = southLot(BUILDING_ORDER.indexOf(id));
  const box = b.box.bind(b),
    disk = b.disk.bind(b),
    hue = BUILDINGS[id].accentHex;
  const cream = '#fff1cc',
    sea = '#087895',
    gold = '#ecaa36';
  box(x, 0.09, z, 15, 0.18, 18, '#8bbb57');
  box(x, 0.21, z, 3, 0.12, 18, '#e1c591');
  box(x, 0.22, z - 3, 13, 0.22, 10, '#e6dbc5');
  if (id === 'residential' || id === 'commercial') {
    b.villa(x, z - 3, t, 9, 6, id === 'commercial');
  } else if (id === 'business' || id === 'resort') {
    b.tower(x - 2.7, z - 3, 5, 4 + t * 2.15);
    b.tower(x + 2.7, z - 3, 4, 2 + t * 1.6);
  } else if (id === 'stadium') {
    box(x, 0.41, z - 3, 10, 0.18, 6, '#158647');
    for (const a of [-1, 1]) {
      box(x, 0.51, z - 3 + a * 2.75, 9, 0.05, 0.13, cream);
      box(x + 4.5 * a, 0.51, z - 3, 0.12, 0.05, 5.5, cream);
      box(x + 4.58 * a, 1, z - 3, 0.23, 1.3, 1.8, cream);
      box(x, 0.5 + t * 0.4, z - 3 + 4 * a, 11, t * 0.8, 1.4, '#ce4533');
    }
    box(x, 0.51, z - 3, 0.12, 0.05, 5.5, cream);
  } else if (id === 'park') {
    for (const a of [-1, 0, 1]) pavilion(b, id, x + 4 * a, z - 3, 4, a ? t + 3 : t + 6, t, a + 1);
    disk(x, 0.33, z + 3, 2.1, 0.22, '#1bbee3');
  } else if (id === 'energy' || id === 'dam') {
    for (const a of [-1, 1]) {
      disk(x + a * 3, t * 0.63, z - 3, 2.35, t * 1.26, hue);
      disk(x + a * 3, t * 1.26, z - 3, 2.51, 0.45, cream);
      disk(x + a * 3, t * 1.26 + 0.26, z - 3, 1.8, 0.29, sea);
    }
  } else if (['airport', 'station', 'port'].includes(id)) {
    for (const a of [-1, 1]) {
      box(x, t * 0.61, z - 3 + a * 2, 11, t * 1.22, 3.8, hue);
      b.shape(
        new T.CylinderGeometry(1, 1, 1, 10),
        x,
        t * 1.22,
        z - 3 + a * 2,
        1.99,
        11.4,
        1.99,
        sea,
        0,
        0,
        Math.PI / 2,
      );
      for (const k of [-4, 0, 4]) box(x + k, t * 0.6, z - 3 + a * 3.91, 2.9, t * 0.85, 0.14, cream);
    }
  } else {
    const h = 2 + t;
    box(x, h / 2, z - 3, 10, h, 6, cream);
    box(x, h, z - 3, 10.6, 0.54, 6.6, hue);
    for (const k of [-4, -2, 0, 2, 4]) disk(x + k, h / 2, 0.53 + z, 0.34, h, cream);
    if (id === 'hospital') {
      box(x, h + 0.5, z - 3, 4, 0.32, 1, '#e73022');
      box(x, h + 0.5, z - 3, 1, 0.32, 4, '#e73022');
    } else {
      b.shape(cupola, x, h + 0.19, z - 3, 2.88, 2.48, 2.88, id === 'cityhall' ? gold : sea);
      disk(x, h + 3, z - 3, 0.14, 1.2, gold);
    }
  }
  for (const a of [-1, 1]) {
    b.tree(x + a * 5, z + 6, 1.1, true);
    b.lamp(x + a * 2, z + 7);
    if (t >= 3) b.planter(x + a * 4.77, 0.5, z + 3.69, 3.52);
    if (t >= 4) b.tree(x + a * 6, z + 1, 0.78);
    if (t >= 5) b.lamp(x + a * 6, z - 7);
    if (t === 6) b.tower(x + a * 5.2, z + 4, 3.5, 7);
    for (let j = 0; j < phase; j++) box(x + a * 1.3, 0.32, z + 2 + j * 1.28, 0.34, 0.15, 0.78, gold);
  }
}
export function clusterGeometry(id: BuildingId, t: VisualTier, count = satelliteCount(t), phase = 0) {
  const b = new Batch(),
    box = b.box.bind(b);
  const glass = t >= 4,
    water = id === 'port' || id === 'energy';
  const hue = BUILDINGS[id].accentHex;
  lots[id].slice(0, count).forEach(([x, z], i) => {
    const h = landmarkHeight(id, t) * [0.76, 0.69, 0.8, 0.71, 0.66, 0.68, 0.64, 0.65][i];
    const w = satelliteWidth(id);
    if (id === 'stadium' && t >= 3 && i < 4) {
      box(x, 0.12, z - 3, 4.8, 0.22, 3, '#35ad69');
      for (const a of [-1, 1]) box(x + a * 2, 0.42, z - 3, 0.14, 0.62, 1.4, '#fff5dc');
      box(x, 0.25, z - 3, 0.08, 0.04, 3, '#ffffff');
    }
    if (['park', 'culture', 'resort', 'stadium'].includes(id)) {
      pavilion(
        b,
        id,
        x,
        z,
        w,
        landmarkHeight(id, t) * [0.64, 0.61, 0.68, 0.62, 0.65, 0.63, 0.61, 0.62][i],
        t,
        i,
      );
      return;
    }
    const wall = glass
      ? id === 'business'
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
    if (id === 'business' && i % 3 === 0) {
      for (const a of [-1, 0, 1])
        b.disk(x + a * d * 0.36, top * 0.38, z + d * 0.43, 0.105, top * 0.76, '#ffecbb');
      box(x, top * 0.76, z + d * 0.43, d, 0.23, 0.55, '#ffda82');
    }
    if (t >= 3) {
      b.tree(x - w * 0.4, z + w * 0.33, 0.29, true);
      b.disk(x + w * 0.4, 0.81, z + w * 0.38, 0.044, 1.4, '#254358');
      box(x + w * 0.4, 1.56, z + w * 0.38, 0.24, 0.25, 0.24, '#ffdc62');
      box(x, 0.2, z + w * 0.39, w * 0.56, 0.08, 0.51, '#516579');
      for (const a of [-1, 0, 1]) box(x + a * 0.54, 0.25, z + w * 0.39, 0.04, 0.05, 0.44, '#faf2dd');
    }
  });
  if (t >= 2) southDistrict(b, id, t, phase);
  return b.geometry();
}
const Cluster = memo(function Cluster({
  id,
  tier,
  count,
  phase,
}: {
  id: BuildingId;
  tier: VisualTier;
  count: number;
  phase: number;
}) {
  const ref = useRef<T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>>(null);
  const geometry = useMemo(() => clusterGeometry(id, tier, count, phase), [id, tier, count, phase]);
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
        levels[id] >= 10 ? (
          <Cluster
            phase={phaseAt(levels[id])}
            key={id}
            id={id}
            tier={getVisualTier(levels[id])}
            count={levels[id] >= 100 ? 8 : levels[id] >= 50 ? 6 : levels[id] >= 25 ? 4 : 2}
          />
        ) : null,
      )}
    </>
  );
}
