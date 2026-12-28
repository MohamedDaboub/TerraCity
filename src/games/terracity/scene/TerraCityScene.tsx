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
import { CoastalWorld } from './CoastalWorld';
import { InfrastructureNetwork } from './InfrastructureNetwork';
import { UrbanInfill } from './UrbanInfill';

function sunPositionFromAngles(elevationDeg: number, azimuthDeg: number, dist = 180): [number, number, number] {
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
    () => sunPositionFromAngles(biome.sunElevation, biome.sunAzimuth, 160),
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

      <Environment resolution={256} frames={1} environmentIntensity={biome.envIntensity}>
        <Lightformer form="ring" intensity={1.5} color={biome.hemiSky} position={[0, 12, 0]} rotation={[Math.PI / 2, 0, 0]} scale={24} />
        <Lightformer form="circle" intensity={3.2} color={biome.sunColor} position={[sunPos[0] * 0.12, sunPos[1] * 0.12, sunPos[2] * 0.12]} scale={8} />
        <Lightformer form="rect" intensity={0.65} color={biome.grassBase} position={[0, -6, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[32, 32, 1]} />
      </Environment>

      <fogExp2 attach="fog" args={[biome.fogColor, 0.0029]} />
    </>
  );
}

const TARGET_MAX_X = 76;
const TARGET_MAX_Z = 98;
const TARGET_MIN_Z = -68;
const CAMERA_MAX_ABS = 185;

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
    // Vue cinématique sud→nord : Mer & Pont Suspendu au premier plan, Ville au centre, Barrage & Montagnes au fond !
    controls.target.set(0, 0, 6);
    controls.object.position.set(62, 68, 124);
    controls.update();
  }, [activeMapId, controlsRef]);

  useFrame(() => {
    const controls = controlsRef.current;
    if (!controls) return;
    controls.target.x = THREE.MathUtils.clamp(controls.target.x, -TARGET_MAX_X, TARGET_MAX_X);
    controls.target.z = THREE.MathUtils.clamp(controls.target.z, TARGET_MIN_Z, TARGET_MAX_Z);
    controls.target.y = THREE.MathUtils.clamp(controls.target.y, 0, 4);

    const cam = controls.object;
    cam.position.x = THREE.MathUtils.clamp(cam.position.x, -CAMERA_MAX_ABS, CAMERA_MAX_ABS);
    cam.position.z = THREE.MathUtils.clamp(cam.position.z, -CAMERA_MAX_ABS, CAMERA_MAX_ABS);
    cam.position.y = Math.max(8, cam.position.y);
  });
  return null;
}

function SceneContents() {
  const controlsRef = useRef<MapControlsImpl | null>(null);
  const activeMapId = useCityStore((s) => s.activeMapId);
  const levels = useCityStore((s) => s.levels);
  const modules = useCityStore((s) => s.modules);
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
  const population = getPopulation(levels, activeMapId, modules);
  const era = getEraForPopulation(population);
  const defensePct = getDefensePercent(levels, modules);
  const bonusActive = isDefenseBonusActive(defensePct);
  const isTgv =
    levels.station >= 15 ||
    (modules.station?.tgv_electrification ?? 0) >= 1 ||
    hasResearch(unlockedResearch, 'train_express');

  const sunLightPos = useMemo(
    () => sunPositionFromAngles(biome.sunElevation, biome.sunAzimuth, 110),
    [biome.sunElevation, biome.sunAzimuth]
  );

  return (
    <>
      <ProceduralSkyEnvironment biome={biome} />

      <hemisphereLight args={[biome.hemiSky, biome.hemiGround, biome.hemiIntensity]} />
      <directionalLight
        castShadow
        position={sunLightPos}
        intensity={biome.sunIntensity}
        color={biome.sunColor}
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-95}
        shadow-camera-right={95}
        shadow-camera-top={95}
        shadow-camera-bottom={-95}
        shadow-camera-near={15}
        shadow-camera-far={260}
        shadow-bias={-0.0004}
        shadow-normalBias={0.06}
      />
      <directionalLight position={[-65, 36, -60]} intensity={0.42} color="#B8D5F5" />

      <mesh
        position={[0, -0.2, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        visible={false}
        onClick={() => selectBuilding(null)}
      >
        <planeGeometry args={[620, 620]} />
        <meshBasicMaterial />
      </mesh>

      {/* Géographie côtière continue 640×640 : Montagnes → Retenue → Fleuve → Mer → Pont suspendu → Ville en face */}
      <CoastalWorld biome={biome} eraId={era.id} />

      {/* Réseau routier & ferroviaire 100 % continu + tunnels + trafic instancié + train 5 wagons */}
      <InfrastructureNetwork
        eraId={era.id}
        population={population}
        hasStation={levels.station > 0}
        isTgv={isTgv}
        hasPort={levels.port > 0}
      />

      {/* Densification urbaine automatique InstancedMesh */}
      <UrbanInfill eraId={era.id} population={population} />

      {/* Les 12 secteurs jouables × 6 paliers visuels PBR/GLB */}
      {BUILDING_LIST.map((def) => {
        const placement = mapDef.layout[def.id];
        return (
          <BuildingMesh
            key={`${activeMapId}-${def.id}`}
            definition={{
              ...def,
              position: placement.position,
              rotationY: placement.rotationY,
            }}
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
        );
      })}

      <MapControls
        ref={controlsRef}
        makeDefault
        target={[0, 0, 6]}
        screenSpacePanning={false}
        enableDamping
        dampingFactor={0.072}
        enablePan
        panSpeed={1.05}
        enableRotate
        rotateSpeed={0.55}
        enableZoom
        zoomSpeed={0.95}
        minDistance={24}
        maxDistance={195}
        minPolarAngle={0.38}
        maxPolarAngle={1.2}
        touches={{
          ONE: THREE.TOUCH.PAN,
          TWO: THREE.TOUCH.DOLLY_ROTATE,
        }}
      />
      <CameraBoundsGuard controlsRef={controlsRef} activeMapId={activeMapId} />
    </>
  );
}

export function TerraCityScene() {
  const activeMapId = useCityStore((s) => s.activeMapId);
  const mapDef = getMapDefinition(activeMapId);
  const [contextLost, setContextLost] = useState(false);

  useEffect(() => {
    setContextLost(false);
  }, []);

  return (
    <div className="relative h-full w-full" style={{ backgroundColor: mapDef.biome.fogColor }}>
      {contextLost ? (
        <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center text-slate-900">
          <p className="font-display text-lg font-bold">Rendu 3D en pause</p>
          <p className="mt-2 text-xs text-slate-700">Le contexte graphique a été libéré.</p>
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
          camera={{ position: [62, 68, 124], fov: 46, near: 1.0, far: 720 }}
          gl={{
            antialias: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.02,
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
