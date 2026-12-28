import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { MapBiomeConfig, MapDefinition } from '../maps/mapsRegistry';
import type { EraId } from '../types';
import {
  getAsphaltPBR,
  getConcretePBR,
  getGroundPBR,
  getWaterNormalMap,
} from './textures/pbrTextures';

export const WORLD_SIZE = 440;

function pseudoNoise(x: number, z: number): number {
  return (
    Math.sin(x * 0.042 + 0.8) * Math.cos(z * 0.039 - 0.5) * 0.5 +
    Math.sin(x * 0.095 - z * 0.072) * 0.3 +
    Math.cos(x * 0.021 + z * 0.025) * 0.65
  );
}

/** Fonction de hauteur continue : plateau plat central, rivière/océan, collines & montagnes lointaines */
export function getTerrainHeight(x: number, z: number, biome: MapBiomeConfig): number {
  const riverHalfW = biome.riverWidth * 0.5;

  // Plan d'eau (creusé proprement)
  let waterDepth = 0;
  if (biome.waterMode === 'river' || biome.waterMode === 'basin') {
    const curveZ = biome.riverZ + Math.sin(x * 0.032) * (biome.waterMode === 'river' ? 2.4 : 1.2);
    const distRiver = Math.abs(z - curveZ);
    if (distRiver < riverHalfW + 3.2) {
      const t = Math.max(0, Math.min(1, 1 - (distRiver - (riverHalfW - 0.8)) / 4.0));
      waterDepth = t * t * 2.8;
    }
  } else if (biome.waterMode === 'ocean') {
    // Côte sud naturelle ouverte vers l'horizon
    const coastZ = biome.riverZ + Math.sin(x * 0.025) * 3.0;
    if (z > coastZ - 4.0) {
      const t = Math.max(0, Math.min(1, (z - (coastZ - 4.0)) / 9.0));
      waterDepth = t * t * 3.8;
    }
  }

  // Distance depuis le plateau central constructible
  const dx = Math.max(0, Math.abs(x) - 34);
  const dz = Math.max(0, Math.abs(z) - (biome.waterMode === 'ocean' ? 28 : 34));
  const distEdge = Math.hypot(dx, dz);

  // Pas de montagnes dans l'océan sud
  const suppressSouthOcean = biome.waterMode === 'ocean' && z > biome.riverZ + 2;
  let hillH = 0;
  if (distEdge > 0 && !suppressSouthOcean) {
    const n = pseudoNoise(x, z);
    const gentle = Math.min(1, distEdge / 38);
    const mountainFactor = Math.max(0, Math.min(1, (distEdge - 28) / 80));
    hillH =
      gentle * (5.5 + n * 4.5) +
      mountainFactor * mountainFactor * (34 + Math.abs(Math.sin(x * 0.028 + z * 0.022)) * 28);
  }

  return Math.max(-4.2, hillH - waterDepth);
}

