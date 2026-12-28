import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type * as THREE from 'three';
import type { EraDefinition, EraId } from '../types';

interface TerrainDioramaProps {
  era: EraDefinition;
}

interface TreeSpec {
  position: [number, number, number];
  scale: number;
  kind: 'pine' | 'round' | 'cypress';
  minEra: EraId;
}

const TREES: readonly TreeSpec[] = [
  // Pins naturels dès l'Ère 1
  { position: [-5.1, 0, -4.3], scale: 1.05, kind: 'pine', minEra: 1 },
  { position: [-4.5, 0, -4.65], scale: 0.82, kind: 'pine', minEra: 1 },
  { position: [4.85, 0, -4.2], scale: 1.0, kind: 'pine', minEra: 1 },
  { position: [5.1, 0, -3.4], scale: 0.78, kind: 'pine', minEra: 1 },
  { position: [-5.0, 0, -1.6], scale: 0.9, kind: 'pine', minEra: 1 },
  { position: [5.05, 0, 0.85], scale: 0.88, kind: 'pine', minEra: 1 },
  { position: [-4.65, 0, 4.15], scale: 0.96, kind: 'pine', minEra: 1 },
  { position: [4.55, 0, 4.1], scale: 0.9, kind: 'pine', minEra: 1 },
  // Parcs feuillus ajoutés dès l'Ère 2
  { position: [1.55, 0, 3.1], scale: 0.9, kind: 'round', minEra: 2 },
  { position: [3.8, 0, 3.1], scale: 0.95, kind: 'round', minEra: 2 },
  { position: [3.75, 0, 4.25], scale: 0.82, kind: 'round', minEra: 2 },
  { position: [-0.95, 0, -4.15], scale: 0.85, kind: 'round', minEra: 2 },
  { position: [0.95, 0, -4.15], scale: 0.85, kind: 'round', minEra: 2 },
  // Cyprès urbains dès l'Ère 3
  { position: [-1.45, 0, 0.85], scale: 0.75, kind: 'cypress', minEra: 3 },
  { position: [1.45, 0, 0.85], scale: 0.75, kind: 'cypress', minEra: 3 },
  { position: [-4.45, 0, 1.0], scale: 0.72, kind: 'cypress', minEra: 3 },
  { position: [4.45, 0, -1.85], scale: 0.78, kind: 'cypress', minEra: 3 },
];

const LAMP_POSITIONS: readonly [number, number, number][] = [
  [-1.9, 0, 0.78],
  [1.9, 0, 0.78],
  [-0.85, 0, 1.15],
  [0.85, 0, 1.15],
  [-0.85, 0, 2.7],
  [0.85, 0, 2.7],
  [-2.6, 0, -2.0],
  [2.6, 0, -2.0],
  [-1.25, 0, -2.5],
  [1.25, 0, -2.5],
];

function CloudCluster({
  position,
  speed,
  color,
  scale = 1,
}: {
  position: [number, number, number];
  speed: number;
  color: string;
  scale?: number;
}) {
  const ref = useRef<THREE.Group>(null);
  const startX = position[0];

  useFrame((state) => {
    if (ref.current) {
      const t = state.clock.elapsedTime * speed;
      ref.current.position.x = startX + Math.sin(t) * 1.4;
      ref.current.position.y = position[1] + Math.sin(t * 1.5) * 0.14;
    }
  });

  return (
    <group ref={ref} position={position} scale={scale}>
      <mesh>
        <sphereGeometry args={[0.55, 10, 8]} />
        <meshStandardMaterial color={color} roughness={1} transparent opacity={0.85} />
      </mesh>
      <mesh position={[0.45, -0.06, 0.08]}>
        <sphereGeometry args={[0.4, 10, 8]} />
        <meshStandardMaterial color={color} roughness={1} transparent opacity={0.82} />
      </mesh>
      <mesh position={[-0.42, -0.08, -0.04]}>
        <sphereGeometry args={[0.38, 10, 8]} />
        <meshStandardMaterial color={color} roughness={1} transparent opacity={0.82} />
      </mesh>
    </group>
  );
}

