import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { EraId } from '../types';
import { railLength, railPoint } from './layout';
import { Batch, StreetGrid } from './StreetGrid';

interface InfrastructureNetworkProps {
  eraId: EraId;
  population: number;
  hasStation: boolean;
  isTgv: boolean;
  hasPort: boolean;
}

/** Pont routier béton & acier enjambant le fleuve */
function RiverRoadBridge({ z, arch = false }: { z: number; arch?: boolean }) {
  return (
    <group position={[0, 0, z]}>
      <mesh position={[0, 0.44, -2.7]} castShadow>
        <boxGeometry args={[25.5, 0.68, 0.35]} />
        <meshStandardMaterial color="#CBD5E1" metalness={0.35} roughness={0.48} />
      </mesh>
      {z !== 22 && (
        <mesh position={[0, 0.44, 2.7]} castShadow>
          <boxGeometry args={[25.5, 0.68, 0.35]} />
          <meshStandardMaterial color="#CBD5E1" metalness={0.35} roughness={0.48} />
        </mesh>
      )}
      {[-6.5, 6.5].map((x) => (
        <mesh key={x} position={[x, -1.3, 0]} castShadow>
          <boxGeometry args={[1.6, 2.6, 4.8]} />
          <meshStandardMaterial color="#7E868F" roughness={0.9} />
        </mesh>
      ))}
      {arch && (
        <>
          <mesh position={[0, 0.25, -2.6]}>
            <torusGeometry args={[10.5, 0.32, 8, 28, Math.PI]} />
            <meshStandardMaterial color="#E2E8F0" metalness={0.55} roughness={0.32} />
          </mesh>
          <mesh position={[0, 0.25, 2.6]} rotation={[0, 0, 0]}>
            <torusGeometry args={[10.5, 0.32, 8, 28, Math.PI]} />
            <meshStandardMaterial color="#E2E8F0" metalness={0.55} roughness={0.32} />
          </mesh>
        </>
      )}
    </group>
  );
}

/** Lampadaires instanciés le long des grands axes */
function InstancedStreetLamps({ eraId }: { eraId: EraId }) {
  const poleRef = useRef<THREE.InstancedMesh>(null);
  const bulbRef = useRef<THREE.InstancedMesh>(null);

  const positions = useMemo(() => {
    const pts: [number, number][] = [];
    for (let x = -48; x <= 48; x += 12) {
      if (Math.abs(x) < 20 || Math.abs(x) > 40) continue;
      pts.push([x, -43.2], [x, -19.2], [x, 4.8], [x, 24.8]);
    }
    return pts;
  }, []);

  useEffect(() => {
    const pole = poleRef.current;
    const bulb = bulbRef.current;
    if (!pole || !bulb) return;
    const dummy = new THREE.Object3D();
    positions.forEach(([x, z], i) => {
      dummy.position.set(x, 1.5, z);
      dummy.updateMatrix();
      pole.setMatrixAt(i, dummy.matrix);

      dummy.position.set(x, 3.05, z);
      dummy.updateMatrix();
      bulb.setMatrixAt(i, dummy.matrix);
    });
    pole.instanceMatrix.needsUpdate = true;
    bulb.instanceMatrix.needsUpdate = true;
  }, [positions]);

  return (
    <group>
      <instancedMesh ref={poleRef} args={[undefined, undefined, positions.length]}>
        <cylinderGeometry args={[0.07, 0.1, 3.0, 5]} />
        <meshStandardMaterial color="#334155" metalness={0.65} roughness={0.35} />
      </instancedMesh>
      <instancedMesh ref={bulbRef} args={[undefined, undefined, positions.length]}>
        <sphereGeometry args={[0.18, 6, 6]} />
        <meshStandardMaterial color="#FEF9C3" emissive="#FDE047" emissiveIntensity={eraId >= 3 ? 1.8 : 0.2} />
      </instancedMesh>
    </group>
  );
}

// Les essieux de chaque voiture suivent le même chemin fermé que les deux rails.
const track: Parameters<typeof Batch>[0]['boxes'] = [];
const sections = Math.ceil(railLength / 0.75);
for (let i = 0; i < sections; i++) {
  const p = railPoint((i * railLength) / sections);
  const q = railPoint(((i + 1) * railLength) / sections);
  const angle = Math.atan2(q.x - p.x, q.y - p.y);
  const x = (p.x + q.x) / 2,
    z = (p.y + q.y) / 2;
  const length = p.distanceTo(q);
  track.push(
    [x, 0.08, z, 3, 0.16, length + 0.12, '#85858a', angle],
    [x, 0.19, z, 2.4, 0.08, 0.28, '#6c5345', angle]
  );
  for (const side of [-0.61, 0.61]) {
    track.push([
      x + side * Math.cos(angle),
      0.27,
      z - side * Math.sin(angle),
      0.12,
      0.1,
      length + 0.09,
      '#bac8cf',
      angle,
    ]);
  }
}

