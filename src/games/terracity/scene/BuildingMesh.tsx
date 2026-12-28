import { Component, Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Html, useGLTF } from '@react-three/drei';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import type * as THREE from 'three';
import { getVisualTier } from '../engine/formulas';
import type { BuildingDefinition, BuildingId } from '../types';
import { ProceduralBuilding } from './models/ProceduralBuildings';

interface BuildingMeshProps {
  definition: BuildingDefinition;
  level: number;
  eraEmissive: number;
  isSelected: boolean;
  defenseBonusActive: boolean;
  lastUpgradedAt: number;
  lastTappedAt: number;
  /**
   * Prop optionnelle permettant de remplacer le modèle procédural par un fichier `.glb` externe
   * (Meshy, Tripo3D, Blender). Prioritaire sur `definition.modelUrls` et `definition.modelUrl`.
   */
  modelUrl?: string;
  onTap: (id: BuildingId, screenXPct: number, screenYPct: number) => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class ModelErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  ErrorBoundaryState
> {
  public state: ErrorBoundaryState = { hasError: false };

  public static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  public componentDidUpdate(prevProps: { children: ReactNode }): void {
    if (prevProps.children !== this.props.children && this.state.hasError) {
      this.setState({ hasError: false });
    }
  }

  public render(): ReactNode {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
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
 * - Affiche par défaut les modèles procéduraux 4 paliers (`ProceduralBuilding`).
 * - Bascule automatiquement vers un `.glb` externe si `modelUrl` ou `definition.modelUrls[tier]` est fourni.
 * - Gère sélection, hover, rebond au clic/amélioration et badge de niveau flottant discret.
 */
export function BuildingMesh({
  definition,
  level,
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
    tier !== 0
      ? modelUrl ?? definition.modelUrls?.[tier] ?? definition.modelUrl
      : undefined;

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
        const t = sinceTap / 240;
        const bounce = Math.sin(t * Math.PI);
        scaleY = 1 - bounce * 0.08;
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
    const xPct = Math.min(88, Math.max(12, (target.clientX / vw) * 100));
    const yPct = Math.min(72, Math.max(18, (target.clientY / vh) * 100));
    onTap(definition.id, xPct, yPct);
  };

  const proceduralFallback = (
    <ProceduralBuilding
      id={definition.id}
      tier={tier}
      accentHex={definition.accentHex}
      eraEmissive={eraEmissive}
      defenseBonusActive={defenseBonusActive}
    />
  );

  const labelHeight =
    tier === 0 ? 1.05 : tier === 1 ? 1.55 : tier === 2 ? 2.15 : 2.95;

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
      {/* Halo de sélection au sol */}
      {(isSelected || hovered) && (
        <mesh ref={ringRef} position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[1.18, 1.36, 32]} />
          <meshBasicMaterial
            color={isSelected ? definition.accentHex : '#FFFFFF'}
            transparent
            opacity={isSelected ? 0.85 : 0.45}
          />
        </mesh>
      )}

      {/* Bâtiment animé (procédural ou .glb) */}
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

      {/* Badge flottant discret indiquant le bâtiment & son niveau */}
      <Html
        position={[0, labelHeight, 0]}
        center
        distanceFactor={15}
        style={{ pointerEvents: 'none', userSelect: 'none' }}
        zIndexRange={[10, 0]}
      >
        <div
          className={`flex items-center gap-1 whitespace-nowrap rounded-full border px-2 py-0.5 text-[10px] font-bold shadow-lg backdrop-blur-md transition-all ${
            isSelected
              ? 'border-white/70 bg-slate-950/90 text-white scale-105'
              : 'border-white/20 bg-slate-950/70 text-slate-100'
          }`}
        >
          <span
            className="inline-block h-1.5 w-1.5 rounded-full"
            style={{ backgroundColor: definition.accentHex }}
          />
          <span>{definition.shortName}</span>
          <span className="tabular-nums text-amber-300">
            {level === 0 ? '•' : `N${level}`}
          </span>
        </div>
      </Html>
    </group>
  );
}
