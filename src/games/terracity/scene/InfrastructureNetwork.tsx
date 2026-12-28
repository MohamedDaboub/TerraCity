import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { EraId } from '../types';
import { getAsphaltPBR, getConcretePBR } from './textures/pbrTextures';

interface InfrastructureNetworkProps {
  eraId: EraId;
  population: number;
  hasStation: boolean;
  isTgv: boolean;
  hasPort: boolean;
}

/** Tunnel routier ou ferroviaire en béton ancré dans la montagne */
function MountainTunnelPortal({
  position,
  rotationY = 0,
  width = 8.4,
  height = 5.4,
}: {
  position: [number, number, number];
  rotationY?: number;
  width?: number;
  height?: number;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, height / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[width + 2.4, height + 1.6, 4.2]} />
        <meshStandardMaterial color="#6B7280" roughness={0.92} />
      </mesh>
      <mesh position={[0, height / 2 - 0.3, 0.25]}>
        <boxGeometry args={[width - 0.6, height - 0.8, 3.85]} />
        <meshBasicMaterial color="#090D14" />
      </mesh>
      <mesh position={[0, height + 0.5, 2.05]}>
        <boxGeometry args={[width + 2.8, 0.6, 0.6]} />
        <meshStandardMaterial color="#9CA3AF" roughness={0.85} />
      </mesh>
    </group>
  );
}

