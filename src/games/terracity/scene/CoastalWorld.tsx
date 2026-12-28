import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { MapBiomeConfig } from '../maps/mapsRegistry';
import type { EraId } from '../types';
import {
  getConcretePBR,
  getGlassFacadePBR,
  getGroundPBR,
  getWaterNormalMap,
} from './textures/pbrTextures';

export const COASTAL_WORLD_SIZE = 640;

/** Hauteur continue du terrain 640×640 : montagnes nord → retenue → vallée → fleuve → mer → ville en face */
export function getCoastalTerrainHeight(x: number, z: number): number {
  const absX = Math.abs(x);

  // 1. Ville en Face (Rive opposée / Île Métropole au sud de la baie : z ∈ [82, 165], |x| < 96)
  if (z >= 78 && z <= 178 && absX <= 112) {
    const islandEdgeZ = Math.min((z - 78) / 8, (178 - z) / 14);
    const islandEdgeX = (112 - absX) / 16;
    const mask = Math.min(1, Math.max(0, Math.min(islandEdgeZ, islandEdgeX)));
    const backHill = z > 136 ? Math.pow((z - 136) / 42, 1.5) * 18 : 0;
    const base = -3.8 + mask * 3.8 + backHill;
    if (mask > 0.72 && z < 136) return 0; // plateau urbain plat
    return base;
  }

  // 2. Grande Mer ouverte (z > 25)
  if (z > 24.5) {
    const drop = Math.min(1, (z - 24.5) / 8.0);
    return -drop * 3.8;
  }

  // 3. Fleuve central nord-sud (z ∈ [-66, 25], |x| < 11.5)
  let riverCut = 0;
  if (z >= -68 && absX < 13.5) {
    const t = Math.max(0, Math.min(1, 1 - (absX - 9.2) / 4.2));
    riverCut = t * t * 2.9;
  }

  // 4. Montagnes nord (z < -66) avec gorge creusée pour la retenue d'eau du barrage
  if (z < -64) {
    const northDist = -64 - z;
    const baseMtn = Math.min(82, northDist * 0.62 + Math.pow(northDist / 26, 1.65) * 8);
    const ridgeNoise =
      Math.sin(x * 0.032) * Math.cos(z * 0.028) * 12 +
      Math.sin(x * 0.07 + z * 0.05) * 5;
    let h = Math.max(0, baseMtn + ridgeNoise * Math.min(1, northDist / 22));

    // Creux de la retenue d'eau en amont du barrage (|x| < 26, z ∈ [-142, -66])
    if (z > -152 && absX < 32) {
      const basinX = Math.max(0, Math.min(1, 1 - (absX - 18) / 14));
      const basinZ = Math.max(0, Math.min(1, 1 - Math.abs(z + 104) / 48));
      const carve = basinX * basinZ;
      h = h * (1 - carve) + 1.5 * carve;
    }
    return Math.max(0, h - riverCut);
  }

  // 5. Versants montagneux latéraux (|x| > 110) où percent les tunnels routiers & ferroviaires
  let sideHill = 0;
  if (absX > 108) {
    const sd = absX - 108;
    sideHill =
      Math.min(54, sd * 0.42 + Math.pow(sd / 45, 1.5) * 10) +
      Math.sin(x * 0.045 + z * 0.04) * 5.5;
  }

  return Math.max(-3.6, sideHill - riverCut);
}

