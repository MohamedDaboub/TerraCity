import * as T from 'three';
import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import type { Batch } from './CityCraft';
const cream = '#fff5d8',
  glass = '#127692',
  coral = '#ff593f',
  aqua = '#25d4ed',
  gold = '#ffc330';
const colors = [coral, gold, glass, '#cf56a1'];
const cone = new T.ConeGeometry(1, 1, 12),
  globe = new T.SphereGeometry(1, 16, 10);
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
    parking(0, 6.83, 10);
    for (let i = 0; i < 40; i++) {
      const a = (i * Math.PI) / 20,
        x = Math.cos(a),
        z = Math.sin(a);
      if (t === 2 && z > -0.3) continue;
      const h = t === 2 ? 2.2 : (t - 1) * (z > 0.3 ? 0.69 : 1.04);
      for (let k = 0; k < 3; k++) {
        const y = (h * (k + 1)) / 3;
        box(
          (7.2 + k * 0.66) * x,
          y / 2 + 0.24,
          (4.55 + k * 0.57) * z,
          0.86,
          y,
          1.45,
          k === 2 ? glass : k ? coral : cream,
          0,
          -a,
        );
      }
      if (t >= 4) box(8 * x, h + 0.4, 5.25 * z, 2.95, 0.36, 1.65, i % 5 ? cream : aqua, 0, -a);
    }
    for (const x of [-8, 8])
      for (const z of t === 2 ? [-5] : [-5, 5]) {
        const h = 2 + 2.35 * t;
        disk(x, h / 2, z, 0.17, h, glass);
        box(x, h, z, 2.7, 1.5, 0.32, '#33405b');
        for (const i of [-1, 0, 1])
          for (const j of [-0.35, 0.35]) box(x + i * 0.82, h + j, z, 0.7, 0.56, 0.45, '#ffffb4');
      }
    if (t >= 4) {
      box(0, t + 1, -5, 6, 2.5, 0.35, '#193d57');
      for (const a of [-1, 1]) box(a * 1.5, t + 1, -4.8, 2, 1.5, 0.1, a > 0 ? coral : aqua);
    }
    if (t >= 5) parking(0, -6.85, 8);
  } else if (id === 'park') {
    box(0, 0.1, 0, 23.8, 0.2, 15.8, '#aadb77');
    box(0, 0.22, 4, 23.7, 0.1, 2, '#ffd899');
    disk(7, 0.5, 1, 2.4, 0.7, coral);
    for (let i = 0; i < 10; i++)
      disk(7 + 1.9 * Math.cos(i * 0.628), 2, 1 + 1.9 * Math.sin(i * 0.628), 0.13, 3, colors[i % 4]);
    b.shape(cone, 7, 4, 1, 2.6, 2, 2.6, gold);
    if (t < 2) return;
    parking(0, 6.4, t >= 5 ? 10 : 12);
    for (const x of [-10, -7, -4, 4, 7, 10]) {
      box(x, 1, 4, 2, 1.7, 1.4, cream);
      for (let j = -2; j <= 2; j++) box(x + j * 0.44, 2, 4, 0.44, 0.3, 1.8, j % 2 ? cream : coral);
    }
    for (const a of [-1, 1]) box(-6 + a * 1.55, 3.8, 0, 0.45, 8, 0.6, glass, 0, 0, a * 0.41);
    if (t >= 3) {
      disk(-6, 0.36, 0, 3.35, 0.22, aqua);
      const pts = Array.from({ length: 24 }, (_, i) => {
        const a = (i * Math.PI) / 12,
          x = Math.sin(a) * 10,
          z = -4.5 + 2.3 * Math.cos(a),
          y = 3 + t * 0.65 + 2.3 * Math.sin(3 * a);
        disk(x, y / 2, z, 0.115, y, cream);
        return new T.Vector3(x, y, z);
      });
      b.shape(
        new T.TubeGeometry(new T.CatmullRomCurve3(pts, true), 72, 0.24, 6, true),
        0,
        0,
        0,
        1,
        1,
        1,
        coral,
      );
    }
    if (t >= 4) {
      box(0, 2.6, 1, 4, 5, 3, '#f9b9ba');
      for (const x of [-2, 0, 2]) {
        const h = x ? t + 1 : t + 4;
        disk(x, h / 2, x ? 2 : 0, 1, h, cream);
        b.shape(cone, x, h + 1.45, x ? 2 : 0, 1.3, 3, 1.3, x ? glass : coral);
        disk(x, h + 3, x ? 2 : 0, 0.18, 0.7, gold);
      }
      if (t >= 5) for (const x of [-3, 3]) b.lamp(x, 4);
      if (t >= 5)
        for (const x of [-9, 9]) {
          box(x, 0.88, 6.3, 3.8, 1.34, 1.6, x < 0 ? gold : coral);
          box(x, 1.1, 6.3, 3.57, 0.54, 1.69, glass);
        }
    }
  } else if (id === 'resort') {
    box(0, 0.09, 0, 17.9, 0.18, 7.95, '#ffe7ae');
    for (let i = 0; i < (t >= 4 ? 3 : 1); i++) {
      const x = [0, -5, 5][i],
        h = 2 + 2.6 * t - i * 1.45;
      box(x, h / 2, 1.6, 4.6, h, 3.8, glass);
      for (let j = 1; j < h; j += 1.3) box(x, j, 1.6, 4.95, 0.23, 4.3, cream);
      box(x, h, 1.6, 4.95, 0.55, 4.3, cream);
      box(x, h + 0.5, 1.6, 3, 0.6, 2, coral);
    }
    if (t >= 2) {
      box(0, 0.24, -2.1, 9, 0.16, 2.6, aqua);
      for (const x of [-8, -5, 5, 8]) {
        disk(x, 1.6, -2, 0.14, 3, '#ac6542');
        for (let i = 0; i < 5; i++) {
          const a = i * 1.256;
          b.shape(globe, x + 0.7 * Math.cos(a), 3, -2 + 0.7 * Math.sin(a), 1, 0.19, 0.39, '#279759', 0, -a);
        }
      }
    }
    if (t >= 4) for (const x of [-6, 0, 6]) box(x, 0.05, -6, 1, 0.4, 8, '#ac7445');
    if (t >= 5) box(0, 0.25, -10, 13, 0.4, 1, cream);
  } else {
    box(0, 0.12, 0, 15.9, 0.24, 11.9, '#9bce64');
    box(0, 0.3, 0, 10, 0.4, 11.9, cream);
    const h = 2 + t * 1.18;
    box(0, h / 2, -2, 9, h, 5, t >= 2 ? glass : '#cc895d');
    for (let i = -4; i <= 4; i += 2) disk(i, h / 2, 1, 0.32, h, cream);
    box(0, h, -2, 10, 0.6, 6.9, cream);
    b.shape(t === 1 ? cone : globe, 0, h + 0.25, -2, 3, t * 0.47 + 1.5, 3, t === 1 ? coral : aqua);
    if (t >= 2) {
      for (const x of [-6, 6]) for (const z of [-4, 0, 4]) b.tree(x, z, 1.1);
      disk(0, 0.65, 3.6, 2, 0.4, glass);
      disk(0, 0.88, 3.6, 1.8, 0.15, aqua);
      disk(0, 1.55, 3.6, 0.18, 1.42, cream);
    }
    if (t >= 4) {
      for (let i = 0; i < 4; i++)
        b.shape(cone, 5 + i * 0.49, 2.65, -2, 1.3, 5 + i * 0.7, 2.8, cream, 0, 0, -0.35);
      b.shape(new T.OctahedronGeometry(1), 0, 4, 3.6, 0.85, 2.5, 0.85, gold);
      if (t >= 5) for (const x of [-4, 4]) b.lamp(x, 4);
    }
  }
}
export function LeisureMotion({ id, t }: { id: string; t: number }) {
  const ref = useRef<T.Group>(null);
  const wheel = id === 'park';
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
  if (!wheel)
    return (
      <group ref={ref}>
        {[-3, 3].map((x) => (
          <group key={x} position={[x, 0, -7]}>
            <mesh scale={[1.1, 0.69, 2.25]}>
              <sphereGeometry args={[1, 10, 8]} />
              <meshStandardMaterial color={cream} />
            </mesh>
            <mesh position={[0, 0.72, 0.3]}>
              <boxGeometry args={[1.45, 0.84, 1.98]} />
              <meshStandardMaterial color={glass} />
            </mesh>
          </group>
        ))}
      </group>
    );
  const r = 4 + t * 0.38;
  return (
    <group ref={ref} position={[-6, 7.5, 0]}>
      <mesh>
        <torusGeometry args={[r, 0.21, 6, 48]} />
        <meshStandardMaterial color={coral} />
      </mesh>
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i * Math.PI) / 6;
        return (
          <group key={i} name="pod" position={[r * Math.sin(a), r * Math.cos(a), 0]}>
            <mesh>
              <boxGeometry args={[1.3, 1.12, 1.35]} />
              <meshStandardMaterial color={colors[i % 4]} />
            </mesh>
          </group>
        );
      })}
      {Array.from({ length: 6 }, (_, i) => (
        <mesh key={i} rotation={[0, 0, (i * Math.PI) / 6]}>
          <boxGeometry args={[0.13, r * 2, 0.15]} />
          <meshStandardMaterial color={cream} />
        </mesh>
      ))}
    </group>
  );
}
