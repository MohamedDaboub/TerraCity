import { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { BUILDING_LIST } from '../config/buildings';
import {
  getDefensePercent,
  getEraForPopulation,
  getPopulation,
  isDefenseBonusActive,
} from '../engine/formulas';
import { useCityStore } from '../store/useCityStore';
import { BuildingMesh } from './BuildingMesh';
import { TerrainDiorama } from './TerrainDiorama';

function CameraBoundsGuard({
  controlsRef,
}: {
  controlsRef: React.RefObject<OrbitControlsImpl | null>;
}) {
  useFrame(() => {
    const controls = controlsRef.current;
    if (!controls) return;
    // Borne le déplacement pour garder la maquette à portée d'une main sur mobile
    controls.target.x = Math.min(4.2, Math.max(-4.2, controls.target.x));
    controls.target.z = Math.min(3.8, Math.max(-3.8, controls.target.z));
    controls.target.y = Math.min(1.2, Math.max(-1.0, controls.target.y));
  });
  return null;
}

function SceneContents() {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const levels = useCityStore((s) => s.levels);
  const selectedBuildingId = useCityStore((s) => s.selectedBuildingId);
  const lastUpgradedId = useCityStore((s) => s.lastUpgradedId);
  const lastUpgradedAt = useCityStore((s) => s.lastUpgradedAt);
  const lastTappedId = useCityStore((s) => s.lastTappedId);
  const lastTappedAt = useCityStore((s) => s.lastTappedAt);
  const interactBuilding = useCityStore((s) => s.interactBuilding);

  const population = getPopulation(levels);
  const era = getEraForPopulation(population);
  const defensePct = getDefensePercent(levels);
  const bonusActive = isDefenseBonusActive(defensePct);

  return (
    <>
      <fog attach="fog" args={[era.theme.fogColor, 20, 44]} />

      {/* Éclairage 3 points type maquette d'architecte */}
      <hemisphereLight
        args={[era.theme.hemiSky, era.theme.hemiGround, era.theme.hemiIntensity]}
      />
      <directionalLight
        castShadow
        position={era.theme.sunPosition}
        intensity={era.theme.sunIntensity}
        color={era.theme.sunColor}
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-8.5}
        shadow-camera-right={8.5}
        shadow-camera-top={8.5}
        shadow-camera-bottom={-8.5}
        shadow-camera-near={2}
        shadow-camera-far={36}
        shadow-bias={-0.0005}
      />
      <directionalLight position={[-10, 8, -9]} intensity={0.42} color="#93C5FD" />

      {/* Plateau évolutif + rivière + routes + props */}
      <TerrainDiorama era={era} />

      {/* Les 6 bâtiments interactifs (procéduraux ou .glb via modelUrl) */}
      {BUILDING_LIST.map((def) => (
        <BuildingMesh
          key={def.id}
          definition={def}
          level={levels[def.id]}
          eraEmissive={era.theme.emissiveLevel}
          isSelected={selectedBuildingId === def.id}
          defenseBonusActive={bonusActive}
          lastUpgradedAt={lastUpgradedId === def.id ? lastUpgradedAt : 0}
          lastTappedAt={lastTappedId === def.id ? lastTappedAt : 0}
          onTap={interactBuilding}
        />
      ))}

      {/* Caméra tactile fluide optimisée format portrait */}
      <OrbitControls
        ref={controlsRef}
        makeDefault
        target={[0, -0.55, 0.35]}
        enableDamping
        dampingFactor={0.075}
        enablePan
        panSpeed={0.85}
        rotateSpeed={0.68}
        zoomSpeed={0.85}
        minDistance={10}
        maxDistance={38}
        minPolarAngle={0.46}
        maxPolarAngle={1.24}
      />
      <CameraBoundsGuard controlsRef={controlsRef} />
    </>
  );
}

/**
 * Scène 3D interactive principale de TerraCity Idle.
 * S'adapte automatiquement à l'Ère active (ciel, brouillard, lumière) et gère la perte de contexte WebGL.
 */
export function TerraCityScene() {
  const levels = useCityStore((s) => s.levels);
  const era = getEraForPopulation(getPopulation(levels));
  const [contextLost, setContextLost] = useState(false);

  useEffect(() => {
    setContextLost(false);
  }, []);

  return (
    <div
      className="relative h-full w-full transition-colors duration-1000 ease-out"
      style={{
        background: `linear-gradient(180deg, ${era.theme.skyTop} 0%, ${era.theme.skyBottom} 58%, ${era.theme.fogColor} 100%)`,
      }}
    >
      {contextLost ? (
        <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center text-white">
          <p className="font-display text-lg font-bold">Rendu 3D en pause</p>
          <p className="mt-2 text-xs text-white/80">
            Le contexte graphique a été libéré par votre appareil.
          </p>
          <button
            type="button"
            onClick={() => setContextLost(false)}
            className="mt-4 rounded-xl bg-amber-400 px-4 py-2 text-xs font-bold text-slate-950"
          >
            Recharger la carte
          </button>
        </div>
      ) : (
        <Canvas
          shadows
          dpr={[1, 2]}
          camera={{ position: [14.2, 16.4, 19.6], fov: 44, near: 0.5, far: 140 }}
          gl={{ antialias: true, powerPreference: 'high-performance' }}
          onCreated={({ gl }) => {
            const canvas = gl.domElement;
            canvas.addEventListener('webglcontextlost', (e) => {
              e.preventDefault();
              setContextLost(true);
            });
          }}
        >
          <SceneContents />
        </Canvas>
      )}
    </div>
  );
}
