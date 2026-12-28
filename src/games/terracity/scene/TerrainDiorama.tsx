import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type * as THREE from 'three';
import type { EraDefinition, EraId } from '../types';

interface TerrainDioramaProps {
  era: EraDefinition;
}

interface TreeClusterSpec {
  position: [number, number, number];
  scale: number;
  variant: 0 | 1 | 2;
  minEra: EraId;
}

/** Arbres sculptés en grappes arrondies (3 nuances vert olive / prairie / émeraude — zéro cône !) */
const TREE_CLUSTERS: readonly TreeClusterSpec[] = [
  { position: [-6.1, 0, -5.2], scale: 1.05, variant: 0, minEra: 1 },
  { position: [-5.5, 0, -5.55], scale: 0.85, variant: 1, minEra: 1 },
  { position: [-6.0, 0, -0.9], scale: 0.96, variant: 2, minEra: 1 },
  { position: [5.95, 0, -4.9], scale: 1.02, variant: 0, minEra: 1 },
  { position: [5.9, 0, -0.8], scale: 0.92, variant: 1, minEra: 1 },
  { position: [-5.85, 0, 4.9], scale: 1.08, variant: 2, minEra: 1 },
  { position: [-5.4, 0, 5.45], scale: 0.84, variant: 0, minEra: 1 },
  { position: [5.75, 0, 4.9], scale: 0.95, variant: 1, minEra: 1 },
  { position: [-1.85, 0, -4.8], scale: 0.82, variant: 2, minEra: 1 },
  { position: [1.85, 0, -4.8], scale: 0.82, variant: 0, minEra: 1 },
  // Verdure de parc dès Ère 2
  { position: [-1.95, 0, 0.95], scale: 0.72, variant: 1, minEra: 2 },
  { position: [1.95, 0, 0.95], scale: 0.72, variant: 2, minEra: 2 },
  { position: [-5.55, 0, 0.5], scale: 0.78, variant: 0, minEra: 2 },
  { position: [5.55, 0, 0.6], scale: 0.78, variant: 1, minEra: 2 },
  // Allées arborées dès Ère 3
  { position: [-2.25, 0, 3.85], scale: 0.68, variant: 2, minEra: 3 },
  { position: [2.15, 0, 3.85], scale: 0.68, variant: 0, minEra: 3 },
];

const FOLIAGE_PALETTES = [
  ['#4A8F3A', '#62B043', '#7BC954'],
  ['#3D7F44', '#52A14E', '#6FB859'],
  ['#5A8E38', '#73AD44', '#8FC456'],
] as const;

function SculptedTree({
  position,
  scale,
  variant,
}: {
  position: [number, number, number];
  scale: number;
  variant: 0 | 1 | 2;
}) {
  const palette = FOLIAGE_PALETTES[variant];
  return (
    <group position={position} scale={scale}>
      {/* Tronc légèrement incliné façon stylisé */}
      <mesh position={[0, 0.28, 0]} rotation={[0.04, 0, -0.04]} castShadow>
        <cylinderGeometry args={[0.065, 0.1, 0.56, 7]} />
        <meshStandardMaterial color="#7D5538" roughness={0.92} />
      </mesh>
      {/* Grappes arrondies de feuillage en 3 nuances */}
      <mesh position={[0, 0.72, 0]} castShadow receiveShadow>
        <icosahedronGeometry args={[0.38, 1]} />
        <meshStandardMaterial color={palette[0]} roughness={0.82} />
      </mesh>
      <mesh position={[0.24, 0.62, 0.14]} castShadow>
        <dodecahedronGeometry args={[0.26, 1]} />
        <meshStandardMaterial color={palette[1]} roughness={0.8} />
      </mesh>
      <mesh position={[-0.22, 0.66, -0.1]} castShadow>
        <dodecahedronGeometry args={[0.27, 1]} />
        <meshStandardMaterial color={palette[1]} roughness={0.8} />
      </mesh>
      <mesh position={[0.02, 0.94, 0.08]} castShadow>
        <sphereGeometry args={[0.24, 10, 8]} />
        <meshStandardMaterial color={palette[2]} roughness={0.78} />
      </mesh>
      <mesh position={[-0.12, 0.58, 0.24]} castShadow>
        <sphereGeometry args={[0.2, 9, 7]} />
        <meshStandardMaterial color={palette[2]} roughness={0.8} />
      </mesh>
    </group>
  );
}