/** Forêt côtière et alpine instanciée (~520 arbres en 2 draw calls) */
function CoastalForest({ biome }: { biome: MapBiomeConfig }) {
  const trunkRef = useRef<THREE.InstancedMesh>(null);
  const crownRef = useRef<THREE.InstancedMesh>(null);

  const trees = useMemo(() => {
    const list: { x: number; y: number; z: number; s: number; c: string }[] = [];
    let seed = 44219;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    const palette = [biome.treePrimary, biome.treeSecondary, biome.treeAccent];
    let tries = 0;
    while (list.length < 520 && tries < 6000) {
      tries += 1;
      const x = (rand() - 0.5) * 340;
      const z = -150 + rand() * 310;
      // Garder le cœur urbain, la mer ouverte, la piste aéroport et les axes dégagés
      if (z > -54 && z < 28 && Math.abs(x) < 108) continue;
      if (z > 76 && z < 138 && Math.abs(x) < 76) continue;
      if (Math.abs(z + 46) < 6 || Math.abs(z + 34) < 6 || Math.abs(z + 22) < 6 || Math.abs(z - 2) < 6) continue;
      if (Math.abs(x) < 14 && z < 30) continue;

      const y = getCoastalTerrainHeight(x, z);
      if (y < 0.25 || y > 32) continue;

      list.push({
        x,
        y,
        z,
        s: 0.85 + rand() * 1.15,
        c: palette[Math.floor(rand() * palette.length)],
      });
    }
    return list;
  }, [biome]);

  useEffect(() => {
    const trunk = trunkRef.current;
    const crown = crownRef.current;
    if (!trunk || !crown) return;
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();

    trees.forEach((t, i) => {
      dummy.position.set(t.x, t.y + 1.1 * t.s, t.z);
      dummy.scale.setScalar(t.s);
      dummy.updateMatrix();
      trunk.setMatrixAt(i, dummy.matrix);

      dummy.position.set(t.x, t.y + 2.9 * t.s, t.z);
      dummy.scale.set(t.s * 1.2, t.s * 0.95, t.s * 1.2);
      dummy.updateMatrix();
      crown.setMatrixAt(i, dummy.matrix);
      color.set(t.c);
      crown.setColorAt(i, color);
    });
    trunk.instanceMatrix.needsUpdate = true;
    crown.instanceMatrix.needsUpdate = true;
    if (crown.instanceColor) crown.instanceColor.needsUpdate = true;
  }, [trees]);

  return (
    <group>
      <instancedMesh ref={trunkRef} args={[undefined, undefined, trees.length]}>
        <cylinderGeometry args={[0.2, 0.3, 2.2, 6]} />
        <meshStandardMaterial color="#594230" roughness={0.95} />
      </instancedMesh>
      <instancedMesh ref={crownRef} args={[undefined, undefined, trees.length]} castShadow receiveShadow>
        <icosahedronGeometry args={[1.65, 1]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.85} />
      </instancedMesh>
    </group>
  );
}

