import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type * as THREE from 'three';
import type { BuildingId, VisualTier } from '../../types';
import {
  getConcretePBR,
  getGlassFacadePBR,
  getResidentialFacadePBR,
  getRunwayTexture,
} from '../textures/pbrTextures';

interface MetropolisBuildingProps {
  id: BuildingId;
  level: number;
  tier: VisualTier;
  accentHex: string;
  eraEmissive: number;
  defenseBonusActive: boolean;
}

function RooftopHvac({ position }: { position: [number, number, number] }) {
  return (
    <mesh position={position} castShadow>
      <boxGeometry args={[1.0, 0.55, 0.8]} />
      <meshStandardMaterial color="#94A3B8" metalness={0.58} roughness={0.38} />
    </mesh>
  );
}

function EmptyPlot({ accentHex, w, d }: { accentHex: string; w: number; d: number }) {
  const concrete = useMemo(() => getConcretePBR(2, 2), []);
  return (
    <group>
      <mesh position={[0, 0.1, 0]} receiveShadow>
        <boxGeometry args={[w, 0.2, d]} />
        <meshStandardMaterial color="#B5A996" roughness={0.95} />
      </mesh>
      <mesh position={[0, 0.22, 0]} receiveShadow>
        <boxGeometry args={[w - 1.4, 0.04, d - 1.4]} />
        <meshStandardMaterial map={concrete.map} roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.3, d * 0.28]} castShadow>
        <boxGeometry args={[2.2, 1.2, 0.2]} />
        <meshStandardMaterial color="#F8FAFC" roughness={0.5} />
      </mesh>
      <mesh position={[0, 1.75, d * 0.29]}>
        <boxGeometry args={[2.1, 0.26, 0.1]} />
        <meshStandardMaterial color={accentHex} />
      </mesh>
    </group>
  );
}

function ConcreteBase({ w, d }: { w: number; d: number }) {
  const concrete = useMemo(() => getConcretePBR(3, 2), []);
  return (
    <mesh position={[0, 0.12, 0]} receiveShadow>
      <boxGeometry args={[w, 0.24, d]} />
      <meshStandardMaterial map={concrete.map} bumpMap={concrete.bumpMap} bumpScale={0.04} roughness={0.88} />
    </mesh>
  );
}

/** 1. Barrage Hydroélectrique arqué (toujours présent en gorge nord, gagne turbines & pylônes) */
function HydroDamModel({ tier }: { tier: Exclude<VisualTier, 0> }) {
  const concrete = useMemo(() => getConcretePBR(4, 2), []);
  return (
    <group>
      {/* Mur béton principal barrant la gorge */}
      <mesh position={[0, 3.8, 0]} castShadow receiveShadow>
        <boxGeometry args={[30, 8.2, 4.4]} />
        <meshStandardMaterial map={concrete.map} roughness={0.85} />
      </mesh>
      {/* Crête routière du barrage */}
      <mesh position={[0, 8.05, 0]} castShadow>
        <boxGeometry args={[32, 0.5, 4.8]} />
        <meshStandardMaterial color="#475569" roughness={0.75} />
      </mesh>
      {/* Contreforts béton */}
      {[-9, -3.5, 3.5, 9].map((x) => (
        <mesh key={x} position={[x, 3.2, 2.4]} rotation={[-0.22, 0, 0]} castShadow>
          <boxGeometry args={[1.6, 7.6, 2.2]} />
          <meshStandardMaterial color="#9CA3AF" roughness={0.88} />
        </mesh>
      ))}
      {/* Usine électrique en pied de barrage */}
      <mesh position={[0, 1.4, 3.8]} castShadow receiveShadow>
        <boxGeometry args={[13.5, 2.8, 3.4]} />
        <meshStandardMaterial color="#CBD5E1" metalness={0.35} roughness={0.45} />
      </mesh>
      {/* Pylônes haute tension */}
      {[-12, 12].map((x) => (
        <group key={x} position={[x, 8.2, 0]}>
          <mesh position={[0, 3.2, 0]} castShadow>
            <cylinderGeometry args={[0.18, 0.5, 6.4, 4]} />
            <meshStandardMaterial color="#64748B" metalness={0.72} roughness={0.35} />
          </mesh>
          <mesh position={[0, 5.2, 0]}>
            <boxGeometry args={[3.8, 0.25, 0.25]} />
            <meshStandardMaterial color="#94A3B8" metalness={0.75} />
          </mesh>
        </group>
      ))}
      {tier >= 3 && (
        <mesh position={[0, 8.5, 1.8]}>
          <boxGeometry args={[28, 0.3, 0.3]} />
          <meshStandardMaterial color="#38BDF8" emissive="#0EA5E9" emissiveIntensity={1.2} />
        </mesh>
      )}
    </group>
  );
}