function AnimatedWaterRipples({ eraId }: { eraId: EraId }) {
  const ripplesRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!ripplesRef.current) return;
    ripplesRef.current.children.forEach((child, index) => {
      const offset = ((state.clock.elapsedTime * 0.9 + index * 1.4) % 10.6) - 5.3;
      child.position.x = offset;
    });
  });

  return (
    <group ref={ripplesRef}>
      {Array.from({ length: 8 }).map((_, i) => (
        <mesh
          key={i}
          position={[-5 + i * 1.4, -0.14, 1.92 + (i % 2 === 0 ? -0.18 : 0.2)]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <planeGeometry args={[0.72, 0.08]} />
          <meshBasicMaterial
            color={eraId >= 3 ? '#BAE6FD' : '#E0F7FF'}
            transparent
            opacity={0.55}
          />
        </mesh>
      ))}
    </group>
  );
}

function AnimatedTraffic({ visible }: { visible: boolean }) {
  const car1Ref = useRef<THREE.Mesh>(null);
  const car2Ref = useRef<THREE.Mesh>(null);
  const car3Ref = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (!visible) return;
    const t = state.clock.elapsedTime;
    if (car1Ref.current) {
      car1Ref.current.position.x = ((t * 1.65) % 8.4) - 4.2;
    }
    if (car2Ref.current) {
      car2Ref.current.position.x = 4.2 - ((t * 1.4 + 2.8) % 8.4);
    }
    if (car3Ref.current) {
      car3Ref.current.position.z = ((t * 1.2) % 6.2) - 2.6;
    }
  });

  if (!visible) return null;

  return (
    <group>
      <mesh ref={car1Ref} position={[0, 0.09, 0.96]} castShadow>
        <boxGeometry args={[0.32, 0.14, 0.18]} />
        <meshStandardMaterial color="#F59E0B" roughness={0.35} />
      </mesh>
      <mesh ref={car2Ref} position={[0, 0.09, 0.72]} castShadow>
        <boxGeometry args={[0.3, 0.14, 0.17]} />
        <meshStandardMaterial color="#EF4444" roughness={0.35} />
      </mesh>
      <mesh ref={car3Ref} position={[0.14, 0.14, 1.8]} castShadow>
        <boxGeometry args={[0.17, 0.14, 0.3]} />
        <meshStandardMaterial color="#38BDF8" roughness={0.35} />
      </mesh>
    </group>
  );
}

function CapitalMonument() {
  const crystalRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    if (crystalRef.current) {
      crystalRef.current.rotation.y += delta * 0.95;
      crystalRef.current.position.y = 1.42 + Math.sin(state.clock.elapsedTime * 2) * 0.1;
    }
    if (ringRef.current) {
      ringRef.current.rotation.z += delta * 0.45;
    }
  });

  return (
    <group position={[2.65, 0, 3.65]}>
      {/* Esplanade marbre */}
      <mesh position={[0, 0.08, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.05, 1.2, 0.16, 16]} />
        <meshStandardMaterial color="#E2E8F0" roughness={0.38} />
      </mesh>
      {/* Bassin lumineux */}
      <mesh position={[0, 0.18, 0]}>
        <cylinderGeometry args={[0.78, 0.78, 0.06, 16]} />
        <meshStandardMaterial color="#38BDF8" emissive="#0EA5E9" emissiveIntensity={0.75} roughness={0.18} />
      </mesh>
      {/* Obélisque */}
      <mesh position={[0, 0.72, 0]} castShadow>
        <cylinderGeometry args={[0.16, 0.3, 1.05, 4]} />
        <meshStandardMaterial color="#F8FAFC" metalness={0.3} roughness={0.3} />
      </mesh>
      {/* Cristal / globe stratosphérique */}
      <mesh ref={crystalRef} position={[0, 1.42, 0]}>
        <octahedronGeometry args={[0.28, 0]} />
        <meshStandardMaterial color="#C4B5FD" emissive="#8B5CF6" emissiveIntensity={1.65} metalness={0.5} roughness={0.15} />
      </mesh>
      <mesh ref={ringRef} position={[0, 1.42, 0]} rotation={[Math.PI / 3, 0, 0]}>
        <torusGeometry args={[0.46, 0.035, 8, 24]} />
        <meshStandardMaterial color="#FDE68A" emissive="#F59E0B" emissiveIntensity={1.15} />
      </mesh>
    </group>
  );
}

