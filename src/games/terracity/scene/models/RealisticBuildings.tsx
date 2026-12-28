import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type * as THREE from 'three';
import type { BuildingId, VisualTier } from '../../types';
import {
  getAsphaltPBR,
  getConcretePBR,
  getGlassFacadePBR,
  getResidentialFacadePBR,
  getRunwayTexture,
} from '../textures/pbrTextures';

interface RealisticBuildingProps {
  id: BuildingId;
  level: number;
  tier: VisualTier;
  accentHex: string;
  eraEmissive: number;
  defenseBonusActive: boolean;
}

/** Petit bloc technique climatisation / ventilation de toit */
function RooftopHvac({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[0.9, 0.45, 0.7]} />
        <meshStandardMaterial color="#94A3B8" metalness={0.55} roughness={0.42} />
      </mesh>
      <mesh position={[0, 0.24, 0]}>
        <cylinderGeometry args={[0.24, 0.24, 0.06, 10]} />
        <meshStandardMaterial color="#334155" metalness={0.6} roughness={0.35} />
      </mesh>
    </group>
  );
}

/** Zone de chantier réaliste (palier 0) avec dalle béton/gravier, clôture, bungalow et jalons */
function ConstructionSitePad({ accentHex, width = 10, depth = 9 }: { accentHex: string; width?: number; depth?: number }) {
  const concrete = useMemo(() => getConcretePBR(2, 2), []);
  return (
    <group>
      <mesh position={[0, 0.08, 0]} receiveShadow>
        <boxGeometry args={[width, 0.16, depth]} />
        <meshStandardMaterial color="#B5A996" roughness={0.95} />
      </mesh>
      <mesh position={[0, 0.17, 0]} receiveShadow>
        <boxGeometry args={[width - 1.2, 0.03, depth - 1.2]} />
        <meshStandardMaterial map={concrete.map} roughness={0.9} />
      </mesh>
      {/* Bungalow de chantier blanc */}
      <mesh position={[-width * 0.28, 0.78, depth * 0.2]} castShadow receiveShadow>
        <boxGeometry args={[2.2, 1.2, 1.4]} />
        <meshStandardMaterial color="#E5E7EB" roughness={0.65} />
      </mesh>
      <mesh position={[-width * 0.28, 1.42, depth * 0.2]}>
        <boxGeometry args={[2.28, 0.08, 1.48]} />
        <meshStandardMaterial color={accentHex} roughness={0.45} />
      </mesh>
      {/* Panneau de permis de construire */}
      <mesh position={[width * 0.24, 1.25, depth * 0.34]} castShadow>
        <boxGeometry args={[1.9, 1.1, 0.14]} />
        <meshStandardMaterial color="#F8FAFC" roughness={0.5} />
      </mesh>
      <mesh position={[width * 0.24, 1.65, depth * 0.38]}>
        <boxGeometry args={[1.82, 0.22, 0.08]} />
        <meshStandardMaterial color={accentHex} roughness={0.4} />
      </mesh>
      {/* Poteaux d'angle métalliques */}
      {(
        [
          [-width * 0.46, 0.55, -depth * 0.46],
          [width * 0.46, 0.55, -depth * 0.46],
          [-width * 0.46, 0.55, depth * 0.46],
          [width * 0.46, 0.55, depth * 0.46],
        ] as [number, number, number][]
      ).map((p, i) => (
        <mesh key={i} position={p} castShadow>
          <cylinderGeometry args={[0.08, 0.08, 1.0, 6]} />
          <meshStandardMaterial color="#F59E0B" roughness={0.45} />
        </mesh>
      ))}
    </group>
  );
}

/** Socle architectural béton + parking asphalté */
function UrbanLot({ width = 10.5, depth = 9.5 }: { width?: number; depth?: number }) {
  const concrete = useMemo(() => getConcretePBR(3, 3), []);
  return (
    <mesh position={[0, 0.09, 0]} receiveShadow>
      <boxGeometry args={[width, 0.18, depth]} />
      <meshStandardMaterial
        map={concrete.map}
        bumpMap={concrete.bumpMap}
        bumpScale={0.04}
        roughnessMap={concrete.roughnessMap}
        roughness={0.88}
      />
    </mesh>
  );
}

