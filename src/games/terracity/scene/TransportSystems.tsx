import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { VEHICLE_MODELS_MANIFEST } from '../assets/modelsManifest';
import type { MapBiomeConfig } from '../maps/mapsRegistry';
import { ModelAssetLoader } from './ModelLoader';

interface TransportSystemsProps {
  hasStation: boolean;
  hasPort: boolean;
  hasAirport: boolean;
  expressTech: boolean;
  population: number;
  biome: MapBiomeConfig;
}

const CAR_COLORS = ['#E2E8F0', '#334155', '#1E3A8A', '#991B1B', '#475569', '#D97706'] as const;

function CarMesh({ color }: { color: string }) {
  return (
    <group>
      <mesh position={[0, 0.42, 0]} castShadow>
        <boxGeometry args={[1.05, 0.52, 2.15]} />
        <meshStandardMaterial color={color} metalness={0.55} roughness={0.32} />
      </mesh>
      <mesh position={[0, 0.78, -0.1]} castShadow>
        <boxGeometry args={[0.92, 0.4, 1.15]} />
        <meshStandardMaterial color="#1E293B" metalness={0.78} roughness={0.18} />
      </mesh>
      {/* Phares avant */}
      <mesh position={[-0.32, 0.42, 1.09]}>
        <boxGeometry args={[0.2, 0.14, 0.04]} />
        <meshStandardMaterial color="#FEF9C3" emissive="#FDE68A" emissiveIntensity={1.5} />
      </mesh>
      <mesh position={[0.32, 0.42, 1.09]}>
        <boxGeometry args={[0.2, 0.14, 0.04]} />
        <meshStandardMaterial color="#FEF9C3" emissive="#FDE68A" emissiveIntensity={1.5} />
      </mesh>
    </group>
  );
}

/** Circulation automobile réaliste sur les avenues (densité indexée sur la population) */
function AnimatedCityCars({ population }: { population: number }) {
  const count = Math.min(12, Math.max(3, Math.floor(population / 120) + 3));
  const refs = useRef<(THREE.Group | null)[]>([]);

  const specs = useMemo(
    () =>
      Array.from({ length: count }).map((_, i) => ({
        axis: i % 3 === 0 ? 'ns' : 'ew',
        dir: i % 2 === 0 ? 1 : -1,
        speed: 6.5 + (i % 4) * 1.8,
        offset: i * 19.5,
        color: CAR_COLORS[i % CAR_COLORS.length],
      })),
    [count]
  );

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    specs.forEach((s, idx) => {
      const grp = refs.current[idx];
      if (!grp) return;
      const dist = ((t * s.speed + s.offset) % 140) - 70;
      if (s.axis === 'ew') {
        grp.position.set(dist * s.dir, 0.08, s.dir > 0 ? 6.2 : 4.2);
        grp.rotation.y = s.dir > 0 ? Math.PI / 2 : -Math.PI / 2;
      } else {
        grp.position.set(s.dir > 0 ? 1.0 : -1.0, 0.08, dist * s.dir);
        grp.rotation.y = s.dir > 0 ? 0 : Math.PI;
      }
    });
  });

  return (
    <group>
      {specs.map((s, idx) => (
        <group key={idx} ref={(el) => { refs.current[idx] = el; }}>
          <ModelAssetLoader
            url={VEHICLE_MODELS_MANIFEST.carSedan.enabled ? VEHICLE_MODELS_MANIFEST.carSedan.url : null}
            targetSize={VEHICLE_MODELS_MANIFEST.carSedan.targetSize}
            fallback={<CarMesh color={s.color} />}
          />
        </group>
      ))}
    </group>
  );
}

/** Train express réaliste traversant la vallée sur une boucle ferrée derrière la Gare */
function RegionalTrain({ fast }: { fast: boolean }) {
  const trainRef = useRef<THREE.Group>(null);
  const trackCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3(
        [
          new THREE.Vector3(-42, 0.22, -13.5),
          new THREE.Vector3(0, 0.22, -13.5),
          new THREE.Vector3(21, 0.22, -13.5),
          new THREE.Vector3(44, 0.22, -13.5),
          new THREE.Vector3(48, 0.22, -26),
          new THREE.Vector3(0, 0.22, -28),
          new THREE.Vector3(-48, 0.22, -26),
        ],
        true,
        'catmullrom',
        0.35
      ),
    []
  );
  const railGeo = useMemo(() => new THREE.TubeGeometry(trackCurve, 140, 0.14, 6, true), [trackCurve]);
  const bedGeo = useMemo(() => new THREE.TubeGeometry(trackCurve, 140, 0.72, 6, true), [trackCurve]);

  useFrame((state) => {
    const t = (state.clock.elapsedTime * (fast ? 0.085 : 0.052)) % 1;
    const p = trackCurve.getPointAt(t);
    const next = trackCurve.getPointAt((t + 0.008) % 1);
    if (trainRef.current) {
      trainRef.current.position.copy(p);
      trainRef.current.lookAt(next);
    }
  });

  return (
    <group>
      <mesh geometry={bedGeo} position={[0, -0.1, 0]} scale={[1, 0.2, 1]} receiveShadow>
        <meshStandardMaterial color="#78716C" roughness={0.95} />
      </mesh>
      <mesh geometry={railGeo} castShadow>
        <meshStandardMaterial color="#475569" metalness={0.78} roughness={0.28} />
      </mesh>
      <group ref={trainRef}>
        <ModelAssetLoader
          url={VEHICLE_MODELS_MANIFEST.train.enabled ? VEHICLE_MODELS_MANIFEST.train.url : null}
          targetSize={VEHICLE_MODELS_MANIFEST.train.targetSize}
          fallback={
            <group>
              <mesh position={[0, 1.0, 0]} castShadow>
                <boxGeometry args={[1.45, 1.5, 4.2]} />
                <meshStandardMaterial color="#B91C1C" metalness={0.5} roughness={0.3} />
              </mesh>
              <mesh position={[0, 1.0, -4.6]} castShadow>
                <boxGeometry args={[1.4, 1.45, 4.0]} />
                <meshStandardMaterial color="#E2E8F0" metalness={0.45} roughness={0.32} />
              </mesh>
              <mesh position={[0, 1.0, -9.0]} castShadow>
                <boxGeometry args={[1.4, 1.45, 4.0]} />
                <meshStandardMaterial color="#E2E8F0" metalness={0.45} roughness={0.32} />
              </mesh>
            </group>
          }
        />
      </group>
    </group>
  );
}

