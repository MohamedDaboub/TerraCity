import { leisure, LeisureMotion } from './Leisure';
import * as T from 'three';
import { useEffect, useMemo } from 'react';
import type { BuildingId, VisualTier } from '../../types';
import { bridgeHeight } from '../layout';

// Reuse primitive topology and bake transformations into a single indexed mesh per lot.
const cube = new T.BoxGeometry();
const round = new T.IcosahedronGeometry(1, 0);
const pillar = new T.CylinderGeometry(1, 1, 1, 12);
const gable = new T.CylinderGeometry(1, 1, 1, 3);
const cone = new T.CylinderGeometry(0, 1, 1, 8);
const white = '#ffefcf',
  trim = '#fff8e6',
  tile = '#d95223',
  gold = '#ffb324',
  sea = '#087e92',
  ink = '#174358',
  pine = '#157045';
export class Batch {
  xyz: number[] = [];
  normals: number[] = [];
  colors: number[] = [];
  indices: number[] = [];
  shape(
    g: T.BufferGeometry,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    tint: string,
    rx = 0,
    ry = 0,
    rz = 0,
  ) {
    const offset = this.xyz.length / 3,
      p = g.attributes.position,
      n = g.attributes.normal;
    const transform = new T.Matrix4().compose(
      new T.Vector3(x, y, z),
      new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)),
      new T.Vector3(w, h, d),
    );
    const normal = new T.Matrix3().getNormalMatrix(transform);
    const c = new T.Color(tint),
      v = new T.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i).applyMatrix4(transform);
      this.xyz.push(v.x, v.y, v.z);
      const shade = 0.91 + 0.09 * Math.min(1, Math.max(0, v.y * 0.36));
      this.colors.push(c.r * shade, c.g * shade, c.b * shade);
      v.fromBufferAttribute(n, i).applyNormalMatrix(normal);
      this.normals.push(v.x, v.y, v.z);
    }
    for (let i = 0; i < (g.index?.count ?? p.count); i++) this.indices.push(offset + (g.index?.getX(i) ?? i));
  }
  box(x: number, y: number, z: number, w: number, h: number, d: number, c: string, rx = 0, ry = 0, rz = 0) {
    this.shape(cube, x, y, z, w, h, d, c, rx, ry, rz);
  }
  disk(x: number, y: number, z: number, r: number, h: number, c: string, rx = 0) {
    this.shape(pillar, x, y, z, r, h, r, c, rx);
  }
  geometry() {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(this.xyz, 3));
    g.setAttribute('normal', new T.Float32BufferAttribute(this.normals, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(this.colors, 3));
    g.setIndex(this.indices);
    g.computeBoundingSphere();
    return g;
  }
  tree(x: number, z: number, s = 1, cypress = false) {
    this.disk(x, 1.3 * s, z, 0.17 * s, 2.1 * s, '#854923');
    if (cypress) {
      this.shape(round, x, 2.15 * s, z, 0.63 * s, 2.34 * s, 0.63 * s, pine);
      return;
    }
    this.shape(round, x, 2.35 * s, z, 1.38 * s, 1.3 * s, 1.28 * s, '#528c1a');
    this.shape(round, x - 0.4 * s, 2.9 * s, z + 0.3 * s, 0.96 * s, 0.97 * s, 0.95 * s, '#99bf28');
    this.shape(round, x + 0.65 * s, 2.43 * s, z + 0.74 * s, 0.86 * s, 0.82 * s, 0.84 * s, '#73ab1b');
    for (const [a, b] of [
      [-0.58, 2.7],
      [0.55, 2.5],
      [0.23, 1.98],
    ])
      this.shape(round, x + a * s, b * s, z + 1.24 * s, 0.18 * s, 0.19 * s, 0.18 * s, '#ff940e');
  }
  planter(x: number, y: number, z: number, w: number) {
    this.box(x, y, z, w, 0.36, 0.52, '#b45936');
    this.box(x, y + 0.22, z, w + 0.14, 0.26, 0.56, pine);
    for (let i = 0; i < 5; i++)
      this.shape(round, x + (i - 2) * w * 0.19, y + 0.4, z, 0.18, 0.18, 0.18, i % 2 ? '#ff5583' : '#fff79a');
  }
  lamp(x: number, z: number) {
    this.disk(x, 1.51, z, 0.085, 2.7, ink);
    this.disk(x, 2.86, z, 0.25, 0.5, '#ffdd71');
    this.shape(cone, x, 3.25, z, 0.4, 0.42, 0.4, ink);
    this.disk(x, 0.55, z, 0.21, 0.6, ink);
  }
  lawn(w: number, d: number) {
    this.box(0, 0.15, 0, w, 0.3, d, '#e6c594');
    this.box(0, 0.33, 0, w - 0.5, 0.1, d - 0.5, '#95bb4a');
    this.box(0, 0.4, 1, 2.6, 0.06, d - 2, '#ffe0ae');
  }
  villa(x: number, z: number, floors: number, w: number, d: number, market = false) {
    const y = 0.38,
      h = 2.75 * floors,
      top = y + h;
    this.box(x, y + h / 2, z, w, h, d, market ? '#f4af62' : white);
    this.box(x, 0.56, z, w + 0.18, 0.42, d + 0.18, '#c38d59');
    for (const a of [-1, 1])
      for (const b of [-1, 1])
        this.box(x + a * (w / 2 - 0.16), y + h / 2, z + b * (d / 2 - 0.13), 0.44, h, 0.4, trim);
    const front = z + d / 2;
    for (let j = 0; j < floors; j++) {
      const k = y + j * 2.75;
      this.box(x, k + 2.67, z, w + 0.28, 0.23, d + 0.25, trim);
      for (const a of [-1, 0, 1]) {
        const center = x + a * w * 0.31,
          door = !a && !j;
        const c = door ? '#7b4026' : ink;
        const width = door ? 1.32 : 1;
        this.box(center, k + 1.28, front + 0.04, width + 0.29, door ? 2.54 : 1.75, 0.15, trim);
        this.box(center, k + (door ? 1 : 1.32), front + 0.14, width, door ? 2.05 : 1.4, 0.15, c);
        this.disk(center, k + 1.95, front + 0.13, width / 2, 0.15, c, Math.PI / 2);
        if (door) {
          this.disk(center + 0.4, k + 0.96, front + 0.25, 0.09, 0.08, gold, Math.PI / 2);
          continue;
        }
        this.box(center, k + 1.42, front + 0.24, 0.08, 1.6, 0.1, gold);
        this.box(center, k + 1.7, front + 0.24, 1, 0.08, 0.1, white);
        for (const side of [-1, 1])
          this.box(center + 0.72 * side, k + 1.31, front + 0.14, 0.32, 1.54, 0.21, market ? '#934b30' : pine);
        if (j === 0 && !market) this.planter(center, k + 0.5, front + 0.35, 1.6);
      }
      for (const side of [-1, 1])
        for (const a of [-1, 1]) {
          this.box(x + side * w * 0.5, k + 1.42, z + a * d * 0.25, 0.16, 1.48, 1.05, sea);
          this.box(x + side * w * 0.5, k + 0.65, z + a * d * 0.25, 0.34, 0.16, 1.3, trim);
        }
    }
    const pitch = market ? 0.31 : 0.53,
      half = w / 2 + 0.38,
      rise = half * Math.tan(pitch),
      length = half / Math.cos(pitch);
    this.shape(gable, x, top + rise / 3 - 0.13, z, w / Math.sqrt(3), d, rise / 1.5, white, -Math.PI / 2);
    if (market) {
      this.box(x, top + 0.38, front + 0.32, 3.65, 1.6, 0.32, gold);
      this.box(x, top + 0.38, front + 0.52, 3.37, 1.37, 0.16, pine);
      this.disk(x, top + 0.31, front + 0.68, 0.47, 0.24, '#ff9621', Math.PI / 2);
      this.shape(round, x + 0.25, top + 0.85, front + 0.7, 0.33, 0.15, 0.14, '#b3dc3d', 0, 0, 0.49);
      for (const a of [-1, 1]) this.box(x + a * 1.08, top + 0.35, front + 0.68, 0.72, 0.11, 0.08, gold);
    } else this.disk(x, top + rise - 1, front + 0.08, 0.43, 0.13, sea, Math.PI / 2);
    for (const side of [-1, 1]) {
      this.box(
        x + (side * half) / 2,
        top + rise / 2,
        z,
        length + 0.12,
        0.21,
        d + 0.84,
        tile,
        0,
        0,
        -side * pitch,
      );
      this.box(
        x + (side * half) / 2,
        top + rise / 2 - 0.1,
        front + 0.41,
        length + 0.17,
        0.25,
        0.18,
        white,
        0,
        0,
        -side * pitch,
      );
      for (let i = 1; i <= 6; i++) {
        const u = i / 6;
        this.box(
          x + side * half * u,
          top + rise * (1 - u) + 0.13,
          z,
          0.135,
          0.13,
          d + 0.8,
          i % 2 ? '#ff8136' : '#ed6527',
          0,
          0,
          -side * pitch,
        );
      }
    }
    this.box(x, top + rise + 0.12, z, 0.36, 0.28, d + 1, '#ff933d');
    this.box(x - 1.42, top + rise - 0.23, z - 1, 0.85, 2.6, 0.86, '#e9b483');
    this.box(x - 1.42, top + rise + 1, z - 1, 1.07, 0.26, 1.09, tile);
    this.box(x - 1.42, top + rise + 1.14, z - 1, 0.62, 0.06, 0.65, ink);
    if (market) {
      for (let j = 0; j < 15; j++) {
        const a = x + ((j - 7) * w) / 15,
          c = j % 2 ? trim : '#ef3d22';
        this.box(a, 2.89, front + 1.06, w / 15 + 0.006, 0.16, 2.42, c, 0.39);
        this.box(a, 2.28, front + 2.17, w / 15, 0.36, 0.14, c);
      }
      for (const a of [-1, 1]) {
        this.box(x + 3.1 * a, 0.88, front + 2.72, 2.54, 0.94, 1.18, '#ad6332');
        for (const y of [0.66, 1.12]) this.box(x + 3.1 * a, y, front + 3.32, 2.52, 0.11, 0.08, '#f8b969');
        this.box(x + 4.96 * a, 1.4, front + 2.08, 0.16, 2.19, 0.16, ink);
        this.planter(x + 3.1 * a, 3.83, front + 0.42, 2.59);
        for (let j = 0; j < 7; j++)
          this.shape(
            round,
            x + 3.1 * a + (j - 3) * 0.33,
            1.38,
            front + 2.72,
            0.24,
            0.24,
            0.25,
            a > 0 ? '#99cf35' : '#ff9220',
          );
      }
    }
  }
  tower(x: number, z: number, w: number, h: number) {
    for (let i = 0; i < 3; i++) {
      const size = w * (1 - 0.19 * i),
        y = h * (0.72 + 0.14 * i);
      this.box(x, y * 0.5, z, size, y, size, sea);
      this.box(x, y, z, size + 0.15, 0.38, size + 0.15, gold);
      for (const a of [-1, 1]) {
        for (const b of [-1, 1])
          this.box(x + a * (size / 2 - 0.12), y / 2, z + b * (size / 2 - 0.12), 0.36, y, 0.36, white);
        this.box(x + a * size * 0.5, y / 2, z, 0.2, y, 0.23, '#7bf4ed');
        this.box(x, y / 2, z + a * size * 0.5, 0.23, y, 0.2, '#7bf4ed');
      }
    }
    for (let i = 1; i < h * 0.72; i += 1.55) this.box(x, i, z, w + 0.02, 0.13, w + 0.02, '#5cc2ce');
    this.shape(cone, x, h + 1.2, z, w * 0.38, 2.3, w * 0.38, '#30b1cc');
    this.disk(x, h + 2.85, z, 0.13, 1.8, gold);
  }
}
export function createLandmark(id: BuildingId | 'bridge', tier: VisualTier) {
  const b = new Batch();
  const box = b.box.bind(b),
    disk = b.disk.bind(b);
  const sides = [-1, 1];
  if (id === 'bridge') {
    for (const z of [40, 74])
      for (const x of [-4.6, 4.6]) {
        box(x, 2, z, 2.4, 4.8, 3, white);
        for (const y of [4.6, 14, 21.5, 23.72]) box(x, y, z, 2.08, 0.44, 2.6, y > 20 ? gold : '#fa6434');
        b.shape(cone, x, 24.5, z, 1.3, 1.27, 1.38, tile);
        disk(x, 25.3, z, 0.21, 0.56, gold);
      }
    for (const x of [-4.15, 4.15])
      for (let z = 25; z <= 93; z += 2) {
        const y = bridgeHeight(z);
        box(x, y - 0.54, z, 0.35, 0.9, 2.05, '#c53022');
        box(x, y + 0.52, z, 0.2, 0.17, 2.1, '#ff9943');
        box(x, y + 0.25, z, 0.17, 0.65, 0.14, '#bd2f1e');
        if (z % 6 === 1) {
          disk(x, y + 1.6, z, 0.075, 3, ink);
          disk(x, y + 3.12, z, 0.19, 0.36, '#ffcb51');
        }
      }
    // Quais plantés, pontons et reflets, dans le même maillage que le pont.
    for (const a of sides) {
      for (const z of [-40, -34, -28, -16, -10, -4, 7, 12, 17]) {
        if (a < 0 && z < 0 && z > -20) continue;
        box(a * 11.55, 0.29, z, 1.46, 0.47, 1.78, white);
        b.tree(a * 11.55, z, 0.85, z % 3 === 0);
      }
      for (const x of [14, 19, 24, 49, 56, 63]) {
        b.planter(a * x, 0.42, 26.84, 3.21);
        b.lamp(a * (x + 2.05), 26.72);
      }
      for (let i = 0; i < 60; i++) {
        const x = a * (6.8 + ((i * 37.31) % 49)),
          z = 30 + ((i * 17.27) % 48);
        box(x, -0.54, z, 0.73 + (i % 4) * 0.53, 0.018, 0.13, i % 3 ? '#5fd0d4' : '#bcf5de');
      }
    }
  } else if (!tier) {
    const w = id === 'airport' ? 38 : id === 'business' ? 24 : 15;
    for (const a of sides) {
      const water = id === 'port' || id === 'dam' || id === 'energy';
      const y = water ? -0.49 : 0.065;
      box((a * w) / 2, y, 0, 0.14, 0.08, 9, trim);
      box(0, y, a * 4.5, w, 0.08, 0.14, trim);
    }
  } else if (['park', 'culture', 'stadium', 'resort'].includes(id)) {
    leisure(b, id, tier);
  } else if (id === 'residential') {
    b.lawn(18, 12);
    if (tier >= 4) {
      b.tower(-3, -0.6, 6.6, 3 * tier + 1);
      b.tower(4, -1, 4.7, 2.4 * tier);
    } else {
      b.villa(-2.85, -0.65, tier, 7, 5.8);
      b.villa(4.4, -1.62, Math.max(1, Math.ceil(tier / 2)), 5, 4.6);
    }
    for (const a of sides) {
      b.tree(7.7 * a, -3.8, 1.14, true);
      b.tree(7.3 * a, 2.66, 1.03);
      b.lamp(1.35 * a, 5.35);
      b.planter(4.7 * a, 0.57, 5.25, 4.85);
    }
    for (let i = 0; i < 5; i++) box(-2.84 + i * 0.47, 0.45, 2.92 + i * 0.63, 2.2, 0.11, 0.58, white);
  } else if (id === 'commercial') {
    b.lawn(17, 12);
    box(0, 0.43, 3.65, 14, 0.12, 4.4, '#eecfa1');
    b.villa(0, -1.33, tier + 1, 10.5, 6.6, true);
    for (const a of sides) {
      b.tree(a * 6.92, -2, 1.23);
      b.lamp(6.6 * a, 4.9);
      b.planter(a * 5, 0.7, 5.16, 2.4);
    }
  } else if (id === 'business') {
    b.lawn(26, 14);
    box(0, 0.47, 0, 23, 0.21, 12, '#f3d9b2');
    const h = 3 + 6 * tier;
    if (tier === 1) {
      box(0, 3, -1, 7, 5.4, 6, white);
      for (const y of [2, 4.5]) box(0, y, -1, 7.14, 1.35, 6.13, sea);
      box(0, 5.8, -1, 7.5, 0.4, 6.5, gold);
    } else b.tower(0, -1.2, 6 + tier * 0.65, h);
    for (const a of sides) {
      b.planter(a * 7, 0.65, 1, 3.8);
      b.tree(10.4 * a, 2.6, 1.28);
      b.tree(7.35 * a, 4.65, 0.83, true);
      b.lamp(4.2 * a, 5);
    }
    disk(0, 0.85, 3.8, 2.85, 0.58, white);
    disk(0, 1.16, 3.8, 2.55, 0.1, '#24c7d7');
    disk(0, 1.7, 3.8, 0.33, 1.25, white);
    disk(0, 2.33, 3.8, 1.14, 0.24, gold);
  } else if (id === 'station') {
    for (let x = -7.6; x <= 9.7; x += 1.92) {
      for (let i = 0; i < 12; i++) {
        const angle = ((i + 0.5) * Math.PI) / 12;
        box(x, 2.8 + 3.63 * Math.sin(angle), 3.63 * Math.cos(angle), 0.19, 0.99, 0.19, gold, -angle);
      }
    }
    for (const a of sides) {
      box(5.5 * a, 2.7, 5.17, 3.1, 4.65, 0.65, '#efb856');
      for (let j = -1; j < 2; j++) box(5.5 * a + j, 2.66, 5.53, 0.61, 3.5, 0.14, sea);
      box(5.5 * a, 5.18, 5.18, 3.6, 0.48, 1.75, white);
    }
    for (let j = -3; j <= 3; j++) box(j * 1.14, 2.68, 5.17, 0.23, 4.63, 0.24, white);
    box(0, 4.89, 5, 8.2, 0.38, 0.72, gold);
    const y = 8.78 + tier * 0.8;
    disk(7.8, y, 4.62, 1.12, 0.28, gold, Math.PI / 2);
    disk(7.8, y, 4.82, 0.9, 0.16, trim, Math.PI / 2);
    box(7.8, y + 0.26, 4.95, 0.11, 0.66, 0.1, ink);
    box(8.06, y, 4.95, 0.62, 0.12, 0.1, ink);
    b.shape(cone, 7.8, y + 2.2, 3.4, 1.94, 1.66, 1.94, sea);
  } else if (id === 'cityhall') {
    const y = 7.6 + (tier - 1) * 0.7;
    disk(0, y, -0.4, 3.15, 0.31, gold);
    disk(0, y + 2.91, -0.4, 0.51, 0.5, gold);
    disk(0, y + 3.65, -0.4, 0.13, 1.15, gold);
    for (let i = 0; i < 16; i++) {
      const a = (2 * Math.PI * i) / 16;
      disk(2.89 * Math.cos(a), (y + 6.32) / 2, 2.89 * Math.sin(a) - 0.4, 0.11, y - 6.32, trim);
    }
    for (let i = -3; i <= 3; i++) {
      disk(i * 1.44, 3.08, 4.04, 0.24, 4.68, trim);
      disk(i * 1.44, 0.94, 4.04, 0.42, 0.49, gold);
    }
    box(0, 5.55, 3.76, 10.28, 0.6, 2.24, white);
    b.shape(gable, 0, 6.46, 3.8, 5.96, 2.35, 1.25, trim, -Math.PI / 2);
    disk(0, 6.5, 5, 0.5, 0.18, gold, Math.PI / 2);
    for (const a of sides) {
      b.tree(7.5 * a, 4, 1.1, true);
      b.planter(6.35 * a, 0.55, 5, 2);
    }
  } else if (id === 'hospital') {
    const y = 6.1 * (1 + 0.21 * (tier - 1));
    disk(-2, y, -0.42, 2.33, 0.16, ink);
    disk(-2, y + 0.09, -0.42, 2.04, 0.06, '#528697');
    for (const a of sides) {
      box(-2 + a * 0.54, y + 0.14, -0.42, 0.3, 0.06, 2, trim);
      b.tree(a * 7.62, 4, 0.93, true);
    }
    box(-2, y + 0.14, -0.42, 1.28, 0.07, 0.29, trim);
    for (let i = 0; i <= tier; i++) box(5, 1.44 + i * 1.04, 4.04, 3.46, 0.65, 0.17, sea);
    box(-2, 1.05, 3, 3.5, 1.35, 1.14, sea);
    box(-2, 1.98, 4, 5.4, 0.24, 2.97, '#ec5941');
  } else if (id === 'research') {
    disk(0, 5.32, 0, 3.01, 0.71, gold);
    const tilt = Math.PI / 3;
    for (const [dist, r, len, c] of [
      [2.74, 0.65, 3, white],
      [4.32, 0.82, 0.6, gold],
      [4.64, 0.58, 0.1, ink],
    ] as const)
      disk(0, 6.67 + dist * 0.5, dist * Math.sin(tilt), r, len, c, tilt);
    for (const a of sides) {
      b.tree(a * 4.15, 4.6, 0.91, true);
      box(a * 6.3, 3.65 + tier * 0.9, 0, 3.1, 0.2, 9.3, gold);
    }
    for (let j = -2; j <= 2; j++) box(j * 1.66, 2.75, 3.19, 0.34, 4.9, 0.4, white);
  } else if (id === 'defense') {
    // Mâts de communication et panneaux radar
    for(let i=1;i<tier;i++){
      const x=-6+2.7*i;
      disk(x,6.96,-3,.12,3,ink);
      box(x,8.48,-3,1.66,1.4,.33,sea,0,.4);
      disk(x,9.3,-3,.18,.25,gold);
    }
    for (let j = 0; j < 4; j++) box(-5.4 + j * 2.09, 3.76, 2.4, 1.4, 1.13, 0.21, '#65c9d8');
    box(-2.2, 5.52, -0.8, 8.98, 0.31, 6.62, gold);
    disk(-3, 6.45, -1, 1.57, 2.12, ink);
    disk(-3, 7.84, -1, 2.03, 1.24, '#29afbb');
    disk(-3, 8.61, -1, 2.28, 0.38, gold);
    disk(-3, 9.86, -1, 0.1, 2.4, white);
    box(-2.23, 10.41, -1, 1.45, 0.84, 0.13, '#1662ce');
  } else if (id === 'dam') {
    for(let i=1;i<tier;i++){
      const x=(i-1)*3.65-7.3;
      box(x,9.61,-.3,3.2,2,2.4,white);
      box(x,9.83,.96,2.95,.96,.2,sea);
      box(x,10.69,-.3,3.53,.32,2.82,tile);
    }
    for (const a of sides) {
      for (const x of [8.78, 3.58]) {
        box(a * x, 4.11, 3.18, 1.42, 7.63, 1.5, '#edd3a6', -0.19);
        box(a * x, 7.86, 2.51, 1.82, 0.38, 1.92, white);
      }
      for (const x of [1.73, 5.71]) {
        box(a * x, 7.11, 2.36, 2.97, 1.58, 0.44, ink);
        for (const off of [-0.67, 0.67]) {
          b.shape(round, a * x + off, -0.27, 5.84, 0.94, 0.33, 1.55, trim);
          b.shape(round, a * x + off, -0.44, 7.47, 0.85, 0.21, 1.4, '#a8f4ec');
        }
      }
      for (const x of [10.71, 12.31, 13.91]) box(a * x, 4.31, 2.26, 0.98, 4.51, 0.24, sea);
      box(0, 8.92, a * 2, 31, 0.18, 0.19, gold);
      for (let x = -15; x <= 15; x += 2.5) box(x, 8.57, a * 2, 0.15, 0.73, 0.15, gold);
      box(a * 12.23, 9.37, 0, 3.71, 2.15, 3.42, white);
      box(a * 12.23, 9.42, 1.78, 3.19, 1.1, 0.24, sea);
      box(a * 12.23, 10.54, 0, 4.03, 0.31, 3.76, tile);
      for (let i = 0; i < 4; i++) b.tree(a * (16.8 + i * 1.3), 2 + i * 0.9, 1.34 + i * 0.31, true);
    }
  } else if (id === 'port') {
    for(let i=1;i<tier;i++){
      const x=-8.64+(i-1)%3*3.12, y=5.9+Math.floor((i-1)/3)*1.58;
      box(x,y,1.23,2.91,1.55,3.48,i%2?tile:sea);
      for(const dx of [-1,0,1])box(x+dx,y,3,.11,1.54,.12,white);
    }
    box(-5.5, 4.91, 1.5, 8.85, 0.44, 6.65, white);
    for (let j = 0; j < 3; j++) {
      box(-8.1 + 2.55 * j, 1.85, 4.65, 2.12, 3, 0.16, sea);
      box(-8.1 + 2.55 * j, 3.58, 4.75, 2.39, 0.24, 0.64, gold);
    }
    for (let i = 0; i < 16; i++) box(i * 1.3 - 9.75, 0.33, 7, 0.98, 0.2, 0.41, i % 2 ? ink : gold);
  } else if (id === 'airport') {
    for(let i=1;i<tier;i++){
      const x=-11+i*3;
      box(x,3.11,2.51,2.63,1.75,4.52,white);
      box(x,3.32,2.51,2.75,.7,4.68,sea);
      box(x,4.04,2.51,2.8,.22,4.7,gold);
    }
    for (let i = -4; i <= 4; i++) box(-2 + 2.04 * i, 2.5, 0.8, 0.24, 4.52, 0.25, trim);
    box(-2, 4.98, -2, 19.5, 0.24, 6.7, gold);
    b.shape(pillar, -2, 5, -2, 2.43, 14, 2.43, sea, 0, 0, Math.PI / 2);
    for (let i = -3; i <= 3; i++)
      b.shape(pillar, -2 + i * 2.24, 5, -2, 2.51, 0.19, 2.51, trim, 0, 0, Math.PI / 2);
    box(0, 1.56, 4.85, 0.21, 1.31, 1.1, '#116bb0');
    box(0, 1.3, 4.98, 1.96, 0.14, 0.67, gold);
  } else if (id === 'energy') {
    for (const [x, z] of [
      [-8, -4],
      [0, -4],
      [8, -4],
      [-8, 5],
      [0, 5],
      [8, 5],
      [-16, -4],
      [-16, 5],
    ].slice(0, tier + 2)) {
      disk(x, 1.57, z, 1.62, 0.35, gold);
      disk(x, 2.4, z, 0.51, 0.57, '#ff952e');
      disk(x, 12.37, z, 0.34, 0.47, '#ffa432');
    }
    box(0, 2.69, -10, 6.56, 0.31, 4.62, gold);
    box(0, 1.44, -7.72, 5.85, 0.86, 0.21, sea);
  }
  return b.geometry();
}
const makeBatch = () => new Batch();
export function Landmark({ id, tier }: { id: BuildingId | 'bridge'; tier: VisualTier }) {
  const geometry = useMemo(() => createLandmark(id, tier), [id, tier]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <group>
      <mesh geometry={geometry} castShadow receiveShadow>
        <meshStandardMaterial vertexColors roughness={0.71} />
      </mesh>
      {((id === 'park' && tier >= 2) || (id === 'resort' && tier >= 4)) && (
        <LeisureMotion makeBatch={makeBatch} id={id} t={tier} />
      )}
    </group>
  );
}