function ContinuousRailway({ isTgv }: { isTgv: boolean }) {
  const train = useRef<THREE.Group>(null);
  const distance = useRef(14);
  const pause = useRef(2);
  useFrame((_, dt) => {
    if (pause.current > 0) pause.current -= dt;
    else {
      distance.current += Math.min(0.1, dt) * (isTgv ? 18 : 11);
      if (distance.current >= railLength + 14) {
        distance.current = 14;
        pause.current = 2;
      }
    }
    train.current!.children.forEach((car, i) => {
      const d = distance.current - i * 4.65;
      const front = railPoint(d + 1.5),
        back = railPoint(d - 1.5);
      car.position.set((front.x + back.x) / 2, 1.14, (front.y + back.y) / 2);
      car.rotation.y = Math.atan2(front.x - back.x, front.y - back.y);
    });
  });
  return (
    <>
      <Batch boxes={track} />
      <group ref={train}>
        {Array.from({ length: 5 }, (_, i) => (
          <group key={i}>
            <mesh castShadow>
              <boxGeometry args={[1.58, 1.42, 4.24]} />
              <meshStandardMaterial
                color={i === 0 || i === 4 ? (isTgv ? '#2965c2' : '#df4737') : '#f8fafc'}
              />
            </mesh>
            <mesh position={[0, 0.18, 0]}>
              <boxGeometry args={[1.61, 0.48, 3.8]} />
              <meshStandardMaterial color="#214363" />
            </mesh>
            <mesh position={[0, -0.73, 0]}>
              <boxGeometry args={[1.46, 0.24, 3.7]} />
              <meshStandardMaterial color="#242935" />
            </mesh>
            {i === 0 && (
              <mesh position={[0, -0.15, 2.13]}>
                <boxGeometry args={[1.1, 0.2, 0.05]} />
                <meshBasicMaterial color="#ffec96" />
              </mesh>
            )}
          </group>
        ))}
      </group>
    </>
  );
}

/** Cargos maritimes animés au large du Grand Port */
function MaritimeCargos({ visible }: { visible: boolean }) {
  const shipRef = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!shipRef.current) return;
    const t = state.clock.elapsedTime * 0.14;
    const x = 56 + Math.sin(t) * 39;
    shipRef.current.position.set(x, -0.35 + Math.sin(state.clock.elapsedTime * 1.8) * 0.1, 44);
    shipRef.current.rotation.y = Math.cos(t) >= 0 ? Math.PI / 2 : -Math.PI / 2;
  });

  if (!visible) return null;
  return (
    <group ref={shipRef}>
      <mesh position={[0, 0.65, 0]} castShadow>
        <boxGeometry args={[3.2, 1.4, 12.2]} />
        <meshStandardMaterial color="#1E293B" metalness={0.45} roughness={0.48} />
      </mesh>
      <mesh position={[0, 2.2, -3.8]} castShadow>
        <boxGeometry args={[2.6, 2.1, 2.4]} />
        <meshStandardMaterial color="#F8FAFC" roughness={0.35} />
      </mesh>
      <mesh position={[0, 1.85, 1.4]} castShadow>
        <boxGeometry args={[2.5, 1.15, 5.2]} />
        <meshStandardMaterial color="#B91C1C" roughness={0.55} />
      </mesh>
      <mesh position={[0, 2.8, 0.8]} castShadow>
        <boxGeometry args={[2.4, 0.9, 3.6]} />
        <meshStandardMaterial color="#0284C7" roughness={0.55} />
      </mesh>
    </group>
  );
}

export function InfrastructureNetwork({
  eraId,
  population,
  hasStation,
  isTgv,
  hasPort,
}: InfrastructureNetworkProps) {
  return (
    <group>
      <StreetGrid population={population} />
      {[-46, -22, 2, 22].map((z) => (
        <RiverRoadBridge key={z} z={z} arch={z === 2} />
      ))}
      <InstancedStreetLamps eraId={eraId} />
      {hasStation && <ContinuousRailway isTgv={isTgv} />}
      <MaritimeCargos visible={hasPort} />
    </group>
  );
}
