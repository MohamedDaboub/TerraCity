import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { BUILDING_LIST } from '../config/buildings';
import type { EraId } from '../types';
import { getResidentialFacadePBR } from './textures/pbrTextures';

interface UrbanInfillProps {
  eraId: EraId;
  population: number;
}

interface LotSpec {
  x: number;
  z: number;
  w: number;
  d: number;
  baseH: number;
  color: string;
  minEra: EraId;
}

/**
 * Densification urbaine automatique ("Effet Vraie Grande Ville") :
 * Remplit les îlots autour des avenues avec ~170 immeubles instanciés (1 draw call)
 * qui poussent en hauteur et en densité au fil de la population et des 4 Ères.
 */
export function UrbanInfill({ eraId, population }: UrbanInfillProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const roofRef = useRef<THREE.InstancedMesh>(null);
  const facadePbr = useMemo(() => getResidentialFacadePBR('#E6E2D9'), []);

  const allLots = useMemo<LotSpec[]>(() => {
    const lots: LotSpec[] = [];
    let seed = 88123;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };

    const palette = ['#fff4dc', '#f4bc8e', '#fff9e2', '#b6e3df', '#ffdfa8', '#fffbdd'];
    const roadXs = [-54, -16, 16, 46, 74, 97, 102];
    const roadZs = [-46, -34, -22, 2, 22];

    for (let x = -48; x <= 98; x += 6.2) {
      for (let z = -52; z <= 18; z += 5.8) {
        if (z < -28 && x > 14 && x < 42) continue;
        if ([-49,-44,-21,21,51,69,79].some(row=>Math.abs(row-x)<3.8)) continue;
        // Éviter le fleuve central
        if (Math.abs(x) < 13.8) continue;
        // Éviter les avenues et la voie ferrée
        if (roadXs.some((rx) => Math.abs(x - rx) < 5.6)) continue;
        if (roadZs.some((rz) => Math.abs(z - rz) < 5.6)) continue;
        // Éviter les emprises des 12 secteurs principaux
        const hitsMain = BUILDING_LIST.some((b) => {
          const [bx, , bz] = b.position;
          const [fw, fd] = b.footprint;
          return Math.abs(x - bx) < fw * 0.56 + 1.5 && Math.abs(z - bz) < fd * 0.56 + 1.5;
        });
        if (hitsMain) continue;
        if (rand() < 0.22) continue; // respiration / squares

        const minEra: EraId =
          rand() < 0.36 ? 1 : rand() < 0.68 ? 2 : rand() < 0.9 ? 3 : 4;
        lots.push({
          x: x + (rand() - 0.5) * 1.1,
          z: z + (rand() - 0.5) * 1.1,
          w: 3.1 + rand() * 1.7,
          d: 3.0 + rand() * 1.6,
          baseH: 2.6 + rand() * 4.8,
          color: palette[Math.floor(rand() * palette.length)],
          minEra,
        });
      }
    }
    // Trame secondaire sur la rive maritime et les grands îlots de l’est.
    for(const x of [-89,-82,-70,-64,-57,-51,-35,-28,-21,23,30,36,49,56,63,70,83,90]) {
      for (const z of [101,119,125]) {
        if(z===125 && Math.abs(x)<27 || z===101 && Math.abs(x)>46 && Math.abs(x)<61) continue;
        if(z===119 && (Math.abs(x)>45 && Math.abs(x)<64 || x===36 || x===-35)) continue;
        lots.push({x,z,w:4.6,d:4.4,baseH:2.2+rand()*3.4,color:palette[Math.floor(rand()*6)],
          minEra:rand()<.5?1:rand()<.65?2:3});
      }
    }
    for(const x of [55,60,65,83,88,93]){
      for (const z of [-40,-28,-16,-11,-6,8,15]){
        if (z< -22 && x>88 || lots.some(l=>Math.abs(l.x-x)<5 && Math.abs(l.z-z)<5)) continue;
        lots.push({x,z,w:3.9,d:3.7,baseH:1.6+rand()*3.2,color:palette[Math.floor(rand()*6)],
          minEra:rand()<.5?1:rand()<.65?2:3});
      }
    }
    return lots;
  }, []);

  const activeLots = useMemo(
    () => allLots.filter((l) => l.minEra <= eraId),
    [allLots, eraId]
  );

  useEffect(() => {
    const mesh = meshRef.current;
    const roof = roofRef.current;
    if (!mesh || !roof) return;
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();
    const popFactor = Math.min(2.6, 0.72 + Math.log10(Math.max(10, population)) * 0.45);

    activeLots.forEach((l, i) => {
      const h = l.baseH * popFactor;
      dummy.position.set(l.x, h / 2, l.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(l.w, h, l.d);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      color.set(l.color);
      mesh.setColorAt(i, color);

      dummy.position.set(l.x, h + 0.63, l.z);
      dummy.rotation.y = Math.PI / 4;
      dummy.scale.set(l.w+.32,1.3,l.d+.32);
      roof.setColorAt(i, color.set(['#bd4626','#246675','#ee7334','#d84925'][i%4]));
      dummy.updateMatrix();
      roof.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    roof.instanceMatrix.needsUpdate = true;
    if (roof.instanceColor) roof.instanceColor.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [activeLots, population]);

  if (activeLots.length === 0) return null;

  return (
    <group>
      <instancedMesh
        ref={meshRef}
        args={[undefined, undefined, activeLots.length]}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial
          map={facadePbr.map}
          roughnessMap={facadePbr.roughnessMap}
          roughness={0.76}
          metalness={eraId >= 3 ? 0.25 : 0.08}
        />
      </instancedMesh>
      <instancedMesh ref={roofRef} args={[undefined, undefined, activeLots.length]} receiveShadow>
        <coneGeometry args={[0.74, 1, 4]} />
        <meshStandardMaterial roughness={0.86} />
      </instancedMesh>
    </group>
  );
}