function RealisticResidential({ tier, eraEmissive }: { tier: Exclude<VisualTier, 0>; eraEmissive: number }) {
  const resWarm = useMemo(() => getResidentialFacadePBR('#E8E1D5'), []);
  const resCool = useMemo(() => getResidentialFacadePBR('#D9DEE3'), []);
  const glass = useMemo(() => getGlassFacadePBR('#385E7A', 0.25 + eraEmissive * 0.2), [eraEmissive]);

  if (tier === 1) {
    return (
      <group>
        <UrbanLot width={10.5} depth={9.2} />
        {/* Immeuble résidentiel européen R+3 */}
        <group position={[-2.1, 0.18, -0.8]}>
          <mesh position={[0, 2.6, 0]} castShadow receiveShadow>
            <boxGeometry args={[4.4, 5.2, 4.2]} />
            <meshStandardMaterial map={resWarm.map} bumpMap={resWarm.bumpMap} bumpScale={0.06} roughness={0.78} />
          </mesh>
          <mesh position={[0, 5.32, 0]} castShadow>
            <boxGeometry args={[4.6, 0.24, 4.4]} />
            <meshStandardMaterial color="#64748B" roughness={0.7} />
          </mesh>
          <RooftopHvac position={[-0.9, 5.65, -0.5]} />
        </group>
        {/* Résidence mitoyenne R+2 */}
        <group position={[2.6, 0.18, 0.9]}>
          <mesh position={[0, 2.0, 0]} castShadow receiveShadow>
            <boxGeometry args={[3.6, 4.0, 3.6]} />
            <meshStandardMaterial map={resCool.map} bumpMap={resCool.bumpMap} bumpScale={0.05} roughness={0.76} />
          </mesh>
          <mesh position={[0, 4.1, 0]} castShadow>
            <boxGeometry args={[3.76, 0.2, 3.76]} />
            <meshStandardMaterial color="#475569" roughness={0.72} />
          </mesh>
        </group>
      </group>
    );
  }

  return (
    <group>
      <UrbanLot width={11.2} depth={9.8} />
      <group position={[-2.2, 0.18, -0.8]}>
        <mesh position={[0, tier === 3 ? 6.2 : 4.2, 0]} castShadow receiveShadow>
          <boxGeometry args={[4.4, tier === 3 ? 12.4 : 8.4, 4.2]} />
          <meshStandardMaterial
            map={tier === 3 ? glass.map : resWarm.map}
            roughnessMap={tier === 3 ? glass.roughnessMap : resWarm.roughnessMap}
            metalness={tier === 3 ? 0.55 : 0.1}
            roughness={tier === 3 ? 0.28 : 0.72}
          />
        </mesh>
        <mesh position={[0, tier === 3 ? 12.55 : 8.55, 0]} castShadow>
          <boxGeometry args={[4.6, 0.3, 4.4]} />
          <meshStandardMaterial color="#334155" metalness={0.4} roughness={0.45} />
        </mesh>
        <RooftopHvac position={[0.6, tier === 3 ? 12.92 : 8.92, 0]} />
      </group>
      <group position={[2.6, 0.18, 0.7]}>
        <mesh position={[0, tier === 3 ? 4.8 : 3.2, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.9, tier === 3 ? 9.6 : 6.4, 3.8]} />
          <meshStandardMaterial map={resCool.map} roughnessMap={resCool.roughnessMap} roughness={0.68} />
        </mesh>
        <RooftopHvac position={[0, tier === 3 ? 9.85 : 6.65, 0]} />
      </group>
    </group>
  );
}