function InstancedForest({ biome }: { biome: MapBiomeConfig }) {
  const trunkRef = useRef<THREE.InstancedMesh>(null);
  const crownRef = useRef<THREE.InstancedMesh>(null);
  const crownTopRef = useRef<THREE.InstancedMesh>(null);

  const transforms = useMemo(() => {
    const list: { x: number; y: number; z: number; scale: number; rot: number; tint: string }[] = [];
    const countTarget = Math.round(460 * biome.treeDensity);
    let seed = 918273;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };

    const tints = [biome.treePrimary, biome.treeSecondary, biome.treeAccent];
    let tries = 0;
    while (list.length < countTarget && tries < countTarget * 10) {
      tries += 1;
      const angle = rand() * Math.PI * 2;
      const radius = 33 + Math.pow(rand(), 0.72) * 115;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;

      // Ne pas placer d'arbres sur les axes autoroutiers
      if (Math.abs(x) < 6.5 || Math.abs(z - 5.2) < 5.5) continue;

      const y = getTerrainHeight(x, z, biome);
      if (y < 0.35 || y > 26) continue;

      list.push({
        x,
        y,
        z,
        scale: 0.78 + rand() * 0.95,
        rot: rand() * Math.PI * 2,
        tint: tints[Math.floor(rand() * tints.length)],
      });
    }
    return list;
  }, [biome]);

  useEffect(() => {
    const trunk = trunkRef.current;
    const crown = crownRef.current;
    const crownTop = crownTopRef.current;
    if (!trunk || !crown || !crownTop) return;

    const dummy = new THREE.Object3D();
    const color = new THREE.Color();

    transforms.forEach((t, i) => {
      dummy.position.set(t.x, t.y + 1.0 * t.scale, t.z);
      dummy.rotation.set(0, t.rot, 0);
      dummy.scale.set(t.scale, t.scale, t.scale);
      dummy.updateMatrix();
      trunk.setMatrixAt(i, dummy.matrix);

      dummy.position.set(t.x, t.y + 2.6 * t.scale, t.z);
      dummy.scale.set(t.scale * 1.15, t.scale * 0.92, t.scale * 1.15);
      dummy.updateMatrix();
      crown.setMatrixAt(i, dummy.matrix);
      color.set(t.tint);
      crown.setColorAt(i, color);

      dummy.position.set(t.x + 0.35 * t.scale, t.y + 3.45 * t.scale, t.z - 0.25 * t.scale);
      dummy.scale.set(t.scale * 0.78, t.scale * 0.72, t.scale * 0.78);
      dummy.updateMatrix();
      crownTop.setMatrixAt(i, dummy.matrix);
      color.set(t.tint).offsetHSL(0, 0, 0.05);
      crownTop.setColorAt(i, color);
    });

    trunk.instanceMatrix.needsUpdate = true;
    crown.instanceMatrix.needsUpdate = true;
    crownTop.instanceMatrix.needsUpdate = true;
    if (crown.instanceColor) crown.instanceColor.needsUpdate = true;
    if (crownTop.instanceColor) crownTop.instanceColor.needsUpdate = true;
  }, [transforms]);

  if (transforms.length === 0) return null;

  return (
    <group>
      <instancedMesh ref={trunkRef} args={[undefined, undefined, transforms.length]} receiveShadow>
        <cylinderGeometry args={[0.18, 0.28, 2.0, 6]} />
        <meshStandardMaterial color="#5A4230" roughness={0.95} />
      </instancedMesh>
      <instancedMesh ref={crownRef} args={[undefined, undefined, transforms.length]} castShadow receiveShadow>
        <icosahedronGeometry args={[1.55, 1]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.86} />
      </instancedMesh>
      <instancedMesh ref={crownTopRef} args={[undefined, undefined, transforms.length]}>
        <dodecahedronGeometry args={[1.25, 1]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.84} />
      </instancedMesh>
    </group>
  );
}

/** Eau réaliste étendue jusqu'à l'horizon avec normal map animée & reflets du ciel HDRI */
function RealisticWater({ biome }: { biome: MapBiomeConfig }) {
  const normalMap = useMemo(() => getWaterNormalMap(), []);
  const matRef = useRef<THREE.MeshPhysicalMaterial>(null);

  useFrame((_, delta) => {
    normalMap.offset.x = (normalMap.offset.x + delta * 0.035) % 1;
    normalMap.offset.y = (normalMap.offset.y + delta * 0.015) % 1;
  });

  const isOcean = biome.waterMode === 'ocean';
  const depth = isOcean ? 260 : biome.riverWidth + 8;
  const centerZ = isOcean ? biome.riverZ + depth / 2 - 4 : biome.riverZ;

  return (
    <mesh position={[0, -0.58, centerZ]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[WORLD_SIZE, depth]} />
      <meshPhysicalMaterial
        ref={matRef}
        color={biome.waterShallow}
        roughness={0.14}
        metalness={0.18}
        reflectivity={0.9}
        clearcoat={0.7}
        clearcoatRoughness={0.1}
        normalMap={normalMap}
        normalScale={new THREE.Vector2(0.45, 0.45)}
        transparent
        opacity={0.9}
      />
    </mesh>
  );
}

