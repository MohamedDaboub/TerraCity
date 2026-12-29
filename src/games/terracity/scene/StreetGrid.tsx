import {BUILDINGS,BUILDING_ORDER} from '../config/buildings';
import {useCityStore} from '../store/useCityStore';
import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { bridgeHeight, bridgeProfile, roadY, roundedLoop, streets, trafficLoop } from './layout';

type Box = [number, number, number, number, number, number, string, number?, number?];

export function Batch({ boxes }: { boxes: Box[] }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = ref.current!;
    const temp = new THREE.Object3D();
    boxes.forEach(([x, y, z, w, h, d, color, ry = 0, rx = 0], i) => {
      temp.position.set(x, y, z);
      temp.rotation.set(rx, ry, 0);
      temp.scale.set(w, h, d);
      temp.updateMatrix();
      mesh.setMatrixAt(i, temp.matrix);
      mesh.setColorAt(i, new THREE.Color(color));
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.instanceColor!.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [boxes]);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, boxes.length]} receiveShadow>
      <boxGeometry />
      <meshStandardMaterial roughness={0.82} />
    </instancedMesh>
  );
}

const asphalt = '#424c59';
const curb = '#c9c7bc';
const ground: Box[] = [];
const nodes = new Set<string>();
for (const [ax, az, bx, bz] of streets) {
  const east = ax !== bx;
  const length = east ? bx - ax : bz - az;
  const x = (ax + bx) / 2,
    z = (az + bz) / 2;
  for (const [u, v] of [
    [ax, az],
    [bx, bz],
  ]) {
    const id = u + ',' + v;
    if (nodes.has(id)) continue;
    nodes.add(id);
    ground.push([u, roadY - 0.36, v, 4.8, 0.72, 4.8, asphalt]);
  }
  ground.push([x, roadY - 0.36, z, east ? length - 4.8 : 4.8, 0.72, east ? 4.8 : length - 4.8, asphalt]);
  for (const side of [-1, 1]) {
    const dx = east ? 0 : side,
      dz = east ? side : 0;
    for (let t = 3; t < length - 3; t += 1) {
      const px = ax + (east ? t + 0.5 : 0),
        pz = az + (east ? 0 : t + 0.5);
      if (east && (z === 22 || z === 96) && Math.abs(px) < 6) continue;
      if (!east && [46, 74].includes(x) && Math.abs(pz + 34) < 2) continue;
      if (east && z === -46 && [19.5, 97].some((v) => Math.abs(px - v) < 2)) continue;
      ground.push([px + dx * 2.8, -0.13, pz + dz * 2.8, east ? 1 : 0.8, 0.73, east ? 0.8 : 1, curb]);
      if (t % 4 === 0 && side === 1)
        ground.push([px, 0.172, pz, east ? 1.7 : 0.09, 0.024, east ? 0.09 : 1.7, '#fff5ce']);
    }
  }
}
// Parvis d’arrivée devant le terminal.
ground.push([-57.8, 0.07, -10, 2.8, 0.18, 4.8, asphalt]);
for (let i = 1; i < bridgeProfile.length; i++) {
  const [a, y1] = bridgeProfile[i - 1],
    [b, y2] = bridgeProfile[i];
  const slope = -Math.atan2(y2 - y1, b - a),
    length = Math.hypot(b - a, y2 - y1);
  const mid = (a + b) / 2,
    y = (y1 + y2) / 2;
  for (const [x, h, w, color, offset] of [
    [0, 0.78, 9.4, asphalt, -0.39],
    [-4.5, 0.5, 0.5, curb, 0.22],
    [4.5, 0.5, 0.5, curb, 0.22],
    [0, 0.09, 0.18, '#ffcb71', 0.04],
  ] as const) {
    ground.push([
      x,
      y + offset * Math.cos(slope),
      mid + offset * Math.sin(slope),
      w,
      h,
      length + 0.06,
      color,
      0,
      slope,
    ]);
  }
}