function RealisticCommercial({ tier, eraEmissive }: { tier: Exclude<VisualTier, 0>; eraEmissive: number }) {
  const glass = useMemo(() => getGlassFacadePBR('#2D5475', 0.32 + eraEmissive * 0.24), [eraEmissive]);
  const asphalt = useMemo(() => getAsphaltPBR(2, 1, false), []);

  const hMain = tier === 1 ? 6.4 : tier === 2 ? 11.2 : 17.5;
  const hWing = tier === 1 ? 4.0 : tier === 2 ? 7.6 : 12.4;

  return (
    <group>
      <UrbanLot width={11.5} depth={10} />
      {/* Mini parking asphalté devant */}
      <mesh position={[0, 0.19, 3.2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[9.2, 2.2]} />
        <meshStandardMaterial map={asphalt.map} roughness={0.86} />
      </mesh>
      {/* Podium commercial */}
      <mesh position={[0, 0.9, -0.8]} castShadow receiveShadow>
        <boxGeometry args={[9.2, 1.8, 5.2]} />
        <meshStandardMaterial color="#E2E8F0" roughness={0.55} />
      </mesh>
      {/* Tour financière vitrée réfléchissante */}
      <mesh position={[-1.4, 1.8 + hMain / 2, -1.0]} castShadow receiveShadow>
        <boxGeometry args={[4.4, hMain, 4.0]} />
        <meshStandardMaterial
          map={glass.map}
          bumpMap={glass.bumpMap}
          bumpScale={0.05}
          roughnessMap={glass.roughnessMap}
          metalness={0.68}
          roughness={0.22}
          emissive="#1E293B"
          emissiveIntensity={eraEmissive * 0.28}
        />
      </mesh>
      {/* Structure coiffante acier */}
      <mesh position={[-1.4, 1.8 + hMain + 0.3, -1.0]} castShadow>
        <boxGeometry args={[4.6, 0.6, 4.2]} />
        <meshStandardMaterial color="#475569" metalness={0.7} roughness={0.32} />
      </mesh>
      <RooftopHvac position={[-2.2, 1.8 + hMain + 0.85, -1.0]} />
      {tier === 3 && (
        <mesh position={[-1.4, 1.8 + hMain + 2.8, -1.0]} castShadow>
          <cylinderGeometry args={[0.08, 0.18, 4.4, 8]} />
          <meshStandardMaterial color="#E2E8F0" metalness={0.8} roughness={0.2} />
        </mesh>
      )}
      {/* Tour secondaire */}
      <mesh position={[2.8, 1.8 + hWing / 2, -0.5]} castShadow receiveShadow>
        <boxGeometry args={[3.1, hWing, 3.2]} />
        <meshStandardMaterial
          map={glass.map}
          roughnessMap={glass.roughnessMap}
          metalness={0.62}
          roughness={0.25}
        />
      </mesh>
    </group>
  );
}

function RealisticDefense({
  level,
  tier,
  defenseBonusActive,
}: {
  level: number;
  tier: Exclude<VisualTier, 0>;
  defenseBonusActive: boolean;
}) {
  const radarRef = useRef<THREE.Group>(null);
  const concrete = useMemo(() => getConcretePBR(2, 2), []);
  const showRadar = level >= 5;

  useFrame((_, delta) => {
    if (radarRef.current) radarRef.current.rotation.y += delta * (tier === 3 ? 1.8 : 1.25);
  });

  return (
    <group>
      <UrbanLot width={11.8} depth={10.4} />
      {/* Enceinte sécurisée béton périmétrique */}
      <mesh position={[0, 0.75, -5.0]} castShadow receiveShadow>
        <boxGeometry args={[11.4, 1.3, 0.45]} />
        <meshStandardMaterial map={concrete.map} roughness={0.85} />
      </mesh>
      <mesh position={[-5.5, 0.75, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.45, 1.3, 10.0]} />
        <meshStandardMaterial map={concrete.map} roughness={0.85} />
      </mesh>
      <mesh position={[5.5, 0.75, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.45, 1.3, 10.0]} />
        <meshStandardMaterial map={concrete.map} roughness={0.85} />
      </mesh>
      {/* Bâtiment commandement blindé */}
      <mesh position={[-1.4, 2.2, -1.2]} castShadow receiveShadow>
        <boxGeometry args={[6.0, 4.0, 4.8]} />
        <meshStandardMaterial color="#475569" roughness={0.62} metalness={0.28} />
      </mesh>
      <mesh position={[-1.4, 4.35, -1.2]} castShadow>
        <boxGeometry args={[6.2, 0.3, 5.0]} />
        <meshStandardMaterial color="#1E293B" metalness={0.55} roughness={0.4} />
      </mesh>
      <mesh position={[-1.4, 3.2, 1.24]}>
        <boxGeometry args={[4.6, 0.35, 0.08]} />
        <meshStandardMaterial
          color="#10B981"
          emissive="#10B981"
          emissiveIntensity={defenseBonusActive ? 1.4 : 0.35}
        />
      </mesh>
      {/* Héliport marqué "H" */}
      <group position={[3.0, 0.2, 1.6]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <circleGeometry args={[1.95, 24]} />
          <meshStandardMaterial color="#334155" roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.55, 1.72, 24]} />
          <meshBasicMaterial color="#FACC15" />
        </mesh>
        <mesh position={[-0.45, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.25, 1.35]} />
          <meshBasicMaterial color="#F8FAFC" />
        </mesh>
        <mesh position={[0.45, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.25, 1.35]} />
          <meshBasicMaterial color="#F8FAFC" />
        </mesh>
        <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.9, 0.24]} />
          <meshBasicMaterial color="#F8FAFC" />
        </mesh>
      </group>
      {/* Tour radar métallique */}
      <group position={[2.8, 0.18, -2.5]}>
        <mesh position={[0, 3.0, 0]} castShadow>
          <cylinderGeometry args={[0.42, 0.85, 6.0, 6]} />
          <meshStandardMaterial color="#64748B" metalness={0.72} roughness={0.34} />
        </mesh>
        {showRadar ? (
          <group position={[0, 6.2, 0]} ref={radarRef}>
            <mesh castShadow>
              <boxGeometry args={[4.4, 0.52, 0.95]} />
              <meshStandardMaterial color="#E2E8F0" metalness={0.55} roughness={0.28} />
            </mesh>
            <mesh position={[0, 0.35, 0.2]}>
              <boxGeometry args={[3.9, 0.14, 0.14]} />
              <meshStandardMaterial color="#10B981" emissive="#10B981" emissiveIntensity={1.2} />
            </mesh>
          </group>
        ) : (
          <mesh position={[0, 6.8, 0]} castShadow>
            <cylinderGeometry args={[0.08, 0.14, 1.9, 6]} />
            <meshStandardMaterial color="#CBD5E1" metalness={0.75} />
          </mesh>
        )}
      </group>
      {defenseBonusActive && (
        <mesh position={[0, 0.22, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[5.9, 6.3, 40]} />
          <meshBasicMaterial color="#10B981" transparent opacity={0.48} />
        </mesh>
      )}
    </group>
  );
}

