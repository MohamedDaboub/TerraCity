import { tr } from '@/i18n';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Lightformer, MapControls, Sky } from '@react-three/drei';
import * as THREE from 'three';
import type { MapControls as MapControlsImpl } from 'three-stdlib';
import type { BuildingId } from '../types';
import { BUILDING_LIST } from '../config/buildings';
import {
  getDefensePercent,
  getEraForPopulation,
  getVisualTier,
  getPopulation,
  hasResearch,
  isDefenseBonusActive,
} from '../engine/formulas';
import { getMapDefinition, type MapBiomeConfig } from '../maps/mapsRegistry';
import { useCityStore } from '../store/useCityStore';
import { DistrictClusterRenderer } from './DistrictClusterRenderer';
import { BuildingMesh } from './BuildingMesh';
import { CoastalWorld, getCoastalTerrainHeight } from './CoastalWorld';
import { InfrastructureNetwork } from './InfrastructureNetwork';


function sunPositionFromAngles(
  elevationDeg: number,
  azimuthDeg: number,
  dist = 180
): [number, number, number] {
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
          intensity={3.2}
          color={biome.sunColor}
          position={[sunPos[0] * 0.12, sunPos[1] * 0.12, sunPos[2] * 0.12]}
          scale={8}
        />
        <Lightformer
          form="rect"
          intensity={0.65}
          color={biome.grassBase}
          position={[0, -6, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={[32, 32, 1]}
        />
      </Environment>

      <fog attach="fog" args={[biome.fogColor, 204, 380]} />
    </>
  );
}

const TARGET_MAX_X = 136;
const TARGET_MAX_Z = 202;
const TARGET_MIN_Z = -68;
const startTarget = new THREE.Vector3(0, 0, 8);

function CameraBoundsGuard({
  controlsRef,
  activeMapId,
}: {
  controlsRef: React.RefObject<MapControlsImpl | null>;
  activeMapId: string;
}) {
  const selected = useCityStore((s) => s.selectedBuildingId);
  const tier = useCityStore((s) => (selected ? getVisualTier(s.levels[selected]) : 0));
  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;
    const overview = () => {
      controls.target.copy(startTarget);
      controls.object.position.set(44, 129, 166);
      controls.update();
    };
    if (selected) {
      const [x, , z] = getMapDefinition(useCityStore.getState().activeMapId).layout[selected].position;
      // Garder le centre du terrain sur l’axe de vue, au-dessus de la fiche.
      const size: Partial<Record<BuildingId, number>> = {
        stadium: 1.53, park: 1.58, resort: 1.31, culture: 1.04,
        airport: 2.95,
        dam: 1.94,
        energy: 2.05,
        business: 2.45,
        port: 1.52,
        station: 1.48,
      };
      const scale =
        (size[selected] ?? 1.23) + (tier >= 2 ? .54 : 0) +
        Math.max(0, tier - 1) * (selected === 'business' ? 0.26 : selected === 'commercial' ? 0.16 : 0.073);
      const coast = selected === "resort" ? -1 : 1;
      controls.target.set(x + 2.55 * scale, 0, z + coast * 5.1 * scale);
      controls.object.position.set(x + 17.5 * scale, (selected === "stadium" ? 37 : 29) * scale, z + coast * 35 * scale);
      controls.update();
    } else overview();
    const zoom = (event: Event) => {
      const factor = (event as CustomEvent<number|'south'>).detail;
      if(factor==='south'){
        controls.target.set(0,0,154);
        controls.object.position.set(17,145,288);
        controls.update();
        return;
      }
      if (!factor) return overview();
      const offset = controls.object.position.clone().sub(controls.target);
      const distance = THREE.MathUtils.clamp(offset.length() * factor, 24, 295);
      controls.object.position.copy(controls.target).add(offset.setLength(distance));
      controls.update();
    };
    window.addEventListener('city-zoom', zoom);
    return () => window.removeEventListener('city-zoom', zoom);
  }, [activeMapId, controlsRef, selected, tier]);

  useFrame(() => {
    const controls = controlsRef.current;
    if (!controls) return;
    const t = controls.target;
    const dx = THREE.MathUtils.clamp(t.x, -TARGET_MAX_X, TARGET_MAX_X) - t.x;
    const dz = THREE.MathUtils.clamp(t.z, TARGET_MIN_Z, TARGET_MAX_Z) - t.z;
    // Déplacer ensemble caméra et cible préserve le zoom et l’angle aux butées.
    const cam = controls.object.position;
    cam.x += dx;
    cam.z += dz;
    cam.y = Math.max(8, cam.y - t.y, getCoastalTerrainHeight(cam.x, cam.z) + 4);
    controls.object.lookAt(t.x + dx, 0, t.z + dz);
    t.set(t.x + dx, 0, t.z + dz);
  });
  return null;
}

function SceneContents() {
  const controlsRef = useRef<MapControlsImpl | null>(null);
  const activeMapId = useCityStore((s) => s.activeMapId);
  const levels = useCityStore((s) => s.levels);
  const modules = useCityStore((s) => s.modules);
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
      <CoastalWorld biome={biome} hasPort={levels.port > 0} />

      {/* Réseau routier & ferroviaire 100 % continu + tunnels + trafic instancié + train 5 wagons */}
      <InfrastructureNetwork
        eraId={era.id}
        population={population}
        hasStation={levels.station > 0}
        isTgv={isTgv}
        hasPort={levels.port > 0}
      />

      <DistrictClusterRenderer levels={levels} />
      {/* Les 16 secteurs jouables × 6 paliers visuels PBR/GLB */}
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
        maxDistance={295}
        minPolarAngle={0.38}
        maxPolarAngle={1.1}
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
          <p className="font-display text-lg font-bold">{tr("Rendu 3D en pause")}</p>
          <p className="mt-2 text-xs text-slate-700">{tr("Le contexte graphique a été libéré.")}</p>
          <button
            type="button"
            onClick={() => setContextLost(false)}
            className="mt-4 rounded-xl bg-amber-400 px-4 py-2 text-xs font-bold text-slate-950"
          >
            {tr("Recharger la carte")}
          </button>
        </div>
      ) : (
        <Canvas
          shadows="soft"
          dpr={[1, 1.5]}
          camera={{ position: [44, 129, 166], fov: 46, near: 1.0, far: 720 }}
          gl={{
            antialias: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.09,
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
