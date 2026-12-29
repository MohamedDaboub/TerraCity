import {landmarkHeight} from './DistrictClusterRenderer';
import { tr } from '@/i18n';
import { BuildingThumbnail } from '../ui/components/BuildingThumbnail';
import { useCityStore } from '../store/useCityStore';
import { useEffect, useRef, useState } from 'react';
import { Html } from '@react-three/drei';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import { Coins, Plus } from 'lucide-react';
import type * as THREE from 'three';
import { resolveBuildingModelSpec } from '../assets/modelsManifest';
import { getVisualTier } from '../engine/formulas';
import type { BuildingDefinition, BuildingId } from '../types';
import { ModelAssetLoader } from './ModelLoader';
import { MetropolisBuilding } from './models/MetropolisBuildings';

interface BuildingMeshProps {
  definition: BuildingDefinition;
  level: number;
  hasManager: boolean;
  eraEmissive: number;
  isSelected: boolean;
  defenseBonusActive: boolean;
  lastUpgradedAt: number;
  lastTappedAt: number;
  /** Prop optionnelle pour remplacer le bâtiment PBR par un `.glb` externe. */
  modelUrl?: string;
  onTap: (id: BuildingId, screenXPct: number, screenYPct: number) => void;
}

export function BuildingMesh({
  definition,
  level,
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
  const modelSpec = resolveBuildingModelSpec(
    definition.id,
    tier,
    modelUrl ?? (tier !== 0 ? definition.modelUrls?.[tier] : undefined) ?? definition.modelUrl
  );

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
        scaleY = 1 - bounce * 0.06;
        scaleXZ = 1 + bounce * 0.04;
      }

      const sinceUpgrade = now - lastUpgradedAt;
      if (lastUpgradedAt > 0 && sinceUpgrade < 460) {
        const t = sinceUpgrade / 460;
        const pop = Math.sin(t * Math.PI * 1.3) * (1 - t);
        scaleY = 1 + pop * 0.16;
        scaleXZ = 1 + pop * 0.09;
      }

      if (lastUpgradedAt > 0 && sinceUpgrade >= 0 && sinceUpgrade < 650 && [1,10,25,50,100,200].includes(level)) {
        scaleY *= 1 - .75 * (1-sinceUpgrade/650)**3;
      }
      const hoverBoost = hovered ? 1.02 : 1;
      animGroupRef.current.scale.set(scaleXZ * hoverBoost, scaleY * hoverBoost, scaleXZ * hoverBoost);
    }

    if (ringRef.current) {
      const pulse = 1 + Math.sin(state.clock.elapsedTime * 3.5) * 0.04;
      ringRef.current.scale.set(pulse, pulse, 1);
    }
  });

  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    if (event.delta > 5) return;
    const target = event.nativeEvent;
    const vw = window.innerWidth || 1;
    const vh = window.innerHeight || 1;
    const xPct = Math.min(86, Math.max(14, (target.clientX / vw) * 100));
    const yPct = Math.min(70, Math.max(18, (target.clientY / vh) * 100));
    onTap(definition.id, xPct, yPct);
  };

  const pbrFallback = (
    <MetropolisBuilding
      id={definition.id}
      level={level}
      tier={tier}
      accentHex={definition.accentHex}
      eraEmissive={eraEmissive}
      defenseBonusActive={defenseBonusActive}
    />
  );

  const markerHeight = tier && ['culture','park','stadium','resort'].includes(definition.id)?landmarkHeight(definition.id,tier)+1.4:
    definition.id === 'dam' && tier > 0
      ? 13
      : tier === 0
        ? 3.2
        : definition.id === 'airport'
          ? 14.5
          : definition.id === 'business'
            ? 14 + tier * 5.2
            : definition.id === 'energy'
              ? 16.5
              : 8.5 + tier * 2.4;

  const ringRadius =
    definition.id === 'airport' ? 22 : definition.id === 'dam' ? 16 : definition.id === 'business' ? 15 : 9.2;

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
        <mesh ref={ringRef} position={[0, 0.24, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[ringRadius, ringRadius + 0.75, 42]} />
          <meshBasicMaterial
            color={isSelected ? definition.accentHex : '#FFFFFF'}
            transparent
            opacity={isSelected ? 0.85 : 0.45}
          />
        </mesh>
      )}

      <group ref={animGroupRef}>
        <ModelAssetLoader
          url={modelSpec?.url ?? null}
          targetSize={modelSpec?.targetSize ?? 11}
          fallback={pbrFallback}
        />
      </group>

      <Html
        position={[0, markerHeight, 0]}
        center
        style={{ pointerEvents: 'none', userSelect: 'none' }}
        zIndexRange={[10, 0]}
      >
        <BuildingMarker
          definition={definition}
          level={level}
          isSelected={isSelected}
          hasManager={hasManager}
          onTap={onTap}
        />
      </Html>
    </group>
  );
}

function BuildingMarker({
  definition,
  level,
  isSelected,
  hasManager,
  onTap,
}: Pick<BuildingMeshProps, 'definition' | 'level' | 'isSelected' | 'hasManager' | 'onTap'>) {
  const cycle = useCityStore((s) => s.cycles[definition.id]);
  return (
    <button
      type="button"
      aria-label={definition.name}
      className="pointer-events-auto flex min-h-9 min-w-9 items-center justify-center"
      onClick={(event) => {
        event.stopPropagation();
        onTap(definition.id, 50, 42);
      }}
    >
      {level === 0 ? (
        <div className="plot-pin">
          <BuildingThumbnail id={definition.id}/>
          <Plus aria-hidden />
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
            <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: definition.accentHex }} />
            <span className="tabular-nums">{tr("N")}{level}</span>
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
    </button>
  );
}