function RealisticStation({ tier, eraEmissive }: { tier: Exclude<VisualTier, 0>; eraEmissive: number }) {
  const glass = useMemo(() => getGlassFacadePBR('#3A5E7A', 0.28 + eraEmissive * 0.2), [eraEmissive]);
  return (
    <group>
      <UrbanLot width={13.5} depth={9.2} />
      {/* Quais couverts béton & acier */}
      <mesh position={[0, 0.45, 2.8]} castShadow receiveShadow>
        <boxGeometry args={[12.4, 0.55, 2.2]} />
        <meshStandardMaterial color="#CBD5E1" roughness={0.78} />
      </mesh>
      <mesh position={[0, 2.5, 2.8]} castShadow>
        <boxGeometry args={[12.6, 0.22, 2.4]} />
        <meshStandardMaterial color="#334155" metalness={0.62} roughness={0.34} />
      </mesh>
      {[-4.6, 0, 4.6].map((x) => (
        <mesh key={x} position={[x, 1.45, 2.8]} castShadow>
          <cylinderGeometry args={[0.14, 0.16, 1.9, 8]} />
          <meshStandardMaterial color="#64748B" metalness={0.7} />
        </mesh>
      ))}
      {/* Hall central moderne acier & verre */}
      <mesh position={[0, 2.2, -1.0]} castShadow receiveShadow>
        <boxGeometry args={[10.4, 4.0, 4.4]} />
        <meshStandardMaterial map={glass.map} roughnessMap={glass.roughnessMap} metalness={0.55} roughness={0.28} />
      </mesh>
      <mesh position={[0, 4.4, -1.0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[2.1, 2.1, 10.6, 16, 1, false, 0, Math.PI]} />
        <meshStandardMaterial color={tier >= 2 ? '#B91C1C' : '#991B1B'} metalness={0.48} roughness={0.35} />
      </mesh>
      {/* Tour horloge */}
      <mesh position={[4.5, 4.2, -2.1]} castShadow>
        <boxGeometry args={[1.6, 8.0, 1.6]} />
        <meshStandardMaterial color="#E2E8F0" roughness={0.5} />
      </mesh>
      <mesh position={[4.5, 7.0, -1.26]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.52, 0.52, 0.08, 16]} />
        <meshStandardMaterial color="#FEF9C3" emissive="#FBBF24" emissiveIntensity={0.4 + eraEmissive * 0.7} />
      </mesh>
    </group>
  );
}

