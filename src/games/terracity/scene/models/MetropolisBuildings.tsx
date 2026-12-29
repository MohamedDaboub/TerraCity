import { Landmark } from './CityCraft';
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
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
function HydroDamModel({ tier }: { tier: VisualTier }) {
  const sheets = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    sheets.current?.children.forEach((g, i) => {
      const t = (clock.elapsedTime * 1.1 + i * 0.233) % 1;
      g.position.setY(6.2 - 6.7 * t * t);
      g.position.setZ(2.4 + 3.4 * t * t);
    });
  });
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
          <meshStandardMaterial color="#cfac85" roughness={0.88} />
        </mesh>
      ))}
      {/* Les vannes restent alimentées avant l’équipement de la centrale. */}
      {[-5.7, -1.7, 1.7, 5.7].map((x) => (
        <group key={x}>
          <mesh position={[x, 2.85, 4]} rotation={[-0.47, 0, 0]}>
            <boxGeometry args={[2.25, 7.8, 0.58]} />
            <meshStandardMaterial color="#51c5dd" roughness={0.15} />
          </mesh>
          <mesh position={[x, -0.4, 6]} scale={[1.62, 0.35, 1.3]}>
            <icosahedronGeometry args={[1, 1]} />
            <meshStandardMaterial color="#cefbfe" />
          </mesh>
        </group>
      ))}
      <group ref={sheets}>
        {[-5.7, -1.7, 1.7, 5.7].flatMap((x) =>
          [0, 1, 2].map((j) => (
            <mesh key={x + ',' + j} position={[x, 0, 0]} rotation={[-0.47, 0, 0]}>
              <boxGeometry args={[2, 0.45, 0.52]} />
              <meshBasicMaterial color="#ddfcff" transparent opacity={0.75} />
            </mesh>
          ))
        )}
      </group>
      {Array.from({ length: tier }, (_, i) => (
        <group key={i} position={[(i % 2 === 0 ? 1 : -1) * 10.4, 1.5, 4.2 + Math.floor(i / 2) * 3]}>
          <mesh castShadow>
            <boxGeometry args={[5, 3.8, 3]} />
            <meshStandardMaterial color="#dee5ec" />
          </mesh>
          <mesh position={[0, 2, 0]}>
            <cylinderGeometry args={[1.25, 1.25, 0.85, 16]} />
            <meshStandardMaterial color="#276b96" />
          </mesh>
          <mesh position={[0, 2.5, 0]}>
            <cylinderGeometry args={[0.68, 0.7, 0.25, 12]} />
            <meshStandardMaterial color="#c7e7e9" />
          </mesh>
        </group>
      ))}
      {tier > 0 && (
        <>
          {[-1, 1].map((side) => (
            <group key={side}>
              <mesh position={[side * 42, 6, 6]}>
                <cylinderGeometry args={[0.23, 0.7, 12, 4]} />
                <meshStandardMaterial color="#99aab9" />
              </mesh>
              <mesh position={[side * 42, 11.8, 6]}>
                <boxGeometry args={[4, 0.25, 0.3]} />
                <meshStandardMaterial color="#8295ad" />
              </mesh>
              {[-1.4, 1.4].map((dx) => (
                <mesh key={dx}>
                  <tubeGeometry
                    args={[
                      new THREE.QuadraticBezierCurve3(
                        new THREE.Vector3(side * 12 + dx, 13.4, 0),
                        new THREE.Vector3(side * 27 + dx, 8.5, 3),
                        new THREE.Vector3(side * 42 + dx, 11.8, 6)
                      ),
                      16,
                      0.065,
                      4,
                      false,
                    ]}
                  />
                  <meshStandardMaterial color="#30394c" />
                </mesh>
              ))}
            </group>
          ))}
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
        </>
      )}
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
  const count = tier + 2;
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
    [-16, -4],
    [-16, 5],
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
          <group
            position={[0, 13.8, 0.5]}
            ref={(el) => {
              rotorsRef.current[i] = el;
            }}
          >
            {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((a, idx) => (
              <mesh key={idx} position={[-Math.sin(a) * 1.8, Math.cos(a) * 1.8, 0]} rotation={[0, 0, a]}>
                <boxGeometry args={[0.38, 3.6, 0.14]} />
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
  const flight = useMemo(
    () =>
      new THREE.CatmullRomCurve3(
        [
          [-18, 1, 8.2],
          [-8, 1, 8.2],
          [5, 1, 8.2],
          [18, 4, 8.2],
          [46, 29, 6],
          [82, 43, 0],
          [128, 48, 20],
          [134, 46, 66],
          [74, 39, 78],
          [3, 32, 63],
          [-22, 18, 37],
          [-26, 4, 11],
          [-22, 1.15, 8.2],
        ].map(([x, y, z]) => new THREE.Vector3(x, y, z)),
        true
      ),
    []
  );

  useFrame((state, delta) => {
    if (radarRef.current) radarRef.current.rotation.y += delta * 2.1;
    // Cycle réaliste : roulage/accélération piste → décollage montant → virage baie → atterrissage
    if (jetRef.current) {
      const u = (state.clock.elapsedTime / 34) % 1;
      const plane = jetRef.current;
      plane.position.copy(flight.getPointAt(u));
      plane.lookAt(flight.getPointAt((u + 0.002) % 1));
      const tangent = flight.getTangentAt(u);
      const next = flight.getTangentAt((u + 0.012) % 1);
      plane.rotateZ(THREE.MathUtils.clamp(tangent.cross(next).y * -1.6, -0.38, 0.38));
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
          <meshStandardMaterial
            map={glass.map}
            roughnessMap={glass.roughnessMap}
            metalness={0.62}
            roughness={0.22}
          />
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
          <meshStandardMaterial
            color="#38BDF8"
            metalness={0.72}
            roughness={0.14}
            emissive="#0284C7"
            emissiveIntensity={0.35}
          />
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
    () => getResidentialFacadePBR(id === 'hospital' ? '#F5F7FA' : id === 'cityhall' ? '#EFE8D8' : '#E3DDD2'),
    [id]
  );
  const radarRef = useRef<THREE.Group>(null);
  const craneRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (radarRef.current) radarRef.current.rotation.y += delta * 1.45;
    if (craneRef.current) craneRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.45) * 0.4;
  });

  if (id === 'port') {
    return (
      <group>
        <ConcreteBase w={22} d={15} />
        <mesh position={[0, -0.8, 0]}>
          <boxGeometry args={[21.9, 1.62, 14.9]} />
          <meshStandardMaterial color="#868e98" />
        </mesh>
        {Array.from({ length: tier }, (_, i) => (
          <mesh key={i} position={[-8.5 + i * 3.3, 1, -5]} castShadow>
            <boxGeometry args={[3, 1.5, 2.4]} />
            <meshStandardMaterial color={['#0093a1', '#b24424', '#e8a43a'][i % 3]} />
          </mesh>
        ))}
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
          <group key={gx} position={[gx, 0.25, 5.6]} ref={i === 0 ? craneRef : undefined}>
            <mesh position={[0, 10.8, 0]}>
              <boxGeometry args={[0.55, 3, 0.6]} />
              <meshStandardMaterial color="#ff9f10" />
            </mesh>
            <mesh position={[0, 10.9, 4]} rotation={[Math.atan2(-8, 2.7), 0, 0]}>
              <boxGeometry args={[0.12, 8.48, 0.12]} />
              <meshStandardMaterial color="#314152" />
            </mesh>
            <mesh position={[0, 7.44, 7.72]}>
              <boxGeometry args={[0.1, 3.54, 0.1]} />
              <meshStandardMaterial color="#243644" />
            </mesh>
            <mesh position={[0, 5.08, 7.72]} castShadow>
              <boxGeometry args={[3, 1.35, 1.4]} />
              <meshStandardMaterial color="#0b9da7" />
            </mesh>
            <mesh position={[0, 4.8, 0]} castShadow>
              <boxGeometry args={[0.9, 9.6, 0.9]} />
              <meshStandardMaterial color="#fc9014" metalness={0.21} roughness={0.38} />
            </mesh>
            <mesh position={[0, 9.4, 3.6]} castShadow>
              <boxGeometry args={[0.8, 0.8, 10.6]} />
              <meshStandardMaterial color="#ffbe13" metalness={0.22} roughness={0.35} />
            </mesh>
          </group>
        ))}
      </group>
    );
  }

  if (id === 'station') {
    return (
      <group>
        {[-1, 1].map((side) => (
          <group key={side} position={[2.8, 0, side * 3.35]}>
            <mesh position={[0, 0.3, 0]}>
              <boxGeometry args={[16.5, 0.6, 3.2]} />
              <meshStandardMaterial color="#b4c6cd" />
            </mesh>
            <mesh position={[0, 0.62, -side * 1.44]}>
              <boxGeometry args={[16.5, 0.06, 0.2]} />
              <meshStandardMaterial color="#ffca4c" />
            </mesh>
            {[-7, -3.5, 0, 3.5, 7].map((x) => (
              <mesh key={x} position={[x, 1.7, 0]}>
                <boxGeometry args={[0.25, 2.8, 0.25]} />
                <meshStandardMaterial color="#325369" />
              </mesh>
            ))}
          </group>
        ))}
        {/* Grande verrière couvrant les 2 voies ferrées */}
        <mesh position={[1, 2.8, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[3.6, 3.6, 17.5, 16, 1, true, 0, Math.PI]} />
          <meshStandardMaterial
            color={tier >= 3 ? '#108aac' : '#269dbc'}
            metalness={0.52}
            roughness={0.32}
            transparent
            opacity={0.8}
            side={THREE.DoubleSide}
          />
        </mesh>
        {/* Bâtiment voyageurs sud */}
        <mesh position={[0, 2.6, 3.6]} castShadow receiveShadow>
          <boxGeometry args={[14.5, 4.4, 3.0]} />
          <meshStandardMaterial
            map={glass.map}
            roughnessMap={glass.roughnessMap}
            metalness={0.55}
            roughness={0.28}
          />
        </mesh>
        {/* Tour horloge */}
        <mesh position={[7.8, 5.2 + tier * 0.4, 3.4]} castShadow>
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
        {[-8, 8].map((x) => (
          <mesh key={x} position={[x, 1, 0]} castShadow>
            <boxGeometry args={[0.5, 2, 11.5]} />
            <meshStandardMaterial color="#697e83" />
          </mesh>
        ))}
        {Array.from({ length: tier }, (_, i) => (
          <mesh key={i} position={[-7 + i * 2.7, 1.3, -5.6]}>
            <boxGeometry args={[1.35, 3.3, 1.3]} />
            <meshStandardMaterial color="#454f57" />
          </mesh>
        ))}
        {[-1, 0, 1].map((i) => (
          <mesh key={i} position={[4.6 + i * 0.76, 0.31, 1.8]}>
            <boxGeometry args={[i === 0 ? 1.55 : 0.36, 0.04, i === 0 ? 0.34 : 2.6]} />
            <meshBasicMaterial color="#fff4af" />
          </mesh>
        ))}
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
        <mesh position={[-1.5, 3.0 * (1 + 0.21 * (tier - 1)), -0.4]} castShadow receiveShadow>
          <boxGeometry args={[10.5, 5.6 * (1 + 0.21 * (tier - 1)), 5.6]} />
          <meshStandardMaterial map={stone.map} roughness={0.52} />
        </mesh>
        <mesh position={[-1.5, 5.8 * (1 + 0.21 * (tier - 1)), -0.4]}>
          <boxGeometry args={[10.8, 0.5, 5.9]} />
          <meshStandardMaterial color="#079391" roughness={0.42} />
        </mesh>
        <mesh position={[5, 2 + tier * 0.35, 0]} castShadow>
          <boxGeometry args={[3.7, 3.8 + tier * 0.7, 8]} />
          <meshStandardMaterial map={glass.map} color="#cce9f3" />
        </mesh>
        <mesh position={[-2, 1.8, 4]} castShadow>
          <boxGeometry args={[5, 0.28, 2.6]} />
          <meshStandardMaterial color="#f0fafb" />
        </mesh>
        {/* Croix médicale */}
        <mesh position={[-1.5, 3.4 * (1 + 0.21 * (tier - 1)), 2.48]}>
          <boxGeometry args={[1.6, 0.5, 0.1]} />
          <meshStandardMaterial color="#F43F5E" emissive="#F43F5E" emissiveIntensity={0.6} />
        </mesh>
        <mesh position={[-1.5, 3.4 * (1 + 0.21 * (tier - 1)), 2.48]}>
          <boxGeometry args={[0.5, 1.6, 0.1]} />
          <meshStandardMaterial color="#F43F5E" emissive="#F43F5E" emissiveIntensity={0.6} />
        </mesh>
        <RooftopHvac position={[2.2, 6.2 * (1 + 0.21 * (tier - 1)), -0.4]} />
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
        <mesh position={[0, 6.12, 0]}>
          <boxGeometry args={[13.6, 0.55, 8]} />
          <meshStandardMaterial color="#fff5df" />
        </mesh>
        <mesh position={[0, 6.9 + (tier - 1) * 0.35, -0.4]}>
          <cylinderGeometry args={[2.83, 3, 1.5 + (tier - 1) * 0.7, 24]} />
          <meshStandardMaterial color="#e2d5b9" />
        </mesh>
        {[-1, 1].map((side) => (
          <group key={side} position={[side * 6.6, 0, -0.8]}>
            <mesh position={[0, 2.4, 0]} castShadow>
              <boxGeometry args={[3, 4.5, 7.4]} />
              <meshStandardMaterial map={stone.map} />
            </mesh>
            <mesh position={[0, 4.75, 0]}>
              <boxGeometry args={[3.4, 0.36, 7.8]} />
              <meshStandardMaterial color="#fff4e0" />
            </mesh>
          </group>
        ))}
        {[0, 1, 2].map((n) => (
          <mesh key={n} position={[0, 0.3 + n * 0.22, 4.85 - n * 0.46]}>
            <boxGeometry args={[10, 0.3, 1.2]} />
            <meshStandardMaterial color="#f0e2c6" />
          </mesh>
        ))}
        <mesh position={[0, 7.6 + (tier - 1) * 0.7, -0.4]} castShadow>
          <sphereGeometry args={[2.8, 22, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#ffad13" metalness={0.26} roughness={0.22} />
        </mesh>
      </group>
    );
  }

  if (id === 'research') {
    return (
      <group>
        <ConcreteBase w={16.5} d={11.5} />
        {[-1, 1].map((side) => (
          <group key={side} position={[side * 6.3, 0, 0]}>
            <mesh position={[0, 1.75 + tier * 0.45, 0]} castShadow>
              <boxGeometry args={[2.8, 3.2 + tier * 0.9, 9]} />
              <meshStandardMaterial map={stone.map} />
            </mesh>
            <mesh position={[0, 3.4 + tier * 0.9, 0]}>
              <boxGeometry args={[3, 0.35, 9.3]} />
              <meshStandardMaterial color="#42658e" />
            </mesh>
          </group>
        ))}
        <mesh position={[0, 2.6, 0]} castShadow receiveShadow>
          <boxGeometry args={[11.8, 4.8, 6.2]} />
          <meshStandardMaterial
            map={glass.map}
            roughnessMap={glass.roughnessMap}
            metalness={0.58}
            roughness={0.25}
          />
        </mesh>
        <mesh position={[0, 5.6, 0]} castShadow>
          <sphereGeometry args={[2.8, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#62c9ee" metalness={0.27} roughness={0.2} />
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

  return null;
}

export function MetropolisBuilding({
  id,
  level,
  tier,
  eraEmissive,
  defenseBonusActive,
}: MetropolisBuildingProps) {
  if (!tier) return <Landmark id={id} tier={tier} />;
  if (id === 'dam')
    return (
      <group>
        <HydroDamModel tier={tier} />
        <Landmark id={id} tier={tier} />
      </group>
    );
  return (
    <group>
      <Landmark id={id} tier={tier} />
      {id === 'energy' ? (
        <OffshoreWindFarm tier={tier} />
      ) : id === 'airport' ? (
        <GrandAirportModel tier={tier} eraEmissive={eraEmissive} />
      ) : !['residential', 'commercial', 'business','park','resort','stadium','culture'].includes(id) ? (
        <UrbanCluster
          id={id}
          level={level}
          tier={tier}
          eraEmissive={eraEmissive}
          defenseBonusActive={defenseBonusActive}
        />
      ) : null}
    </group>
  );
}
