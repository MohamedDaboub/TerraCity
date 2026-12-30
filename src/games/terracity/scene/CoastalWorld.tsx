import {useCityStore} from '../store/useCityStore';
import { Landmark } from './models/CityCraft';
import { bridgeHeight } from './layout';
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { MapBiomeConfig } from '../maps/mapsRegistry';

import { getConcretePBR, getGroundPBR, getWaterNormalMap } from './textures/pbrTextures';

export const COASTAL_WORLD_SIZE = 640;

/** Hauteur continue du terrain 640×640 : montagnes nord → retenue → vallée → fleuve → mer → ville en face */
export function getCoastalTerrainHeight(x: number, z: number): number {
  const absX = Math.abs(x);

  // 1. Ville en Face (Rive opposée / Île Métropole au sud de la baie : z ∈ [78, 244], |x| < 152)
  if (z >= 78 && z <= 244 && absX <= 152) {
    const islandEdgeZ = Math.min((z - 78) / 8, (244 - z) / 14);
    const islandEdgeX = (152 - absX) / 16;
    const mask = Math.min(1, Math.max(0, Math.min(islandEdgeZ, islandEdgeX)));
    const backHill = z > 202 ? Math.pow((z - 202) / 42, 1.5) * 18 : 0;
    const base = -3.8 + mask * (3.8 + backHill);
    if (mask > 0.72 && z < 202) return 0; // plateau urbain plat
    return base;
  }

  // Un seul chenal traverse l’estran, même pendant la transition vers la baie.
  const sea = -3.8 * THREE.MathUtils.smoothstep(z, 24, 31);
  const river = -3.1 * (1 - THREE.MathUtils.smoothstep(absX, 9.5, 13));
  if (z > 24) return Math.min(sea, river);
  const sd = Math.max(0, absX - 108);
  const sideHill =
    Math.max(
      0,
      Math.min(54, sd * 0.55 + Math.pow(sd / 45, 1.5) * 9) +
        Math.sin(x * 0.045 + z * 0.04) * 5.5 * THREE.MathUtils.smoothstep(sd, 0, 14)
    ) *
    (1 - THREE.MathUtils.smoothstep(z, 5, 24));
  if (z >= -64) return sideHill + river;
  const d = -64 - z;
  const noise =
    Math.sin(x * 0.065 + z * 0.04) * 11 +
    Math.cos(x * 0.113 - z * 0.105) * 8 +
    Math.sin(x * 0.29 - z * 0.22) * 2;
  const mountain = Math.max(0, Math.min(74, d * 0.78) + noise * THREE.MathUtils.smoothstep(d, 0, 30));
  const width = 11 + 8 * THREE.MathUtils.smoothstep(d, 4, 36) - 16 * THREE.MathUtils.smoothstep(d, 48, 92);
  const distance = absX - width;
  // La crête basse contient le lac. Le relief s’élève progressivement derrière la rive.
  const bank = THREE.MathUtils.smoothstep(distance, 0, 3);
  const rock = Math.min(8, d * 4) * (1 - THREE.MathUtils.smoothstep(distance, 8, 24));
  const ridge = mountain * THREE.MathUtils.smoothstep(distance, 2, 34);
  const floor = Math.min(mountain, -3 + Math.max(0, d - 98) * 2.5);
  return THREE.MathUtils.lerp(floor, Math.max(rock + ridge, sideHill, floor), bank);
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
    while (list.length < (biome.kind === 'arid' ? 140 : 520) && tries < 6000) {
      tries += 1;
      const x = (rand() - 0.5) * 340;
      const z = -150 + rand() * 390;
      // Garder le cœur urbain, la mer ouverte, la piste aéroport et les axes dégagés
      if (z > -64 && z < 28 && Math.abs(x) < 108) continue;
      if (z > 76 && z < 202 && Math.abs(x) < 136) continue;
      if (Math.abs(z + 46) < 6 || Math.abs(z + 34) < 6 || Math.abs(z + 22) < 6 || Math.abs(z - 2) < 6)
        continue;
      if (Math.abs(x) < 26 && z < 30) continue;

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
    // Alignements d’arbres hors emprise des trottoirs et des terrains constructibles.
    for (const x of [79, 87, 94]) {
      for (const z of [-40, -35, -29, -16, -11, -5, 7, 12, 17]) {
        if (z < -24) continue;
        list.push({ x, y: 0, z, s: 0.52 + rand() * 0.32, c: palette[Math.floor(rand() * 3)] });
      }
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
      if (i % 4 === 1) dummy.scale.set(t.s * .66, t.s * 1.89, t.s * .66);
      else dummy.scale.set(t.s * 1.2, t.s * 1.05, t.s * 1.2);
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
  const cableMatColor = '#ef4524';
  const cableHeight = (z: number) =>
    z < 40
      ? 1 + ((z - 24) * 21.5) / 16
      : z > 74
        ? 22.5 - ((z - 74) * 21.5) / 20
        : 8.2 + 14.3 * ((z - 57) / 17) ** 2;
  const cableGeos = useMemo(
    () =>
      [-4.6, 4.6].map(
        (x) =>
          new THREE.TubeGeometry(
            new THREE.CatmullRomCurve3(
              Array.from({ length: 71 }, (_, i) => new THREE.Vector3(x, cableHeight(24 + i), 24 + i))
            ),
            96,
            0.2,
            6,
            false
          )
      ),
    []
  );
  const suspenders = useMemo(
    () =>
      [-4.6, 4.6].flatMap((x) =>
        Array.from({ length: 15 }, (_, i) => {
          const z = 27 + i * 4.5;
          const base = bridgeHeight(z);
          return { x, z, base, h: cableHeight(z) - base };
        })
      ),
    []
  );

  return (
    <group>
      <Landmark id="bridge" tier={1} />
      {/* Pylônes jumelés rouge vermillon */}
      {[40, 74].map((tz) => (
        <group key={tz} position={[0, 0, tz]}>
          <mesh position={[-4.6, 11.2, 0]} castShadow>
            <boxGeometry args={[1.65, 25.0, 2.2]} />
            <meshStandardMaterial color={cableMatColor} metalness={0.22} roughness={0.38} />
          </mesh>
          <mesh position={[4.6, 11.2, 0]} castShadow>
            <boxGeometry args={[1.65, 25.0, 2.2]} />
            <meshStandardMaterial color={cableMatColor} metalness={0.22} roughness={0.38} />
          </mesh>
          {/* Traverses */}
          <mesh position={[0, 14.5, 0]} castShadow>
            <boxGeometry args={[10.8, 1.2, 1.6]} />
            <meshStandardMaterial color={cableMatColor} metalness={0.22} roughness={0.38} />
          </mesh>
          <mesh position={[0, 22.0, 0]} castShadow>
            <boxGeometry args={[10.8, 1.4, 1.8]} />
            <meshStandardMaterial color={cableMatColor} metalness={0.22} roughness={0.38} />
          </mesh>
          {/* Piles béton en mer */}
          <mesh position={[0, -0.5, 0]} castShadow receiveShadow>
            <boxGeometry args={[12.8, 3.8, 4.4]} />
            <meshStandardMaterial color="#eed4ad" roughness={0.88} />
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
        <mesh key={i} position={[s.x, s.base + s.h / 2, s.z]}>
          <cylinderGeometry args={[0.07, 0.07, s.h, 5]} />
          <meshStandardMaterial color="#CBD5E1" metalness={0.75} roughness={0.3} />
        </mesh>
      ))}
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
      const z = 57 + Math.sin(t * 0.24) * 18;
      ferry1Ref.current.position.set(-16, -0.35 + Math.sin(t * 2) * 0.08, z);
      ferry1Ref.current.rotation.y = Math.cos(t * 0.24) >= 0 ? 0 : Math.PI;
    }
    if (ferry2Ref.current) {
      const x = 25 + Math.sin(t * 0.18 + 1) * 32;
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
    </group>
  );
}

/** Retenue d'eau surélevée, fleuve et grande mer ouverte animée */
function ContinuousWaterBodies({ biome }: { biome: MapBiomeConfig }) {
 const hasDam=useCityStore(s=>s.levels.dam>0);
  const normalMap = useMemo(() => {
    const tex = getWaterNormalMap();
    tex.repeat.set(52, 42);
    return tex;
  }, []);

  useFrame((_, delta) => {
    normalMap.offset.x = (normalMap.offset.x + delta * 0.03) % 1;
    normalMap.offset.y = (normalMap.offset.y + delta * 0.018) % 1;
  });

  return (
    <group>
      {/* Seuil rocheux en amont et source alpine. */}
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * 20, 2.8, -67.5]} castShadow>
          <boxGeometry args={[11, 8, 4]} />
          <meshStandardMaterial color={biome.rockColor} />
        </mesh>
      ))}
      <mesh position={[0, 11, -164]} rotation={[-0.45, 0, 0]}>
        <boxGeometry args={[4, 12, 1]} />
        <meshStandardMaterial color="#b6efff" normalMap={normalMap} />
      </mesh>
      {/* Lac de retenue surélevé en amont du barrage */}
      <mesh position={[0, hasDam?6.2:-.58, -119]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[50, 106]} />
        <meshPhysicalMaterial
          color="#1E6B8A"
          roughness={0.14}
          metalness={0.22}
          normalMap={normalMap}
          normalScale={new THREE.Vector2(0.05, 0.05)}
        />
      </mesh>
      {/* Niveau d’eau commun du fleuve et de la baie. */}
      <mesh position={[0, -0.58, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[1800, 1800]} />
        <meshPhysicalMaterial
          color={biome.waterShallow}
          roughness={0.34}
          metalness={0.07}
          reflectivity={0.45}
          clearcoat={0.21}
          normalMap={normalMap}
          normalScale={new THREE.Vector2(0.13, 0.13)}
        />
      </mesh>
    </group>
  );
}

