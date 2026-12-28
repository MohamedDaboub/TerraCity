import { Component, Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Html, useGLTF } from '@react-three/drei';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import { Coins, Plus } from 'lucide-react';
import type * as THREE from 'three';
import { getVisualTier } from '../engine/formulas';
import type { BuildingCycleState, BuildingDefinition, BuildingId } from '../types';
import { ProceduralBuilding } from './models/ProceduralBuildings';

interface BuildingMeshProps {
  definition: BuildingDefinition;
  level: number;
  cycle: BuildingCycleState;
  hasManager: boolean;
  eraEmissive: number;
  isSelected: boolean;
  defenseBonusActive: boolean;
  lastUpgradedAt: number;
  lastTappedAt: number;
  /** Prop optionnelle pour remplacer le modèle procédural par un fichier `.glb` externe. */
  modelUrl?: string;
  onTap: (id: BuildingId, screenXPct: number, screenYPct: number) => void;
}

class ModelErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  public state = { hasError: false };
  public static getDerivedStateFromError() {
    return { hasError: true };
  }
  public componentDidUpdate(prevProps: { children: ReactNode }) {
    if (prevProps.children !== this.props.children && this.state.hasError) {
      this.setState({ hasError: false });
    }
  }
  public render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

function GltfBuildingModel({ url }: { url: string }) {
  const gltf = useGLTF(url);
  const cloned = useMemo(() => {
    const copy = gltf.scene.clone(true);
    copy.traverse((node) => {
      if ((node as THREE.Mesh).isMesh) {
        node.castShadow = true;
        node.receiveShadow = true;
      }
    });
    return copy;
  }, [gltf.scene]);
  return <primitive object={cloned} />;
}

/**
 * Composant universel de bâtiment 3D cliquable.
 * Badges ultra-discrets (plus de grosses pilules noires !):
 * - Pièce dorée rebondissante lorsqu'un cycle est prêt à récolter (sans Manager).
 * - Petite pastille compacte (N{niveau}) + barre de progression fine en cours de cycle.
 */
export function BuildingMesh({
  definition,
  level,
  cycle,
  hasManager,
  eraEmissive,
  isSelected,
  defenseBonusActive,
  lastUpgradedAt,
  lastTappedAt,
  modelUrl,
  onTap,
}: BuildingMeshProps) {
  const animGroupRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  const tier = getVisualTier(level);
  const resolvedUrl =
    tier !== 0 ? modelUrl ?? definition.modelUrls?.[tier] ?? definition.modelUrl : undefined;

  useEffect(() => {
    if (hovered) {
      document.body.style.cursor = 'pointer';
      return () => {
        document.body.style.cursor = 'auto';
      };
    }
    return undefined;
  }, [hovered]);

  useFrame((state) => {
    if (animGroupRef.current) {
      const now = Date.now();
      let scaleY = 1;
      let scaleXZ = 1;

      const sinceTap = now - lastTappedAt;
      if (lastTappedAt > 0 && sinceTap < 240) {
        const bounce = Math.sin((sinceTap / 240) * Math.PI);
        scaleY = 1 - bounce * 0.09;
        scaleXZ = 1 + bounce * 0.06;
      }

      const sinceUpgrade = now - lastUpgradedAt;
      if (lastUpgradedAt > 0 && sinceUpgrade < 460) {
        const t = sinceUpgrade / 460;
        const pop = Math.sin(t * Math.PI * 1.3) * (1 - t);
        scaleY = 1 + pop * 0.24;
        scaleXZ = 1 + pop * 0.14;
      }

      const hoverBoost = hovered ? 1.03 : 1;
      animGroupRef.current.scale.set(
        scaleXZ * hoverBoost,
        scaleY * hoverBoost,
        scaleXZ * hoverBoost
      );
    }

    if (ringRef.current) {
      const pulse = 1 + Math.sin(state.clock.elapsedTime * 3.5) * 0.05;
      ringRef.current.scale.set(pulse, pulse, 1);
    }
  });

  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    const target = event.nativeEvent;
    const vw = window.innerWidth || 1;
    const vh = window.innerHeight || 1;
    const xPct = Math.min(86, Math.max(14, (target.clientX / vw) * 100));
    const yPct = Math.min(70, Math.max(18, (target.clientY / vh) * 100));
    onTap(definition.id, xPct, yPct);
  };

  const proceduralFallback = (
    <ProceduralBuilding
      id={definition.id}
      level={level}
      tier={tier}
      accentHex={definition.accentHex}
      eraEmissive={eraEmissive}
      defenseBonusActive={defenseBonusActive}
    />
  );

  const markerHeight =
    tier === 0 ? 0.95 : tier === 1 ? 1.55 : tier === 2 ? 2.2 : 2.9;

  return (
    <group
      position={definition.position}
      rotation={[0, definition.rotationY, 0]}
      onClick={handleClick}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
    >
      {(isSelected || hovered) && (
        <mesh ref={ringRef} position={[0, 0.028, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.22, 1.4, 32]} />
          <meshBasicMaterial
            color={isSelected ? definition.accentHex : '#FFFFFF'}
            transparent
            opacity={isSelected ? 0.9 : 0.45}
          />
        </mesh>
      )}

      <group ref={animGroupRef}>
        {resolvedUrl ? (
          <ModelErrorBoundary fallback={proceduralFallback}>
            <Suspense fallback={proceduralFallback}>
              <GltfBuildingModel url={resolvedUrl} />
            </Suspense>
          </ModelErrorBoundary>
        ) : (
          proceduralFallback
        )}
      </group>

      {/* Marqueur minimaliste : pièce dorée rebondissante / pastille + barre de cycle */}
      <Html
        position={[0, markerHeight, 0]}
        center
        style={{ pointerEvents: 'none', userSelect: 'none' }}
        zIndexRange={[10, 0]}
      >
        {level === 0 ? (
          <div className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-[#FFFDF7] text-slate-700 shadow-md">
            <Plus className="h-3.5 w-3.5 stroke-[2.6]" style={{ color: definition.accentHex }} />
          </div>
        ) : cycle.readyToCollect && !hasManager ? (
          <div className="flex animate-bounce items-center justify-center rounded-full border-2 border-white bg-gradient-to-br from-amber-300 to-amber-500 p-1.5 text-slate-950 shadow-[0_4px_12px_rgba(245,158,11,0.55)]">
            <Coins className="h-3.5 w-3.5" />
          </div>
        ) : (
          <div className="flex flex-col items-center gap-0.5">
            <div
              className={`flex items-center gap-1 rounded-full border px-1.5 py-0.5 text-[9px] font-extrabold leading-none shadow-sm ${
                isSelected
                  ? 'border-white bg-white text-slate-900 scale-110'
                  : 'border-white/80 bg-white/90 text-slate-800'
              }`}
            >
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: definition.accentHex }}
              />
              <span className="tabular-nums">N{level}</span>
            </div>
            {(cycle.isRunning || hasManager) && (
              <div className="h-1 w-8 overflow-hidden rounded-full border border-white/60 bg-slate-900/35">
                <div
                  className="h-full rounded-full transition-all duration-150"
                  style={{
                    width: `${Math.min(100, Math.round(cycle.progress * 100))}%`,
                    backgroundColor: hasManager ? '#10B981' : definition.accentHex,
                  }}
                />
              </div>
            )}
          </div>
        )}
      </Html>
    </group>
  );
}