function FlowerBed({ position, colors }: { position: [number, number, number]; colors: [string, string, string] }) {
  return (
    <group position={position}>
      <mesh position={[0, 0.06, 0]} receiveShadow>
        <dodecahedronGeometry args={[0.22, 1]} />
        <meshStandardMaterial color="#58A845" roughness={0.86} />
      </mesh>
      <mesh position={[-0.08, 0.2, 0.08]}>
        <sphereGeometry args={[0.055, 7, 6]} />
        <meshStandardMaterial color={colors[0]} roughness={0.55} />
      </mesh>
      <mesh position={[0.08, 0.19, 0.02]}>
        <sphereGeometry args={[0.05, 7, 6]} />
        <meshStandardMaterial color={colors[1]} roughness={0.55} />
      </mesh>
      <mesh position={[0, 0.21, -0.09]}>
        <sphereGeometry args={[0.045, 7, 6]} />
        <meshStandardMaterial color={colors[2]} roughness={0.55} />
      </mesh>
    </group>
  );
}

function AnimatedWaterfallAndRiver({ era }: { era: EraDefinition }) {
  const ripplesRef = useRef<THREE.Group>(null);
  const foamRingsRef = useRef<THREE.Group>(null);
  const fallStripsRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (ripplesRef.current) {
      ripplesRef.current.children.forEach((child, idx) => {
        child.position.x = ((t * 1.1 + idx * 1.65) % 13.0) - 6.0;
      });
    }
    if (foamRingsRef.current) {
      foamRingsRef.current.children.forEach((child, idx) => {
        const phase = (t * 0.9 + idx * 0.33) % 1;
        child.scale.setScalar(0.55 + phase * 1.1);
        const mat = (child as THREE.Mesh).material as THREE.MeshBasicMaterial;
        mat.opacity = (1 - phase) * 0.68;
      });
    }
    if (fallStripsRef.current) {
      fallStripsRef.current.children.forEach((child, idx) => {
        const phase = (t * 2.2 + idx * 0.25) % 1;
        child.position.y = 1.6 - phase * 1.75;
      });
    }
  });

  return (
    <group>
      {/* Falaise rocheuse source de la cascade à l'ouest */}
      <group position={[-6.85, 0, 2.2]}>
        <mesh position={[-0.35, 1.05, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.45, 2.2, 2.65]} />
          <meshStandardMaterial color="#7E848E" roughness={0.92} />
        </mesh>
        <mesh position={[-0.25, 2.18, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.65, 0.3, 2.75]} />
          <meshStandardMaterial color={era.theme.groundHill} roughness={0.86} />
        </mesh>
        {/* Bassin supérieur */}
        <mesh position={[0.1, 2.25, 0]} receiveShadow>
          <boxGeometry args={[1.1, 0.14, 1.3]} />
          <meshStandardMaterial color={era.theme.waterColor} roughness={0.18} metalness={0.15} />
        </mesh>
        {/* Rideau d'eau principal */}
        <mesh position={[0.42, 0.95, 0]} rotation={[0, 0, -0.14]}>
          <boxGeometry args={[0.18, 2.25, 1.18]} />
          <meshStandardMaterial
            color="#35D7E6"
            transparent
            opacity={0.86}
            roughness={0.12}
            emissive="#1CC6D6"
            emissiveIntensity={0.22}
          />
        </mesh>
        {/* Stries d'écume qui chutent */}
        <group ref={fallStripsRef} position={[0.54, 0, 0]}>
          {[-0.36, -0.12, 0.14, 0.38].map((z, i) => (
            <mesh key={i} position={[0, 1.0, z]}>
              <boxGeometry args={[0.06, 0.42, 0.12]} />
              <meshBasicMaterial color="#FFFFFF" transparent opacity={0.82} />
            </mesh>
          ))}
        </group>
        {/* Rochers au pied de la cascade */}
        <mesh position={[0.55, 0.1, -0.82]} castShadow>
          <dodecahedronGeometry args={[0.38, 1]} />
          <meshStandardMaterial color="#8E96A3" roughness={0.9} />
        </mesh>
        <mesh position={[0.58, 0.08, 0.86]} castShadow>
          <dodecahedronGeometry args={[0.34, 1]} />
          <meshStandardMaterial color="#8E96A3" roughness={0.9} />
        </mesh>
      </group>

      {/* Lit profond */}
      <mesh position={[0, -0.32, 2.25]} receiveShadow>
        <boxGeometry args={[13.6, 0.16, 2.1]} />
        <meshStandardMaterial color={era.theme.waterDeep} roughness={0.8} />
      </mesh>
      {/* Berges terre/sable chaud */}
      <mesh position={[0, -0.1, 1.24]} receiveShadow>
        <boxGeometry args={[13.6, 0.24, 0.38]} />
        <meshStandardMaterial color="#DFC394" roughness={0.92} />
      </mesh>
      <mesh position={[0, -0.1, 3.26]} receiveShadow>
        <boxGeometry args={[13.6, 0.24, 0.38]} />
        <meshStandardMaterial color="#DFC394" roughness={0.92} />
      </mesh>
      {/* Eau turquoise semi-transparente */}
      <mesh position={[0, -0.14, 2.25]} receiveShadow>
        <boxGeometry args={[13.6, 0.14, 1.72]} />
        <meshStandardMaterial
          color={era.theme.waterColor}
          roughness={0.14}
          metalness={0.22}
          transparent
          opacity={0.84}
        />
      </mesh>
      {/* Lignes d'écume blanche le long des berges */}
      <mesh position={[0, -0.055, 1.44]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[13.4, 0.09]} />
        <meshBasicMaterial color="#FFFFFF" transparent opacity={0.55} />
      </mesh>
      <mesh position={[0, -0.055, 3.06]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[13.4, 0.09]} />
        <meshBasicMaterial color="#FFFFFF" transparent opacity={0.55} />
      </mesh>

      {/* Cercles / remous animés au pied de la cascade */}
      <group ref={foamRingsRef} position={[-6.0, -0.04, 2.22]}>
        {[0, 1, 2].map((i) => (
          <mesh key={i} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.35, 0.48, 22]} />
            <meshBasicMaterial color="#FFFFFF" transparent opacity={0.65} />
          </mesh>
        ))}
      </group>

      {/* Reflets mobiles sur le courant */}
      <group ref={ripplesRef}>
        {Array.from({ length: 9 }).map((_, i) => (
          <mesh
            key={i}
            position={[-5 + i * 1.4, -0.048, 2.25 + (i % 2 === 0 ? -0.3 : 0.28)]}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <planeGeometry args={[0.82, 0.085]} />
            <meshBasicMaterial color="#E6FCFF" transparent opacity={0.58} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function CloudPuff({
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
      ref.current.position.x = startX + Math.sin(state.clock.elapsedTime * speed) * 1.5;
      ref.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * speed * 1.4) * 0.14;
    }
  });

  return (
    <group ref={ref} position={position} scale={scale}>
      <mesh>
        <sphereGeometry args={[0.62, 12, 10]} />
        <meshStandardMaterial color={color} roughness={1} transparent opacity={0.9} />
      </mesh>
      <mesh position={[0.52, -0.06, 0.08]}>
        <sphereGeometry args={[0.45, 10, 8]} />
        <meshStandardMaterial color={color} roughness={1} transparent opacity={0.86} />
      </mesh>
      <mesh position={[-0.48, -0.1, -0.04]}>
        <sphereGeometry args={[0.42, 10, 8]} />
        <meshStandardMaterial color={color} roughness={1} transparent opacity={0.86} />
      </mesh>
    </group>
  );
}