/** 2. Parc Éolien Offshore en mer */
function OffshoreWindFarm({ tier }: { tier: Exclude<VisualTier, 0> }) {
  const count = Math.min(7, tier + 2);
  const rotorsRef = useRef<(THREE.Group | null)[]>([]);

  useFrame((_, delta) => {
    rotorsRef.current.forEach((grp, i) => {
      if (grp) grp.rotation.z -= delta * (1.5 + (i % 3) * 0.25);
    });
  });

  const positions: [number, number][] = [
    [-8, -4],
    [0, -4],
    [8, -4],
    [-8, 5],
    [0, 5],
    [8, 5],
    [16, 0],
  ].slice(0, count) as [number, number][];

  return (
    <group>
      {/* Plateforme transformateur offshore */}
      <mesh position={[0, 1.4, -10]} castShadow>
        <boxGeometry args={[6.4, 2.2, 4.4]} />
        <meshStandardMaterial color="#F1F5F9" metalness={0.4} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.1, -10]}>
        <boxGeometry args={[5.8, 2.8, 3.8]} />
        <meshStandardMaterial color="#EAB308" roughness={0.5} />
      </mesh>
      {positions.map(([x, z], i) => (
        <group key={i} position={[x, -0.5, z]}>
          <mesh position={[0, 0.8, 0]}>
            <cylinderGeometry args={[0.75, 0.9, 2.4, 10]} />
            <meshStandardMaterial color="#EAB308" roughness={0.45} />
          </mesh>
          <mesh position={[0, 7.6, 0]} castShadow>
            <cylinderGeometry args={[0.26, 0.52, 12.6, 10]} />
            <meshStandardMaterial color="#F8FAFC" roughness={0.3} />
          </mesh>
          <group position={[0, 13.8, 0.5]} ref={(el) => { rotorsRef.current[i] = el; }}>
            {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((a, idx) => (
              <mesh key={idx} rotation={[0, 0, a]}>
                <boxGeometry args={[0.38, 5.2, 0.14]} />
                <meshStandardMaterial color="#FFFFFF" roughness={0.28} />
              </mesh>
            ))}
          </group>
        </group>
      ))}
    </group>
  );
}