function RealisticPort({ tier }: { tier: Exclude<VisualTier, 0> }) {
  const craneRef = useRef<THREE.Group>(null);
  const concrete = useMemo(() => getConcretePBR(3, 3), []);

  useFrame((state) => {
    if (craneRef.current) craneRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.45) * 0.35;
  });

  return (
    <group>
      {/* Grand quai portuaire en béton avançant vers le fleuve */}
      <mesh position={[0, 0.25, -1.5]} receiveShadow castShadow>
        <boxGeometry args={[13.2, 0.9, 10.5]} />
        <meshStandardMaterial map={concrete.map} roughness={0.86} />
      </mesh>
      {/* Hangar logistique tôle acier */}
      <mesh position={[-3.2, 2.2, 0.5]} castShadow receiveShadow>
        <boxGeometry args={[5.4, 3.2, 4.2]} />
        <meshStandardMaterial color="#335C7D" metalness={0.45} roughness={0.48} />
      </mesh>
      {/* Piles de conteneurs réalistes */}
      {[
        [2.2, 1.15, 1.2, '#B91C1C'],
        [2.2, 1.15, -0.4, '#1D4ED8'],
        [4.2, 1.15, 1.2, '#D97706'],
        [2.2, 2.1, 1.2, '#047857'],
        ...(tier >= 2 ? ([[4.2, 2.1, 1.2, '#475569']] as [number, number, number, string][]) : []),
      ].map(([x, y, z, color], i) => (
        <mesh key={i} position={[x as number, y as number, z as number]} castShadow>
          <boxGeometry args={[1.6, 0.92, 3.2]} />
          <meshStandardMaterial color={color as string} metalness={0.25} roughness={0.62} />
        </mesh>
      ))}
      {/* Portique / Grue acier jaune */}
      <group position={[1.8, 0.7, -5.2]} ref={craneRef}>
        <mesh position={[0, 4.2, 0]} castShadow>
          <boxGeometry args={[0.7, 8.4, 0.7]} />
          <meshStandardMaterial color="#D97706" metalness={0.55} roughness={0.38} />
        </mesh>
        <mesh position={[0, 8.2, -3.2]} castShadow>
          <boxGeometry args={[0.65, 0.65, 9.2]} />
          <meshStandardMaterial color="#EAB308" metalness={0.55} roughness={0.35} />
        </mesh>
        <mesh position={[0, 6.2, -6.2]}>
          <boxGeometry args={[0.12, 3.8, 0.12]} />
          <meshStandardMaterial color="#1E293B" />
        </mesh>
        <mesh position={[0, 4.1, -6.2]} castShadow>
          <boxGeometry args={[1.5, 0.9, 2.8]} />
          <meshStandardMaterial color="#0284C7" roughness={0.55} />
        </mesh>
      </group>
    </group>
  );
}

