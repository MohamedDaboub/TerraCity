import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type * as THREE from 'three';
import type { BuildingId, VisualTier } from '../../types';

interface ProceduralBuildingProps {
  id: BuildingId;
  tier: VisualTier;
  accentHex: string;
  eraEmissive: number;
  defenseBonusActive: boolean;
}

/**
 * Palette architecturale commune pour la maquette 3D.
 * Les fenêtres réagissent à `eraEmissive` pour illuminer la ville dès l'Ère 3.
 */
function EmptyPlot({ accentHex }: { accentHex: string }) {
  return (
    <group>
      {/* Dalle de terrain préparée */}
      <mesh position={[0, 0.03, 0]} receiveShadow>
        <boxGeometry args={[1.9, 0.06, 1.75]} />
        <meshStandardMaterial color="#C8B08A" roughness={0.95} />
      </mesh>
      {/* Bordure en bois de chantier */}
      <mesh position={[0, 0.065, -0.82]} castShadow>
        <boxGeometry args={[1.88, 0.07, 0.06]} />
        <meshStandardMaterial color="#9A6B44" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.065, 0.82]} castShadow>
        <boxGeometry args={[1.88, 0.07, 0.06]} />
        <meshStandardMaterial color="#9A6B44" roughness={0.9} />
      </mesh>
      {/* Piquets d'angle */}
      {(
        [
          [-0.86, 0.14, -0.78],
          [0.86, 0.14, -0.78],
          [-0.86, 0.14, 0.78],
          [0.86, 0.14, 0.78],
        ] as [number, number, number][]
      ).map((pos, idx) => (
        <mesh key={idx} position={pos} castShadow>
          <boxGeometry args={[0.07, 0.24, 0.07]} />
          <meshStandardMaterial color="#785032" roughness={0.9} />
        </mesh>
      ))}
      {/* Pancarte de chantier */}
      <group position={[0, 0, 0.25]} rotation={[0, 0.2, 0]}>
        <mesh position={[-0.22, 0.28, 0]} castShadow>
          <cylinderGeometry args={[0.03, 0.035, 0.56, 6]} />
          <meshStandardMaterial color="#6D4C34" roughness={0.9} />
        </mesh>
        <mesh position={[0.22, 0.28, 0]} castShadow>
          <cylinderGeometry args={[0.03, 0.035, 0.56, 6]} />
          <meshStandardMaterial color="#6D4C34" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.48, 0]} castShadow>
          <boxGeometry args={[0.78, 0.42, 0.07]} />
          <meshStandardMaterial color="#F8FAFC" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.62, 0.038]}>
          <boxGeometry args={[0.74, 0.11, 0.015]} />
          <meshStandardMaterial color={accentHex} roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.44, 0.038]}>
          <boxGeometry args={[0.48, 0.08, 0.015]} />
          <meshStandardMaterial color="#334155" roughness={0.6} />
        </mesh>
      </group>
      {/* Petit tas de planches */}
      <mesh position={[-0.55, 0.09, -0.3]} rotation={[0, 0.3, 0]} castShadow>
        <boxGeometry args={[0.45, 0.07, 0.22]} />
        <meshStandardMaterial color="#D4A373" roughness={0.85} />
      </mesh>
    </group>
  );
}

function FoundationPad({ color = '#CBD5E1', width = 2.0, depth = 1.85 }: { color?: string; width?: number; depth?: number }) {
  return (
    <mesh position={[0, 0.05, 0]} receiveShadow castShadow>
      <boxGeometry args={[width, 0.1, depth]} />
      <meshStandardMaterial color={color} roughness={0.82} />
    </mesh>
  );
}

