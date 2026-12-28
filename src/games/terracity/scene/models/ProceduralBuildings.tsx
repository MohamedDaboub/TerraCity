import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import type * as THREE from 'three';
import type { BuildingId, VisualTier } from '../../types';

interface ProceduralBuildingProps {
  id: BuildingId;
  level: number;
  tier: VisualTier;
  accentHex: string;
  eraEmissive: number;
  defenseBonusActive: boolean;
}

/** Petit buisson / touffe fleurie utilisé autour des fondations pour un rendu vivant */
function MiniShrub({
  position,
  color = '#55A848',
  flower,
}: {
  position: [number, number, number];
  color?: string;
  flower?: string;
}) {
  return (
    <group position={position}>
      <mesh position={[0, 0.11, 0]} castShadow>
        <dodecahedronGeometry args={[0.14, 1]} />
        <meshStandardMaterial color={color} roughness={0.85} />
      </mesh>
      <mesh position={[0.1, 0.08, 0.06]} castShadow>
        <dodecahedronGeometry args={[0.1, 1]} />
        <meshStandardMaterial color="#6BC253" roughness={0.85} />
      </mesh>
      {flower && (
        <mesh position={[-0.02, 0.21, 0.06]}>
          <sphereGeometry args={[0.045, 7, 6]} />
          <meshStandardMaterial color={flower} roughness={0.6} />
        </mesh>
      )}
    </group>
  );
}

/** Terrain vide chaleureux avec cordelette de chantier et fanion coloré */
function EmptyPlot({ accentHex }: { accentHex: string }) {
  return (
    <group>
      <mesh position={[0, 0.03, 0]} receiveShadow>
        <boxGeometry args={[2.0, 0.06, 1.85]} />
        <meshStandardMaterial color="#DCC196" roughness={0.95} />
      </mesh>
      <mesh position={[0, 0.065, 0]} receiveShadow>
        <boxGeometry args={[1.65, 0.018, 1.5]} />
        <meshStandardMaterial color="#C8AA7D" roughness={0.95} />
      </mesh>
      {/* Petits piquets & corde */}
      {(
        [
          [-0.92, 0.16, -0.84],
          [0.92, 0.16, -0.84],
          [-0.92, 0.16, 0.84],
          [0.92, 0.16, 0.84],
        ] as [number, number, number][]
      ).map((pos, idx) => (
        <mesh key={idx} position={pos} castShadow>
          <cylinderGeometry args={[0.035, 0.04, 0.26, 7]} />
          <meshStandardMaterial color="#8A5E3B" roughness={0.9} />
        </mesh>
      ))}
      <mesh position={[0, 0.19, 0.84]}>
        <boxGeometry args={[1.82, 0.025, 0.025]} />
        <meshStandardMaterial color="#F59E0B" roughness={0.5} />
      </mesh>
      {/* Petit plan d'architecte & fanion discret */}
      <group position={[-0.36, 0.06, 0.1]} rotation={[0, 0.25, 0]}>
        <mesh position={[0, 0.04, 0]} castShadow>
          <boxGeometry args={[0.52, 0.06, 0.34]} />
          <meshStandardMaterial color="#D4A373" roughness={0.85} />
        </mesh>
        <mesh position={[0.04, 0.09, 0]} castShadow>
          <boxGeometry args={[0.42, 0.04, 0.26]} />
          <meshStandardMaterial color="#B5835A" roughness={0.85} />
        </mesh>
      </group>
      <group position={[0.42, 0.06, 0.08]}>
        <mesh position={[0, 0.32, 0]} castShadow>
          <cylinderGeometry args={[0.026, 0.03, 0.64, 6]} />
          <meshStandardMaterial color="#7C5332" roughness={0.9} />
        </mesh>
        <mesh position={[0.19, 0.52, 0]} castShadow>
          <boxGeometry args={[0.38, 0.24, 0.04]} />
          <meshStandardMaterial color={accentHex} roughness={0.4} />
        </mesh>
      </group>
      <MiniShrub position={[-0.82, 0, -0.7]} flower="#FDE047" />
    </group>
  );
}

function StonePad({
  color = '#E8E0D1',
  width = 2.15,
  depth = 1.95,
}: {
  color?: string;
  width?: number;
  depth?: number;
}) {
  return (
    <group>
      <mesh position={[0, 0.045, 0]} receiveShadow castShadow>
        <boxGeometry args={[width, 0.09, depth]} />
        <meshStandardMaterial color={color} roughness={0.86} />
      </mesh>
      <mesh position={[0, 0.095, 0]} receiveShadow>
        <boxGeometry args={[width - 0.14, 0.02, depth - 0.14]} />
        <meshStandardMaterial color="#F5EFE4" roughness={0.8} />
      </mesh>
    </group>
  );
}