/**
 * Diorama terrestre évolutif sur les 4 Ères :
 * - Ère 1 : plateau vert naturel, chemins en terre, pins épars, pont en bois
 * - Ère 2 : routes pavées, fontaine & parc feuillu, pont en pierre
 * - Ère 3 : avenues asphaltées avec marquages, lampadaires allumés, véhicules animés
 * - Ère 4 : arche lumineuse monumentale, monument central sur la rive sud-est, halos
 */
export function TerrainDiorama({ era }: TerrainDioramaProps) {
  const { id: eraId, theme } = era;

  const visibleTrees = useMemo(
    () => TREES.filter((tree) => tree.minEra <= eraId),
    [eraId]
  );

  const cloudColor =
    eraId === 1 ? '#FFFFFF' : eraId === 2 ? '#FFF3DE' : eraId === 3 ? '#E6C2B5' : '#DCEBFF';

  return (
    <group>
      {/* === SOCLE DE L'ÎLE (coupes géologiques façon maquette) === */}
      {/* Couche rocheuse profonde */}
      <mesh position={[0, -1.35, 0]} receiveShadow>
        <boxGeometry args={[10.8, 1.2, 10.1]} />
        <meshStandardMaterial color="#59616E" roughness={0.95} />
      </mesh>
      {/* Strate terre / argile */}
      <mesh position={[0, -0.58, 0]} receiveShadow>
        <boxGeometry args={[11.4, 0.72, 10.7]} />
        <meshStandardMaterial color="#8F6342" roughness={0.92} />
      </mesh>
      {/* Plateau herbeux nord (principal) */}
      <mesh position={[0, -0.14, -1.75]} receiveShadow>
        <boxGeometry args={[11.8, 0.28, 7.6]} />
        <meshStandardMaterial color={theme.groundColor} roughness={0.86} />
      </mesh>
      {/* Plateau herbeux sud (au sud de la rivière) */}
      <mesh position={[0, -0.14, 3.75]} receiveShadow>
        <boxGeometry args={[11.8, 0.28, 3.4]} />
        <meshStandardMaterial color={theme.groundAccent} roughness={0.86} />
      </mesh>
      {/* Fond de rivière */}
      <mesh position={[0, -0.27, 1.92]} receiveShadow>
        <boxGeometry args={[11.8, 0.14, 1.75]} />
        <meshStandardMaterial color={eraId >= 2 ? '#7C8594' : '#A9916F'} roughness={0.95} />
      </mesh>
      {/* Rivière animée */}
      <mesh position={[0, -0.16, 1.92]} receiveShadow>
        <boxGeometry args={[11.78, 0.08, 1.38]} />
        <meshStandardMaterial
          color={theme.waterColor}
          roughness={0.22}
          metalness={0.18}
          transparent
          opacity={0.92}
        />
      </mesh>
      <AnimatedWaterRipples eraId={eraId} />

      {/* Petites berges en pierre dès l'Ère 2 */}
      {eraId >= 2 && (
        <>
          <mesh position={[0, -0.02, 1.24]} receiveShadow castShadow>
            <boxGeometry args={[11.76, 0.12, 0.16]} />
            <meshStandardMaterial color={eraId >= 3 ? '#64748B' : '#B5ADA1'} roughness={0.8} />
          </mesh>
          <mesh position={[0, -0.02, 2.6]} receiveShadow castShadow>
            <boxGeometry args={[11.76, 0.12, 0.16]} />
            <meshStandardMaterial color={eraId >= 3 ? '#64748B' : '#B5ADA1'} roughness={0.8} />
          </mesh>
        </>
      )}

      {/* === RÉSEAU ROUTIER ÉVOLUTIF === */}
      {/* Avenue est-ouest principale */}
      <mesh position={[0, 0.006, 0.84]} receiveShadow>
        <boxGeometry args={[9.4, 0.024, eraId >= 3 ? 0.82 : 0.62]} />
        <meshStandardMaterial color={theme.roadColor} roughness={eraId >= 3 ? 0.72 : 0.94} />
      </mesh>
      {/* Allée nord vers Défense & Recherche */}
      <mesh position={[0, 0.006, -2.2]} receiveShadow>
        <boxGeometry args={[eraId >= 3 ? 0.74 : 0.56, 0.024, 3.0]} />
        <meshStandardMaterial color={theme.roadColor} roughness={eraId >= 3 ? 0.72 : 0.94} />
      </mesh>
      {/* Embranchement Défense / Recherche */}
      <mesh position={[0, 0.006, -2.35]} receiveShadow>
        <boxGeometry args={[5.4, 0.024, eraId >= 3 ? 0.56 : 0.44]} />
        <meshStandardMaterial color={theme.roadColor} roughness={eraId >= 3 ? 0.72 : 0.94} />
      </mesh>
      {/* Route sud vers Énergie & Parc */}
      <mesh position={[0, 0.006, 3.65]} receiveShadow>
        <boxGeometry args={[5.6, 0.024, eraId >= 3 ? 0.64 : 0.48]} />
        <meshStandardMaterial color={theme.roadColor} roughness={eraId >= 3 ? 0.72 : 0.94} />
      </mesh>

      {/* Marquages routiers blancs dès l'Ère 3 */}
      {eraId >= 3 && (
        <>
          {[-3.6, -2.4, -1.2, 1.2, 2.4, 3.6].map((x) => (
            <mesh key={x} position={[x, 0.021, 0.84]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[0.56, 0.06]} />
              <meshBasicMaterial color={eraId === 4 ? '#38BDF8' : '#E2E8F0'} transparent opacity={0.8} />
            </mesh>
          ))}
        </>
      )}

      {/* === PONT SUR LA RIVIÈRE === */}
      <group position={[0, 0.02, 1.92]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[1.15, 0.14, 1.82]} />
          <meshStandardMaterial
            color={eraId === 1 ? '#A67851' : eraId === 2 ? '#BEB8AC' : eraId === 3 ? '#3F4B5C' : '#E2E8F0'}
            roughness={eraId === 4 ? 0.35 : 0.82}
          />
        </mesh>
        {/* Garde-corps */}
        <mesh position={[-0.54, 0.18, 0]} castShadow>
          <boxGeometry args={[0.08, 0.24, 1.82]} />
          <meshStandardMaterial
            color={eraId === 1 ? '#7B5436' : eraId === 4 ? '#FBBF24' : '#94A3B8'}
            emissive={eraId === 4 ? '#F59E0B' : '#000000'}
            emissiveIntensity={eraId === 4 ? 0.45 : 0}
          />
        </mesh>
        <mesh position={[0.54, 0.18, 0]} castShadow>
          <boxGeometry args={[0.08, 0.24, 1.82]} />
          <meshStandardMaterial
            color={eraId === 1 ? '#7B5436' : eraId === 4 ? '#FBBF24' : '#94A3B8'}
            emissive={eraId === 4 ? '#F59E0B' : '#000000'}
            emissiveIntensity={eraId === 4 ? 0.45 : 0}
          />
        </mesh>
        {/* Haubans lumineux en Ère 4 */}
        {eraId === 4 && (
          <mesh position={[0, 0.72, 0]} rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[0.78, 0.04, 8, 24, Math.PI]} />
            <meshStandardMaterial color="#E0F2FE" emissive="#38BDF8" emissiveIntensity={0.85} />
          </mesh>
        )}
      </group>

      {/* === PARC SUD-EST (Fontaine Ère 2-3 → Monument Capitale Ère 4) === */}
      {eraId >= 2 && eraId < 4 && (
        <group position={[2.65, 0, 3.65]}>
          <mesh position={[0, 0.04, 0]} receiveShadow>
            <cylinderGeometry args={[0.92, 0.96, 0.08, 16]} />
            <meshStandardMaterial color="#D6D3D1" roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.12, 0]}>
            <cylinderGeometry args={[0.62, 0.68, 0.12, 14]} />
            <meshStandardMaterial color="#38BDF8" roughness={0.2} metalness={0.15} />
          </mesh>
          <mesh position={[0, 0.34, 0]} castShadow>
            <cylinderGeometry args={[0.09, 0.14, 0.44, 8]} />
            <meshStandardMaterial color="#E5E7EB" roughness={0.5} />
          </mesh>
        </group>
      )}
      {eraId === 4 && <CapitalMonument />}

      {/* === LAMPADAIRES URBAINS (Ère 3 & 4) === */}
      {eraId >= 3 &&
        LAMP_POSITIONS.map((pos, idx) => (
          <group key={idx} position={pos}>
            <mesh position={[0, 0.34, 0]} castShadow>
              <cylinderGeometry args={[0.025, 0.035, 0.68, 6]} />
              <meshStandardMaterial color="#1E293B" metalness={0.6} roughness={0.35} />
            </mesh>
            <mesh position={[0, 0.7, 0]}>
              <sphereGeometry args={[0.075, 8, 8]} />
              <meshStandardMaterial
                color={eraId === 4 ? '#E0F2FE' : '#FEF3C7'}
                emissive={eraId === 4 ? '#38BDF8' : '#FBBF24'}
                emissiveIntensity={1.6}
              />
            </mesh>
          </group>
        ))}

      {/* === ARCHE STRATOSPHÉRIQUE LUMINEUSE (Ère 4) === */}
      {eraId === 4 && (
        <mesh position={[0, 0.1, -4.85]}>
          <torusGeometry args={[5.2, 0.09, 10, 40, Math.PI]} />
          <meshStandardMaterial
            color="#E0F2FE"
            emissive="#8B5CF6"
            emissiveIntensity={0.85}
            transparent
            opacity={0.78}
          />
        </mesh>
      )}

      {/* === VÉHICULES ANIMÉS (Ère 3 & 4) === */}
      <AnimatedTraffic visible={eraId >= 3} />

      {/* === ARBRES & VÉGÉTATION === */}
      {visibleTrees.map((tree, idx) => (
        <group key={idx} position={tree.position} scale={tree.scale}>
          <mesh position={[0, 0.2, 0]} castShadow>
            <cylinderGeometry args={[0.05, 0.075, 0.4, 6]} />
            <meshStandardMaterial color="#6D4C34" roughness={0.92} />
          </mesh>
          {tree.kind === 'pine' && (
            <>
              <mesh position={[0, 0.56, 0]} castShadow>
                <coneGeometry args={[0.36, 0.58, 7]} />
                <meshStandardMaterial color="#2D7A43" roughness={0.82} />
              </mesh>
              <mesh position={[0, 0.88, 0]} castShadow>
                <coneGeometry args={[0.26, 0.46, 7]} />
                <meshStandardMaterial color="#3B9453" roughness={0.8} />
              </mesh>
            </>
          )}
          {tree.kind === 'round' && (
            <mesh position={[0, 0.56, 0]} castShadow>
              <dodecahedronGeometry args={[0.34, 0]} />
              <meshStandardMaterial color={eraId >= 3 ? '#3A8E5C' : '#57A64A'} roughness={0.8} />
            </mesh>
          )}
          {tree.kind === 'cypress' && (
            <mesh position={[0, 0.62, 0]} castShadow>
              <cylinderGeometry args={[0.1, 0.18, 0.72, 7]} />
              <meshStandardMaterial color="#2D6A4F" roughness={0.82} />
            </mesh>
          )}
        </group>
      ))}

      {/* Rochers décoratifs naturels */}
      {(
        [
          [-5.25, 0.12, -3.1, 0.32],
          [5.15, 0.1, -2.55, 0.26],
          [-4.95, 0.09, 2.95, 0.24],
        ] as [number, number, number, number][]
      ).map(([x, y, z, r], i) => (
        <mesh key={i} position={[x, y, z]} castShadow receiveShadow>
          <dodecahedronGeometry args={[r, 0]} />
          <meshStandardMaterial color="#94A3B8" roughness={0.92} />
        </mesh>
      ))}

      {/* === NUAGES DOUX === */}
      <CloudCluster position={[-4.6, 3.8, -5.8]} speed={0.22} color={cloudColor} scale={0.88} />
      <CloudCluster position={[5.2, 4.1, -4.6]} speed={0.18} color={cloudColor} scale={0.78} />
      <CloudCluster position={[-1.4, 4.3, -7.2]} speed={0.15} color={cloudColor} scale={0.68} />
    </group>
  );
}