/** Réseau routier PBR réaliste filant vers l'horizon (plus aucun bout de route flottant) */
function RealisticRoads({ mapDef, eraId }: { mapDef: MapDefinition; eraId: EraId }) {
  const asphaltLong = useMemo(() => getAsphaltPBR(26, 1, true), []);
  const asphaltCross = useMemo(() => getAsphaltPBR(14, 1, true), []);
  const asphaltShort = useMemo(() => getAsphaltPBR(6, 1, true), []);
  const concrete = useMemo(() => getConcretePBR(24, 1), []);
  const { riverZ, riverWidth, waterMode } = mapDef.biome;

  const showBridge = waterMode !== 'ocean';
  const bridgeLen = riverWidth + 4;

  return (
    <group>
      {/* Grande avenue principale Est-Ouest filant jusqu'à l'horizon */}
      <mesh position={[0, 0.06, 5.2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[WORLD_SIZE, 4.6]} />
        <meshStandardMaterial
          map={asphaltLong.map}
          bumpMap={asphaltLong.bumpMap}
          bumpScale={0.04}
          roughnessMap={asphaltLong.roughnessMap}
          roughness={0.85}
        />
      </mesh>
      {/* Trottoirs béton Est-Ouest */}
      <mesh position={[0, 0.045, 2.55]} receiveShadow>
        <boxGeometry args={[92, 0.09, 0.85]} />
        <meshStandardMaterial map={concrete.map} roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.045, 7.85]} receiveShadow>
        <boxGeometry args={[92, 0.09, 0.85]} />
        <meshStandardMaterial map={concrete.map} roughness={0.9} />
      </mesh>

      {/* Axe Nord-Sud principal filant vers les montagnes nord */}
      <mesh position={[0, 0.062, -106]} rotation={[-Math.PI / 2, 0, Math.PI / 2]} receiveShadow>
        <planeGeometry args={[224, 4.2]} />
        <meshStandardMaterial
          map={asphaltCross.map}
          bumpMap={asphaltCross.bumpMap}
          bumpScale={0.04}
          roughnessMap={asphaltCross.roughnessMap}
          roughness={0.85}
        />
      </mesh>

      {/* Avenue nord reliant Défense / Recherche / Gare */}
      <mesh position={[0, 0.061, -11.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[56, 3.2]} />
        <meshStandardMaterial
          map={asphaltShort.map}
          bumpMap={asphaltShort.bumpMap}
          bumpScale={0.03}
          roughness={0.85}
        />
      </mesh>

      {/* Prolongement Sud + Pont routier réaliste */}
      {showBridge && (
        <>
          <mesh position={[0, 0.062, 120]} rotation={[-Math.PI / 2, 0, Math.PI / 2]} receiveShadow>
            <planeGeometry args={[204, 4.2]} />
            <meshStandardMaterial
              map={asphaltCross.map}
              bumpMap={asphaltCross.bumpMap}
              bumpScale={0.04}
              roughness={0.85}
            />
          </mesh>
          {/* Avenue sud reliant Énergie / Aéroport / Port */}
          <mesh position={[0, 0.061, 18.8]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[56, 3.2]} />
            <meshStandardMaterial map={asphaltShort.map} roughness={0.85} />
          </mesh>
          {/* Pont routier béton & acier à garde-corps */}
          <group position={[0, 0.14, riverZ]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[5.4, 0.45, bridgeLen]} />
              <meshStandardMaterial map={concrete.map} roughness={0.8} />
            </mesh>
            <mesh position={[0, 0.24, 0]} rotation={[-Math.PI / 2, 0, Math.PI / 2]}>
              <planeGeometry args={[bridgeLen, 4.2]} />
              <meshStandardMaterial map={asphaltShort.map} roughness={0.82} />
            </mesh>
            <mesh position={[-2.5, 0.62, 0]} castShadow>
              <boxGeometry args={[0.25, 0.78, bridgeLen]} />
              <meshStandardMaterial color="#CBD5E1" roughness={0.6} metalness={0.25} />
            </mesh>
            <mesh position={[2.5, 0.62, 0]} castShadow>
              <boxGeometry args={[0.25, 0.78, bridgeLen]} />
              <meshStandardMaterial color="#CBD5E1" roughness={0.6} metalness={0.25} />
            </mesh>
            {/* Piles de pont dans l'eau */}
            {[-bridgeLen * 0.25, bridgeLen * 0.25].map((zOff, i) => (
              <mesh key={i} position={[0, -1.2, zOff]} castShadow>
                <boxGeometry args={[4.6, 2.2, 0.9]} />
                <meshStandardMaterial color="#8A929A" roughness={0.9} />
              </mesh>
            ))}
            {/* Haubans modernes dès l'Ère 3 */}
            {eraId >= 3 && (
              <>
                <mesh position={[-2.45, 3.2, 0]} castShadow>
                  <boxGeometry args={[0.45, 6.2, 0.55]} />
                  <meshStandardMaterial color="#E2E8F0" metalness={0.35} roughness={0.4} />
                </mesh>
                <mesh position={[2.45, 3.2, 0]} castShadow>
                  <boxGeometry args={[0.45, 6.2, 0.55]} />
                  <meshStandardMaterial color="#E2E8F0" metalness={0.35} roughness={0.4} />
                </mesh>
              </>
            )}
          </group>
        </>
      )}

      {/* Lampadaires urbains le long de l'avenue principale dès Ère 2 */}
      {eraId >= 2 &&
        [-28, -18, -8, 8, 18, 28].map((x) => (
          <group key={x} position={[x, 0, 2.55]}>
            <mesh position={[0, 1.35, 0]} castShadow>
              <cylinderGeometry args={[0.06, 0.08, 2.7, 6]} />
              <meshStandardMaterial color="#334155" metalness={0.65} roughness={0.35} />
            </mesh>
            <mesh position={[0, 2.72, 0.35]}>
              <boxGeometry args={[0.18, 0.09, 0.65]} />
              <meshStandardMaterial
                color="#F8FAFC"
                emissive={eraId >= 3 ? '#FDE68A' : '#000000'}
                emissiveIntensity={eraId >= 3 ? 1.5 : 0}
              />
            </mesh>
          </group>
        ))}
    </group>
  );
}

