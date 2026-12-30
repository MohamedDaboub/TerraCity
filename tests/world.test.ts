import { southLot } from '@games/terracity/scene/layout';
import { BUILDINGS, NEW_SECTORS } from '@games/terracity/config/buildings';
import {
  satelliteWidth,
  lots,
  satelliteCount,
  clusterGeometry,
} from '@games/terracity/scene/DistrictClusterRenderer';
import { createLandmark } from '@games/terracity/scene/models/CityCraft';
import { BUILDING_ORDER } from '@games/terracity/config/buildings';
import { expect, it } from 'vitest';
import { getCoastalTerrainHeight } from '@games/terracity/scene/CoastalWorld';
import {
  streets,
  railLength,
  railPoint,
  bridgeHeight,
  bridgeProfile,
  trafficLoop,
} from '@games/terracity/scene/layout';

it('relie sans rupture le réservoir, la gorge et la mer', () => {
  for (let z = -164; z <= 75; z += 0.5) {
    const water = z < -66 ? 6.2 : -0.58;
    expect(getCoastalTerrainHeight(0, z), String(z)).toBeLessThan(water);
  }
});

it('relie chaque extrémité de route au réseau principal et à l’autre rive', () => {
  const network = [...streets, [0, 22, 0, 96]];
  const neighbors = network.map(([x, z, X, Z]) =>
    network.flatMap(([a, b, A, B], i) => (x <= A && X >= a && z <= B && Z >= b ? [i] : [])),
  );
  const seen = new Set([0]);
  for (const i of seen) for (const j of neighbors[i]) seen.add(j);
  expect(seen.size).toBe(network.length);
  for (const [i, [x, z, X, Z]] of network.entries()) {
    for (const [px, pz] of [
      [x, z],
      [X, Z],
    ]) {
      expect(network.some(([a, b, A, B], j) => i !== j && a <= px && px <= A && b <= pz && pz <= B)).toBe(
        true,
      );
    }
  }
  for (const [z, y] of bridgeProfile) expect(bridgeHeight(z)).toBeCloseTo(y);
  expect(trafficLoop().getPoint(0).distanceTo(trafficLoop().getPoint(1))).toBeLessThan(0.001);
});

it('ferme la voie ferrée, traverse la gare et évite l’hôpital', () => {
  expect(railPoint(0).distanceTo(railPoint(railLength - 0.01))).toBeLessThan(0.011);
  let stop = false;
  for (let d = 0; d < railLength; d += 0.25) {
    const p = railPoint(d);
    if (Math.abs(p.x - 31) < 0.15 && Math.abs(p.y + 34) < 0.01) stop = true;
    expect(p.x).toBeGreaterThan(18);
    expect(p.distanceTo(railPoint(d + 0.25))).toBeLessThan(0.26);
  }
  expect(stop).toBe(true);
});

it('produit un maillage fini et indexé pour chaque infrastructure et chaque palier', () => {
  for (const id of [...BUILDING_ORDER, 'bridge'] as const) {
    for (const tier of [0, 1, 2, 3, 4, 5, 6] as const) {
      if ((id === 'energy' && !tier) || (id === 'bridge' && tier !== 1)) continue;
      const mesh = createLandmark(id, tier);
      expect(mesh.boundingSphere?.radius).toBeGreaterThan(0);
      expect(mesh.index?.count).toBeLessThan(120000);
      expect(mesh.index?.array.every((i) => i < mesh.attributes.position.count)).toBe(true);
      for (const attr of Object.values(mesh.attributes)) expect(attr.array.every(Number.isFinite)).toBe(true);
      mesh.dispose();
    }
  }
});

it('réserve les îlots des quatre secteurs hors des voies et des autres quartiers', () => {
  const parcels = BUILDING_ORDER.flatMap((id) => {
    const {
      position: [x, , z],
      footprint: [w, d],
    } = BUILDINGS[id];
    return [
      { id, x, z, w, d },
      ...lots[id].map(([x, z]) => ({ id, x, z, w: satelliteWidth(id), d: satelliteWidth(id) })),
    ];
  });
  for (const a of parcels.filter((p) => NEW_SECTORS.some((id) => id === p.id))) {
    const overlap = (x: number, z: number, w: number, d: number) =>
      Math.abs(a.x - x) < (a.w + w) / 2 && Math.abs(a.z - z) < (a.d + d) / 2;
    for (const b of parcels)
      if (a !== b) expect(overlap(b.x, b.z, b.w, b.d), JSON.stringify([a, b])).toBe(false);
    for (const [x, z, u, v] of streets)
      expect(
        overlap((x + u) / 2, (z + v) / 2, Math.abs(x - u) + 6.4, Math.abs(z - v) + 6.4),
        JSON.stringify(a),
      ).toBe(false);
    for (let i = 0; i < railLength; i++) {
      const p = railPoint(i);
      if (overlap(p.x, p.y, 3, 3)) throw Error(JSON.stringify(a));
    }
    expect(a.z + a.d / 2 < 26 || a.z - a.d / 2 >= 84).toBe(true);
  }
});
it('ajoute les satellites par deux et produit des géométries finies', () => {
  for (const t of [0, 1, 2, 3, 4, 5, 6] as const) {
    expect(satelliteCount(t)).toBe([0, 0, 2, 4, 6, 8, 8][t]);
    if (t >= 2)
      for (const id of BUILDING_ORDER) {
        const g = clusterGeometry(id, t);
        expect(g.attributes.position.array.every(Number.isFinite)).toBe(true);
        g.dispose();
      }
  }
});

it('garde les silhouettes des quatre monuments dans leur îlot à chaque palier, hors pontons', () => {
  for (const id of NEW_SECTORS) {
    const [width, depth] = BUILDINGS[id].footprint;
    const silhouettes = new Set<string>();
    for (const tier of [1, 2, 3, 4, 5, 6] as const) {
      const g = createLandmark(id, tier);
      g.computeBoundingBox();
      const { min, max } = g.boundingBox!;
      const label = id + ' / ' + tier;
      expect(Math.max(-min.x, max.x), label).toBeLessThanOrEqual(width / 2 + 0.1);
      expect(max.z, label).toBeLessThanOrEqual(depth / 2 + 0.1);
      expect(min.z, label).toBeGreaterThanOrEqual(id === 'resort' && tier >= 4 ? -10.3 : -depth / 2 - 0.1);
      expect(g.attributes.normal.array.every(Number.isFinite), label).toBe(true);
      silhouettes.add([max.y, g.attributes.position.count].join('/'));
      g.dispose();
    }
    expect(silhouettes.size, id).toBe(6);
  }
});

it('réserve seize îlots au sud et six maillages distincts pour chaque monument', () => {
  const lots = new Set<string>();
  for (const [i, id] of BUILDING_ORDER.entries()) {
    const { x, z } = southLot(i);
    lots.add([x, z].join(','));
    for (const a of [-1, 1])
      for (const b of [-1, 1]) expect(getCoastalTerrainHeight(x + 8 * a, z + 9 * b)).toBe(0);
    const shapes = new Set<string>();
    for (const tier of [1, 2, 3, 4, 5, 6] as const) {
      const g = createLandmark(id, tier);
      shapes.add(
        [g.attributes.position.count, g.boundingSphere?.radius, g.boundingSphere?.center.y].join('/'),
      );
      g.dispose();
    }
    expect(shapes.size, id).toBe(6);
  }
  expect(lots.size).toBe(16);
});