const loops = [
  trafficLoop(),
  roundedLoop(-53, -45, 101, -24, 3),
  roundedLoop(47, 3, 101, 21, 3),
  roundedLoop(-75, 97, 75, 131, 3),
  roundedLoop(-103, 11, -55, 21, 3),
  roundedLoop(-103, -45, -55, -31, 3),
];
const lengths = loops.map((p) => p.getLength());
const palette = ['#e94d32', '#ffffff', '#3366cc', '#f6be45', '#16a085', '#a3ccdd'];

export function StreetGrid({ population }: { population: number }) {
  const cars = useRef<THREE.InstancedMesh>(null);
  const temp = useMemo(() => new THREE.Object3D(), []);
  const levels=useCityStore(s=>s.levels);
  const routes=useMemo(()=>{
    const ids=BUILDING_ORDER.filter(id=>levels[id]>=100);
    const paths=ids.map(id=>{
      const [x,,z]=BUILDINGS[id].position;
      if(z>80)return roundedLoop(x< -42?-75:x<0?-41:x<42?1:43,97,x< -42?-43:x<0?-1:x<42?41:75,131,3);
      if(z>24)return loops[0];
      if(x< -54)return loops[5];
      const left=x<0?-53:x<46?17:47;
      const top=z< -22?-45:z<2?-21:3;
      return roundedLoop(left,top,x<0?-17:x<46?45:73,top===3?21:top+22,3);
    });
    return paths.flatMap(path=>[path,path]);
  },[levels]);
  const baseCount=Math.min(36,(population?6:0)+Math.floor(population/100));
  const count=baseCount+routes.length;
  useLayoutEffect(() => {
    for (let i = 0; i < count; i++) {
      cars.current!.setColorAt(i * 2, new THREE.Color(palette[(i + Math.floor(i / 6)) % 6]));
      cars.current!.setColorAt(i * 2 + 1, new THREE.Color('#24415a'));
    }
    if (cars.current!.instanceColor) cars.current!.instanceColor.needsUpdate = true;
  }, [count]);
  useFrame(({ clock }) => {
    const mesh = cars.current!;
    for (let i = 0; i < count; i++) {
      const route = i % loops.length,
        path = i<baseCount?loops[route]:routes[i-baseCount];
      const u =
        ((clock.elapsedTime * (route === 0 ? 10 : 7)) / (i<baseCount?lengths[route]:path.getLength()) +
          (i<baseCount?Math.floor(i/6)*.382:i*.49) +
          route * 0.12) %
        1;
      const p = path.getPoint(u),
        q = path.getPoint((u + 0.001) % 1);
      const h = bridgeHeight(p.y),
        rise = bridgeHeight(q.y) - h;
      const truck = i % 7 === 0;
      temp.position.set(p.x, h + 0.36, p.y);
      temp.rotation.set(-Math.atan2(rise, p.distanceTo(q)), Math.atan2(q.x - p.x, q.y - p.y), 0, 'YXZ');
      temp.scale.set(1.05, 0.62, truck ? 3.5 : 2.1);
      temp.updateMatrix();
      mesh.setMatrixAt(2 * i, temp.matrix);
      temp.position.y += 0.44;
      temp.scale.set(0.93, 0.36, truck ? 3.1 : 1.25);
      temp.updateMatrix();
      mesh.setMatrixAt(2 * i + 1, temp.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });
  return (
    <>
      <Batch boxes={ground} />
      <instancedMesh ref={cars} args={[undefined, undefined, count * 2]} frustumCulled={false} castShadow>
        <boxGeometry />
        <meshStandardMaterial metalness={0.3} roughness={0.4} />
      </instancedMesh>
      {[-16, 16].flatMap((x) =>
        [-22, 2].map((z) => (
          <group key={x + ',' + z} position={[x, 0.17, z]}>
            <mesh>
              <cylinderGeometry args={[3.9, 3.9, 0.04, 32]} />
              <meshStandardMaterial color={asphalt} />
            </mesh>
            <mesh position={[0, 0.06, 0]}>
              <cylinderGeometry args={[1.45, 1.6, 0.18, 24]} />
              <meshStandardMaterial color={curb} />
            </mesh>
            <mesh position={[0, 0.18, 0]}>
              <cylinderGeometry args={[1.27, 1.32, 0.08, 24]} />
              <meshStandardMaterial color="#78aa52" />
            </mesh>
          </group>
        ))
      )}
    </>
  );
}
