import * as T from 'three';
import { useFrame } from '@react-three/fiber';
import { useRef, useEffect, useMemo } from 'react';
import type { Batch } from './CityCraft';
const cream = '#fff5d8',
  glass = '#127692',
  coral = '#ff593f',
  aqua = '#25d4ed',
  gold = '#ffc330';
const colors = [coral, gold, glass, '#cf56a1'];
const cone = new T.ConeGeometry(1, 1, 12),
  pebble = new T.IcosahedronGeometry(1, 0),
  cylinder = new T.CylinderGeometry(1, 1, 1, 24),
  dome = new T.SphereGeometry(1, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2),
  meridian = new T.TorusGeometry(1, 0.023, 5, 18, Math.PI);
function arch(b: Batch, x: number, y: number, z: number, r: number, h: number, c: string) {
  b.box(x, y + h / 2, z, r * 2, h, 0.17, c);
  b.disk(x, y + h, z, r, 0.17, c, Math.PI / 2);
}
export function leisure(b: Batch, id: string, t: number) {
  const box = b.box.bind(b),
    disk = b.disk.bind(b);
  const parking = (x: number, z: number, n: number) => {
    box(x, 0.24, z, n * 1.25, 0.16, 2, '#53647a');
    for (let i = 0; i < n; i++) {
      const a = x + (i - (n - 1) / 2) * 1.25;
      box(a - 0.6, 0.33, z, 0.05, 0.04, 1.8, cream);
      if (i % 4 !== 1) {
        box(a, 0.55, z, 0.8, 0.42, 1.55, colors[i % 4]);
        box(a, 0.83, z, 0.66, 0.28, 0.8, '#cce8eb');
      }
    }
  };
  if (id === 'stadium') {
    box(0, 0.1, 0, 20.8, 0.2, 15.9, '#dbd8cb');
    for (let i = 0; i < 12; i++) box(i - 5.5, 0.23, 0, 1, 0.1, 7, i % 2 ? '#52bf50' : '#37a953');
    for (const a of [-1, 1]) {
      box(0, 0.29, a * 3.1, 11, 0.05, 0.09, cream);
      box(a * 5.45, 0.29, 0, 0.09, 0.05, 6.2, cream);
      box(a * 4, 0.29, 0, 0.09, 0.05, 3, cream);
      for (const side of [-1, 1]) {
        box(a * 4.75, 0.29, side * 1.5, 1.5, 0.05, 0.08, cream);
        box(a * 5.5, 0.8, side * 0.95, 0.09, 1, 0.09, cream);
      }
      box(a * 5.5, 1.3, 0, 0.1, 0.1, 2, cream);
    }
    box(0, 0.29, 0, 0.09, 0.05, 6.2, cream);
    b.shape(new T.TorusGeometry(1, 0.05, 4, 24), 0, 0.3, 0, 1, 1, 1, cream, Math.PI / 2);
    if (t < 2) return;
    // Each profile follows the same ellipse, so the banked seating and canopy meet without seams.
    const end = t === 2 ? Math.PI : 2 * Math.PI;
    const ring = (inner: number, outer: number, y0: number, y1: number, c: string) => {
      const section = new T.LatheGeometry(
        [new T.Vector2(inner, y0), new T.Vector2(outer, y1)],
        48,
        Math.PI / 2,
        end,
      );
      b.shape(section, 0, 0, 0, 9.25, 1, 6.45, c);
    };
    const h = 1.44 + t * 0.41;
    ring(1, 1, 0.22, h, glass);
    ring(1.015, 1.015, 0.25, 0.68, cream);
    ring(1.01, 1.01, h * 0.55, h * 0.55 + 0.19, gold);
    ring(1.02, 1.02, h - 0.23, h, cream);
    for (let i = 0; i < 6; i++) {
      const r = 0.735 + 0.041 * i,
        y = 0.31 + ((h - 0.31) * i) / 6;
      ring(r, r, y + (h - 0.31) / 6, y, i % 3 === 2 ? '#a71322' : '#dc2132');
      ring(r + 0.041, r, y + (h - 0.31) / 6, y + (h - 0.31) / 6, i === 2 ? cream : '#ff4634');
    }
    for (let i = 0; i < (t === 2 ? 16 : 32); i++) {
      const a = Math.PI / 2 + (i * Math.PI) / 16,
        x = Math.sin(a),
        z = Math.cos(a);
      disk(9.26 * x, h / 2, 6.46 * z, 0.16, h, cream);
      if (t >= 3 && i % 4 === 0) {
        box(9.53 * x, h * 0.6, 6.74 * z, 1.03, h * 0.72, 0.19, '#c31127', 0, a);
        disk(9.7 * x, h * 0.63, 6.89 * z, 0.33, 0.2, gold, Math.PI / 2);
      }
    }
    if (t >= 4) {
      ring(1.06, 1.06, h, h + 0.37, gold);
      ring(1.06, 0.955, h + 0.37, h + 0.94, cream);
      ring(0.955, 0.806, h + 0.94, h + 0.58, '#fffdf3');
      ring(0.806, 0.806, h + 0.58, h + 0.25, '#d98727');
      for (let i = 0; i < 24; i++) {
        const a = (i * Math.PI) / 12;
        box(8.65 * Math.sin(a), h + 0.89, 6 * Math.cos(a), 0.12, 0.13, 1.7, '#ebac55', 0, a);
      }
      box(0, h + 1.4, -5.7, 4.4, 2, 0.34, '#173846');
      for (const a of [-1, 1]) box(a, h + 1.4, -5.5, 1.42, 1.2, 0.12, a < 0 ? coral : aqua);
      // Glazed entrance rotunda and gilt crest
      disk(0, h * 0.39, 6.24, 1.66, h * 0.78, glass);
      disk(0, h * 0.78, 6.24, 1.72, 0.35, cream);
      disk(0, h * 0.83, 6.24, 1.76, 0.14, gold);
      for (const x of [-1.25, -0.53, 0.53, 1.25])
        disk(x, h * 0.39, 6.21 + Math.sqrt(2.76 - x * x), 0.12, h * 0.78, cream);
      disk(0, h * 0.83, 7.88, 0.6, 0.18, gold, Math.PI / 2);
    }
    for (const a of [-1, 1]) {
      parking(6.7 * a, 6.89, 5);
      if (t >= 3) for (const z of [-3.6, 0, 3.6]) b.tree(a * 9.52, z, 0.57);
      if (t >= 5) for (const x of [2.4, 3.3]) b.tree(a * x, 6.9, 0.55, true);
    }
    for (const x of [-7.35, 7.35])
      for (const z of t === 2 ? [-4.5] : [-4.5, 4.5]) {
        const high = 2 + 2.35 * t;
        for (const a of [-1, 1]) disk(x + a * 0.27, high / 2, z, 0.104, high, '#344358');
        for (let y = h; y < high - 0.9; y += 1.2) box(x, y, z, 0.77, 0.13, 0.16, gold);
        box(x, high, z, 3.1, 1.68, 0.37, '#273b50');
        for (const i of [-1.5, -0.5, 0.5, 1.5])
          for (const j of [-0.35, 0.35]) {
            disk(x + i * 0.72, high + j, z, 0.34, 0.45, gold, Math.PI / 2);
            disk(x + i * 0.72, high + j, z, 0.26, 0.5, '#ffffe4', Math.PI / 2);
          }
      }
    if (t >= 5) parking(0, -6.85, 8);
  } else if (id === 'park') {
    box(0, 0.1, 0, 23.8, 0.2, 15.8, '#92c54f');
    box(0, 0.22, 3, 22, 0.12, 3.8, '#ffd899');
    // Striped carousel canopy
    const cx = t === 1 ? 0 : 5,
      cz = 2.2;
    disk(cx, 0.48, cz, 2.52, 0.62, '#be1929');
    disk(cx, 0.84, cz, 2.55, 0.18, gold);
    disk(cx, 2, cz, 0.4, 3, coral);
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6,
        x = cx + 1.87 * Math.sin(a),
        z = cz + 1.87 * Math.cos(a);
      disk(x, 2, z, 0.073, 2.6, gold);
      b.shape(pebble, x, 1.59 + (i % 2) * 0.35, z, 0.51, 0.29, 0.26, i % 2 ? cream : coral, 0, a);
      b.shape(
        new T.ConeGeometry(2.7, 1.67, 2, 1, true, a, Math.PI / 6),
        cx,
        4.1,
        cz,
        1,
        1,
        1,
        i % 2 ? '#da0b20' : cream,
      );
    }
    disk(cx, 3.27, cz, 2.7, 0.22, gold);
    disk(cx, 5.08, cz, 0.27, 0.54, gold);
    if (t < 2) return;
    parking(0, 6.64, 10);
    for (const a of [-1, 1]) {
      box(4 + a * 1.73, 3.85, -3, 0.41, 8.2, 0.59, '#cb321b', 0, 0, a * 0.44);
      for (const z of [1, 3.9, 6.4]) b.tree(a * 10.65, z, 0.83);
      box(8 * a, 1.05, 4, 2.3, 1.65, 1.8, cream);
      b.shape(cone, 8 * a, 2.54, 4, 1.76, 1.6, 1.76, coral);
      if (t >= 5) {
        box(a * 8.15, 0.88, 6.5, 3.92, 1.34, 1.6, a < 0 ? gold : coral);
        box(a * 8.15, 1.1, 6.5, 3.73, 0.54, 1.69, glass);
      }
    }
    if (t >= 3) {
      disk(8.7, 0.31, 0.7, 2.32, 0.21, aqua);
      const pts = Array.from({ length: 32 }, (_, i) => {
        const a = (i * Math.PI) / 16,
          x = Math.sin(a) * 10.68,
          z = -3.52 + 3.03 * Math.cos(a),
          y = 2.3 + t * 0.37 + 1.53 * Math.sin(3 * a);
        if (i % 2 === 0) disk(x, y / 2, z, 0.12, y, cream);
        return new T.Vector3(x, y, z);
      });
      for (const y of [0, 0.5])
        b.shape(
          new T.TubeGeometry(new T.CatmullRomCurve3(pts, true), 80, 0.17, 6, true),
          0,
          y,
          0,
          1,
          1,
          1,
          y ? '#ef2519' : '#bd1610',
        );
    }
    if (t >= 4) {
      box(-4, 2.76, 1.5, 6.6, 5.4, 4.4, cream);
      box(-4, 5.43, 1.5, 6.9, 0.3, 4.6, gold);
      arch(b, -4, 0.3, 3.77, 1.03, 2, '#733223');
      for (const [x, z, r, h] of [
        [-4, 0.42, 1.52, t + 4],
        [-6.85, 0.44, 1.1, t + 1.7],
        [-1.2, 0.44, 1.1, t + 1.7],
        [-6.44, 3.24, 0.94, t + 0.6],
        [-1.56, 3.24, 0.94, t + 0.6],
      ]) {
        disk(x, h / 2, z, r, h, '#ffecbc');
        disk(x, h - 0.16, z, r + 0.12, 0.38, gold);
        disk(x, h - 2.6, z, r + 0.06, 0.18, '#d68337');
        for (const a of [-0.78, 0, 0.78])
          box(x + r * Math.sin(a), h - 1.42, z + r * Math.cos(a), 0.46, 1.36, 0.16, glass, 0, a);
        b.shape(cone, x, h + 1.64, z, r + 0.25, 3.42, r + 0.25, '#0084a8');
        disk(x, h + 3.48, z, 0.18, 0.55, gold);
        if (t >= 5) box(x + 0.39, h + 3.65, z, 0.89, 0.41, 0.13, '#ed3520');
      }
      for (const x of [-8, -0.25]) b.lamp(x, 4.6);
    }
  } else if (id === 'resort') {
    box(0, 0.09, 0, 17.9, 0.18, 7.95, '#ffe7ae');
    const floors = t + 1;
    // Curved bays face the marina (negative Z).
    for (const a of [-1, 0, 1]) {
      if (a && t < 2) continue;
      const x = a * 4.86,
        n = a ? Math.max(1, floors - 2 - (a < 0 ? 1 : 0)) : floors;
      for (let j = 0; j < n; j++) {
        const y = 0.25 + j * 2.08,
          w = 2.51 - (j >= 4 ? 0.34 : 0);
        box(x, y + 1, 1.81, w * 1.93, 2.1, 3.8, cream);
        b.shape(cylinder, x, y + 1, 1.06, w, 2.08, 1.86, '#087693');
        for (const angle of [-1.25, -0.64, 0, 0.64, 1.25])
          disk(x + (w + 0.01) * Math.sin(angle), y + 1, 1.06 - 1.86 * Math.cos(angle), 0.114, 2.1, cream);
        b.shape(cylinder, x, y + 0.26, 1.06, w + 0.2, 0.48, 2.14, '#fff6de');
        b.shape(cylinder, x, y + 0.56, 1.06, w + 0.17, 0.14, 2.13, '#c38b44');
        for (const k of [-1, 1]) {
          box(x + k * w * 0.96, y + 1.23, 1.89, 0.1, 1.28, 1.91, glass);
          box(x + k * 1.18, y + 1.23, 3.73, 1.48, 1.19, 0.1, glass);
        }
      }
      const top = 0.25 + 2.08 * n;
      b.shape(cylinder, x, top, 1.06, 2.54, 0.36, 2.1, cream);
      box(x, top, 1.81, 5, 0.44, 3.94, cream);
      for (const k of a === 0 && t >= 3 ? [-1, 1] : [0]) {
        const u = x + k * 1.21;
        disk(u, top + 1, 1.95, 1.05, 2, cream);
        for (const angle of [-1.1, 0, 1.1])
          box(u + Math.sin(angle), top + 1, 1.95 - Math.cos(angle), 0.51, 1.2, 0.15, glass, 0, -angle);
        disk(u, top + 1.87, 1.95, 1.31, 0.2, gold);
        b.shape(cone, u, top + 2.51, 1.95, 1.55, 1.24, 1.55, '#dc5024');
        disk(u, top + 3.16, 1.95, 0.14, 0.4, gold);
      }
    }
    if (t >= 2) {
      b.shape(cylinder, 0, 0.24, -2.46, 4.49, 0.18, 1.44, cream);
      b.shape(cylinder, 0, 0.35, -2.46, 4.21, 0.12, 1.25, '#14d9ef');
      for (const x of [-7.22, -4.88, 4.88, 7.22]) {
        disk(x, 1.94, -1.62, 0.13, 3.8, '#94592e');
        for (let i = 0; i < 7; i++) {
          const a = (i * 2 * Math.PI) / 7;
          b.shape(
            pebble,
            x + 0.76 * Math.cos(a),
            3.83,
            -1.62 + 0.76 * Math.sin(a),
            1.16,
            0.27,
            0.39,
            i % 2 ? '#1b9954' : '#80bd22',
            0,
            -a,
            -0.32,
          );
        }
      }
      for (const x of [-6.4, 6.4]) {
        disk(x, 0.86, -3, 0.075, 1.5, cream);
        b.shape(cone, x, 1.77, -3, 0.91, 0.61, 0.91, coral);
        box(x, 0.43, -3, 0.61, 0.26, 1.48, cream);
      }
    }
    if (t >= 4) {
      box(0, 0.06, -4.37, 16, 0.47, 1.1, '#be854f');
      for (const x of [-7, 0, 7]) {
        box(x, 0.05, -7.2, 0.86, 0.44, 6, '#ac7445');
        for (const z of [-5, -7, -9.6]) disk(x, 0.04, z, 0.2, 1.6, cream);
      }
    }
  } else {
    box(0, 0.12, 0, 15.9, 0.24, 11.9, '#83ba47');
    box(0, 0.27, 0, 9, 0.21, 11.9, '#edce9c');
    const h = 2.8 + t * 0.73;
    const stone = '#ffddaa',
      bronze = '#b67932';
    box(0, h / 2 + 0.5, -1.72, 10.8, h, 5.75, stone);
    box(0, h + 0.5, -1.72, 11.22, 0.42, 6.16, cream);
    for (const a of [-1, 1]) {
      for (const z of [-3.6, -1.8, 0]) box(a * 5.42, h * 0.55, z, 0.15, h * 0.66, 1.23, glass);
      for (const x of [1.9, 3.84]) arch(b, x * a, 1.15, 1.21, 0.56, h * 0.53, glass);
      if (t >= 3) {
        box(a * 5.78, h * 0.37, -1.18, 2.88, h * 0.74, 5.17, stone);
        box(a * 5.78, h * 0.74, -1.18, 3.24, 0.39, 5.48, cream);
        box(a * 5.78, h * 0.74 + 0.28, -1.18, 2.89, 0.21, 5.17, gold);
        arch(b, a * 5.99, 0.6, 1.48, 0.71, h * 0.4, '#006d88');
      }
    }
    arch(b, 0, 1.05, 1.28, 0.97, h * 0.52, '#78381d');
    for (let i = 0; i < 5; i++) box(0, 0.37 + 0.17 * i, 3.37 - i * 0.32, 7.96 - i * 0.22, 0.19, 0.7, cream);
    for (const x of [-3.83, -2.6, -1.34, 1.34, 2.6, 3.83]) {
      disk(x, h / 2 + 0.83, 2, 0.34, h - 0.38, cream);
      for (const y of [1.12, h + 0.32]) {
        disk(x, y, 2, 0.52, 0.31, stone);
        disk(x, y + 0.14, 2, 0.47, 0.12, bronze);
      }
    }
    box(0, h + 0.66, 1.6, 9.58, 0.44, 2.32, cream);
    box(0, h + 0.93, 1.6, 9.72, 0.15, 2.44, gold);
    const pediment = new T.Shape();
    pediment.moveTo(-4.75, 0);
    pediment.lineTo(0, 1.69);
    pediment.lineTo(4.75, 0);
    pediment.closePath();
    b.shape(
      new T.ExtrudeGeometry(pediment, { depth: 1.75, bevelEnabled: false }),
      0,
      h + 1,
      0.89,
      1,
      1,
      1,
      stone,
    );
    for (const a of [-1, 1]) box(a * 2.36, h + 1.88, 1.73, 5.18, 0.28, 2.11, cream, 0, 0, -a * 0.34);
    disk(0, h + 1.62, 2.69, 0.49, 0.21, gold, Math.PI / 2);
    if (t === 1) {
      b.shape(cone, 0, h + 1, -1.91, 3.25, 2.1, 3.25, coral);
      return;
    }
    const y = h + 1.58,
      r = 2.8 + t * 0.133;
    disk(0, y - 0.48, -1.44, r + 0.21, 1, cream);
    disk(0, y, -1.44, r + 0.17, 0.29, gold);
    b.shape(dome, 0, y, -1.44, r, r, r, '#009abc');
    for (let i = 0; i < 8; i++) {
      b.shape(meridian, 0, y, -1.44, r, r, r, i % 2 ? stone : gold, 0, (i * Math.PI) / 8);
    }
    disk(0, y + r, -1.44, 0.55, 0.3, gold);
    b.shape(pebble, 0, y + r + 0.51, -1.44, 0.38, 0.5, 0.38, gold);
    for (const a of [-1, 1]) {
      for (const z of [2.54, 4.82]) {
        b.tree(a * 6.79, z, 1.11, true);
        box(a * 5.28, 0.55, z, 1.86, 0.63, 1.71, '#397e37');
        for (const dx of [-0.54, 0, 0.54])
          b.shape(pebble, a * 5.28 + dx, 0.99, z, 0.29, 0.26, 0.31, dx ? coral : '#ed65a0');
      }
      if (t >= 4) b.lamp(a * 3.74, 4.82);
    }
    disk(0, 0.55, 4.68, 1.29, 0.49, cream);
    disk(0, 0.83, 4.68, 1.14, 0.11, aqua);
    disk(0, 1.18, 4.68, 0.22, 0.85, stone);
    disk(0, 1.61, 4.68, 0.66, 0.23, gold);
    if (t >= 4) b.shape(new T.OctahedronGeometry(1), 0, 2.25, 4.68, 0.44, 0.91, 0.44, gold);
  }
}
// Bake the moving parts separately from the district. Cabins pivot at the rim.
export function LeisureMotion({ id, t, makeBatch }: { id: string; t: number; makeBatch: () => Batch }) {
  const ref = useRef<T.Group>(null),
    wheel = id === 'park',
    r = 3.95 + t * 0.35;
  const moving = useMemo(() => {
    const b = makeBatch(),
      box = b.box.bind(b);
    if (wheel) {
      for (const z of [-0.35, 0.35])
        b.shape(new T.TorusGeometry(r, 0.18, 6, 40), 0, 0, z, 1, 1, 1, '#e32513');
      b.shape(new T.TorusGeometry(r - 0.59, 0.088, 5, 40), 0, 0, 0.36, 1, 1, 1, gold);
      for (let i = 0; i < 8; i++) box(0, 0, 0, 0.13, r * 2, 0.18, gold, 0, 0, (i * Math.PI) / 8);
      b.disk(0, 0, 0, 0.92, 1.31, gold, Math.PI / 2);
      b.disk(0, 0, 0, 0.65, 1.48, coral, Math.PI / 2);
    } else {
      for (const x of [-3.35, 3.35]) {
        b.shape(cylinder, x, 0.35, 0, 1.45, 0.88, 2.77, cream);
        b.shape(cylinder, x, 0.31, 0, 1.47, 0.22, 2.79, '#093d58');
        box(x, 1, 0.46, 2.3, 0.57, 2.96, glass);
        box(x, 1.35, 0.46, 2.46, 0.21, 3.15, cream);
        box(x, 1.66, 0.44, 1.65, 0.58, 1.82, '#144058');
        box(x, 2, 0.44, 1.93, 0.19, 2.25, cream);
        b.disk(x, 2.54, 0.9, 0.07, 1.09, cream);
      }
    }
    return b.geometry();
  }, [wheel, r, makeBatch]);
  const pods=useMemo(()=>wheel?colors.map(color=>{
   const b=makeBatch();
   b.disk(0,-.46,0,.74,1.23,color);
   b.disk(0,-.26,0,.81,.54,'#17435d');
   b.shape(cone,0,.18,0,.91,.54,.91,gold);
   return b.geometry();
  }):[],[wheel,makeBatch]);
  useEffect(()=>()=>{for(const g of pods)g.dispose()},[pods]);
  useEffect(() => () => moving.dispose(), [moving]);
  useFrame(({ clock }, dt) => {
    if (!ref.current) return;
    if (wheel) {
      ref.current.rotation.z += dt * 0.22;
      for (const c of ref.current.children) if (c.name === 'pod') c.rotation.z = -ref.current.rotation.z;
    } else {
      ref.current.position.y = 0.12 * Math.sin(clock.elapsedTime * 2) - 0.29;
      ref.current.rotation.z = 0.049 * Math.sin(clock.elapsedTime);
    }
  });
  return (
    <group ref={ref} position={wheel ? [4, 7.5, -3] : [0, 0, -7.72]}>
      <mesh geometry={moving}>
        <meshStandardMaterial vertexColors />
      </mesh>
      {wheel &&
        Array.from({ length: 12 }, (_, i) => {
          const a = (i * Math.PI) / 6;
          return (
            <group key={i} name="pod" position={[r * Math.sin(a), r * Math.cos(a), 0.73]}>
              <mesh geometry={pods[i%pods.length]}><meshStandardMaterial vertexColors/></mesh>
            </group>
          );
        })}
    </group>
  );
}