function RealisticAirport({ tier, eraEmissive }: { tier: Exclude<VisualTier, 0>; eraEmissive: number }) {
  const runwayTex = useMemo(() => getRunwayTexture(), []);
  const glass = useMemo(() => getGlassFacadePBR('#325372', 0.35 + eraEmissive * 0.25), [eraEmissive]);
  const radarRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (radarRef.current) radarRef.current.rotation.y += delta * 2.0;
  });

  return (
    <group>
      {/* Longue piste asphaltée marquée internationale (32m) */}
      <mesh position={[0, 0.14, 2.8]} receiveShadow>
        <boxGeometry args={[31.5, 0.22, 5.4]} />
        <meshStandardMaterial map={runwayTex} roughness={0.82} />
      </mesh>
      {/* Feux d'approche piste */}
      {[-14, -9, -4, 1, 6, 11, 14].map((x) => (
        <mesh key={x} position={[x, 0.32, 0.05]}>
          <sphereGeometry args={[0.12, 6, 6]} />
          <meshStandardMaterial color="#FDE047" emissive="#F59E0B" emissiveIntensity={1.4} />
        </mesh>
      ))}
      {/* Terminal vitré moderne */}
      <group position={[-2.4, 0.12, -2.5]}>
        <mesh position={[0, 2.0, 0]} castShadow receiveShadow>
          <boxGeometry args={[10.8, 3.8, 4.2]} />
          <meshStandardMaterial map={glass.map} roughnessMap={glass.roughnessMap} metalness={0.62} roughness={0.22} />
        </mesh>
        <mesh position={[0, 4.1, 0]} castShadow>
          <boxGeometry args={[11.8, 0.45, 5.0]} />
          <meshStandardMaterial color="#E2E8F0" metalness={0.5} roughness={0.32} />
        </mesh>
        <RooftopHvac position={[-2.2, 4.55, 0]} />
        <RooftopHvac position={[2.2, 4.55, 0]} />
      </group>
      {/* Tour de contrôle béton/verre */}
      <group position={[5.6, 0.12, -2.6]}>
        <mesh position={[0, tier === 3 ? 4.8 : 3.8, 0]} castShadow>
          <cylinderGeometry args={[0.72, 1.15, tier === 3 ? 9.6 : 7.6, 12]} />
          <meshStandardMaterial color="#CBD5E1" roughness={0.55} />
        </mesh>
        <mesh position={[0, tier === 3 ? 10.2 : 8.2, 0]} castShadow>
          <cylinderGeometry args={[1.65, 1.1, 1.45, 14]} />
          <meshStandardMaterial
            color="#38BDF8"
            metalness={0.72}
            roughness={0.14}
            emissive="#0284C7"
            emissiveIntensity={0.28 + eraEmissive * 0.3}
          />
        </mesh>
        <mesh ref={radarRef} position={[0, tier === 3 ? 11.4 : 9.4, 0]}>
          <boxGeometry args={[2.1, 0.28, 0.35]} />
          <meshStandardMaterial color="#F8FAFC" metalness={0.65} />
        </mesh>
      </group>
    </group>
  );
}