function EraCapitalMonument() {
  const crystalRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    if (crystalRef.current) {
      crystalRef.current.rotation.y += delta * 1.05;
      crystalRef.current.position.y = 1.65 + Math.sin(state.clock.elapsedTime * 2) * 0.1;
    }
    if (ringRef.current) ringRef.current.rotation.z += delta * 0.5;
  });

  return (
    <group position={[-2.05, 0, -2.05]}>
      <mesh position={[0, 0.06, 0]} receiveShadow>
        <cylinderGeometry args={[0.62, 0.72, 0.12, 14]} />
        <meshStandardMaterial color="#F8FAFC" roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.75, 0]} castShadow>
        <cylinderGeometry args={[0.12, 0.22, 1.25, 4]} />
        <meshStandardMaterial color="#FFFDF9" metalness={0.3} roughness={0.25} />
      </mesh>
      <mesh ref={crystalRef} position={[0, 1.65, 0]}>
        <octahedronGeometry args={[0.24, 0]} />
        <meshStandardMaterial color="#C4B5FD" emissive="#8B5CF6" emissiveIntensity={1.55} />
      </mesh>
      <mesh ref={ringRef} position={[0, 1.65, 0]} rotation={[Math.PI / 3, 0, 0]}>
        <torusGeometry args={[0.38, 0.03, 8, 24]} />
        <meshStandardMaterial color="#FDE68A" emissive="#F59E0B" emissiveIntensity={1.15} />
      </mesh>
    </group>
  );
}

const LAMP_POSITIONS: readonly [number, number, number][] = [
  [-2.0, 0, 0.8],
  [2.0, 0, 0.8],
  [-0.85, 0, 1.15],
  [0.85, 0, 1.15],
  [-0.85, 0, 3.35],
  [0.85, 0, 3.35],
];