function ResidentialModel({
  tier,
  eraEmissive,
}: {
  tier: Exclude<VisualTier, 0>;
  eraEmissive: number;
}) {
  const winGlow = 0.22 + eraEmissive * 1.15;

  if (tier === 1) {
    return (
      <group>
        <StonePad color="#DCE5CE" width={2.18} depth={1.98} />
        {/* Villa toscane */}
        <group position={[-0.4, 0.1, -0.18]}>
          <mesh position={[0, 0.34, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.88, 0.68, 0.8]} />
            <meshStandardMaterial color="#FFF3DC" roughness={0.78} />
          </mesh>
          <mesh position={[0, 0.88, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
            <coneGeometry args={[0.74, 0.46, 4]} />
            <meshStandardMaterial color="#D46A46" roughness={0.7} />
          </mesh>
          <mesh position={[0.24, 0.96, -0.12]} castShadow>
            <boxGeometry args={[0.14, 0.28, 0.14]} />
            <meshStandardMaterial color="#A8523A" roughness={0.8} />
          </mesh>
          <mesh position={[0.18, 0.42, 0.41]}>
            <boxGeometry args={[0.2, 0.2, 0.03]} />
            <meshStandardMaterial color="#FEF08A" emissive="#FBBF24" emissiveIntensity={winGlow} />
          </mesh>
          <mesh position={[-0.2, 0.22, 0.41]}>
            <boxGeometry args={[0.18, 0.34, 0.03]} />
            <meshStandardMaterial color="#7C5332" roughness={0.82} />
          </mesh>
        </group>
        {/* Maison côtière */}
        <group position={[0.5, 0.1, 0.24]} rotation={[0, -0.18, 0]}>
          <mesh position={[0, 0.28, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.72, 0.56, 0.68]} />
            <meshStandardMaterial color="#E6F4F9" roughness={0.76} />
          </mesh>
          <mesh position={[0, 0.72, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
            <coneGeometry args={[0.6, 0.38, 4]} />
            <meshStandardMaterial color="#3B82A6" roughness={0.68} />
          </mesh>
          <mesh position={[0, 0.31, 0.35]}>
            <boxGeometry args={[0.2, 0.18, 0.03]} />
            <meshStandardMaterial color="#FEF08A" emissive="#FBBF24" emissiveIntensity={winGlow} />
          </mesh>
        </group>
        <MiniShrub position={[0.62, 0.1, -0.58]} flower="#FB7185" />
        <MiniShrub position={[-0.78, 0.1, 0.58]} color="#4B9A45" flower="#FDE047" />
      </group>
    );
  }

  if (tier === 2) {
    return (
      <group>
        <StonePad color="#D9E2DA" width={2.2} depth={2.0} />
        <group position={[-0.44, 0.1, -0.16]}>
          <mesh position={[0, 0.74, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.84, 1.48, 0.78]} />
            <meshStandardMaterial color="#FCECD8" roughness={0.68} />
          </mesh>
          <mesh position={[0, 1.52, 0]} castShadow>
            <boxGeometry args={[0.92, 0.09, 0.86]} />
            <meshStandardMaterial color="#0EA5E9" roughness={0.38} />
          </mesh>
          {[0.4, 0.8, 1.2].map((y) => (
            <group key={y}>
              <mesh position={[0, y, 0.4]}>
                <boxGeometry args={[0.6, 0.18, 0.03]} />
                <meshStandardMaterial color="#BAE6FD" emissive="#FCD34D" emissiveIntensity={winGlow * 0.7} />
              </mesh>
              <mesh position={[0, y - 0.11, 0.45]} castShadow>
                <boxGeometry args={[0.66, 0.05, 0.12]} />
                <meshStandardMaterial color="#F8FAFC" roughness={0.5} />
              </mesh>
            </group>
          ))}
          <MiniShrub position={[0.1, 1.56, 0]} color="#45A34C" />
          <MiniShrub position={[-0.18, 1.56, -0.1]} color="#5EC054" flower="#FDE047" />
        </group>
        <group position={[0.5, 0.1, 0.18]}>
          <mesh position={[0, 0.56, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.78, 1.12, 0.76]} />
            <meshStandardMaterial color="#E6F0FA" roughness={0.62} />
          </mesh>
          <mesh position={[0, 1.16, 0]} castShadow>
            <boxGeometry args={[0.86, 0.09, 0.84]} />
            <meshStandardMaterial color="#DF7A58" roughness={0.55} />
          </mesh>
          {[0.34, 0.74].map((y) => (
            <mesh key={y} position={[0, y, 0.39]}>
              <boxGeometry args={[0.52, 0.18, 0.03]} />
              <meshStandardMaterial color="#FEF08A" emissive="#F59E0B" emissiveIntensity={winGlow * 0.7} />
            </mesh>
          ))}
        </group>
        <MiniShrub position={[0.48, 0.1, -0.62]} flower="#F472B6" />
      </group>
    );
  }

  return (
    <group>
      <StonePad color="#C8D6DF" width={2.25} depth={2.05} />
      <group position={[-0.44, 0.1, -0.14]}>
        <mesh position={[0, 1.18, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.86, 2.36, 0.82]} />
          <meshStandardMaterial color="#F0F8FF" metalness={0.22} roughness={0.28} />
        </mesh>
        {[0.58, 1.12, 1.66, 2.12].map((y) => (
          <mesh key={y} position={[0, y, 0]}>
            <boxGeometry args={[0.94, 0.08, 0.88]} />
            <meshStandardMaterial color="#22C55E" roughness={0.65} />
          </mesh>
        ))}
        <mesh position={[0, 1.18, 0.42]}>
          <boxGeometry args={[0.56, 1.9, 0.03]} />
          <meshStandardMaterial color="#7DD3FC" emissive="#38BDF8" emissiveIntensity={0.45 + eraEmissive * 0.8} />
        </mesh>
        <mesh position={[0, 2.45, 0]} castShadow>
          <cylinderGeometry args={[0.28, 0.38, 0.2, 10]} />
          <meshStandardMaterial color="#0EA5E9" emissive="#38BDF8" emissiveIntensity={0.55} />
        </mesh>
      </group>
      <group position={[0.48, 0.1, 0.22]}>
        <mesh position={[0, 0.8, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.78, 1.6, 0.74]} />
          <meshStandardMaterial color="#FFF7ED" metalness={0.12} roughness={0.38} />
        </mesh>
        <mesh position={[0, 1.76, -0.04]} castShadow>
          <boxGeometry args={[0.58, 0.36, 0.54]} />
          <meshStandardMaterial color="#DBEAFE" metalness={0.32} roughness={0.26} />
        </mesh>
        <mesh position={[0, 0.9, 0.38]}>
          <boxGeometry args={[0.48, 1.16, 0.03]} />
          <meshStandardMaterial color="#FDE68A" emissive="#F59E0B" emissiveIntensity={0.35 + eraEmissive * 0.75} />
        </mesh>
      </group>
      <MiniShrub position={[0.48, 0.1, -0.62]} flower="#FB923C" />
    </group>
  );
}

function CommercialModel({
  tier,
  eraEmissive,
}: {
  tier: Exclude<VisualTier, 0>;
  eraEmissive: number;
}) {
  const winGlow = 0.25 + eraEmissive * 1.1;

  if (tier === 1) {
    return (
      <group>
        <StonePad color="#ECE1CE" width={2.18} depth={1.98} />
        <group position={[0, 0.1, 0]}>
          <mesh position={[0, 0.44, -0.08]} castShadow receiveShadow>
            <boxGeometry args={[1.48, 0.88, 1.08]} />
            <meshStandardMaterial color="#FFF4DC" roughness={0.68} />
          </mesh>
          <mesh position={[0, 0.94, -0.08]} castShadow>
            <boxGeometry args={[1.58, 0.14, 1.18]} />
            <meshStandardMaterial color="#D97706" roughness={0.45} />
          </mesh>
          {/* Auvent rayé */}
          {[-0.45, -0.15, 0.15, 0.45].map((x, idx) => (
            <mesh key={x} position={[x, 0.45, 0.56]} rotation={[0.36, 0, 0]} castShadow>
              <boxGeometry args={[0.3, 0.06, 0.38]} />
              <meshStandardMaterial color={idx % 2 === 0 ? '#F59E0B' : '#FFFBEB'} roughness={0.45} />
            </mesh>
          ))}
          <mesh position={[-0.36, 0.24, 0.47]}>
            <boxGeometry args={[0.4, 0.34, 0.03]} />
            <meshStandardMaterial color="#FDE68A" emissive="#F59E0B" emissiveIntensity={winGlow} />
          </mesh>
          <mesh position={[0.36, 0.24, 0.47]}>
            <boxGeometry args={[0.4, 0.34, 0.03]} />
            <meshStandardMaterial color="#FDE68A" emissive="#F59E0B" emissiveIntensity={winGlow} />
          </mesh>
          {/* Pièce d'or d'enseigne */}
          <mesh position={[0, 1.18, 0.38]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.21, 0.21, 0.07, 18]} />
            <meshStandardMaterial color="#FBBF24" metalness={0.7} roughness={0.22} />
          </mesh>
        </group>
        <MiniShrub position={[-0.86, 0.1, 0.62]} flower="#FBBF24" />
      </group>
    );
  }

  if (tier === 2) {
    return (
      <group>
        <StonePad color="#E2E8F0" width={2.2} depth={2.0} />
        <group position={[-0.22, 0.1, -0.05]}>
          <mesh position={[0, 0.68, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.18, 1.36, 1.08]} />
            <meshStandardMaterial color="#FFFDF7" roughness={0.5} />
          </mesh>
          {[-0.4, -0.13, 0.13, 0.4].map((x) => (
            <mesh key={x} position={[x, 0.48, 0.58]} castShadow>
              <cylinderGeometry args={[0.055, 0.07, 0.96, 10]} />
              <meshStandardMaterial color="#F1F5F9" roughness={0.45} />
            </mesh>
          ))}
          <mesh position={[0, 1.44, 0.05]} castShadow>
            <boxGeometry args={[1.32, 0.18, 1.2]} />
            <meshStandardMaterial color="#D97706" metalness={0.42} roughness={0.3} />
          </mesh>
          <mesh position={[0, 1.66, 0]} castShadow>
            <sphereGeometry args={[0.38, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color="#FBBF24" metalness={0.68} roughness={0.22} />
          </mesh>
        </group>
        <mesh position={[0.64, 0.56, 0.14]} castShadow receiveShadow>
          <boxGeometry args={[0.62, 1.12, 0.92]} />
          <meshStandardMaterial
            color="#38BDF8"
            metalness={0.6}
            roughness={0.18}
            emissive="#0EA5E9"
            emissiveIntensity={winGlow * 0.35}
          />
        </mesh>
      </group>
    );
  }

  return (
    <group>
      <StonePad color="#CBD5E1" width={2.25} depth={2.05} />
      <group position={[0, 0.1, -0.04]}>
        <mesh position={[0, 0.28, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.8, 0.56, 1.4]} />
          <meshStandardMaterial color="#1E293B" metalness={0.48} roughness={0.28} />
        </mesh>
        <mesh position={[-0.14, 1.5, -0.05]} castShadow receiveShadow>
          <boxGeometry args={[0.92, 2.44, 0.9]} />
          <meshStandardMaterial color="#1E3A5F" metalness={0.65} roughness={0.18} />
        </mesh>
        {[0.82, 1.38, 1.94, 2.46].map((y) => (
          <mesh key={y} position={[-0.14, y, -0.05]}>
            <boxGeometry args={[0.98, 0.08, 0.96]} />
            <meshStandardMaterial
              color="#FBBF24"
              emissive="#F59E0B"
              emissiveIntensity={0.65 + eraEmissive * 0.65}
              metalness={0.78}
              roughness={0.18}
            />
          </mesh>
        ))}
        <mesh position={[0.56, 0.98, 0.14]} castShadow>
          <boxGeometry args={[0.54, 1.72, 0.72]} />
          <meshStandardMaterial color="#F59E0B" metalness={0.55} roughness={0.22} />
        </mesh>
        <mesh position={[-0.14, 2.92, -0.05]} castShadow>
          <cylinderGeometry args={[0.06, 0.26, 0.54, 8]} />
          <meshStandardMaterial color="#FEF08A" emissive="#FBBF24" emissiveIntensity={0.95} metalness={0.85} roughness={0.18} />
        </mesh>
      </group>
    </group>
  );
}

function DefenseModel({
  level,
  tier,
  eraEmissive,
  defenseBonusActive,
}: {
  level: number;
  tier: Exclude<VisualTier, 0>;
  eraEmissive: number;
  defenseBonusActive: boolean;
}) {
  const radarRef = useRef<THREE.Group>(null);
  const pulseRef = useRef<THREE.Mesh>(null);
  const showRadar = level >= 5;

  useFrame((state, delta) => {
    if (radarRef.current) {
      radarRef.current.rotation.y += delta * (tier === 3 ? 1.9 : 1.35);
    }
    if (pulseRef.current) {
      const s = 1 + Math.sin(state.clock.elapsedTime * 2.8) * 0.07;
      pulseRef.current.scale.set(s, s, 1);
    }
  });

  const shieldGlow = defenseBonusActive ? 1.35 : 0.35 + eraEmissive * 0.5;

  return (
    <group>
      <StonePad color="#D0DDD4" width={2.15} depth={1.95} />
      <group position={[0, 0.1, 0]}>
        <mesh position={[0, tier === 1 ? 0.38 : 0.48, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.84, 0.94, tier === 1 ? 0.76 : 0.96, 6]} />
          <meshStandardMaterial color={tier === 3 ? '#1E293B' : '#3E4C5E'} roughness={0.55} metalness={0.22} />
        </mesh>
        <mesh position={[0, tier === 1 ? 0.6 : 0.74, 0]}>
          <cylinderGeometry args={[0.88, 0.88, 0.12, 6]} />
          <meshStandardMaterial color="#10B981" emissive="#10B981" emissiveIntensity={shieldGlow} roughness={0.3} />
        </mesh>
        <mesh position={[0, tier === 1 ? 0.92 : 1.12, 0]} castShadow>
          <cylinderGeometry args={[0.5, 0.62, 0.34, 8]} />
          <meshStandardMaterial color="#64748B" roughness={0.45} metalness={0.32} />
        </mesh>

        {/* Radar 3D rotatif actif dès le Niv. 5 ! */}
        {showRadar ? (
          <group position={[0, tier === 1 ? 1.32 : 1.54, 0]} ref={radarRef}>
            <mesh position={[0, -0.14, 0]} castShadow>
              <cylinderGeometry args={[0.07, 0.11, 0.36, 8]} />
              <meshStandardMaterial color="#CBD5E1" metalness={0.62} roughness={0.22} />
            </mesh>
            <group position={[0, 0.08, 0]} rotation={[0.45, 0, 0]}>
              <mesh castShadow>
                <boxGeometry args={[tier === 3 ? 1.2 : 0.96, 0.14, 0.34]} />
                <meshStandardMaterial color="#F8FAFC" metalness={0.4} roughness={0.28} />
              </mesh>
              <mesh position={[0, 0.1, 0.12]}>
                <boxGeometry args={[tier === 3 ? 1.02 : 0.8, 0.05, 0.06]} />
                <meshStandardMaterial color="#34D399" emissive="#10B981" emissiveIntensity={1.2} />
              </mesh>
            </group>
            <mesh position={[0, 0.24, 0]}>
              <sphereGeometry args={[0.09, 10, 10]} />
              <meshStandardMaterial color="#6EE7B7" emissive="#10B981" emissiveIntensity={1.5} />
            </mesh>
          </group>
        ) : (
          <mesh position={[0, 1.32, 0]} castShadow>
            <cylinderGeometry args={[0.03, 0.05, 0.54, 6]} />
            <meshStandardMaterial color="#94A3B8" metalness={0.5} />
          </mesh>
        )}

        {tier === 3 && (
          <>
            <mesh position={[-0.68, 1.06, 0.42]} castShadow>
              <sphereGeometry args={[0.26, 12, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
              <meshStandardMaterial color="#F8FAFC" roughness={0.3} />
            </mesh>
            <mesh position={[0.68, 1.06, -0.42]} castShadow>
              <sphereGeometry args={[0.24, 12, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
              <meshStandardMaterial color="#F8FAFC" roughness={0.3} />
            </mesh>
          </>
        )}

        {defenseBonusActive && (
          <mesh ref={pulseRef} position={[0, 0.08, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[1.08, 1.24, 32]} />
            <meshBasicMaterial color="#10B981" transparent opacity={0.55} />
          </mesh>
        )}
      </group>
      <MiniShrub position={[-0.86, 0.1, 0.65]} color="#3F8E4B" />
    </group>
  );
}

function StationModel({ tier, eraEmissive }: { tier: Exclude<VisualTier, 0>; eraEmissive: number }) {
  return (
    <group>
      <StonePad color="#E2DDD3" width={2.38} depth={1.9} />
      <group position={[0, 0.1, 0]}>
        {/* Quai voyageurs */}
        <mesh position={[0, 0.08, 0.68]} receiveShadow castShadow>
          <boxGeometry args={[2.1, 0.16, 0.48]} />
          <meshStandardMaterial color="#CBD5E1" roughness={0.78} />
        </mesh>
        <mesh position={[0, 0.17, 0.9]}>
          <boxGeometry args={[2.06, 0.03, 0.06]} />
          <meshStandardMaterial color="#FACC15" roughness={0.4} />
        </mesh>
        {/* Hall principal */}
        <mesh position={[0, tier === 1 ? 0.42 : 0.56, -0.14]} castShadow receiveShadow>
          <boxGeometry args={[1.82, tier === 1 ? 0.84 : 1.12, 1.02]} />
          <meshStandardMaterial color={tier === 3 ? '#F8FAFC' : '#FEF2F2'} roughness={0.58} />
        </mesh>
        {/* Verrière voûtée */}
        <mesh position={[0, tier === 1 ? 0.88 : 1.16, -0.14]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.42, 0.42, 1.88, 12, 1, false, 0, Math.PI]} />
          <meshStandardMaterial color="#DC2626" roughness={0.45} metalness={0.22} />
        </mesh>
        {/* Tour horloge de gare */}
        <group position={[0.68, 0, -0.3]}>
          <mesh position={[0, tier === 1 ? 0.95 : 1.25, 0]} castShadow>
            <boxGeometry args={[0.38, tier === 1 ? 1.5 : 2.1, 0.38]} />
            <meshStandardMaterial color="#F1F5F9" roughness={0.5} />
          </mesh>
          <mesh position={[0, tier === 1 ? 1.72 : 2.34, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
            <coneGeometry args={[0.32, 0.38, 4]} />
            <meshStandardMaterial color="#991B1B" roughness={0.5} />
          </mesh>
          <mesh position={[0, tier === 1 ? 1.4 : 1.9, 0.2]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.11, 0.11, 0.03, 12]} />
            <meshStandardMaterial color="#FEF9C3" emissive="#FBBF24" emissiveIntensity={0.4 + eraEmissive * 0.7} />
          </mesh>
        </group>
        {/* Vitrines éclairées */}
        {[-0.48, 0, 0.48].map((x) => (
          <mesh key={x} position={[x, 0.34, 0.38]}>
            <boxGeometry args={[0.3, 0.34, 0.03]} />
            <meshStandardMaterial color="#BAE6FD" emissive="#F59E0B" emissiveIntensity={0.25 + eraEmissive * 0.8} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function PortModel({ tier }: { tier: Exclude<VisualTier, 0> }) {
  const craneRef = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (craneRef.current) {
      craneRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.6) * 0.45 - 0.15;
    }
  });

  return (
    <group>
      <StonePad color="#D6CFC2" width={2.36} depth={2.0} />
      <group position={[0, 0.1, 0]}>
        {/* Entrepôt portuaire */}
        <mesh position={[-0.48, 0.34, 0.25]} castShadow receiveShadow>
          <boxGeometry args={[1.05, 0.68, 0.88]} />
          <meshStandardMaterial color="#0284C7" roughness={0.55} />
        </mesh>
        <mesh position={[-0.48, 0.72, 0.25]} castShadow>
          <boxGeometry args={[1.12, 0.1, 0.96]} />
          <meshStandardMaterial color="#E2E8F0" roughness={0.4} />
        </mesh>
        {/* Conteneurs maritimes colorés */}
        <mesh position={[0.45, 0.18, 0.38]} castShadow>
          <boxGeometry args={[0.72, 0.34, 0.34]} />
          <meshStandardMaterial color="#EF4444" roughness={0.55} />
        </mesh>
        <mesh position={[0.45, 0.18, -0.05]} castShadow>
          <boxGeometry args={[0.72, 0.34, 0.34]} />
          <meshStandardMaterial color="#F59E0B" roughness={0.55} />
        </mesh>
        {tier >= 2 && (
          <mesh position={[0.45, 0.52, 0.38]} castShadow>
            <boxGeometry args={[0.72, 0.34, 0.34]} />
            <meshStandardMaterial color="#10B981" roughness={0.55} />
          </mesh>
        )}
        {/* Grue portuaire pivotante */}
        <group position={[0.35, 0, -0.62]} ref={craneRef}>
          <mesh position={[0, 0.72, 0]} castShadow>
            <boxGeometry args={[0.14, 1.44, 0.14]} />
            <meshStandardMaterial color="#F59E0B" roughness={0.45} metalness={0.25} />
          </mesh>
          <mesh position={[0, 1.42, -0.52]} rotation={[0.15, 0, 0]} castShadow>
            <boxGeometry args={[0.12, 0.12, 1.38]} />
            <meshStandardMaterial color="#FBBF24" roughness={0.4} metalness={0.3} />
          </mesh>
          <mesh position={[0, 1.15, -1.06]}>
            <boxGeometry args={[0.03, 0.52, 0.03]} />
            <meshStandardMaterial color="#1E293B" />
          </mesh>
          <mesh position={[0, 0.85, -1.06]} castShadow>
            <boxGeometry args={[0.34, 0.22, 0.22]} />
            <meshStandardMaterial color="#0EA5E9" roughness={0.5} />
          </mesh>
        </group>
        {/* Embarcadère bois avançant sur la rivière turquoise */}
        <mesh position={[0, 0.04, -1.42]} receiveShadow castShadow>
          <boxGeometry args={[1.6, 0.12, 1.15]} />
          <meshStandardMaterial color="#B58452" roughness={0.85} />
        </mesh>
      </group>
    </group>
  );
}

function AirportModel({ tier, eraEmissive }: { tier: Exclude<VisualTier, 0>; eraEmissive: number }) {
  const radarRef = useRef<THREE.Mesh>(null);
  useFrame((_, delta) => {
    if (radarRef.current) radarRef.current.rotation.y += delta * 2.2;
  });

  return (
    <group>
      {/* Grande piste asphaltée */}
      <mesh position={[0, 0.045, 0.42]} receiveShadow castShadow>
        <boxGeometry args={[3.7, 0.09, 1.05]} />
        <meshStandardMaterial color="#334155" roughness={0.78} />
      </mesh>
      {[-1.35, -0.68, 0, 0.68, 1.35].map((x) => (
        <mesh key={x} position={[x, 0.096, 0.42]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.38, 0.08]} />
          <meshBasicMaterial color="#F8FAFC" />
        </mesh>
      ))}
      {/* Terminal */}
      <group position={[-0.38, 0.09, -0.45]}>
        <mesh position={[0, 0.34, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.75, 0.68, 0.72]} />
          <meshStandardMaterial color="#F8FAFC" roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.72, 0]} castShadow>
          <boxGeometry args={[1.92, 0.1, 0.88]} />
          <meshStandardMaterial color="#4F46E5" roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.34, 0.37]}>
          <boxGeometry args={[1.45, 0.34, 0.03]} />
          <meshStandardMaterial color="#7DD3FC" emissive="#6366F1" emissiveIntensity={0.35 + eraEmissive * 0.7} />
        </mesh>
      </group>
      {/* Tour de contrôle */}
      <group position={[1.05, 0.09, -0.45]}>
        <mesh position={[0, tier === 3 ? 0.96 : 0.72, 0]} castShadow>
          <cylinderGeometry args={[0.16, 0.24, tier === 3 ? 1.92 : 1.44, 10]} />
          <meshStandardMaterial color="#F8FAFC" roughness={0.4} />
        </mesh>
        <mesh position={[0, tier === 3 ? 1.98 : 1.5, 0]} castShadow>
          <cylinderGeometry args={[0.34, 0.24, 0.3, 12]} />
          <meshStandardMaterial color="#38BDF8" metalness={0.55} roughness={0.18} emissive="#0EA5E9" emissiveIntensity={0.35} />
        </mesh>
        <mesh ref={radarRef} position={[0, tier === 3 ? 2.24 : 1.76, 0]}>
          <boxGeometry args={[0.42, 0.06, 0.08]} />
          <meshStandardMaterial color="#E2E8F0" emissive="#6366F1" emissiveIntensity={0.9} />
        </mesh>
      </group>
    </group>
  );
}

function EnergyModel({ tier, eraEmissive }: { tier: Exclude<VisualTier, 0>; eraEmissive: number }) {
  const r1 = useRef<THREE.Group>(null);
  const r2 = useRef<THREE.Group>(null);
  const coil = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (r1.current) r1.current.rotation.z -= delta * 2.1;
    if (r2.current) r2.current.rotation.z -= delta * 1.75;
    if (coil.current) coil.current.rotation.y += delta * 1.25;
  });

  if (tier === 1) {
    return (
      <group>
        <StonePad color="#D4E2EA" width={2.2} depth={1.95} />
        <group position={[0, 0.1, 0]}>
          {[-0.48, 0.16].map((x) => (
            <mesh key={x} position={[x, 0.26, 0.24]} rotation={[-0.45, 0, 0]} castShadow>
              <boxGeometry args={[0.56, 0.06, 0.72]} />
              <meshStandardMaterial color="#0284C7" metalness={0.6} roughness={0.22} emissive="#06B6D4" emissiveIntensity={0.28} />
            </mesh>
          ))}
          <mesh position={[0.52, 0.36, -0.35]} castShadow receiveShadow>
            <boxGeometry args={[0.66, 0.72, 0.58]} />
            <meshStandardMaterial color="#F1F5F9" roughness={0.5} />
          </mesh>
          <mesh position={[0.52, 0.76, -0.35]}>
            <boxGeometry args={[0.7, 0.09, 0.62]} />
            <meshStandardMaterial color="#06B6D4" roughness={0.4} />
          </mesh>
        </group>
        <MiniShrub position={[-0.86, 0.1, -0.62]} flower="#67E8F9" />
      </group>
    );
  }

  return (
    <group>
      <StonePad color="#C7D9E4" width={2.24} depth={1.98} />
      <group position={[0, 0.1, 0]}>
        <mesh position={[-0.35, 0.44, 0.1]} castShadow receiveShadow>
          <boxGeometry args={[1.08, 0.88, 0.94]} />
          <meshStandardMaterial color="#F8FAFC" roughness={0.45} />
        </mesh>
        <mesh position={[-0.35, 0.92, 0.1]}>
          <boxGeometry args={[1.14, 0.1, 1.0]} />
          <meshStandardMaterial color="#06B6D4" emissive="#06B6D4" emissiveIntensity={0.4 + eraEmissive * 0.5} />
        </mesh>
        <group position={[0.6, 0, -0.22]}>
          <mesh position={[0, 0.82, 0]} castShadow>
            <cylinderGeometry args={[0.055, 0.095, 1.64, 8]} />
            <meshStandardMaterial color="#F8FAFC" roughness={0.35} />
          </mesh>
          <group position={[0, 1.6, 0.08]} ref={r1}>
            {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((angle, i) => (
              <mesh key={i} rotation={[0, 0, angle]}>
                <boxGeometry args={[0.09, 0.96, 0.03]} />
                <meshStandardMaterial color="#E0F2FE" roughness={0.3} />
              </mesh>
            ))}
          </group>
        </group>
        {tier === 2 ? (
          <group position={[0.18, 0, -0.58]}>
            <mesh position={[0, 0.64, 0]} castShadow>
              <cylinderGeometry args={[0.045, 0.08, 1.28, 8]} />
              <meshStandardMaterial color="#F8FAFC" roughness={0.35} />
            </mesh>
            <group position={[0, 1.26, 0.07]} ref={r2}>
              {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((angle, i) => (
                <mesh key={i} rotation={[0, 0, angle]}>
                  <boxGeometry args={[0.07, 0.74, 0.025]} />
                  <meshStandardMaterial color="#BAE6FD" roughness={0.3} />
                </mesh>
              ))}
            </group>
          </group>
        ) : (
          <group position={[-0.35, 1.32, 0.1]}>
            <mesh castShadow>
              <sphereGeometry args={[0.4, 16, 12]} />
              <meshStandardMaterial color="#67E8F9" emissive="#06B6D4" emissiveIntensity={1.3} transparent opacity={0.92} />
            </mesh>
            <mesh ref={coil} rotation={[Math.PI / 2, 0.25, 0]}>
              <torusGeometry args={[0.58, 0.055, 8, 24]} />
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
      orbRef.current.position.y = 1.66 + Math.sin(state.clock.elapsedTime * 2.2) * 0.09;
    }
    if (ringRef.current) {
      ringRef.current.rotation.x += delta * 0.8;
      ringRef.current.rotation.z += delta * 0.55;
    }
  });

  if (tier === 1) {
    return (
      <group>
        <StonePad color="#E3E0EE" width={2.12} depth={1.9} />
        <group position={[0, 0.1, 0]}>
          <mesh position={[-0.22, 0.36, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.04, 0.72, 0.92]} />
            <meshStandardMaterial color="#FFFDFB" roughness={0.5} />
          </mesh>
          <mesh position={[-0.22, 0.76, 0]} castShadow>
            <boxGeometry args={[1.12, 0.1, 1.0]} />
            <meshStandardMaterial color="#8B5CF6" roughness={0.38} />
          </mesh>
          <mesh position={[0.48, 0.34, 0.08]} castShadow>
            <sphereGeometry args={[0.38, 14, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color="#DDD6FE" emissive="#8B5CF6" emissiveIntensity={0.28 + eraEmissive * 0.55} />
          </mesh>
        </group>
      </group>
    );
  }

  return (
    <group>
      <StonePad color="#D6D3E6" width={2.16} depth={1.95} />
      <group position={[0, 0.1, 0]}>
        <mesh position={[0, 0.46, 0.04]} castShadow receiveShadow>
          <boxGeometry args={[1.6, 0.92, 0.82]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.38} />
        </mesh>
        <mesh position={[0, 0.96, 0.04]}>
          <boxGeometry args={[1.66, 0.09, 0.88]} />
          <meshStandardMaterial color="#7C3AED" emissive="#8B5CF6" emissiveIntensity={0.45 + eraEmissive * 0.55} />
        </mesh>
        <mesh position={[0, 1.15, -0.04]} castShadow>
          <cylinderGeometry args={[0.44, 0.54, 0.52, 14]} />
          <meshStandardMaterial color="#E2E8F0" roughness={0.32} />
        </mesh>
        {tier === 2 ? (
          <mesh position={[0, 1.42, -0.04]} castShadow>
            <sphereGeometry args={[0.46, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color="#A78BFA" metalness={0.38} roughness={0.22} emissive="#7C3AED" emissiveIntensity={0.35} />
          </mesh>
        ) : (
          <>
            <mesh ref={orbRef} position={[0, 1.66, -0.04]}>
              <octahedronGeometry args={[0.28, 0]} />
              <meshStandardMaterial color="#DDD6FE" emissive="#8B5CF6" emissiveIntensity={1.45} metalness={0.5} roughness={0.14} />
            </mesh>
            <mesh ref={ringRef} position={[0, 1.66, -0.04]}>
              <torusGeometry args={[0.5, 0.04, 8, 24]} />
              <meshStandardMaterial color="#C4B5FD" emissive="#8B5CF6" emissiveIntensity={0.95} />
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
    if (flagRef.current) flagRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 3) * 0.24;
    if (beaconRef.current) beaconRef.current.rotation.y = state.clock.elapsedTime * 0.9;
  });

  if (tier === 1) {
    return (
      <group>
        <StonePad color="#EAE1D0" width={2.36} depth={2.12} />
        <group position={[0, 0.1, 0]}>
          <mesh position={[0, 0.06, 0.62]} receiveShadow>
            <boxGeometry args={[1.18, 0.12, 0.44]} />
            <meshStandardMaterial color="#F1F5F9" roughness={0.7} />
          </mesh>
          <mesh position={[0, 0.48, -0.06]} castShadow receiveShadow>
            <boxGeometry args={[1.52, 0.96, 1.04]} />
            <meshStandardMaterial color="#FFF6E5" roughness={0.62} />
          </mesh>
          {/* Colonnes façade */}
          {[-0.45, -0.15, 0.15, 0.45].map((x) => (
            <mesh key={x} position={[x, 0.42, 0.5]} castShadow>
              <cylinderGeometry args={[0.045, 0.055, 0.72, 8]} />
              <meshStandardMaterial color="#FFFFFF" roughness={0.5} />
            </mesh>
          ))}
          <mesh position={[0, 1.12, -0.06]} rotation={[0, Math.PI / 4, 0]} castShadow>
            <coneGeometry args={[1.14, 0.48, 4]} />
            <meshStandardMaterial color="#475569" roughness={0.58} />
          </mesh>
          <mesh position={[0, 0.74, 0.5]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.14, 0.14, 0.04, 14]} />
            <meshStandardMaterial color="#FEF3C7" emissive="#F59E0B" emissiveIntensity={0.35 + eraEmissive * 0.7} />
          </mesh>
          <mesh position={[0, 1.56, -0.06]} castShadow>
            <cylinderGeometry args={[0.025, 0.025, 0.56, 6]} />
            <meshStandardMaterial color="#E2E8F0" metalness={0.55} />
          </mesh>
          <mesh ref={flagRef} position={[0.16, 1.72, -0.06]}>
            <boxGeometry args={[0.32, 0.18, 0.02]} />
            <meshStandardMaterial color="#F97316" roughness={0.45} />
          </mesh>
        </group>
        <MiniShrub position={[-0.96, 0.1, 0.76]} flower="#FB7185" />
        <MiniShrub position={[0.96, 0.1, 0.76]} flower="#FDE047" />
      </group>
    );
  }

  return (
    <group>
      <StonePad color="#E2E8F0" width={2.45} depth={2.2} />
      <group position={[0, 0.1, 0]}>
        <mesh position={[0, 0.14, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.08, 0.28, 1.72]} />
          <meshStandardMaterial color="#F1F5F9" roughness={0.48} />
        </mesh>
        <mesh position={[0, 0.64, -0.04]} castShadow receiveShadow>
          <boxGeometry args={[1.78, 0.9, 1.04]} />
          <meshStandardMaterial color="#FFFDF9" roughness={0.45} />
        </mesh>
        {[-0.48, -0.16, 0.16, 0.48].map((x) => (
          <mesh key={x} position={[x, 0.58, 0.56]} castShadow>
            <cylinderGeometry args={[0.055, 0.07, 0.8, 10]} />
            <meshStandardMaterial color="#FFFFFF" roughness={0.4} />
          </mesh>
        ))}
        <mesh position={[0, tier === 3 ? 1.42 : 1.28, -0.04]} castShadow>
          <cylinderGeometry args={[0.5, 0.58, tier === 3 ? 0.66 : 0.44, 16]} />
          <meshStandardMaterial color="#FFFDF9" roughness={0.4} />
        </mesh>
        <mesh position={[0, tier === 3 ? 1.76 : 1.5, -0.04]} castShadow>
          <sphereGeometry args={[tier === 3 ? 0.56 : 0.48, 18, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial
            color={tier === 3 ? '#FBBF24' : '#0EA5E9'}
            metalness={0.68}
            roughness={0.2}
            emissive={tier === 3 ? '#F59E0B' : '#0284C7'}
            emissiveIntensity={tier === 3 ? 0.35 + eraEmissive * 0.55 : eraEmissive * 0.35}
          />
        </mesh>
        <mesh position={[0, tier === 3 ? 2.52 : 2.16, -0.04]} castShadow>
          <cylinderGeometry args={[0.03, 0.09, tier === 3 ? 0.64 : 0.44, 8]} />
          <meshStandardMaterial color="#FEF3C7" metalness={0.78} roughness={0.18} emissive="#FBBF24" emissiveIntensity={tier === 3 ? 1.0 : 0.2} />
        </mesh>
        {tier === 3 && (
          <mesh ref={beaconRef} position={[0, 2.92, -0.04]}>
            <octahedronGeometry args={[0.17, 0]} />
            <meshStandardMaterial color="#FDE68A" emissive="#FBBF24" emissiveIntensity={1.55} />
          </mesh>
        )}
      </group>
    </group>
  );
}

export function ProceduralBuilding({
  id,
  level,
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
          level={level}
          tier={tier}
          eraEmissive={eraEmissive}
          defenseBonusActive={defenseBonusActive}
        />
      );
    case 'station':
      return <StationModel tier={tier} eraEmissive={eraEmissive} />;
    case 'port':
      return <PortModel tier={tier} />;
    case 'airport':
      return <AirportModel tier={tier} eraEmissive={eraEmissive} />;
    case 'energy':
      return <EnergyModel tier={tier} eraEmissive={eraEmissive} />;
    case 'research':
      return <ResearchModel tier={tier} eraEmissive={eraEmissive} />;
    case 'cityhall':
      return <CityHallModel tier={tier} eraEmissive={eraEmissive} />;
  }
}