/** Grand Pont Suspendu (type Golden Gate / haubans) reliant la ville principale à la Ville en Face */
function GrandSuspensionBridge() {
  const cableMatColor = '#C2410C';
  const mainSpanZ = [22, 92] as const;
  const length = mainSpanZ[1] - mainSpanZ[0];
  const centerZ = (mainSpanZ[0] + mainSpanZ[1]) / 2;

  const cableGeos = useMemo(() => {
    const buildCurve = (x: number) =>
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(x, 4.2, 22),
          new THREE.Vector3(x, 22.5, 40),
          new THREE.Vector3(x, 8.2, 57),
          new THREE.Vector3(x, 22.5, 74),
          new THREE.Vector3(x, 4.2, 92),
        ]),
        64,
        0.24,
        6,
        false
      );
    return [buildCurve(-4.6), buildCurve(4.6)];
  }, []);

  const suspenders = useMemo(() => {
    const list: { x: number; z: number; h: number }[] = [];
    for (let z = 28; z <= 86; z += 5.5) {
      const distTower = Math.min(Math.abs(z - 40), Math.abs(z - 74));
      const topY = 22.5 - Math.min(13.8, distTower * 0.65);
      const h = Math.max(2, topY - 4.0);
      list.push({ x: -4.6, z, h }, { x: 4.6, z, h });
    }
    return list;
  }, []);

  return (
    <group>
      {/* Tablier autoroutier 2×2 surélevé */}
      <mesh position={[0, 3.6, centerZ]} castShadow receiveShadow>
        <boxGeometry args={[10.4, 0.9, length + 4]} />
        <meshStandardMaterial color="#94A3B8" metalness={0.45} roughness={0.5} />
      </mesh>
      {/* Chaussée asphalte */}
      <mesh position={[0, 4.08, centerZ]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[8.8, length + 4]} />
        <meshStandardMaterial color="#2D333C" roughness={0.86} />
      </mesh>
      {/* Séparateur central */}
      <mesh position={[0, 4.2, centerZ]}>
        <boxGeometry args={[0.35, 0.25, length + 2]} />
        <meshStandardMaterial color="#E2E8F0" />
      </mesh>
      {/* Rampes d'accès nord et sud parfaitement ancrées aux quais */}
      <mesh position={[0, 1.9, 18.0]} rotation={[0.28, 0, 0]} receiveShadow>
        <boxGeometry args={[9.4, 0.6, 13.8]} />
        <meshStandardMaterial color="#333A44" roughness={0.86} />
      </mesh>
      <mesh position={[0, 1.9, 96.0]} rotation={[-0.28, 0, 0]} receiveShadow>
        <boxGeometry args={[9.4, 0.6, 13.8]} />
        <meshStandardMaterial color="#333A44" roughness={0.86} />
      </mesh>

      {/* Pylônes jumelés rouge vermillon */}
      {[40, 74].map((tz) => (
        <group key={tz} position={[0, 0, tz]}>
          <mesh position={[-4.6, 11.2, 0]} castShadow>
            <boxGeometry args={[1.65, 25.0, 2.2]} />
            <meshStandardMaterial color={cableMatColor} metalness={0.42} roughness={0.38} />
          </mesh>
          <mesh position={[4.6, 11.2, 0]} castShadow>
            <boxGeometry args={[1.65, 25.0, 2.2]} />
            <meshStandardMaterial color={cableMatColor} metalness={0.42} roughness={0.38} />
          </mesh>
          {/* Traverses */}
          <mesh position={[0, 14.5, 0]} castShadow>
            <boxGeometry args={[10.8, 1.2, 1.6]} />
            <meshStandardMaterial color={cableMatColor} metalness={0.42} roughness={0.38} />
          </mesh>
          <mesh position={[0, 22.0, 0]} castShadow>
            <boxGeometry args={[10.8, 1.4, 1.8]} />
            <meshStandardMaterial color={cableMatColor} metalness={0.42} roughness={0.38} />
          </mesh>
          {/* Piles béton en mer */}
          <mesh position={[0, -0.5, 0]} castShadow receiveShadow>
            <boxGeometry args={[12.8, 3.8, 4.4]} />
            <meshStandardMaterial color="#9CA3AF" roughness={0.88} />
          </mesh>
          {/* Feux de navigation rouges */}
          <mesh position={[-4.6, 24.1, 0]}>
            <sphereGeometry args={[0.35, 8, 8]} />
            <meshStandardMaterial color="#FCA5A5" emissive="#EF4444" emissiveIntensity={1.8} />
          </mesh>
          <mesh position={[4.6, 24.1, 0]}>
            <sphereGeometry args={[0.35, 8, 8]} />
            <meshStandardMaterial color="#FCA5A5" emissive="#EF4444" emissiveIntensity={1.8} />
          </mesh>
        </group>
      ))}

      {/* Câbles principaux paraboliques + suspentes */}
      {cableGeos.map((geo, i) => (
        <mesh key={i} geometry={geo}>
          <meshStandardMaterial color="#EA580C" metalness={0.65} roughness={0.32} />
        </mesh>
      ))}
      {suspenders.map((s, i) => (
        <mesh key={i} position={[s.x, 4.0 + s.h / 2, s.z]}>
          <cylinderGeometry args={[0.07, 0.07, s.h, 5]} />
          <meshStandardMaterial color="#CBD5E1" metalness={0.75} roughness={0.3} />
        </mesh>
      ))}
    </group>
  );
}