/**
 * Diorama terrestre organique *Stylized Lush 3D* :
 * - Multi-strates chaleureuses (roche + terre ocre + herbe vibrante)
 * - Cascade en amont & rivière turquoise avec écume et remous
 * - Arbres sculptés en grappes arrondies (3 nuances vert, 0 cône)
 * - Rochers, troncs au sol & massifs de fleurs colorées
 * - Évolution visible sur les 4 Ères (chemins -> pavés -> asphalte & lampadaires -> monument & arche)
 */
export function TerrainDiorama({ era }: TerrainDioramaProps) {
  const { id: eraId, theme } = era;

  const visibleTrees = useMemo(
    () => TREE_CLUSTERS.filter((t) => t.minEra <= eraId),
    [eraId]
  );

  const cloudColor =
    eraId === 1 ? '#FFFFFF' : eraId === 2 ? '#FFF5E1' : eraId === 3 ? '#F4D4C5' : '#E6F2FF';

  return (
    <group>
      {/* === SOCLE ORGANIQUE MULTI-COUCHES === */}
      <mesh position={[0, -1.5, 0]} receiveShadow>
        <boxGeometry args={[12.8, 1.4, 12.2]} />
        <meshStandardMaterial color="#676C75" roughness={0.95} />
      </mesh>
      <mesh position={[0, -0.62, 0]} receiveShadow>
        <boxGeometry args={[13.3, 0.72, 12.7]} />
        <meshStandardMaterial color="#A8744B" roughness={0.92} />
      </mesh>

      {/* Plateau nord principal */}
      <mesh position={[0, -0.14, -2.55]} receiveShadow>
        <boxGeometry args={[13.6, 0.28, 7.65]} />
        <meshStandardMaterial color={theme.groundColor} roughness={0.86} />
      </mesh>
      {/* Butte douce arrière-plan nord */}
      <mesh position={[-5.1, 0.14, -5.55]} receiveShadow castShadow>
        <boxGeometry args={[3.2, 0.36, 1.4]} />
        <meshStandardMaterial color={theme.groundHill} roughness={0.88} />
      </mesh>
      <mesh position={[5.1, 0.12, -5.55]} receiveShadow castShadow>
        <boxGeometry args={[3.2, 0.32, 1.4]} />
        <meshStandardMaterial color={theme.groundHill} roughness={0.88} />
      </mesh>

      {/* Plateau sud */}
      <mesh position={[0, -0.14, 4.9]} receiveShadow>
        <boxGeometry args={[13.6, 0.28, 3.35]} />
        <meshStandardMaterial color={theme.groundAccent} roughness={0.86} />
      </mesh>

      {/* Rivière turquoise animée + cascade */}
      <AnimatedWaterfallAndRiver era={era} />

      {/* === RÉSEAU ROUTIER ÉVOLUTIF === */}
      <mesh position={[0, 0.008, 0.84]} receiveShadow>
        <boxGeometry args={[10.4, 0.024, eraId >= 3 ? 0.82 : 0.62]} />
        <meshStandardMaterial color={theme.roadColor} roughness={eraId >= 3 ? 0.7 : 0.94} />
      </mesh>
      <mesh position={[0, 0.008, -2.1]} receiveShadow>
        <boxGeometry args={[eraId >= 3 ? 0.74 : 0.54, 0.024, 5.2]} />
        <meshStandardMaterial color={theme.roadColor} roughness={eraId >= 3 ? 0.7 : 0.94} />
      </mesh>
      <mesh position={[0, 0.008, 3.7]} receiveShadow>
        <boxGeometry args={[8.4, 0.024, eraId >= 3 ? 0.64 : 0.48]} />
        <meshStandardMaterial color={theme.roadColor} roughness={eraId >= 3 ? 0.7 : 0.94} />
      </mesh>
      {/* Marquages routiers dès l'Ère 3 */}
      {eraId >= 3 &&
        [-4.0, -2.8, -1.6, 1.6, 2.8, 4.0].map((x) => (
          <mesh key={x} position={[x, 0.022, 0.84]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.56, 0.06]} />
            <meshBasicMaterial color={eraId === 4 ? '#38BDF8' : '#F1F5F9'} transparent opacity={0.82} />
          </mesh>
        ))}

      {/* === PONT SUR LA RIVIÈRE === */}
      <group position={[0, 0.02, 2.25]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[1.25, 0.16, 2.15]} />
          <meshStandardMaterial
            color={eraId === 1 ? '#B07B4B' : eraId === 2 ? '#C4BEB2' : eraId === 3 ? '#475569' : '#F1F5F9'}
            roughness={eraId === 4 ? 0.35 : 0.82}
          />
        </mesh>
        <mesh position={[-0.58, 0.2, 0]} castShadow>
          <boxGeometry args={[0.09, 0.28, 2.15]} />
          <meshStandardMaterial color={eraId === 1 ? '#7B5436' : eraId === 4 ? '#FBBF24' : '#94A3B8'} />
        </mesh>
        <mesh position={[0.58, 0.2, 0]} castShadow>
          <boxGeometry args={[0.09, 0.28, 2.15]} />
          <meshStandardMaterial color={eraId === 1 ? '#7B5436' : eraId === 4 ? '#FBBF24' : '#94A3B8'} />
        </mesh>
        {eraId === 4 && (
          <mesh position={[0, 0.82, 0]} rotation={[0, Math.PI / 2, 0]}>
            <torusGeometry args={[0.92, 0.045, 8, 24, Math.PI]} />
            <meshStandardMaterial color="#E0F2FE" emissive="#38BDF8" emissiveIntensity={0.85} />
          </mesh>
        )}
      </group>

      {/* === LAMPADAIRES (Ère 3 & 4) === */}
      {eraId >= 3 &&
        LAMP_POSITIONS.map((pos, idx) => (
          <group key={idx} position={pos}>
            <mesh position={[0, 0.36, 0]} castShadow>
              <cylinderGeometry args={[0.025, 0.036, 0.72, 6]} />
              <meshStandardMaterial color="#1E293B" metalness={0.6} />
            </mesh>
            <mesh position={[0, 0.74, 0]}>
              <sphereGeometry args={[0.08, 8, 8]} />
              <meshStandardMaterial
                color={eraId === 4 ? '#E0F2FE' : '#FEF3C7'}
                emissive={eraId === 4 ? '#38BDF8' : '#FBBF24'}
                emissiveIntensity={1.65}
              />
            </mesh>
          </group>
        ))}

      {/* === MONUMENT & ARCHE CAPITALE (Ère 4) === */}
      {eraId === 4 && (
        <>
          <EraCapitalMonument />
          <mesh position={[0, 0.1, -6.1]}>
            <torusGeometry args={[5.8, 0.095, 10, 42, Math.PI]} />
            <meshStandardMaterial color="#E0F2FE" emissive="#8B5CF6" emissiveIntensity={0.85} transparent opacity={0.78} />
          </mesh>
        </>
      )}

      {/* === ARBRES EN GRAPPES ARRONDIES === */}
      {visibleTrees.map((t, i) => (
        <SculptedTree key={i} position={t.position} scale={t.scale} variant={t.variant} />
      ))}

      {/* === MASSIFS DE FLEURS COLORÉES === */}
      <FlowerBed position={[-2.05, 0, 0.1]} colors={['#FB7185', '#FDE047', '#FFFFFF']} />
      <FlowerBed position={[2.05, 0, 0.1]} colors={['#F59E0B', '#F472B6', '#FDE047']} />
      <FlowerBed position={[-5.15, 0, 3.65]} colors={['#FFFFFF', '#FDE047', '#FB923C']} />
      <FlowerBed position={[5.35, 0, 3.7]} colors={['#38BDF8', '#FFFFFF', '#F472B6']} />

      {/* === ROCHERS & TRONCS AU SOL === */}
      {(
        [
          [-6.1, 0.16, -2.9, 0.36],
          [6.1, 0.14, -2.1, 0.32],
          [-5.95, 0.14, 3.8, 0.28],
          [5.95, 0.14, 3.85, 0.28],
        ] as [number, number, number, number][]
      ).map(([x, y, z, r], i) => (
        <mesh key={i} position={[x, y, z]} castShadow receiveShadow>
          <dodecahedronGeometry args={[r, 1]} />
          <meshStandardMaterial color="#94A3B8" roughness={0.9} />
        </mesh>
      ))}
      <mesh position={[-5.45, 0.08, -3.5]} rotation={[0, 0.65, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.075, 0.085, 0.72, 7]} />
        <meshStandardMaterial color="#7C5332" roughness={0.92} />
      </mesh>

      {/* === NUAGES LUMINEUX === */}
      <CloudPuff position={[-5.4, 4.4, -7.2]} speed={0.18} color={cloudColor} scale={0.95} />
      <CloudPuff position={[5.6, 4.7, -6.2]} speed={0.16} color={cloudColor} scale={0.85} />
    </group>
  );
}