function ResidentialModel({ tier, eraEmissive }: { tier: Exclude<VisualTier, 0>; eraEmissive: number }) {
  const glow = 0.25 + eraEmissive * 1.1;

  if (tier === 1) {
    return (
      <group>
        <FoundationPad color="#D9E2D1" width={2.1} depth={1.9} />
        {/* Maison principale */}
        <group position={[-0.38, 0.1, -0.15]}>
          <mesh position={[0, 0.32, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.85, 0.64, 0.78]} />
            <meshStandardMaterial color="#F7EFE1" roughness={0.75} />
          </mesh>
          <mesh position={[0, 0.84, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
            <coneGeometry args={[0.72, 0.48, 4]} />
            <meshStandardMaterial color="#C86446" roughness={0.7} />
          </mesh>
          <mesh position={[0.16, 0.38, 0.4]}>
            <boxGeometry args={[0.18, 0.22, 0.03]} />
            <meshStandardMaterial color="#FDE68A" emissive="#FBBF24" emissiveIntensity={glow} />
          </mesh>
          <mesh position={[-0.2, 0.22, 0.4]}>
            <boxGeometry args={[0.18, 0.34, 0.03]} />
            <meshStandardMaterial color="#6D4C3D" roughness={0.8} />
          </mesh>
        </group>
        {/* Seconde petite maison */}
        <group position={[0.52, 0.1, 0.24]} rotation={[0, -0.18, 0]}>
          <mesh position={[0, 0.26, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.68, 0.52, 0.66]} />
            <meshStandardMaterial color="#E6F2F7" roughness={0.75} />
          </mesh>
          <mesh position={[0, 0.68, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
            <coneGeometry args={[0.58, 0.38, 4]} />
            <meshStandardMaterial color="#4C7EA8" roughness={0.68} />
          </mesh>
          <mesh position={[0, 0.28, 0.34]}>
            <boxGeometry args={[0.18, 0.18, 0.03]} />
            <meshStandardMaterial color="#FDE68A" emissive="#FBBF24" emissiveIntensity={glow} />
          </mesh>
        </group>
        {/* Petit arbre de cour */}
        <group position={[0.52, 0.1, -0.52]}>
          <mesh position={[0, 0.18, 0]} castShadow>
            <cylinderGeometry args={[0.045, 0.06, 0.36, 6]} />
            <meshStandardMaterial color="#6B4F3B" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.46, 0]} castShadow>
            <dodecahedronGeometry args={[0.25, 0]} />
            <meshStandardMaterial color="#4E9A47" roughness={0.8} />
          </mesh>
        </group>
      </group>
    );
  }

  if (tier === 2) {
    return (
      <group>
        <FoundationPad color="#CBD5E1" width={2.15} depth={1.95} />
        {/* Immeuble 1 */}
        <group position={[-0.45, 0.1, -0.18]}>
          <mesh position={[0, 0.72, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.82, 1.44, 0.78]} />
            <meshStandardMaterial color="#F4EAE0" roughness={0.65} />
          </mesh>
          <mesh position={[0, 1.48, 0]} castShadow>
            <boxGeometry args={[0.88, 0.09, 0.84]} />
            <meshStandardMaterial color="#0EA5E9" roughness={0.4} />
          </mesh>
          {[0.4, 0.78, 1.15].map((y) => (
            <mesh key={y} position={[0, y, 0.4]}>
              <boxGeometry args={[0.6, 0.18, 0.03]} />
              <meshStandardMaterial color="#BAE6FD" emissive="#FCD34D" emissiveIntensity={glow * 0.75} />
            </mesh>
          ))}
          <mesh position={[0, 1.56, 0]} castShadow>
            <boxGeometry args={[0.52, 0.08, 0.5]} />
            <meshStandardMaterial color="#4EA854" roughness={0.8} />
          </mesh>
        </group>
        {/* Immeuble 2 */}
        <group position={[0.48, 0.1, 0.16]}>
          <mesh position={[0, 0.55, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.76, 1.1, 0.76]} />
            <meshStandardMaterial color="#E2EDF7" roughness={0.62} />
          </mesh>
          <mesh position={[0, 1.14, 0]} castShadow>
            <boxGeometry args={[0.82, 0.08, 0.82]} />
            <meshStandardMaterial color="#D97757" roughness={0.55} />
          </mesh>
          {[0.34, 0.72].map((y) => (
            <mesh key={y} position={[0, y, 0.39]}>
              <boxGeometry args={[0.52, 0.18, 0.03]} />
              <meshStandardMaterial color="#FEF08A" emissive="#F59E0B" emissiveIntensity={glow * 0.75} />
            </mesh>
          ))}
        </group>
        {/* Haies / jardin */}
        <mesh position={[0.46, 0.22, -0.56]} castShadow>
          <boxGeometry args={[0.65, 0.24, 0.28]} />
          <meshStandardMaterial color="#3F8E4B" roughness={0.8} />
        </mesh>
      </group>
    );
  }

  // Tier 3 : Tours résidentielles éco-modernes
  return (
    <group>
      <FoundationPad color="#B8C7D9" width={2.2} depth={2.0} />
      {/* Tour ouest élancée */}
      <group position={[-0.44, 0.1, -0.14]}>
        <mesh position={[0, 1.15, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.84, 2.3, 0.8]} />
          <meshStandardMaterial color="#E0F2FE" metalness={0.28} roughness={0.3} />
        </mesh>
        {[0.55, 1.05, 1.55, 2.0].map((y) => (
          <mesh key={y} position={[0, y, 0]}>
            <boxGeometry args={[0.9, 0.07, 0.86]} />
            <meshStandardMaterial color="#10B981" roughness={0.65} />
          </mesh>
        ))}
        <mesh position={[0, 1.15, 0.41]}>
          <boxGeometry args={[0.56, 1.85, 0.03]} />
          <meshStandardMaterial color="#7DD3FC" emissive="#38BDF8" emissiveIntensity={0.45 + eraEmissive * 0.9} />
        </mesh>
        <mesh position={[0, 2.36, 0]} castShadow>
          <cylinderGeometry args={[0.28, 0.36, 0.16, 8]} />
          <meshStandardMaterial color="#0EA5E9" emissive="#38BDF8" emissiveIntensity={0.6} />
        </mesh>
      </group>
      {/* Tour est en gradins */}
      <group position={[0.48, 0.1, 0.2]}>
        <mesh position={[0, 0.78, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.76, 1.56, 0.74]} />
          <meshStandardMaterial color="#F1F5F9" metalness={0.2} roughness={0.35} />
        </mesh>
        <mesh position={[0, 1.72, -0.05]} castShadow>
          <boxGeometry args={[0.56, 0.38, 0.56]} />
          <meshStandardMaterial color="#DBEAFE" metalness={0.3} roughness={0.28} />
        </mesh>
        <mesh position={[0, 0.9, 0.38]}>
          <boxGeometry args={[0.48, 1.15, 0.03]} />
          <meshStandardMaterial color="#BAE6FD" emissive="#FBBF24" emissiveIntensity={0.35 + eraEmissive * 0.85} />
        </mesh>
      </group>
      {/* Terrasse jardin au pied */}
      <mesh position={[0.48, 0.2, -0.58]} castShadow>
        <boxGeometry args={[0.72, 0.18, 0.34]} />
        <meshStandardMaterial color="#22C55E" roughness={0.75} />
      </mesh>
    </group>
  );
}

function CommercialModel({ tier, eraEmissive }: { tier: Exclude<VisualTier, 0>; eraEmissive: number }) {
  const glow = 0.25 + eraEmissive * 1.1;

  if (tier === 1) {
    return (
      <group>
        <FoundationPad color="#E2D9CC" width={2.1} depth={1.9} />
        <group position={[0, 0.1, 0]}>
          <mesh position={[0, 0.42, -0.08]} castShadow receiveShadow>
            <boxGeometry args={[1.42, 0.84, 1.05]} />
            <meshStandardMaterial color="#FEF3C7" roughness={0.7} />
          </mesh>
          <mesh position={[0, 0.9, -0.08]} castShadow>
            <boxGeometry args={[1.52, 0.14, 1.16]} />
            <meshStandardMaterial color="#D97706" roughness={0.5} />
          </mesh>
          {/* Auvent rayé marché */}
          <mesh position={[0, 0.42, 0.58]} rotation={[0.32, 0, 0]} castShadow>
            <boxGeometry args={[1.3, 0.08, 0.36]} />
            <meshStandardMaterial color="#F59E0B" roughness={0.5} />
          </mesh>
          {/* Vitrines */}
          <mesh position={[-0.36, 0.24, 0.46]}>
            <boxGeometry args={[0.38, 0.32, 0.03]} />
            <meshStandardMaterial color="#FDE68A" emissive="#F59E0B" emissiveIntensity={glow} />
          </mesh>
          <mesh position={[0.36, 0.24, 0.46]}>
            <boxGeometry args={[0.38, 0.32, 0.03]} />
            <meshStandardMaterial color="#FDE68A" emissive="#F59E0B" emissiveIntensity={glow} />
          </mesh>
          {/* Enseigne pièce dorée */}
          <mesh position={[0, 1.12, 0.36]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.2, 0.2, 0.06, 16]} />
            <meshStandardMaterial color="#FBBF24" metalness={0.65} roughness={0.25} />
          </mesh>
        </group>
      </group>
    );
  }

  if (tier === 2) {
    return (
      <group>
        <FoundationPad color="#CBD5E1" width={2.15} depth={1.95} />
        {/* Banque néoclassique + aile vitrée */}
        <group position={[-0.22, 0.1, -0.05]}>
          <mesh position={[0, 0.68, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.15, 1.36, 1.05]} />
            <meshStandardMaterial color="#F8FAFC" roughness={0.55} />
          </mesh>
          {/* Colonnes façade */}
          {[-0.4, -0.13, 0.13, 0.4].map((x) => (
            <mesh key={x} position={[x, 0.48, 0.56]} castShadow>
              <cylinderGeometry args={[0.055, 0.065, 0.96, 8]} />
              <meshStandardMaterial color="#E2E8F0" roughness={0.5} />
            </mesh>
          ))}
          <mesh position={[0, 1.44, 0.06]} castShadow>
            <boxGeometry args={[1.28, 0.18, 1.18]} />
            <meshStandardMaterial color="#D97706" metalness={0.35} roughness={0.35} />
          </mesh>
          <mesh position={[0, 1.68, 0]} castShadow>
            <sphereGeometry args={[0.38, 12, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color="#F59E0B" metalness={0.6} roughness={0.25} />
          </mesh>
        </group>
        <mesh position={[0.62, 0.52, 0.12]} castShadow receiveShadow>
          <boxGeometry args={[0.62, 1.04, 0.92]} />
          <meshStandardMaterial color="#38BDF8" metalness={0.55} roughness={0.2} emissive="#0EA5E9" emissiveIntensity={glow * 0.35} />
        </mesh>
      </group>
    );
  }

  // Tier 3 : Tour financière dorée
  return (
    <group>
      <FoundationPad color="#94A3B8" width={2.2} depth={2.0} />
      <group position={[0, 0.1, -0.04]}>
        {/* Podium */}
        <mesh position={[0, 0.28, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.76, 0.56, 1.38]} />
          <meshStandardMaterial color="#1E293B" metalness={0.45} roughness={0.3} />
        </mesh>
        {/* Gratte-ciel central */}
        <mesh position={[-0.12, 1.48, -0.05]} castShadow receiveShadow>
          <boxGeometry args={[0.92, 2.4, 0.9]} />
          <meshStandardMaterial color="#0F172A" metalness={0.65} roughness={0.2} />
        </mesh>
        {/* Bandes lumineuses or */}
        {[0.82, 1.35, 1.88, 2.42].map((y) => (
          <mesh key={y} position={[-0.12, y, -0.05]}>
            <boxGeometry args={[0.98, 0.08, 0.96]} />
            <meshStandardMaterial color="#FBBF24" emissive="#F59E0B" emissiveIntensity={0.65 + eraEmissive * 0.75} metalness={0.7} roughness={0.2} />
          </mesh>
        ))}
        {/* Aile secondaire */}
        <mesh position={[0.56, 0.95, 0.14]} castShadow>
          <boxGeometry args={[0.52, 1.65, 0.72]} />
          <meshStandardMaterial color="#F59E0B" metalness={0.5} roughness={0.25} emissive="#D97706" emissiveIntensity={0.25 + eraEmissive * 0.45} />
        </mesh>
        {/* Couronne sommet */}
        <mesh position={[-0.12, 2.86, -0.05]} castShadow>
          <cylinderGeometry args={[0.06, 0.26, 0.52, 6]} />
          <meshStandardMaterial color="#FDE68A" emissive="#FBBF24" emissiveIntensity={0.95} metalness={0.8} roughness={0.2} />
        </mesh>
      </group>
    </group>
  );
}

function DefenseModel({
  tier,
  eraEmissive,
  defenseBonusActive,
}: {
  tier: Exclude<VisualTier, 0>;
  eraEmissive: number;
  defenseBonusActive: boolean;
}) {
  const radarRef = useRef<THREE.Group>(null);
  const pulseRingRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    if (radarRef.current) {
      radarRef.current.rotation.y += delta * (tier === 3 ? 1.85 : 1.35);
    }
    if (pulseRingRef.current) {
      const s = 1 + Math.sin(state.clock.elapsedTime * 2.8) * 0.08;
      pulseRingRef.current.scale.set(s, s, 1);
    }
  });

  const shieldGlow = defenseBonusActive ? 1.35 : 0.35 + eraEmissive * 0.5;

  if (tier === 1) {
    return (
      <group>
        <FoundationPad color="#CBD5CE" width={2.05} depth={1.85} />
        <group position={[0, 0.1, 0]}>
          <mesh position={[0, 0.36, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.18, 0.72, 0.96]} />
            <meshStandardMaterial color="#475569" roughness={0.7} />
          </mesh>
          <mesh position={[0, 0.76, 0]} castShadow>
            <boxGeometry args={[1.28, 0.1, 1.06]} />
            <meshStandardMaterial color="#0F766E" roughness={0.5} />
          </mesh>
          {/* Bandeau sécurité */}
          <mesh position={[0, 0.56, 0.49]}>
            <boxGeometry args={[0.92, 0.12, 0.03]} />
            <meshStandardMaterial color="#10B981" emissive="#10B981" emissiveIntensity={shieldGlow} />
          </mesh>
          {/* Petite antenne */}
          <mesh position={[0.38, 1.08, -0.22]} castShadow>
            <cylinderGeometry args={[0.03, 0.04, 0.56, 6]} />
            <meshStandardMaterial color="#94A3B8" metalness={0.5} roughness={0.35} />
          </mesh>
        </group>
      </group>
    );
  }

  return (
    <group>
      <FoundationPad color="#94A3B8" width={2.12} depth={1.92} />
      <group position={[0, 0.1, 0]}>
        {/* Base hexagonale fortifiée */}
        <mesh position={[0, tier === 3 ? 0.52 : 0.42, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.88, 0.96, tier === 3 ? 1.04 : 0.84, 6]} />
          <meshStandardMaterial color={tier === 3 ? '#1E293B' : '#334155'} roughness={0.55} metalness={0.25} />
        </mesh>
        {/* Bandeau émeraude */}
        <mesh position={[0, tier === 3 ? 0.78 : 0.62, 0]}>
          <cylinderGeometry args={[0.92, 0.92, 0.12, 6]} />
          <meshStandardMaterial
            color="#10B981"
            emissive="#10B981"
            emissiveIntensity={shieldGlow}
            roughness={0.3}
          />
        </mesh>
        {/* Bloc supérieur + mât radar */}
        <mesh position={[0, tier === 3 ? 1.2 : 0.98, 0]} castShadow>
          <cylinderGeometry args={[0.52, 0.62, tier === 3 ? 0.44 : 0.34, 8]} />
          <meshStandardMaterial color="#475569" roughness={0.45} metalness={0.35} />
        </mesh>

        {/* Radar 3D rotatif actif dès le Niv. 5 ! */}
        <group position={[0, tier === 3 ? 1.72 : 1.42, 0]} ref={radarRef}>
          <mesh position={[0, -0.14, 0]} castShadow>
            <cylinderGeometry args={[0.07, 0.11, 0.36, 8]} />
            <meshStandardMaterial color="#CBD5E1" metalness={0.6} roughness={0.25} />
          </mesh>
          {/* Parabole inclinée */}
          <group position={[0, 0.08, 0]} rotation={[0.45, 0, 0]}>
            <mesh castShadow>
              <boxGeometry args={[tier === 3 ? 1.18 : 0.92, 0.14, 0.34]} />
              <meshStandardMaterial color="#E2E8F0" metalness={0.45} roughness={0.3} />
            </mesh>
            <mesh position={[0, 0.1, 0.12]}>
              <boxGeometry args={[tier === 3 ? 1.0 : 0.76, 0.05, 0.06]} />
              <meshStandardMaterial color="#34D399" emissive="#10B981" emissiveIntensity={1.2} />
            </mesh>
          </group>
          {/* Balise centrale */}
          <mesh position={[0, 0.24, 0]}>
            <sphereGeometry args={[0.09, 10, 10]} />
            <meshStandardMaterial color="#34D399" emissive="#10B981" emissiveIntensity={1.5} />
          </mesh>
        </group>

        {/* Dômes latéraux pour Niv. 10+ */}
        {tier === 3 && (
          <>
            <mesh position={[-0.68, 1.12, 0.42]} castShadow>
              <sphereGeometry args={[0.26, 12, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
              <meshStandardMaterial color="#F8FAFC" roughness={0.3} metalness={0.2} />
            </mesh>
            <mesh position={[0.68, 1.12, -0.42]} castShadow>
              <sphereGeometry args={[0.24, 12, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
              <meshStandardMaterial color="#F8FAFC" roughness={0.3} metalness={0.2} />
            </mesh>
          </>
        )}

        {/* Anneau de bouclier actif quand Défense >= 80 % */}
        {defenseBonusActive && (
          <mesh ref={pulseRingRef} position={[0, 0.12, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[1.05, 1.2, 28]} />
            <meshBasicMaterial color="#10B981" transparent opacity={0.55} />
          </mesh>
        )}
      </group>
    </group>
  );
}

function EnergyModel({ tier, eraEmissive }: { tier: Exclude<VisualTier, 0>; eraEmissive: number }) {
  const rotor1Ref = useRef<THREE.Group>(null);
  const rotor2Ref = useRef<THREE.Group>(null);
  const coilRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (rotor1Ref.current) rotor1Ref.current.rotation.z -= delta * 2.2;
    if (rotor2Ref.current) rotor2Ref.current.rotation.z -= delta * 1.8;
    if (coilRef.current) coilRef.current.rotation.y += delta * 1.2;
  });

  if (tier === 1) {
    return (
      <group>
        <FoundationPad color="#CBD5E1" width={2.1} depth={1.85} />
        <group position={[0, 0.1, 0]}>
          {/* Panneaux solaires */}
          {[-0.46, 0.18].map((x) => (
            <mesh key={x} position={[x, 0.24, 0.22]} rotation={[-0.45, 0, 0]} castShadow>
              <boxGeometry args={[0.52, 0.06, 0.72]} />
              <meshStandardMaterial color="#0284C7" metalness={0.55} roughness={0.25} emissive="#06B6D4" emissiveIntensity={0.25} />
            </mesh>
          ))}
          {/* Poste électrique */}
          <mesh position={[0.48, 0.34, -0.35]} castShadow receiveShadow>
            <boxGeometry args={[0.62, 0.68, 0.56]} />
            <meshStandardMaterial color="#E2E8F0" roughness={0.6} />
          </mesh>
          <mesh position={[0.48, 0.72, -0.35]}>
            <boxGeometry args={[0.66, 0.09, 0.6]} />
            <meshStandardMaterial color="#06B6D4" roughness={0.4} />
          </mesh>
        </group>
      </group>
    );
  }

  return (
    <group>
      <FoundationPad color="#9FB3C8" width={2.2} depth={1.9} />
      <group position={[0, 0.1, 0]}>
        {/* Salle des turbines */}
        <mesh position={[-0.35, 0.42, 0.1]} castShadow receiveShadow>
          <boxGeometry args={[1.05, 0.84, 0.92]} />
          <meshStandardMaterial color="#F1F5F9" roughness={0.5} />
        </mesh>
        <mesh position={[-0.35, 0.88, 0.1]}>
          <boxGeometry args={[1.1, 0.1, 0.98]} />
          <meshStandardMaterial color="#06B6D4" emissive="#06B6D4" emissiveIntensity={0.35 + eraEmissive * 0.5} />
        </mesh>
        {/* Éolienne 1 */}
        <group position={[0.58, 0, -0.2]}>
          <mesh position={[0, 0.78, 0]} castShadow>
            <cylinderGeometry args={[0.055, 0.095, 1.56, 8]} />
            <meshStandardMaterial color="#F8FAFC" roughness={0.4} />
          </mesh>
          <group position={[0, 1.52, 0.08]} ref={rotor1Ref}>
            {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((angle, i) => (
              <mesh key={i} rotation={[0, 0, angle]} position={[0, 0, 0]}>
                <boxGeometry args={[0.09, 0.9, 0.03]} />
                <meshStandardMaterial color="#E0F2FE" roughness={0.35} />
              </mesh>
            ))}
          </group>
        </group>
        {/* Seconde éolienne ou réacteur fusion */}
        {tier === 2 ? (
          <group position={[0.18, 0, -0.55]}>
            <mesh position={[0, 0.62, 0]} castShadow>
              <cylinderGeometry args={[0.045, 0.08, 1.24, 8]} />
              <meshStandardMaterial color="#F8FAFC" roughness={0.4} />
            </mesh>
            <group position={[0, 1.22, 0.07]} ref={rotor2Ref}>
              {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((angle, i) => (
                <mesh key={i} rotation={[0, 0, angle]}>
                  <boxGeometry args={[0.07, 0.7, 0.025]} />
                  <meshStandardMaterial color="#BAE6FD" roughness={0.35} />
                </mesh>
              ))}
            </group>
          </group>
        ) : (
          <group position={[-0.35, 1.25, 0.1]}>
            <mesh castShadow>
              <sphereGeometry args={[0.38, 14, 12]} />
              <meshStandardMaterial
                color="#67E8F9"
                emissive="#06B6D4"
                emissiveIntensity={1.25}
                transparent
                opacity={0.9}
              />
            </mesh>
            <mesh ref={coilRef} rotation={[Math.PI / 2, 0.25, 0]}>
              <torusGeometry args={[0.56, 0.055, 8, 24]} />
              <meshStandardMaterial color="#E0F2FE" metalness={0.7} roughness={0.2} emissive="#22D3EE" emissiveIntensity={0.65} />
            </mesh>
          </group>
        )}
      </group>
    </group>
  );
}

function ResearchModel({ tier, eraEmissive }: { tier: Exclude<VisualTier, 0>; eraEmissive: number }) {
  const orbRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    if (orbRef.current) {
      orbRef.current.rotation.y += delta * 1.1;
      orbRef.current.position.y = 1.65 + Math.sin(state.clock.elapsedTime * 2.2) * 0.08;
    }
    if (ringRef.current) {
      ringRef.current.rotation.x += delta * 0.8;
      ringRef.current.rotation.z += delta * 0.55;
    }
  });

  if (tier === 1) {
    return (
      <group>
        <FoundationPad color="#DCE0EC" width={2.05} depth={1.85} />
        <group position={[0, 0.1, 0]}>
          <mesh position={[-0.22, 0.34, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.0, 0.68, 0.9]} />
            <meshStandardMaterial color="#F8FAFC" roughness={0.55} />
          </mesh>
          <mesh position={[-0.22, 0.72, 0]} castShadow>
            <boxGeometry args={[1.08, 0.1, 0.98]} />
            <meshStandardMaterial color="#8B5CF6" roughness={0.4} />
          </mesh>
          {/* Petit dôme serre/labo */}
          <mesh position={[0.45, 0.32, 0.08]} castShadow>
            <sphereGeometry args={[0.36, 12, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color="#DDD6FE" emissive="#8B5CF6" emissiveIntensity={0.25 + eraEmissive * 0.5} />
          </mesh>
        </group>
      </group>
    );
  }

  return (
    <group>
      <FoundationPad color="#CBD5E1" width={2.12} depth={1.92} />
      <group position={[0, 0.1, 0]}>
        {/* Ailes blanches modernes */}
        <mesh position={[0, 0.44, 0.05]} castShadow receiveShadow>
          <boxGeometry args={[1.56, 0.88, 0.78]} />
          <meshStandardMaterial color="#F8FAFC" roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.92, 0.05]}>
          <boxGeometry args={[1.62, 0.09, 0.84]} />
          <meshStandardMaterial color="#7C3AED" emissive="#8B5CF6" emissiveIntensity={0.45 + eraEmissive * 0.55} />
        </mesh>
        {/* Observatoire / flèche quantique */}
        <mesh position={[0, tier === 3 ? 1.05 : 1.15, -0.05]} castShadow>
          <cylinderGeometry args={[0.44, 0.54, tier === 3 ? 0.52 : 0.48, 12]} />
          <meshStandardMaterial color="#E2E8F0" roughness={0.35} />
        </mesh>
        {tier === 2 ? (
          <mesh position={[0, 1.4, -0.05]} castShadow>
            <sphereGeometry args={[0.46, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color="#A78BFA" metalness={0.35} roughness={0.25} emissive="#7C3AED" emissiveIntensity={0.35} />
          </mesh>
        ) : (
          <>
            <mesh ref={orbRef} position={[0, 1.65, -0.05]}>
              <octahedronGeometry args={[0.26, 0]} />
              <meshStandardMaterial color="#C4B5FD" emissive="#8B5CF6" emissiveIntensity={1.45} metalness={0.5} roughness={0.15} />
            </mesh>
            <mesh ref={ringRef} position={[0, 1.65, -0.05]}>
              <torusGeometry args={[0.48, 0.04, 8, 24]} />
              <meshStandardMaterial color="#A78BFA" emissive="#A78BFA" emissiveIntensity={0.95} />
            </mesh>
          </>
        )}
      </group>
    </group>
  );
}

function CityHallModel({ tier, eraEmissive }: { tier: Exclude<VisualTier, 0>; eraEmissive: number }) {
  const flagRef = useRef<THREE.Mesh>(null);
  const beaconRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (flagRef.current) {
      flagRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 3.1) * 0.22;
    }
    if (beaconRef.current) {
      beaconRef.current.rotation.y = state.clock.elapsedTime * 0.9;
    }
  });

  if (tier === 1) {
    return (
      <group>
        <FoundationPad color="#E2DDD3" width={2.25} depth={2.05} />
        <group position={[0, 0.1, 0]}>
          {/* Parvis */}
          <mesh position={[0, 0.06, 0.56]} receiveShadow>
            <boxGeometry args={[1.1, 0.12, 0.42]} />
            <meshStandardMaterial color="#CBD5E1" roughness={0.8} />
          </mesh>
          {/* Corps principal mairie */}
          <mesh position={[0, 0.46, -0.06]} castShadow receiveShadow>
            <boxGeometry args={[1.45, 0.92, 1.0]} />
            <meshStandardMaterial color="#FAF3E6" roughness={0.7} />
          </mesh>
          {/* Toit en ardoise */}
          <mesh position={[0, 1.08, -0.06]} rotation={[0, Math.PI / 4, 0]} castShadow>
            <coneGeometry args={[1.08, 0.46, 4]} />
            <meshStandardMaterial color="#334155" roughness={0.62} />
          </mesh>
          {/* Horloge */}
          <mesh position={[0, 0.72, 0.46]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.14, 0.14, 0.04, 14]} />
            <meshStandardMaterial color="#FEF3C7" emissive="#F59E0B" emissiveIntensity={0.3 + eraEmissive * 0.7} />
          </mesh>
          {/* Mât & drapeau */}
          <mesh position={[0, 1.48, -0.06]} castShadow>
            <cylinderGeometry args={[0.025, 0.025, 0.52, 6]} />
            <meshStandardMaterial color="#E2E8F0" metalness={0.5} />
          </mesh>
          <mesh ref={flagRef} position={[0.16, 1.62, -0.06]}>
            <boxGeometry args={[0.3, 0.16, 0.02]} />
            <meshStandardMaterial color="#F97316" roughness={0.5} />
          </mesh>
        </group>
      </group>
    );
  }

  return (
    <group>
      <FoundationPad color="#CBD5E1" width={2.36} depth={2.15} />
      <group position={[0, 0.1, 0]}>
        {/* Terrasses marbre */}
        <mesh position={[0, 0.12, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.0, 0.24, 1.65]} />
          <meshStandardMaterial color="#E2E8F0" roughness={0.5} />
        </mesh>
        {/* Ailes symétriques */}
        <mesh position={[0, 0.62, -0.04]} castShadow receiveShadow>
          <boxGeometry args={[1.72, 0.88, 1.0]} />
          <meshStandardMaterial color="#F8FAFC" roughness={0.48} />
        </mesh>
        {/* Portique colonné */}
        {[-0.45, -0.15, 0.15, 0.45].map((x) => (
          <mesh key={x} position={[x, 0.56, 0.56]} castShadow>
            <cylinderGeometry args={[0.055, 0.065, 0.76, 8]} />
            <meshStandardMaterial color="#F1F5F9" roughness={0.4} />
          </mesh>
        ))}
        {/* Tambour du dôme */}
        <mesh position={[0, tier === 3 ? 1.38 : 1.24, -0.04]} castShadow>
          <cylinderGeometry args={[0.48, 0.56, tier === 3 ? 0.64 : 0.42, 12]} />
          <meshStandardMaterial color="#F8FAFC" roughness={0.4} />
        </mesh>
        {/* Coupole cuivre / or */}
        <mesh position={[0, tier === 3 ? 1.7 : 1.46, -0.04]} castShadow>
          <sphereGeometry args={[tier === 3 ? 0.54 : 0.48, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial
            color={tier === 3 ? '#FBBF24' : '#0EA5E9'}
            metalness={0.62}
            roughness={0.22}
            emissive={tier === 3 ? '#F59E0B' : '#0284C7'}
            emissiveIntensity={tier === 3 ? 0.35 + eraEmissive * 0.55 : eraEmissive * 0.35}
          />
        </mesh>
        {/* Flèche sommitale */}
        <mesh position={[0, tier === 3 ? 2.48 : 2.12, -0.04]} castShadow>
          <cylinderGeometry args={[0.03, 0.09, tier === 3 ? 0.62 : 0.42, 8]} />
          <meshStandardMaterial color="#FEF3C7" metalness={0.75} roughness={0.2} emissive="#FBBF24" emissiveIntensity={tier === 3 ? 1.0 : 0.2} />
        </mesh>
        {tier === 3 && (
          <mesh ref={beaconRef} position={[0, 2.86, -0.04]}>
            <octahedronGeometry args={[0.16, 0]} />
            <meshStandardMaterial color="#FDE68A" emissive="#FBBF24" emissiveIntensity={1.55} />
          </mesh>
        )}
      </group>
    </group>
  );
}

export function ProceduralBuilding({
  id,
  tier,
  accentHex,
  eraEmissive,
  defenseBonusActive,
}: ProceduralBuildingProps) {
  if (tier === 0) {
    return <EmptyPlot accentHex={accentHex} />;
  }

  switch (id) {
    case 'residential':
      return <ResidentialModel tier={tier} eraEmissive={eraEmissive} />;
    case 'commercial':
      return <CommercialModel tier={tier} eraEmissive={eraEmissive} />;
    case 'defense':
      return (
        <DefenseModel
          tier={tier}
          eraEmissive={eraEmissive}
          defenseBonusActive={defenseBonusActive}
        />
      );
    case 'energy':
      return <EnergyModel tier={tier} eraEmissive={eraEmissive} />;
    case 'research':
      return <ResearchModel tier={tier} eraEmissive={eraEmissive} />;
    case 'cityhall':
      return <CityHallModel tier={tier} eraEmissive={eraEmissive} />;
  }
}