/**
 * Monde continu 440×440 sans aucun bord visible :
 * - Reliefs naturels, collines, chaînes de montagnes vertex-colored
 * - Textures PBR haute définition (`bumpMap` + `roughnessMap`)
 * - Forêts instanciées (`InstancedMesh`)
 * - Eau réaliste avec normal map animée
 * - Autoroutes & ponts filant vers l'horizon
 */
export function TerrainWorld({ mapDef, eraId }: { mapDef: MapDefinition; eraId: EraId }) {
  const { biome } = mapDef;
  const groundPbr = useMemo(
    () => getGroundPBR(biome.grassBase, biome.grassSecondary, biome.kind === 'arid' ? 99 : 42),
    [biome.grassBase, biome.grassSecondary, biome.kind]
  );

  const terrainGeo = useMemo(() => {
    const geo = new THREE.PlaneGeometry(WORLD_SIZE, WORLD_SIZE, 92, 92);
    geo.rotateX(-Math.PI / 2);

    const pos = geo.attributes.position as THREE.BufferAttribute;
    const colors = new Float32Array(pos.count * 3);
    const cGrass = new THREE.Color('#FFFFFF');
    const cSand = new THREE.Color(biome.sandColor);
    const cRock = new THREE.Color(biome.rockColor);
    const cMtn = new THREE.Color(biome.mountainColor);
    const cSnow = new THREE.Color(biome.mountainSnow);
    const temp = new THREE.Color();

    for (let i = 0; i < pos.count; i += 1) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const y = getTerrainHeight(x, z, biome);
      pos.setY(i, y);

      if (y < -0.15) {
        temp.copy(cSand);
      } else if (y < 4.5) {
        temp.copy(cGrass);
      } else if (y < 18) {
        temp.copy(cGrass).lerp(cRock, (y - 4.5) / 13.5);
      } else if (y < 34) {
        temp.copy(cRock).lerp(cMtn, (y - 18) / 16);
      } else {
        temp.copy(cMtn).lerp(cSnow, Math.min(1, (y - 34) / 18));
      }
      colors[i * 3] = temp.r;
      colors[i * 3 + 1] = temp.g;
      colors[i * 3 + 2] = temp.b;
    }

    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    return geo;
  }, [biome]);

  return (
    <group>
      {/* Immense terrain continu 440×440 */}
      <mesh geometry={terrainGeo} receiveShadow>
        <meshStandardMaterial
          map={groundPbr.map}
          bumpMap={groundPbr.bumpMap}
          bumpScale={0.14}
          roughnessMap={groundPbr.roughnessMap}
          roughness={0.94}
          vertexColors
        />
      </mesh>

      {/* Eau réaliste animée vers l'horizon */}
      <RealisticWater biome={biome} />

      {/* Autoroutes & ponts réalistes vers l'horizon */}
      <RealisticRoads mapDef={mapDef} eraId={eraId} />

      {/* Forêts denses instanciées (2 draw calls -> 60 FPS mobile) */}
      <InstancedForest biome={biome} />
    </group>
  );
}