/**
 * Géographie côtière continue 640×640 :
 * montagnes alpines → retenue & barrage → fleuve → embouchure → grande mer → pont suspendu → ville en face.
 */
export function CoastalWorld({ biome, hasPort }: { biome: MapBiomeConfig; hasPort: boolean }) {
  const groundPbr = useMemo(
    () => getGroundPBR(biome.grassBase, biome.grassSecondary, biome.kind === 'arid' ? 88 : 21),
    [biome.grassBase, biome.grassSecondary, biome.kind]
  );
  const concrete = useMemo(() => getConcretePBR(16, 1), []);

  const terrainGeo = useMemo(() => {
    const stretch = (v: number) => v + Math.sign(v) * Math.max(0, Math.abs(v) - 210) * 7;
    const geo = new THREE.PlaneGeometry(COASTAL_WORLD_SIZE, COASTAL_WORLD_SIZE, 320, 320);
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
      // Les anneaux extérieurs s’étirent au-delà du plan lointain de la caméra.
      const x = stretch(pos.getX(i));
      const z = stretch(pos.getZ(i));
      pos.setX(i, x);
      pos.setZ(i, z);
      const y = getCoastalTerrainHeight(x, z);
      pos.setY(i, y);

      if (y < -0.15) temp.copy(cSand);
      else if (y < 6) temp.copy(cGrass);
      else if (y < 22) temp.copy(cGrass).lerp(cRock, (y - 6) / 16);
      else if (y < 42) temp.copy(cRock).lerp(cMtn, (y - 22) / 20);
      else temp.copy(cMtn).lerp(cSnow, Math.min(1, (y - 42) / 20));

      if (y > 6) {
        const fade = THREE.MathUtils.smoothstep(y, 6, 22);
        temp.lerp(new THREE.Color(temp.r * 5, temp.g * 2.7, temp.b * 8), fade);
      }
      if (y < 6) temp.multiplyScalar(1 + .095 * Math.sin(x*.31 + z*.16) + .065 * Math.cos(z*.55 - x*.45));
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
      <mesh position={[-58, -0.51, 25.8]} receiveShadow>
        <boxGeometry args={[94, 1.35, 3.6]} />
        <meshStandardMaterial map={concrete.map} roughness={0.86} />
      </mesh>
      <mesh position={[58, -0.51, 25.8]} receiveShadow>
        <boxGeometry args={[94, 1.35, 3.6]} />
        <meshStandardMaterial map={concrete.map} roughness={0.86} />
      </mesh>
      {/* Quais béton fluviaux */}
      <mesh position={[-11.4, -0.55, -20]} receiveShadow>
        <boxGeometry args={[1.6, 1.4, 92]} />
        <meshStandardMaterial color="#AEB5BD" roughness={0.88} />
      </mesh>
      <mesh position={[11.4, -0.55, -20]} receiveShadow>
        <boxGeometry args={[1.6, 1.4, 92]} />
        <meshStandardMaterial color="#AEB5BD" roughness={0.88} />
      </mesh>

      {hasPort && <group>
      {/* Petit terminal fluvial à l’abri des ponts. */}
      <group position={[-10, 0, -10]}>
        <mesh position={[0.6, -0.38, 0]}>
          <boxGeometry args={[3, 1, 16]} />
          <meshStandardMaterial color="#b4a89b" />
        </mesh>
        {[-5, -2, 1, 4].map((z, i) => (
          <mesh key={z} position={[0.5, 0.75, z]} castShadow>
            <boxGeometry args={[1.8, 1.3, 2.7]} />
            <meshStandardMaterial color={['#e69331', '#4581a3', '#be5233', '#f6dfb4'][i]} />
          </mesh>
        ))}
        <mesh position={[4, -0.23, 0]}>
          <boxGeometry args={[2.8, 0.85, 11]} />
          <meshStandardMaterial color="#243b54" />
        </mesh>
        <mesh position={[4, 0.69, -3.6]}>
          <boxGeometry args={[2.5, 1.1, 2.5]} />
          <meshStandardMaterial color="#ecede8" />
        </mesh>
        <mesh position={[4, 0.42, 1.2]}>
          <boxGeometry args={[2.35, 0.58, 6]} />
          <meshStandardMaterial color="#c77942" />
        </mesh>
      </group>
      </group>}
      {/* Eaux continues (retenue + cascades + fleuve + grande mer) */}
      <ContinuousWaterBodies biome={biome} />

      {/* Grand Pont Suspendu & Ville en Face */}
      <GrandSuspensionBridge />
      

      {/* Ferries & marina */}
      {hasPort && <BayFerriesAndMarina />}

      {/* Forêts instanciées */}
      <CoastalForest biome={biome} />
    </group>
  );
}
