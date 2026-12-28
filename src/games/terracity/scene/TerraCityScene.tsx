import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Lightformer, MapControls, Sky } from '@react-three/drei';
import * as THREE from 'three';
import type { MapControls as MapControlsImpl } from 'three-stdlib';
import { BUILDING_LIST } from '../config/buildings';
import {
  getDefensePercent,
  getEraForPopulation,
  getPopulation,
  hasResearch,
  isDefenseBonusActive,
} from '../engine/formulas';
import { getMapDefinition, type MapBiomeConfig } from '../maps/mapsRegistry';
import { useCityStore } from '../store/useCityStore';
import { BuildingMesh } from './BuildingMesh';
import { TerrainWorld } from './TerrainWorld';
import { TransportSystems } from './TransportSystems';

function sunPositionFromAngles(elevationDeg: number, azimuthDeg: number, dist = 140): [number, number, number] {
  const phi = THREE.MathUtils.degToRad(90 - elevationDeg);
  const theta = THREE.MathUtils.degToRad(azimuthDeg);
  return [
    dist * Math.sin(phi) * Math.sin(theta),
    dist * Math.cos(phi),
    dist * Math.sin(phi) * Math.cos(theta),
  ];
}

function ProceduralSkyEnvironment({ biome }: { biome: MapBiomeConfig }) {
  const sunPos = useMemo(
    () => sunPositionFromAngles(biome.sunElevation, biome.sunAzimuth, 120),
    [biome.sunElevation, biome.sunAzimuth]
  );

  return (
    <>
      <Sky
        distance={450000}
        sunPosition={sunPos}
        turbidity={biome.skyTurbidity}
        rayleigh={biome.skyRayleigh}
        mieCoefficient={biome.skyMieCoefficient}
        mieDirectionalG={biome.skyMieDirectionalG}
      />

      {/* Environment HDRI procédural sans dépendance réseau externe (100 % compatible offline APK) */}
      <Environment resolution={256} frames={1} environmentIntensity={biome.envIntensity}>
        <Lightformer
          form="ring"
          intensity={1.5}
          color={biome.hemiSky}
          position={[0, 12, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={24}
        />
        <Lightformer
          form="circle"
          intensity={3.0}
          color={biome.sunColor}
          position={[sunPos[0] * 0.15, sunPos[1] * 0.15, sunPos[2] * 0.15]}
          scale={8}
        />
        <Lightformer
          form="rect"
          intensity={0.7}
          color={biome.grassBase}
          position={[0, -6, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={[30, 30, 1]}
        />
      </Environment>

      {/* Brouillard exponentiel teinté horizon : aucun bord de monde visible */}
      <fogExp2 attach="fog" args={[biome.fogColor, biome.fogDensity]} />
    </>
  );
}

const TARGET_MAX_X = 38;
const TARGET_MAX_Z = 34;
const CAMERA_MAX_ABS = 126;

/**
 * Limites strictes anti-bord :
 * Le terrain mesure 440×440 (±220), et la caméra ne peut jamais dépasser ±126.
 * Combiné au brouillard exponentiel `fogExp2`, aucun bord de carte n'est jamais visible.
 */
function CameraBoundsGuard({
  controlsRef,
  activeMapId,
}: {
  controlsRef: React.RefObject<MapControlsImpl | null>;
  activeMapId: string;
}) {
  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;
    controls.target.set(0, 0, 2);
    controls.object.position.set(52, 48, 72);
    controls.update();
  }, [activeMapId, controlsRef]);

  useFrame(() => {
    const controls = controlsRef.current;
    if (!controls) return;
    controls.target.x = THREE.MathUtils.clamp(controls.target.x, -TARGET_MAX_X, TARGET_MAX_X);
    controls.target.z = THREE.MathUtils.clamp(controls.target.z, -TARGET_MAX_Z, TARGET_MAX_Z);
    controls.target.y = THREE.MathUtils.clamp(controls.target.y, 0, 2);

    const cam = controls.object;
    cam.position.x = THREE.MathUtils.clamp(cam.position.x, -CAMERA_MAX_ABS, CAMERA_MAX_ABS);
    cam.position.z = THREE.MathUtils.clamp(cam.position.z, -CAMERA_MAX_ABS, CAMERA_MAX_ABS);
    cam.position.y = Math.max(6, cam.position.y);
  });
  return null;
}

function SceneContents() {
  const controlsRef = useRef<MapControlsImpl | null>(null);
  const activeMapId = useCityStore((s) => s.activeMapId);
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

  const mapDef = getMapDefinition(activeMapId);
  const { biome } = mapDef;
  const population = getPopulation(levels, activeMapId);
  const era = getEraForPopulation(population);
  const defensePct = getDefensePercent(levels);
  const bonusActive = isDefenseBonusActive(defensePct);

  const sunLightPos = useMemo(
    () => sunPositionFromAngles(biome.sunElevation, biome.sunAzimuth, 72),
    [biome.sunElevation, biome.sunAzimuth]
  );

  return (
    <>
      <ProceduralSkyEnvironment biome={biome} />

      {/* Éclairage physique directionnel calibré sur le centre-ville */}
      <hemisphereLight
        args={[biome.hemiSky, biome.hemiGround, biome.hemiIntensity]}
      />
      <directionalLight
        castShadow
        position={sunLightPos}
        intensity={biome.sunIntensity}
        color={biome.sunColor}
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-44}
        shadow-camera-right={44}
        shadow-camera-top={44}
        shadow-camera-bottom={-44}
        shadow-camera-near={10}
        shadow-camera-far={180}
        shadow-bias={-0.0004}
        shadow-normalBias={0.05}
      />
      <directionalLight position={[-50, 28, -45]} intensity={0.42} color="#B8D5F5" />

      {/* Plan invisible de désélection */}
      <mesh
        position={[0, -0.1, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        visible={false}
        onClick={() => selectBuilding(null)}
      >
        <planeGeometry args={[420, 420]} />
        <meshBasicMaterial />
      </mesh>

      {/* Monde continu 440×440 PBR, reliefs, montagnes, forêts instanciées, eau & routes */}
      <TerrainWorld mapDef={mapDef} eraId={era.id} />

      {/* Véhicules 3D (temporairement mis à l'échelle pour Étape 2 ; refondus PBR en Étape 4) */}
      <group scale={[4.2, 4.2, 4.2]}>
        <TransportSystems
          hasStation={levels.station > 0}
          hasPort={levels.port > 0}
          hasAirport={levels.airport > 0}
          expressTech={hasResearch(unlockedResearch, 'train_express')}
        />
      </group>

      {/* Les 9 bâtiments placés selon le layout spacieux de la map active */}
      {BUILDING_LIST.map((def) => {
        const placement = mapDef.layout[def.id];
        return (
          <group key={def.id} position={placement.position} rotation={[0, placement.rotationY, 0]} scale={[4.2, 4.2, 4.2]}>
            <BuildingMesh
              definition={{ ...def, position: [0, 0, 0], rotationY: 0 }}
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
          </group>
        );
      })}

      {/* Caméra tactile avancée MapControls (pan 1 doigt, zoom/rotation 2 doigts) */}
      <MapControls
        ref={controlsRef}
        makeDefault
        target={[0, 0, 2]}
        screenSpacePanning={false}
        enableDamping
        dampingFactor={0.072}
        enablePan
        panSpeed={1.0}
        enableRotate
        rotateSpeed={0.55}
        enableZoom
        zoomSpeed={0.95}
        minDistance={18}
        maxDistance={116}
        minPolarAngle={0.42}
        maxPolarAngle={1.18}
        touches={{
          ONE: THREE.TOUCH.PAN,
          TWO: THREE.TOUCH.DOLLY_ROTATE,
        }}
      />
      <CameraBoundsGuard controlsRef={controlsRef} activeMapId={activeMapId} />
    </>
  );
}

/**
 * Scène 3D principale continue 440×440 avec Sky physique, Environment Lightformers et ACESFilmicToneMapping.
 */
export function TerraCityScene() {
  const activeMapId = useCityStore((s) => s.activeMapId);
  const mapDef = getMapDefinition(activeMapId);
  const [contextLost, setContextLost] = useState(false);

  useEffect(() => {
    setContextLost(false);
  }, []);

  return (
    <div
      className="relative h-full w-full"
      style={{ backgroundColor: mapDef.biome.fogColor }}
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
          camera={{ position: [56, 52, 74], fov: 46, near: 0.8, far: 480 }}
          gl={{
            antialias: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.0,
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
