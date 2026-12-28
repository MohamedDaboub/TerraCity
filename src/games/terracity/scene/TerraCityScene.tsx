import { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { BUILDING_LIST } from '../config/buildings';
import {
  getDefensePercent,
  getEraForPopulation,
  getPopulation,
  hasResearch,
  isDefenseBonusActive,
} from '../engine/formulas';
import { useCityStore } from '../store/useCityStore';
import { BuildingMesh } from './BuildingMesh';
import { TerrainDiorama } from './TerrainDiorama';
import { TransportSystems } from './TransportSystems';

function CameraBoundsGuard({
  controlsRef,
}: {
  controlsRef: React.RefObject<OrbitControlsImpl | null>;
}) {
  useFrame(() => {
    const controls = controlsRef.current;
    if (!controls) return;
    controls.target.x = Math.min(5.2, Math.max(-5.2, controls.target.x));
    controls.target.z = Math.min(4.8, Math.max(-4.8, controls.target.z));
    controls.target.y = Math.min(1.4, Math.max(-1.0, controls.target.y));
  });
  return null;
}

function SceneContents() {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const levels = useCityStore((s) => s.levels);
  const cycles = useCityStore((s) => s.cycles);
  const managersHired = useCityStore((s) => s.managersHired);
  const unlockedResearch = useCityStore((s) => s.unlockedResearch);
  const selectedBuildingId = useCityStore((s) => s.selectedBuildingId);
  const lastUpgradedId = useCityStore((s) => s.lastUpgradedId);
  const lastUpgradedAt = useCityStore((s) => s.lastUpgradedAt);
  const lastTappedId = useCityStore((s) => s.lastTappedId);
  const lastTappedAt = useCityStore((s) => s.lastTappedAt);
  const interactBuilding = useCityStore((s) => s.interactBuilding);
  const selectBuilding = useCityStore((s) => s.selectBuilding);

  const population = getPopulation(levels);
  const era = getEraForPopulation(population);
  const defensePct = getDefensePercent(levels);
  const bonusActive = isDefenseBonusActive(defensePct);

  return (
    <>
      <fog attach="fog" args={[era.theme.fogColor, 26, 56]} />

      {/* Éclairage chaleureux cinématographique */}
      <hemisphereLight
        args={[era.theme.hemiSky, era.theme.hemiGround, era.theme.hemiIntensity]}
      />
      <directionalLight
        castShadow
        position={era.theme.sunPosition}
        intensity={era.theme.sunIntensity}
        color={era.theme.sunColor}
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-10}
        shadow-camera-right={10}
        shadow-camera-top={10}
        shadow-camera-bottom={-10}
        shadow-camera-near={2}
        shadow-camera-far={44}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
      />
      <directionalLight position={[-12, 9, -10]} intensity={0.48} color="#93C5FD" />

      {/* Clic dans le vide pour refermer la fiche flottante */}
      <mesh
        position={[0, -0.4, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        visible={false}
        onClick={() => selectBuilding(null)}
      >
        <planeGeometry args={[60, 60]} />
        <meshBasicMaterial />
      </mesh>

      {/* Plateau organique, cascade turquoise, arbres sculptés */}
      <TerrainDiorama era={era} />

      {/* Train, bateau cargo et avion 3D animés selon les bâtiments construits */}
      <TransportSystems
        hasStation={levels.station > 0}
        hasPort={levels.port > 0}
        hasAirport={levels.airport > 0}
        expressTech={hasResearch(unlockedResearch, 'train_express')}
      />

      {/* Les 9 infrastructures cliquables */}
      {BUILDING_LIST.map((def) => (
        <BuildingMesh
          key={def.id}
          definition={def}
          level={levels[def.id]}
          cycle={cycles[def.id]}
          hasManager={managersHired[def.id]}
          eraEmissive={era.theme.emissiveLevel}
          isSelected={selectedBuildingId === def.id}
          defenseBonusActive={bonusActive}
          lastUpgradedAt={lastUpgradedId === def.id ? lastUpgradedAt : 0}
          lastTappedAt={lastTappedId === def.id ? lastTappedAt : 0}
          onTap={interactBuilding}
        />
      ))}

      {/* Caméra tactile portrait confortable */}
      <OrbitControls
        ref={controlsRef}
        makeDefault
        target={[-0.35, -0.35, 0.25]}
        enableDamping
        dampingFactor={0.075}
        enablePan
        panSpeed={0.85}
        rotateSpeed={0.68}
        zoomSpeed={0.85}
        minDistance={10}
        maxDistance={46}
        minPolarAngle={0.42}
        maxPolarAngle={1.24}
      />
      <CameraBoundsGuard controlsRef={controlsRef} />
    </>
  );
}

/**
 * Scène 3D principale Stylized Lush 3D avec ACESFilmicToneMapping et PCFSoftShadowMap 2048x2048.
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
        background: `linear-gradient(180deg, ${era.theme.skyTop} 0%, ${era.theme.skyMid} 42%, ${era.theme.skyBottom} 100%)`,
      }}
    >
      {contextLost ? (
        <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center text-slate-900">
          <p className="font-display text-lg font-bold">Rendu 3D en pause</p>
          <p className="mt-2 text-xs text-slate-700">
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
          shadows="soft"
          dpr={[1, 2]}
          camera={{ position: [18.4, 20.2, 26.2], fov: 44, near: 0.5, far: 180 }}
          gl={{
            antialias: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.08,
          }}
          onCreated={({ gl }) => {
            gl.shadowMap.type = THREE.PCFSoftShadowMap;
            gl.domElement.addEventListener('webglcontextlost', (e) => {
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