function RealisticEnergy({ tier }: { tier: Exclude<VisualTier, 0> }) {
  const rotor1 = useRef<THREE.Group>(null);
  const rotor2 = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (rotor1.current) rotor1.current.rotation.z -= delta * 1.9;
    if (rotor2.current) rotor2.current.rotation.z -= delta * 1.5;
  });

  return (
    <group>
      <UrbanLot width={11.5} depth={9.8} />
      {/* Panneaux photovoltaïques */}
      {[-3.4, -0.8].map((x) => (
        <mesh key={x} position={[x, 1.2, 2.2]} rotation={[-0.45, 0, 0]} castShadow>
          <boxGeometry args={[2.2, 0.14, 3.2]} />
          <meshStandardMaterial color="#0F3559" metalness={0.78} roughness={0.18} />
        </mesh>
      ))}
      {/* Poste de transformation */}
      <mesh position={[-2.2, 1.9, -1.8]} castShadow receiveShadow>
        <boxGeometry args={[4.4, 3.4, 3.2]} />
        <meshStandardMaterial color="#E2E8F0" roughness={0.55} />
      </mesh>
      <RooftopHvac position={[-2.2, 3.85, -1.8]} />
      {/* Grande éolienne industrielle */}
      <group position={[3.2, 0.18, -1.5]}>
        <mesh position={[0, 5.2, 0]} castShadow>
          <cylinderGeometry args={[0.28, 0.55, 10.4, 12]} />
          <meshStandardMaterial color="#F1F5F9" metalness={0.35} roughness={0.35} />
        </mesh>
        <group position={[0, 10.2, 0.45]} ref={rotor1}>
          {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((a, i) => (
            <mesh key={i} rotation={[0, 0, a]}>
              <boxGeometry args={[0.38, 4.4, 0.14]} />
              <meshStandardMaterial color="#FFFFFF" roughness={0.32} />
            </mesh>
          ))}
        </group>
      </group>
      {tier >= 2 && (
        <group position={[3.0, 0.18, 2.8]}>
          <mesh position={[0, 4.2, 0]} castShadow>
            <cylinderGeometry args={[0.22, 0.44, 8.4, 10]} />
            <meshStandardMaterial color="#F1F5F9" metalness={0.35} roughness={0.35} />
          </mesh>
          <group position={[0, 8.2, 0.38]} ref={rotor2}>
            {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((a, i) => (
              <mesh key={i} rotation={[0, 0, a]}>
                <boxGeometry args={[0.32, 3.6, 0.12]} />
                <meshStandardMaterial color="#FFFFFF" roughness={0.32} />
              </mesh>
            ))}
          </group>
        </group>
      )}
    </group>
  );
}