/** Ville en face (Rive opposée) : skyline évolutive, phare & quais maritimes */
function OppositeShoreCity({ eraId }: { eraId: EraId }) {
  const glass = useMemo(() => getGlassFacadePBR('#2C5170', 0.25 + eraId * 0.14), [eraId]);
  const beaconRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (beaconRef.current) beaconRef.current.rotation.y += delta * 1.4;
  });

  const heightScale = eraId === 1 ? 0.55 : eraId === 2 ? 0.85 : eraId === 3 ? 1.15 : 1.48;

  const towers: [number, number, number, number, string][] = [
    [-34, 110, 7, 14, '#CBD5E1'],
    [-24, 108, 6.5, 22, '#94A3B8'],
    [24, 108, 7, 26, '#64748B'],
    [35, 112, 8, 19, '#CBD5E1'],
    [46, 106, 6.5, 15, '#94A3B8'],
    [-44, 116, 7.5, 16, '#E2E8F0'],
    [56, 114, 7, 12, '#CBD5E1'],
    [-56, 112, 7, 13, '#94A3B8'],
    [16, 124, 8, 30, '#475569'],
    [-18, 125, 8.5, 24, '#64748B'],
  ];

  return (
    <group>
      {/* Quai en béton de la rive opposée */}
      <mesh position={[0, 0.05, 84.5]} receiveShadow>
        <boxGeometry args={[178, 1.4, 6.5]} />
        <meshStandardMaterial color="#AEB5BD" roughness={0.86} />
      </mesh>
      {/* Avenue de corniche rive opposée */}
      <mesh position={[0, 0.14, 96]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[156, 4.4]} />
        <meshStandardMaterial color="#2D333C" roughness={0.85} />
      </mesh>
      {/* Skyline évolutive avec vrais toits béton (pas de fenêtres sur le toit !) */}
      {towers.map(([x, z, w, h, col], i) => {
        const hh = h * heightScale;
        return (
          <group key={i} position={[x, 0, z]}>
            <mesh position={[0, hh / 2, 0]} castShadow receiveShadow>
              <boxGeometry args={[w, hh, w * 0.92]} />
              <meshStandardMaterial
                map={glass.map}
                roughnessMap={glass.roughnessMap}
                color={col}
                metalness={0.58}
                roughness={0.28}
                emissive="#1E293B"
                emissiveIntensity={eraId >= 3 ? 0.25 : 0}
              />
            </mesh>
            <mesh position={[0, hh + 0.14, 0]} receiveShadow>
              <boxGeometry args={[w + 0.15, 0.28, w * 0.92 + 0.15]} />
              <meshStandardMaterial color="#4B5563" roughness={0.82} metalness={0.25} />
            </mesh>
          </group>
        );
      })}
      {/* Phare côtier iconique */}
      <group position={[-68, 0, 88]}>
        <mesh position={[0, 6.5, 0]} castShadow>
          <cylinderGeometry args={[1.1, 1.85, 13, 14]} />
          <meshStandardMaterial color="#F8FAFC" roughness={0.45} />
        </mesh>
        <mesh position={[0, 7.2, 0]}>
          <cylinderGeometry args={[1.45, 1.55, 2.8, 14]} />
          <meshStandardMaterial color="#DC2626" roughness={0.45} />
        </mesh>
        <mesh position={[0, 13.8, 0]}>
          <cylinderGeometry args={[1.25, 1.25, 1.6, 12]} />
          <meshStandardMaterial color="#FEF08A" emissive="#F59E0B" emissiveIntensity={1.6} />
        </mesh>
        <mesh ref={beaconRef} position={[0, 13.8, 0]}>
          <boxGeometry args={[28, 0.35, 0.45]} />
          <meshBasicMaterial color="#FEF9C3" transparent opacity={0.18} />
        </mesh>
      </group>
    </group>
  );
}