/** Pont routier béton & acier enjambant le fleuve */
function RiverRoadBridge({ z, arch = false }: { z: number; arch?: boolean }) {
  return (
    <group position={[0, 0.14, z]}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[25.5, 0.55, 5.8]} />
        <meshStandardMaterial color="#AEB5BD" roughness={0.82} />
      </mesh>
      <mesh position={[0, 0.62, -2.7]} castShadow>
        <boxGeometry args={[25.5, 0.68, 0.35]} />
        <meshStandardMaterial color="#CBD5E1" metalness={0.35} roughness={0.48} />
      </mesh>
      <mesh position={[0, 0.62, 2.7]} castShadow>
        <boxGeometry args={[25.5, 0.68, 0.35]} />
        <meshStandardMaterial color="#CBD5E1" metalness={0.35} roughness={0.48} />
      </mesh>
      {[-6.5, 6.5].map((x) => (
        <mesh key={x} position={[x, -1.3, 0]} castShadow>
          <boxGeometry args={[1.6, 2.6, 4.8]} />
          <meshStandardMaterial color="#7E868F" roughness={0.9} />
        </mesh>
      ))}
      {arch && (
        <>
          <mesh position={[0, 0.6, -2.6]} rotation={[0, 0, 0]}>
            <torusGeometry args={[10.5, 0.32, 8, 28, Math.PI]} />
            <meshStandardMaterial color="#E2E8F0" metalness={0.55} roughness={0.32} />
          </mesh>
          <mesh position={[0, 0.6, 2.6]} rotation={[0, 0, 0]}>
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
      if (Math.abs(x) < 12) continue;
      pts.push([x, -43.2], [x, -19.2], [x, 4.8], [x, 23.2]);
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
        <meshStandardMaterial
          color="#FEF9C3"
          emissive="#FDE047"
          emissiveIntensity={eraId >= 3 ? 1.8 : 0.2}
        />
      </instancedMesh>
    </group>
  );
}

/** Trafic instancié réaliste (voitures, bus & camions) roulant sur tout le réseau continu + pont suspendu */
function InstancedTraffic({ population }: { population: number }) {
  const carRef = useRef<THREE.InstancedMesh>(null);
  const count = Math.min(36, Math.max(12, Math.floor(population / 95) + 12));

  const specs = useMemo(() => {
    const colors = ['#E2E8F0', '#1E3A8A', '#991B1B', '#334155', '#D97706', '#047857', '#F8FAFC'];
    const routes: { axis: 'ew' | 'ns' | 'bridge'; coord: number; min: number; max: number; dir: 1 | -1 }[] = [
      { axis: 'ew', coord: -46.9, min: -108, max: 108, dir: 1 },
      { axis: 'ew', coord: -45.1, min: -108, max: 108, dir: -1 },
      { axis: 'ew', coord: -22.9, min: -108, max: 108, dir: 1 },
      { axis: 'ew', coord: -21.1, min: -108, max: 108, dir: -1 },
      { axis: 'ew', coord: 1.1, min: -108, max: 108, dir: 1 },
      { axis: 'ew', coord: 2.9, min: -108, max: 108, dir: -1 },
      { axis: 'ew', coord: 21.3, min: -46, max: 46, dir: 1 },
      { axis: 'ns', coord: -15.2, min: -46, max: 22, dir: 1 },
      { axis: 'ns', coord: -16.8, min: -46, max: 22, dir: -1 },
      { axis: 'ns', coord: 16.8, min: -46, max: 22, dir: 1 },
      { axis: 'ns', coord: 15.2, min: -46, max: 22, dir: -1 },
      { axis: 'bridge', coord: 1.9, min: 22, max: 94, dir: 1 },
      { axis: 'bridge', coord: -1.9, min: 22, max: 94, dir: -1 },
    ];
    return Array.from({ length: count }).map((_, i) => {
      const r = routes[i % routes.length];
      const isBusOrTruck = i % 6 === 0;
      return {
        ...r,
        speed: isBusOrTruck ? 6.5 : 10 + (i % 5) * 1.9,
        phase: i * 17.3,
        scaleZ: isBusOrTruck ? 2.1 : 1.0,
        scaleY: isBusOrTruck ? 1.55 : 1.0,
        color: isBusOrTruck ? '#F59E0B' : colors[i % colors.length],
      };
    });
  }, [count]);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useEffect(() => {
    const mesh = carRef.current;
    if (!mesh) return;
    const c = new THREE.Color();
    specs.forEach((s, i) => {
      c.set(s.color);
      mesh.setColorAt(i, c);
    });
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [specs]);

  useFrame((state) => {
    const mesh = carRef.current;
    if (!mesh) return;
    const t = state.clock.elapsedTime;
    for (let i = 0; i < specs.length; i += 1) {
      const s = specs[i];
      const span = s.max - s.min;
      const d = (t * s.speed + s.phase) % span;
      const posAlong = s.dir > 0 ? s.min + d : s.max - d;

      if (s.axis === 'ew') {
        dummy.position.set(posAlong, 0.52 * s.scaleY, s.coord);
        dummy.rotation.set(0, s.dir > 0 ? Math.PI / 2 : -Math.PI / 2, 0);
      } else if (s.axis === 'ns') {
        dummy.position.set(s.coord, 0.52 * s.scaleY, posAlong);
        dummy.rotation.set(0, s.dir > 0 ? 0 : Math.PI, 0);
      } else {
        // Sur le grand pont suspendu surélevé
        dummy.position.set(s.coord, 4.52 * s.scaleY, posAlong);
        dummy.rotation.set(0, s.dir > 0 ? 0 : Math.PI, 0);
      }
      dummy.scale.set(1.05, 0.85 * s.scaleY, 2.2 * s.scaleZ);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={carRef} args={[undefined, undefined, specs.length]} castShadow>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial color="#FFFFFF" metalness={0.48} roughness={0.35} />
    </instancedMesh>
  );
}

/** Double voie ferrée continue + viaduc rivière + caténaires + train articulé 5 wagons (Régional → TGV) */
function ContinuousRailway({ hasStation, isTgv }: { hasStation: boolean; isTgv: boolean }) {
  const trainRef = useRef<THREE.Group>(null);
  const sleeperRef = useRef<THREE.InstancedMesh>(null);
  const catenaryRef = useRef<THREE.InstancedMesh>(null);

  useEffect(() => {
    const dummy = new THREE.Object3D();
    if (sleeperRef.current) {
      let i = 0;
      for (let x = -112; x <= 112; x += 2.2) {
        dummy.position.set(x, 0.14, -34);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        sleeperRef.current.setMatrixAt(i, dummy.matrix);
        i += 1;
      }
      sleeperRef.current.instanceMatrix.needsUpdate = true;
    }
    if (catenaryRef.current) {
      let i = 0;
      for (let x = -104; x <= 104; x += 16) {
        dummy.position.set(x, 2.6, -34);
        dummy.updateMatrix();
        catenaryRef.current.setMatrixAt(i, dummy.matrix);
        i += 1;
      }
      catenaryRef.current.instanceMatrix.needsUpdate = true;
    }
  }, []);

  useFrame((state) => {
    if (!trainRef.current) return;
    const cycle = (state.clock.elapsedTime * (isTgv ? 1.45 : 1.0)) % 18;
    // Arrêt bref en gare (x = 31) entre cycle 10 et 12.2 !
    let x: number;
    if (cycle < 10) {
      x = -112 + (cycle / 10) * 143;
    } else if (cycle < 12.2 && hasStation) {
      x = 31;
    } else {
      const rem = hasStation ? (cycle - 12.2) / 5.8 : (cycle - 10) / 8;
      x = 31 + rem * 86;
    }
    trainRef.current.position.set(x, 0.95, -34.75);
  });

  const locoColor = isTgv ? '#1D4ED8' : '#B91C1C';
  const carColor = isTgv ? '#E2E8F0' : '#F1F5F9';
  const stripeColor = isTgv ? '#38BDF8' : '#DC2626';

  return (
    <group>
      {/* Ballast double voie continue jusque dans les tunnels */}
      <mesh position={[0, 0.08, -34]} receiveShadow>
        <boxGeometry args={[240, 0.16, 4.4]} />
        <meshStandardMaterial color="#78716C" roughness={0.95} />
      </mesh>
      {/* 4 rails acier continus (double voie) */}
      {[-35.3, -34.2, -33.8, -32.7].map((rz) => (
        <mesh key={rz} position={[0, 0.2, rz]}>
          <boxGeometry args={[240, 0.1, 0.12]} />
          <meshStandardMaterial color="#64748B" metalness={0.8} roughness={0.28} />
        </mesh>
      ))}
      {/* Traverses instanciées */}
      <instancedMesh ref={sleeperRef} args={[undefined, undefined, 102]}>
        <boxGeometry args={[0.35, 0.08, 3.8]} />
        <meshStandardMaterial color="#5C4033" roughness={0.95} />
      </instancedMesh>
      {/* Caténaires */}
      <instancedMesh ref={catenaryRef} args={[undefined, undefined, 14]}>
        <boxGeometry args={[0.25, 5.2, 4.8]} />
        <meshStandardMaterial color="#64748B" metalness={0.72} roughness={0.35} />
      </instancedMesh>

      {/* Viaduc ferroviaire en béton au-dessus du fleuve */}
      <group position={[0, 0.05, -34]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[26, 0.65, 5.2]} />
          <meshStandardMaterial color="#9CA3AF" roughness={0.86} />
        </mesh>
        {[-7, 0, 7].map((vx) => (
          <mesh key={vx} position={[vx, -1.35, 0]} castShadow>
            <boxGeometry args={[1.8, 2.7, 4.6]} />
            <meshStandardMaterial color="#7E868F" roughness={0.9} />
          </mesh>
        ))}
      </group>

      {/* Tunnels ferroviaires dans les montagnes est/ouest */}
      <MountainTunnelPortal position={[-110, 0, -34]} rotationY={Math.PI / 2} width={6.8} height={4.8} />
      <MountainTunnelPortal position={[110, 0, -34]} rotationY={-Math.PI / 2} width={6.8} height={4.8} />

      {/* Train articulé 5 éléments (Locomotive + 4 wagons) */}
      <group ref={trainRef} visible={hasStation}>
        {[0, -5.2, -10.4, -15.6, -20.8].map((ox, i) => (
          <group key={i} position={[ox, 0, 0]}>
            <mesh castShadow>
              <boxGeometry args={[4.7, 1.45, 1.42]} />
              <meshStandardMaterial
                color={i === 0 || i === 4 ? locoColor : carColor}
                metalness={0.5}
                roughness={0.28}
              />
            </mesh>
            <mesh position={[0, -0.25, 0.72]}>
              <boxGeometry args={[4.5, 0.25, 0.05]} />
              <meshStandardMaterial color={stripeColor} />
            </mesh>
            {i === 0 && (
              <mesh position={[2.38, -0.1, 0]}>
                <boxGeometry args={[0.12, 0.35, 0.9]} />
                <meshStandardMaterial color="#FEF08A" emissive="#FDE047" emissiveIntensity={1.6} />
              </mesh>
            )}
          </group>
        ))}
      </group>
    </group>
  );
}

/** Cargos maritimes animés au large du Grand Port */
function MaritimeCargos({ visible }: { visible: boolean }) {
  const shipRef = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!shipRef.current) return;
    const t = state.clock.elapsedTime * 0.14;
    const x = 42 + Math.sin(t) * 32;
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

/**
 * Réseau routier & ferroviaire 100 % continu :
 * - Quadrillage d'avenues entourant tous les îlots urbains + ronds-points
 * - Routes sortantes vers les tunnels montagneux (ZERO route coupée dans l'herbe)
 * - Trafic instancié (voitures, bus, camions) incluant le Grand Pont Suspendu
 * - Double voie ferrée continue + viaduc + caténaires + train 5 wagons Régional → TGV
 */
export function InfrastructureNetwork({
  eraId,
  population,
  hasStation,
  isTgv,
  hasPort,
}: InfrastructureNetworkProps) {
  const asphaltLong = useMemo(() => getAsphaltPBR(26, 1, true), []);
  const asphaltMed = useMemo(() => getAsphaltPBR(10, 1, true), []);
  const concrete = useMemo(() => getConcretePBR(12, 1), []);

  return (
    <group>
      {/* === 3 GRANDES AUTOROUTES EST-OUEST CONTINUES JUSQU'AUX TUNNELS === */}
      {([-46, -22, 2] as const).map((z) => (
        <group key={z}>
          <mesh position={[0, 0.08, z]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[226, 4.6]} />
            <meshStandardMaterial
              map={asphaltLong.map}
              bumpMap={asphaltLong.bumpMap}
              bumpScale={0.04}
              roughness={0.86}
            />
          </mesh>
          <RiverRoadBridge z={z} arch={z === 2} />
          <MountainTunnelPortal position={[-110, 0, z]} rotationY={Math.PI / 2} />
          <MountainTunnelPortal position={[110, 0, z]} rotationY={-Math.PI / 2} />
        </group>
      ))}

      {/* Boulevard du Front de Mer (reliant les avenues N-S et le pont suspendu) */}
      <mesh position={[0, 0.08, 22]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[96, 4.2]} />
        <meshStandardMaterial map={asphaltMed.map} roughness={0.86} />
      </mesh>
      <RiverRoadBridge z={22} />

      {/* Bretelle dédiée vers le Grand Aéroport */}
      <mesh position={[-66, 0.08, -10]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[42, 3.6]} />
        <meshStandardMaterial map={asphaltMed.map} roughness={0.86} />
      </mesh>

      {/* === 4 AVENUES NORD-SUD CONTINUES (Euler correct [-Math.PI/2, 0, Math.PI/2] !) === */}
      {([-46, -16, 16, 46] as const).map((x) => (
        <group key={x}>
          <mesh position={[x, 0.082, -12]} rotation={[-Math.PI / 2, 0, Math.PI / 2]} receiveShadow>
            <planeGeometry args={[72, 4.0]} />
            <meshStandardMaterial map={asphaltMed.map} roughness={0.86} />
          </mesh>
          {/* Trottoirs */}
          <mesh position={[x - 2.3, 0.045, -12]} receiveShadow>
            <boxGeometry args={[0.7, 0.09, 68]} />
            <meshStandardMaterial map={concrete.map} roughness={0.9} />
          </mesh>
        </group>
      ))}

      {/* Ronds-points décoratifs aux grands carrefours */}
      {(
        [
          [-16, -22],
          [16, -22],
          [-16, 2],
          [16, 2],
        ] as [number, number][]
      ).map(([rx, rz], i) => (
        <group key={i} position={[rx, 0.12, rz]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[3.4, 20]} />
            <meshStandardMaterial color="#323842" roughness={0.85} />
          </mesh>
          <mesh position={[0, 0.08, 0]}>
            <cylinderGeometry args={[1.4, 1.5, 0.22, 16]} />
            <meshStandardMaterial color="#588A48" roughness={0.88} />
          </mesh>
        </group>
      ))}

      {/* Lampadaires & Trafic routier instancié */}
      <InstancedStreetLamps eraId={eraId} />
      <InstancedTraffic population={population} />

      {/* Double voie ferrée continue & train multi-wagons */}
      <ContinuousRailway hasStation={hasStation} isTgv={isTgv} />

      {/* Cargos maritimes */}
      <MaritimeCargos visible={hasPort} />
    </group>
  );
}