/** Cargo réaliste naviguant sur la rivière ou l'océan */
function CargoShip({ fast, biome }: { fast: boolean; biome: MapBiomeConfig }) {
  const shipRef = useRef<THREE.Group>(null);
  const shipZ = biome.waterMode === 'ocean' ? biome.riverZ + 12 : biome.riverZ;

  useFrame((state) => {
    const t = state.clock.elapsedTime * (fast ? 0.16 : 0.11);
    const x = Math.sin(t) * 44;
    if (shipRef.current) {
      shipRef.current.position.set(x, -0.35 + Math.sin(state.clock.elapsedTime * 1.8) * 0.08, shipZ);
      shipRef.current.rotation.y = Math.cos(t) >= 0 ? Math.PI / 2 : -Math.PI / 2;
    }
  });

  return (
    <group ref={shipRef}>
      <ModelAssetLoader
        url={VEHICLE_MODELS_MANIFEST.cargoShip.enabled ? VEHICLE_MODELS_MANIFEST.cargoShip.url : null}
        targetSize={VEHICLE_MODELS_MANIFEST.cargoShip.targetSize}
        fallback={
          <group>
            <mesh position={[0, 0.55, 0]} castShadow>
              <boxGeometry args={[2.6, 1.2, 8.6]} />
              <meshStandardMaterial color="#1E293B" metalness={0.4} roughness={0.5} />
            </mesh>
            <mesh position={[0, 1.9, -2.5]} castShadow>
              <boxGeometry args={[2.2, 1.9, 2.0]} />
              <meshStandardMaterial color="#F8FAFC" roughness={0.38} />
            </mesh>
            <mesh position={[0, 1.65, 1.4]} castShadow>
              <boxGeometry args={[2.1, 1.0, 3.6]} />
              <meshStandardMaterial color="#B91C1C" roughness={0.55} />
            </mesh>
          </group>
        }
      />
    </group>
  );
}

/** Avion de ligne réaliste survolant la vallée */
function Airliner({ fast }: { fast: boolean }) {
  const planeRef = useRef<THREE.Group>(null);
  useFrame((state) => {
    const t = state.clock.elapsedTime * (fast ? 0.34 : 0.24);
    const rx = 50;
    const rz = 40;
    const x = Math.cos(t) * rx;
    const z = Math.sin(t) * rz;
    const y = 21 + Math.sin(t * 2) * 2.5;
    if (planeRef.current) {
      planeRef.current.position.set(x, y, z);
      planeRef.current.lookAt(Math.cos(t + 0.08) * rx, 21 + Math.sin((t + 0.08) * 2) * 2.5, Math.sin(t + 0.08) * rz);
      planeRef.current.rotateZ(-0.26);
    }
  });

  return (
    <group ref={planeRef}>
      <ModelAssetLoader
        url={VEHICLE_MODELS_MANIFEST.airplane.enabled ? VEHICLE_MODELS_MANIFEST.airplane.url : null}
        targetSize={VEHICLE_MODELS_MANIFEST.airplane.targetSize}
        fallback={
          <group>
            <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
              <capsuleGeometry args={[0.62, 5.2, 8, 14]} />
              <meshStandardMaterial color="#F8FAFC" metalness={0.48} roughness={0.22} />
            </mesh>
            <mesh position={[0, 0, 0.2]} castShadow>
              <boxGeometry args={[8.4, 0.18, 1.4]} />
              <meshStandardMaterial color="#E2E8F0" metalness={0.42} roughness={0.28} />
            </mesh>
            <mesh position={[0, 0.95, -2.7]} castShadow>
              <boxGeometry args={[0.18, 1.8, 1.2]} />
              <meshStandardMaterial color="#1D4ED8" roughness={0.35} />
            </mesh>
          </group>
        }
      />
    </group>
  );
}

export function TransportSystems({
  hasStation,
  hasPort,
  hasAirport,
  expressTech,
  population,
  biome,
}: TransportSystemsProps) {
  return (
    <group>
      <AnimatedCityCars population={population} />
      {hasStation && <RegionalTrain fast={expressTech} />}
      {hasPort && <CargoShip fast={expressTech} biome={biome} />}
      {hasAirport && <Airliner fast={expressTech} />}
    </group>
  );
}