function RealisticResearch({ tier, eraEmissive }: { tier: Exclude<VisualTier, 0>; eraEmissive: number }) {
  const glass = useMemo(() => getGlassFacadePBR('#41537A', 0.28 + eraEmissive * 0.22), [eraEmissive]);
  const ringRef = useRef<THREE.Mesh>(null);
  useFrame((_, delta) => {
    if (ringRef.current) ringRef.current.rotation.y += delta * 0.7;
  });

  return (
    <group>
      <UrbanLot width={11.0} depth={9.6} />
      <mesh position={[0, 2.1, 0]} castShadow receiveShadow>
        <boxGeometry args={[8.4, 3.8, 4.8]} />
        <meshStandardMaterial color="#F8FAFC" roughness={0.42} />
      </mesh>
      <mesh position={[0, 2.1, 2.44]}>
        <boxGeometry args={[7.4, 2.6, 0.08]} />
        <meshStandardMaterial map={glass.map} roughnessMap={glass.roughnessMap} metalness={0.62} roughness={0.2} />
      </mesh>
      <mesh position={[0, 4.2, -0.2]} castShadow>
        <cylinderGeometry args={[2.1, 2.4, 1.8, 18]} />
        <meshStandardMaterial color="#CBD5E1" metalness={0.3} roughness={0.42} />
      </mesh>
      <mesh position={[0, 5.1, -0.2]} castShadow>
        <sphereGeometry args={[2.15, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color="#E2E8F0" metalness={0.68} roughness={0.22} />
      </mesh>
      {tier === 3 && (
        <mesh ref={ringRef} position={[0, 7.6, -0.2]} rotation={[Math.PI / 3, 0, 0]}>
          <torusGeometry args={[2.2, 0.14, 10, 32]} />
          <meshStandardMaterial color="#A78BFA" emissive="#8B5CF6" emissiveIntensity={1.15} metalness={0.7} />
        </mesh>
      )}
    </group>
  );
}

function RealisticCityHall({ tier, eraEmissive }: { tier: Exclude<VisualTier, 0>; eraEmissive: number }) {
  const resStone = useMemo(() => getResidentialFacadePBR('#EFE9DC'), []);
  return (
    <group>
      <UrbanLot width={12.4} depth={10.8} />
      {/* Grand escalier d'honneur */}
      <mesh position={[0, 0.45, 2.8]} castShadow receiveShadow>
        <boxGeometry args={[6.4, 0.55, 2.2]} />
        <meshStandardMaterial color="#E5E0D5" roughness={0.72} />
      </mesh>
      {/* Corps néoclassique pierre */}
      <mesh position={[0, 2.5, -0.5]} castShadow receiveShadow>
        <boxGeometry args={[9.4, 4.4, 5.4]} />
        <meshStandardMaterial map={resStone.map} bumpMap={resStone.bumpMap} bumpScale={0.05} roughness={0.62} />
      </mesh>
      {/* Colonnade façade */}
      {[-2.4, -0.8, 0.8, 2.4].map((x) => (
        <mesh key={x} position={[x, 2.35, 2.45]} castShadow>
          <cylinderGeometry args={[0.24, 0.3, 4.1, 12]} />
          <meshStandardMaterial color="#F8FAFC" roughness={0.48} />
        </mesh>
      ))}
      <mesh position={[0, 4.95, 0.2]} castShadow>
        <boxGeometry args={[9.8, 0.5, 6.2]} />
        <meshStandardMaterial color="#CBD5E1" roughness={0.55} />
      </mesh>
      {/* Coupole cuivre / or */}
      <mesh position={[0, tier === 3 ? 6.4 : 5.9, -0.5]} castShadow>
        <cylinderGeometry args={[2.1, 2.4, tier === 3 ? 2.6 : 1.6, 20]} />
        <meshStandardMaterial color="#F1F5F9" roughness={0.45} />
      </mesh>
      <mesh position={[0, tier === 3 ? 7.65 : 6.7, -0.5]} castShadow>
        <sphereGeometry args={[2.2, 22, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial
          color={tier === 3 ? '#D4AF37' : '#3E7C82'}
          metalness={0.78}
          roughness={0.22}
          emissive={tier === 3 ? '#B48811' : '#000000'}
          emissiveIntensity={tier === 3 ? 0.25 + eraEmissive * 0.3 : 0}
        />
      </mesh>
    </group>
  );
}

export function RealisticBuilding({
  id,
  level,
  tier,
  accentHex,
  eraEmissive,
  defenseBonusActive,
}: RealisticBuildingProps) {
  if (tier === 0) {
    return (
      <ConstructionSitePad
        accentHex={accentHex}
        width={id === 'airport' ? 24 : 10.5}
        depth={id === 'airport' ? 8.5 : 9.2}
      />
    );
  }

  switch (id) {
    case 'residential':
      return <RealisticResidential tier={tier} eraEmissive={eraEmissive} />;
    case 'commercial':
      return <RealisticCommercial tier={tier} eraEmissive={eraEmissive} />;
    case 'defense':
      return <RealisticDefense level={level} tier={tier} defenseBonusActive={defenseBonusActive} />;
    case 'station':
      return <RealisticStation tier={tier} eraEmissive={eraEmissive} />;
    case 'port':
      return <RealisticPort tier={tier} />;
    case 'airport':
      return <RealisticAirport tier={tier} eraEmissive={eraEmissive} />;
    case 'energy':
      return <RealisticEnergy tier={tier} />;
    case 'research':
      return <RealisticResearch tier={tier} eraEmissive={eraEmissive} />;
    case 'cityhall':
      return <RealisticCityHall tier={tier} eraEmissive={eraEmissive} />;
  }
}