/** Ferries animés traversant la baie + voiliers dans la marina */
function BayFerriesAndMarina() {
  const ferry1Ref = useRef<THREE.Group>(null);
  const ferry2Ref = useRef<THREE.Group>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (ferry1Ref.current) {
      const z = 56 + Math.sin(t * 0.24) * 24;
      ferry1Ref.current.position.set(-22, -0.35 + Math.sin(t * 2) * 0.08, z);
      ferry1Ref.current.rotation.y = Math.cos(t * 0.24) >= 0 ? 0 : Math.PI;
    }
    if (ferry2Ref.current) {
      const x = 18 + Math.sin(t * 0.18 + 1) * 26;
      ferry2Ref.current.position.set(x, -0.35 + Math.sin(t * 2.2) * 0.08, 60);
      ferry2Ref.current.rotation.y = Math.cos(t * 0.18 + 1) >= 0 ? Math.PI / 2 : -Math.PI / 2;
    }
  });

  return (
    <group>
      {/* Ferry passagers 1 */}
      <group ref={ferry1Ref}>
        <mesh position={[0, 0.55, 0]} castShadow>
          <boxGeometry args={[2.6, 1.1, 7.6]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.35} />
        </mesh>
        <mesh position={[0, 1.45, -0.3]} castShadow>
          <boxGeometry args={[2.2, 0.9, 5.2]} />
          <meshStandardMaterial color="#0284C7" roughness={0.3} />
        </mesh>
      </group>
      {/* Ferry 2 */}
      <group ref={ferry2Ref}>
        <mesh position={[0, 0.55, 0]} castShadow>
          <boxGeometry args={[2.4, 1.0, 6.8]} />
          <meshStandardMaterial color="#F8FAFC" roughness={0.35} />
        </mesh>
        <mesh position={[0, 1.35, 0]} castShadow>
          <boxGeometry args={[2.0, 0.85, 4.6]} />
          <meshStandardMaterial color="#EA580C" roughness={0.35} />
        </mesh>
      </group>
      {/* Petits voiliers amarrés en marina */}
      {[-18, -22, -26].map((mx, idx) => (
        <group key={mx} position={[mx, -0.35, 31 + idx * 1.4]}>
          <mesh position={[0, 0.25, 0]}>
            <boxGeometry args={[1.0, 0.45, 2.8]} />
            <meshStandardMaterial color="#F8FAFC" roughness={0.35} />
          </mesh>
          <mesh position={[0, 1.8, 0]}>
            <cylinderGeometry args={[0.06, 0.08, 3.0, 6]} />
            <meshStandardMaterial color="#CBD5E1" metalness={0.6} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/** Retenue d'eau surélevée, fleuve et grande mer ouverte animée */
function ContinuousWaterBodies({ biome }: { biome: MapBiomeConfig }) {
  const normalMap = useMemo(() => getWaterNormalMap(), []);
  const fallRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    normalMap.offset.x = (normalMap.offset.x + delta * 0.03) % 1;
    normalMap.offset.y = (normalMap.offset.y + delta * 0.018) % 1;
    if (fallRef.current) {
      fallRef.current.children.forEach((child, idx) => {
        const phase = (state.clock.elapsedTime * 1.8 + idx * 0.25) % 1;
        child.position.y = 5.6 - phase * 6.0;
      });
    }
  });

  return (
    <group>
      {/* Lac de retenue surélevé en amont du barrage */}
      <mesh position={[0, 6.2, -110]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[52, 88]} />
        <meshPhysicalMaterial
          color="#1E6B8A"
          roughness={0.14}
          metalness={0.22}
          normalMap={normalMap}
          normalScale={new THREE.Vector2(0.4, 0.4)}
        />
      </mesh>
      {/* Cascades animées des déversoirs du barrage */}
      <group ref={fallRef} position={[0, 0, -64.2]}>
        {[-5.5, -1.8, 1.8, 5.5].map((x) => (
          <mesh key={x} position={[x, 3.0, 0]}>
            <boxGeometry args={[2.2, 1.9, 0.65]} />
            <meshBasicMaterial color="#E0F7FF" transparent opacity={0.78} />
          </mesh>
        ))}
      </group>
      {/* Fleuve continu nord-sud de z = -66 jusqu'à la mer z = +26 */}
      <mesh position={[0, -0.58, -20]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[22, 96]} />
        <meshPhysicalMaterial
          color={biome.waterShallow}
          roughness={0.14}
          metalness={0.22}
          normalMap={normalMap}
          normalScale={new THREE.Vector2(0.45, 0.45)}
          transparent
          opacity={0.92}
        />
      </mesh>
      {/* Grande Mer / Baie s'étendant jusqu'à l'horizon z = +320 */}
      <mesh position={[0, -0.62, 174]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[COASTAL_WORLD_SIZE, 300]} />
        <meshPhysicalMaterial
          color={biome.waterDeep}
          roughness={0.24}
          metalness={0.2}
          reflectivity={0.85}
          clearcoat={0.45}
          normalMap={normalMap}
          normalScale={new THREE.Vector2(0.18, 0.18)}
        />
      </mesh>
    </group>
  );
}

/**
 * Géographie côtière continue 640×640 :
 * montagnes alpines → retenue & barrage → fleuve → embouchure → grande mer → pont suspendu → ville en face.
 */
export function CoastalWorld({ biome, eraId }: { biome: MapBiomeConfig; eraId: EraId }) {
  const groundPbr = useMemo(
    () => getGroundPBR(biome.grassBase, biome.grassSecondary, biome.kind === 'arid' ? 88 : 21),
    [biome.grassBase, biome.grassSecondary, biome.kind]
  );
  const concrete = useMemo(() => getConcretePBR(16, 1), []);

  const terrainGeo = useMemo(() => {
    const geo = new THREE.PlaneGeometry(COASTAL_WORLD_SIZE, COASTAL_WORLD_SIZE, 108, 108);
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
      const y = getCoastalTerrainHeight(x, z);
      pos.setY(i, y);

      if (y < -0.15) temp.copy(cSand);
      else if (y < 6) temp.copy(cGrass);
      else if (y < 22) temp.copy(cGrass).lerp(cRock, (y - 6) / 16);
      else if (y < 42) temp.copy(cRock).lerp(cMtn, (y - 22) / 20);
      else temp.copy(cMtn).lerp(cSnow, Math.min(1, (y - 42) / 20));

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
      {/* Sol continu 640×640 */}
      <mesh geometry={terrainGeo} receiveShadow>
        <meshStandardMaterial
          map={groundPbr.map}
          bumpMap={groundPbr.bumpMap}
          bumpScale={0.14}
          roughnessMap={groundPbr.roughnessMap}
          roughness={0.95}
          vertexColors
        />
      </mesh>

      {/* Promenade du front de mer & quais du fleuve */}
      <mesh position={[-58, 0.08, 25.0]} receiveShadow>
        <boxGeometry args={[94, 1.35, 3.6]} />
        <meshStandardMaterial map={concrete.map} roughness={0.86} />
      </mesh>
      <mesh position={[58, 0.08, 25.0]} receiveShadow>
        <boxGeometry args={[94, 1.35, 3.6]} />
        <meshStandardMaterial map={concrete.map} roughness={0.86} />
      </mesh>
      {/* Quais béton fluviaux */}
      <mesh position={[-11.4, -0.05, -20]} receiveShadow>
        <boxGeometry args={[1.6, 1.4, 92]} />
        <meshStandardMaterial color="#AEB5BD" roughness={0.88} />
      </mesh>
      <mesh position={[11.4, -0.05, -20]} receiveShadow>
        <boxGeometry args={[1.6, 1.4, 92]} />
        <meshStandardMaterial color="#AEB5BD" roughness={0.88} />
      </mesh>

      {/* Eaux continues (retenue + cascades + fleuve + grande mer) */}
      <ContinuousWaterBodies biome={biome} />

      {/* Grand Pont Suspendu & Ville en Face */}
      <GrandSuspensionBridge />
      <OppositeShoreCity eraId={eraId} />

      {/* Ferries & marina */}
      <BayFerriesAndMarina />

      {/* Forêts instanciées */}
      <CoastalForest biome={biome} />
    </group>
  );
}