/** 3. Grand Aéroport International (piste longue + 2e piste dès palier 3, passerelles, avions parqués + décollage/atterrissage) */
function GrandAirportModel({ tier, eraEmissive }: { tier: Exclude<VisualTier, 0>; eraEmissive: number }) {
  const runwayTex = useMemo(() => getRunwayTexture(), []);
  const glass = useMemo(() => getGlassFacadePBR('#325372', 0.35 + eraEmissive * 0.25), [eraEmissive]);
  const radarRef = useRef<THREE.Mesh>(null);
  const jetRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (radarRef.current) radarRef.current.rotation.y += delta * 2.1;
    // Cycle réaliste : roulage/accélération piste → décollage montant → virage baie → atterrissage
    if (jetRef.current) {
      const cycle = (state.clock.elapsedTime * 0.16) % 1;
      if (cycle < 0.25) {
        const p = cycle / 0.25;
        jetRef.current.position.set(-18 + p * 36, 0.75 + Math.pow(Math.max(0, p - 0.65) / 0.35, 2) * 8, 8.2);
        jetRef.current.rotation.set(0, Math.PI / 2, Math.max(0, p - 0.65) * 0.4);
      } else if (cycle < 0.78) {
        const p = (cycle - 0.25) / 0.53;
        const angle = p * Math.PI * 1.4;
        const x = 18 + Math.sin(angle) * 58;
        const z = 8 + (1 - Math.cos(angle)) * 34;
        const y = 8.75 + Math.sin(p * Math.PI) * 20;
        jetRef.current.position.set(x, y, z);
        jetRef.current.rotation.set(0, Math.PI / 2 - angle, -0.2);
      } else {
        const p = (cycle - 0.78) / 0.22;
        jetRef.current.position.set(-48 + p * 30, 8.5 * (1 - p) + 0.75, 8.2);
        jetRef.current.rotation.set(0, Math.PI / 2, -0.06 * (1 - p));
      }
    }
  });

  return (
    <group>
      {/* Tarmac */}
      <ConcreteBase w={48} d={26} />
      {/* Piste internationale 1 (44m × 5.8m) */}
      <mesh position={[0, 0.28, 8.2]} receiveShadow>
        <boxGeometry args={[44, 0.14, 5.8]} />
        <meshStandardMaterial map={runwayTex} roughness={0.82} />
      </mesh>
      {/* 2e piste parallèle à haut niveau */}
      {tier >= 3 && (
        <mesh position={[0, 0.28, -9.2]} receiveShadow>
          <boxGeometry args={[42, 0.14, 5.2]} />
          <meshStandardMaterial map={runwayTex} roughness={0.82} />
        </mesh>
      )}
      {/* Taxiways */}
      {[-12, 0, 12].map((tx) => (
        <mesh key={tx} position={[tx, 0.26, 3.2]} receiveShadow>
          <boxGeometry args={[3.2, 0.1, 4.6]} />
          <meshStandardMaterial color="#333A44" roughness={0.85} />
        </mesh>
      ))}
      {/* Grand Terminal vitré + passerelles d'embarquement (jetbridges) */}
      <group position={[-2, 0.25, -2.0]}>
        <mesh position={[0, 2.2, 0]} castShadow receiveShadow>
          <boxGeometry args={[18, 4.2, 5.4]} />
          <meshStandardMaterial map={glass.map} roughnessMap={glass.roughnessMap} metalness={0.62} roughness={0.22} />
        </mesh>
        <mesh position={[0, 4.5, 0]} castShadow>
          <boxGeometry args={[19.4, 0.55, 6.6]} />
          <meshStandardMaterial color="#E2E8F0" metalness={0.5} roughness={0.3} />
        </mesh>
        {[-6, -2, 2, 6].map((jx) => (
          <mesh key={jx} position={[jx, 1.5, 3.8]} castShadow>
            <boxGeometry args={[0.9, 1.1, 2.8]} />
            <meshStandardMaterial color="#CBD5E1" metalness={0.45} />
          </mesh>
        ))}
        <RooftopHvac position={[-5, 5.05, 0]} />
        <RooftopHvac position={[5, 5.05, 0]} />
      </group>
      {/* Avion parqué aux portes */}
      <group position={[0, 0.9, 3.2]} rotation={[0, Math.PI, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <capsuleGeometry args={[0.48, 3.6, 6, 10]} />
          <meshStandardMaterial color="#F8FAFC" roughness={0.28} />
        </mesh>
        <mesh position={[0, 0, 0.1]} castShadow>
          <boxGeometry args={[5.8, 0.12, 1.0]} />
          <meshStandardMaterial color="#E2E8F0" />
        </mesh>
      </group>
      {/* Hangar maintenance */}
      <mesh position={[-16, 2.2, -2.2]} castShadow receiveShadow>
        <boxGeometry args={[7.4, 4.2, 6.0]} />
        <meshStandardMaterial color="#64748B" metalness={0.48} roughness={0.45} />
      </mesh>
      {/* Tour de contrôle haute + radar */}
      <group position={[11, 0.25, -2.0]}>
        <mesh position={[0, 5.2 + tier * 0.8, 0]} castShadow>
          <cylinderGeometry args={[0.85, 1.35, 10.4 + tier * 1.6, 12]} />
          <meshStandardMaterial color="#CBD5E1" roughness={0.5} />
        </mesh>
        <mesh position={[0, 10.9 + tier * 1.6, 0]} castShadow>
          <cylinderGeometry args={[1.9, 1.3, 1.6, 14]} />
          <meshStandardMaterial color="#38BDF8" metalness={0.72} roughness={0.14} emissive="#0284C7" emissiveIntensity={0.35} />
        </mesh>
        <mesh ref={radarRef} position={[0, 12.1 + tier * 1.6, 0]}>
          <boxGeometry args={[2.5, 0.3, 0.36]} />
          <meshStandardMaterial color="#F8FAFC" metalness={0.65} />
        </mesh>
      </group>
      {/* Avion animé (décollage / survol / atterrissage) */}
      <group ref={jetRef}>
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <capsuleGeometry args={[0.55, 4.2, 6, 12]} />
          <meshStandardMaterial color="#FFFFFF" metalness={0.45} roughness={0.22} />
        </mesh>
        <mesh position={[0, 0, 0.2]} castShadow>
          <boxGeometry args={[6.8, 0.16, 1.2]} />
          <meshStandardMaterial color="#E2E8F0" />
        </mesh>
        <mesh position={[0, 0.8, -2.1]} castShadow>
          <boxGeometry args={[0.16, 1.5, 1.0]} />
          <meshStandardMaterial color="#4F46E5" />
        </mesh>
      </group>
    </group>
  );
}

/** 4. Tours d'immeubles génériques PBR multi-paliers (6 paliers distincts) */
function UrbanCluster({
  id,
  level,
  tier,
  eraEmissive,
  defenseBonusActive,
}: {
  id: BuildingId;
  level: number;
  tier: Exclude<VisualTier, 0>;
  eraEmissive: number;
  defenseBonusActive: boolean;
}) {
  const glass = useMemo(
    () =>
      getGlassFacadePBR(
        id === 'business'
          ? '#1E3A5F'
          : id === 'commercial'
            ? '#385872'
            : id === 'research'
              ? '#3E4C7A'
              : '#34546E',
        0.3 + eraEmissive * 0.25
      ),
    [id, eraEmissive]
  );
  const stone = useMemo(
    () =>
      getResidentialFacadePBR(
        id === 'hospital' ? '#F5F7FA' : id === 'cityhall' ? '#EFE8D8' : '#E3DDD2'
      ),
    [id]
  );
  const radarRef = useRef<THREE.Group>(null);
  const craneRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (radarRef.current) radarRef.current.rotation.y += delta * 1.45;
    if (craneRef.current) craneRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.45) * 0.4;
  });

  const hBoost = 1 + (tier - 1) * 0.42;

  if (id === 'port') {
    return (
      <group>
        <ConcreteBase w={22} d={15} />
        <mesh position={[-5.5, 2.5, 1.5]} castShadow receiveShadow>
          <boxGeometry args={[8.4, 4.4, 6.2]} />
          <meshStandardMaterial color="#1E4B6E" metalness={0.42} roughness={0.5} />
        </mesh>
        {[
          [2, 1.3, 2, '#B91C1C'],
          [4.2, 1.3, 2, '#D97706'],
          [6.4, 1.3, 2, '#047857'],
          [2, 2.5, 2, '#1D4ED8'],
          ...(tier >= 2 ? ([[4.2, 2.5, 2, '#475569']] as [number, number, number, string][]) : []),
        ].map(([x, y, z, col], i) => (
          <mesh key={i} position={[x as number, y as number, z as number]} castShadow>
            <boxGeometry args={[1.9, 1.1, 4.2]} />
            <meshStandardMaterial color={col as string} roughness={0.58} />
          </mesh>
        ))}
        {/* Grues portiques jaunes */}
        {[-1, 5.5].slice(0, tier >= 2 ? 2 : 1).map((gx, i) => (
          <group key={gx} position={[gx, 0.25, -4.5]} ref={i === 0 ? craneRef : undefined}>
            <mesh position={[0, 4.8, 0]} castShadow>
              <boxGeometry args={[0.9, 9.6, 0.9]} />
              <meshStandardMaterial color="#D97706" metalness={0.52} roughness={0.38} />
            </mesh>
            <mesh position={[0, 9.4, -3.6]} castShadow>
              <boxGeometry args={[0.8, 0.8, 10.6]} />
              <meshStandardMaterial color="#EAB308" metalness={0.52} roughness={0.35} />
            </mesh>
          </group>
        ))}
      </group>
    );
  }

  if (id === 'station') {
    return (
      <group>
        <ConcreteBase w={22} d={10} />
        {/* Grande verrière couvrant les 2 voies ferrées */}
        <mesh position={[0, 2.8, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[3.6, 3.6, 17.5, 16, 1, false, 0, Math.PI]} />
          <meshStandardMaterial
            color={tier >= 3 ? '#1D4ED8' : '#991B1B'}
            metalness={0.52}
            roughness={0.32}
            transparent
            opacity={0.92}
          />
        </mesh>
        {/* Bâtiment voyageurs sud */}
        <mesh position={[0, 2.4, 3.6]} castShadow receiveShadow>
          <boxGeometry args={[14.5, 4.4, 3.0]} />
          <meshStandardMaterial map={glass.map} roughnessMap={glass.roughnessMap} metalness={0.55} roughness={0.28} />
        </mesh>
        {/* Tour horloge */}
        <mesh position={[7.8, 5.2, 3.4]} castShadow>
          <boxGeometry args={[2.2, 9.6 + tier * 0.8, 2.2]} />
          <meshStandardMaterial color="#E2E8F0" roughness={0.48} />
        </mesh>
      </group>
    );
  }

  if (id === 'defense') {
    return (
      <group>
        <ConcreteBase w={17} d={12} />
        <mesh position={[-2.2, 2.8, -0.8]} castShadow receiveShadow>
          <boxGeometry args={[8.5, 5.2, 6.2]} />
          <meshStandardMaterial color="#3F4B5C" roughness={0.58} metalness={0.3} />
        </mesh>
        {/* Enceinte */}
        <mesh position={[0, 0.9, -5.6]} castShadow>
          <boxGeometry args={[16.2, 1.5, 0.5]} />
          <meshStandardMaterial color="#64748B" roughness={0.85} />
        </mesh>
        {/* Héliport H */}
        <mesh position={[4.6, 0.28, 1.8]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[2.6, 24]} />
          <meshStandardMaterial color="#334155" roughness={0.86} />
        </mesh>
        {/* Radar rotatif Niv. 5+ */}
        <group position={[4.6, 0.25, -3.2]}>
          <mesh position={[0, 4.0, 0]} castShadow>
            <cylinderGeometry args={[0.5, 1.0, 8.0, 6]} />
            <meshStandardMaterial color="#64748B" metalness={0.72} />
          </mesh>
          {level >= 5 && (
            <group position={[0, 8.2, 0]} ref={radarRef}>
              <mesh castShadow>
                <boxGeometry args={[5.4, 0.6, 1.1]} />
                <meshStandardMaterial color="#E2E8F0" metalness={0.55} />
              </mesh>
              <mesh position={[0, 0.4, 0.2]}>
                <boxGeometry args={[4.6, 0.16, 0.16]} />
                <meshStandardMaterial color="#10B981" emissive="#10B981" emissiveIntensity={1.3} />
              </mesh>
            </group>
          )}
        </group>
        {defenseBonusActive && (
          <mesh position={[0, 0.3, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[8.4, 9.0, 42]} />
            <meshBasicMaterial color="#10B981" transparent opacity={0.48} />
          </mesh>
        )}
      </group>
    );
  }

  if (id === 'hospital') {
    return (
      <group>
        <ConcreteBase w={17} d={11.5} />
        <mesh position={[-1.5, 3.0 * Math.min(1.8, hBoost), -0.4]} castShadow receiveShadow>
          <boxGeometry args={[10.5, 5.6 * Math.min(1.8, hBoost), 5.6]} />
          <meshStandardMaterial map={stone.map} roughness={0.52} />
        </mesh>
        <mesh position={[-1.5, 5.8 * Math.min(1.8, hBoost), -0.4]}>
          <boxGeometry args={[10.8, 0.5, 5.9]} />
          <meshStandardMaterial color="#F43F5E" roughness={0.42} />
        </mesh>
        {/* Croix médicale */}
        <mesh position={[-1.5, 3.4 * Math.min(1.8, hBoost), 2.48]}>
          <boxGeometry args={[1.6, 0.5, 0.1]} />
          <meshStandardMaterial color="#F43F5E" emissive="#F43F5E" emissiveIntensity={0.6} />
        </mesh>
        <mesh position={[-1.5, 3.4 * Math.min(1.8, hBoost), 2.48]}>
          <boxGeometry args={[0.5, 1.6, 0.1]} />
          <meshStandardMaterial color="#F43F5E" emissive="#F43F5E" emissiveIntensity={0.6} />
        </mesh>
        <RooftopHvac position={[2.2, 6.2 * Math.min(1.8, hBoost), -0.4]} />
      </group>
    );
  }

  if (id === 'cityhall') {
    return (
      <group>
        <ConcreteBase w={17} d={11.5} />
        <mesh position={[0, 3.2, -0.4]} castShadow receiveShadow>
          <boxGeometry args={[12.5, 5.8, 6.6]} />
          <meshStandardMaterial map={stone.map} roughness={0.58} />
        </mesh>
        {[-3.6, -1.2, 1.2, 3.6].map((x) => (
          <mesh key={x} position={[x, 3.0, 3.1]} castShadow>
            <cylinderGeometry args={[0.28, 0.36, 5.2, 12]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.45} />
          </mesh>
        ))}
        <mesh position={[0, 7.6 + (tier - 1) * 0.7, -0.4]} castShadow>
          <sphereGeometry args={[2.8, 22, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color={tier >= 3 ? '#D4AF37' : '#3E7C82'} metalness={0.78} roughness={0.22} />
        </mesh>
      </group>
    );
  }

  if (id === 'research') {
    return (
      <group>
        <ConcreteBase w={16.5} d={11.5} />
        <mesh position={[0, 2.6, 0]} castShadow receiveShadow>
          <boxGeometry args={[11.8, 4.8, 6.2]} />
          <meshStandardMaterial map={glass.map} roughnessMap={glass.roughnessMap} metalness={0.58} roughness={0.25} />
        </mesh>
        <mesh position={[0, 5.6, 0]} castShadow>
          <sphereGeometry args={[2.8, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#E2E8F0" metalness={0.7} roughness={0.2} />
        </mesh>
        {tier >= 4 && (
          <mesh position={[0, 9.2, 0]} rotation={[Math.PI / 3, 0, 0]}>
            <torusGeometry args={[2.8, 0.18, 10, 28]} />
            <meshStandardMaterial color="#A78BFA" emissive="#8B5CF6" emissiveIntensity={1.25} />
          </mesh>
        )}
      </group>
    );
  }

  // Residential, Commercial & Business (Ville en Face !) — skyline évolutive sur 6 paliers
  const isBusiness = id === 'business';
  const mainH = (isBusiness ? 14 : id === 'commercial' ? 8.5 : 6.0) * hBoost;
  const wingH = mainH * 0.7;
  const useGlass = isBusiness || id === 'commercial' || tier >= 3;

  return (
    <group>
      <ConcreteBase w={isBusiness ? 26 : 16.5} d={isBusiness ? 14 : 11.5} />
      <mesh position={[isBusiness ? -4.5 : -2.6, mainH / 2 + 0.2, -0.4]} castShadow receiveShadow>
        <boxGeometry args={[isBusiness ? 6.4 : 5.4, mainH, isBusiness ? 5.8 : 4.8]} />
        <meshStandardMaterial
          map={useGlass ? glass.map : stone.map}
          roughnessMap={useGlass ? glass.roughnessMap : stone.roughnessMap}
          metalness={useGlass ? 0.68 : 0.15}
          roughness={useGlass ? 0.22 : 0.74}
        />
      </mesh>
      <mesh position={[isBusiness ? 3.5 : 3.2, wingH / 2 + 0.2, 0.6]} castShadow receiveShadow>
        <boxGeometry args={[isBusiness ? 5.8 : 4.6, wingH, isBusiness ? 5.0 : 4.4]} />
        <meshStandardMaterial
          map={useGlass ? glass.map : stone.map}
          roughnessMap={useGlass ? glass.roughnessMap : stone.roughnessMap}
          metalness={useGlass ? 0.62 : 0.12}
          roughness={useGlass ? 0.25 : 0.76}
        />
      </mesh>
      {tier >= 2 && isBusiness && (
        <mesh position={[9.6, mainH * 0.42 + 0.2, -0.8]} castShadow>
          <boxGeometry args={[4.6, mainH * 0.84, 4.4]} />
          <meshStandardMaterial map={glass.map} roughnessMap={glass.roughnessMap} metalness={0.72} roughness={0.18} />
        </mesh>
      )}
      {tier >= 5 && (
        <mesh position={[isBusiness ? -4.5 : -2.6, mainH + 3.4, -0.4]} castShadow>
          <cylinderGeometry args={[0.12, 0.28, 6.2, 8]} />
          <meshStandardMaterial color="#F8FAFC" metalness={0.8} roughness={0.2} emissive="#38BDF8" emissiveIntensity={0.8} />
        </mesh>
      )}
      <RooftopHvac position={[isBusiness ? -4.5 : -2.6, mainH + 0.5, -0.4]} />
    </group>
  );
}

export function MetropolisBuilding({
  id,
  level,
  tier,
  accentHex,
  eraEmissive,
  defenseBonusActive,
}: MetropolisBuildingProps) {
  if (tier === 0) {
    const w = id === 'airport' ? 40 : id === 'business' ? 24 : id === 'energy' ? 18 : 15;
    const d = id === 'airport' ? 20 : id === 'port' ? 12 : 10;
    return <EmptyPlot accentHex={accentHex} w={w} d={d} />;
  }

  switch (id) {
    case 'dam':
      return <HydroDamModel tier={tier} />;
    case 'energy':
      return <OffshoreWindFarm tier={tier} />;
    case 'airport':
      return <GrandAirportModel tier={tier} eraEmissive={eraEmissive} />;
    default:
      return (
        <UrbanCluster
          id={id}
          level={level}
          tier={tier}
          eraEmissive={eraEmissive}
          defenseBonusActive={defenseBonusActive}
        />
      );
  }
}
