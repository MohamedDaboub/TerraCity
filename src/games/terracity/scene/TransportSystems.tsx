import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface TransportSystemsProps {
  hasStation: boolean;
  hasPort: boolean;
  hasAirport: boolean;
  expressTech: boolean;
}

/**
 * Systèmes de transport 3D vivants qui apparaissent dès la construction de :
 * - Gare Ferroviaire : rails + locomotive à vapeur/express + 2 wagons en boucle
 * - Port Fluvial : bateau cargo animé avec sillage blanc sur la rivière turquoise
 * - Aéroport International : avion de ligne survolant la cité en ellipse inclinée
 */
export function TransportSystems({
  hasStation,
  hasPort,
  hasAirport,
  expressTech,
}: TransportSystemsProps) {
  return (
    <group>
      {hasStation && <RailwayAndTrain fast={expressTech} />}
      {hasPort && <RiverCargoBoat fast={expressTech} />}
      {hasAirport && <FlyingAirplane fast={expressTech} />}
    </group>
  );
}

function RailwayAndTrain({ fast }: { fast: boolean }) {
  const trainGroupRef = useRef<THREE.Group>(null);
  const puffRef = useRef<THREE.Mesh>(null);

  const trackCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3(
        [
          new THREE.Vector3(-5.85, 0.04, -2.35),
          new THREE.Vector3(-2.0, 0.04, -2.35),
          new THREE.Vector3(2.0, 0.04, -2.35),
          new THREE.Vector3(5.85, 0.04, -2.35),
          new THREE.Vector3(6.15, 0.04, -4.0),
          new THREE.Vector3(5.85, 0.04, -5.65),
          new THREE.Vector3(0, 0.04, -5.8),
          new THREE.Vector3(-5.85, 0.04, -5.65),
          new THREE.Vector3(-6.15, 0.04, -4.0),
        ],
        true,
        'catmullrom',
        0.35
      ),
    []
  );

  const sleeperTransforms = useMemo(() => {
    const list: { pos: [number, number, number]; rotY: number }[] = [];
    const count = 68;
    for (let i = 0; i < count; i += 1) {
      const t = i / count;
      const p = trackCurve.getPointAt(t);
      const tan = trackCurve.getTangentAt(t);
      list.push({
        pos: [p.x, 0.032, p.z],
        rotY: Math.atan2(tan.x, tan.z),
      });
    }
    return list;
  }, [trackCurve]);

  const railGeo = useMemo(() => new THREE.TubeGeometry(trackCurve, 120, 0.035, 6, true), [trackCurve]);
  const railBedGeo = useMemo(() => new THREE.TubeGeometry(trackCurve, 120, 0.14, 6, true), [trackCurve]);

  useFrame((state) => {
    const speed = fast ? 0.095 : 0.062;
    const t = (state.clock.elapsedTime * speed) % 1;
    const pos = trackCurve.getPointAt(t);
    const next = trackCurve.getPointAt((t + 0.01) % 1);
    if (trainGroupRef.current) {
      trainGroupRef.current.position.copy(pos);
      trainGroupRef.current.lookAt(next);
    }
    if (puffRef.current) {
      const phase = (state.clock.elapsedTime * 2.5) % 1;
      puffRef.current.position.y = 0.56 + phase * 0.45;
      puffRef.current.scale.setScalar(0.6 + phase * 0.9);
      (puffRef.current.material as THREE.MeshBasicMaterial).opacity = (1 - phase) * 0.7;
    }
  });

  return (
    <group>
      {/* Ballast et rail */}
      <mesh geometry={railBedGeo} receiveShadow position={[0, -0.02, 0]} scale={[1, 0.25, 1]}>
        <meshStandardMaterial color="#8B8175" roughness={0.95} />
      </mesh>
      <mesh geometry={railGeo} castShadow>
        <meshStandardMaterial color="#475569" metalness={0.7} roughness={0.3} />
      </mesh>
      {sleeperTransforms.map((s, idx) => (
        <mesh key={idx} position={s.pos} rotation={[0, s.rotY, 0]} receiveShadow>
          <boxGeometry args={[0.38, 0.025, 0.07]} />
          <meshStandardMaterial color="#6D4C34" roughness={0.92} />
        </mesh>
      ))}

      {/* Locomotive + 2 wagons */}
      <group ref={trainGroupRef}>
        {/* Locomotive rouge */}
        <mesh position={[0, 0.22, 0]} castShadow>
          <boxGeometry args={[0.3, 0.28, 0.62]} />
          <meshStandardMaterial color="#DC2626" roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.4, -0.1]} castShadow>
          <boxGeometry args={[0.26, 0.16, 0.24]} />
          <meshStandardMaterial color="#FEF3C7" roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.42, 0.2]} castShadow>
          <cylinderGeometry args={[0.05, 0.06, 0.2, 8]} />
          <meshStandardMaterial color="#1E293B" />
        </mesh>
        <mesh position={[0, 0.22, 0.32]}>
          <sphereGeometry args={[0.055, 8, 8]} />
          <meshStandardMaterial color="#FEF08A" emissive="#FBBF24" emissiveIntensity={1.6} />
        </mesh>
        <mesh ref={puffRef} position={[0, 0.56, 0.16]}>
          <sphereGeometry args={[0.1, 8, 8]} />
          <meshBasicMaterial color="#FFFFFF" transparent opacity={0.65} />
        </mesh>

        {/* Wagon 1 */}
        <mesh position={[0, 0.2, -0.78]} castShadow>
          <boxGeometry args={[0.27, 0.24, 0.56]} />
          <meshStandardMaterial color="#F59E0B" roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.34, -0.78]}>
          <boxGeometry args={[0.29, 0.05, 0.58]} />
          <meshStandardMaterial color="#FFFBEB" roughness={0.5} />
        </mesh>

        {/* Wagon 2 */}
        <mesh position={[0, 0.2, -1.48]} castShadow>
          <boxGeometry args={[0.27, 0.24, 0.56]} />
          <meshStandardMaterial color="#0EA5E9" roughness={0.4} />
        </mesh>
        <mesh position={[0, 0.34, -1.48]}>
          <boxGeometry args={[0.29, 0.05, 0.58]} />
          <meshStandardMaterial color="#FFFBEB" roughness={0.5} />
        </mesh>
      </group>
    </group>
  );
}

function RiverCargoBoat({ fast }: { fast: boolean }) {
  const boatRef = useRef<THREE.Group>(null);
  const wakeRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime * (fast ? 0.52 : 0.36);
    const x = Math.sin(t) * 4.5 + 0.5;
    const facingRight = Math.cos(t) >= 0;
    if (boatRef.current) {
      boatRef.current.position.set(x, -0.02 + Math.sin(state.clock.elapsedTime * 3) * 0.025, 2.28);
      boatRef.current.rotation.y = facingRight ? Math.PI / 2 : -Math.PI / 2;
    }
    if (wakeRef.current) {
      wakeRef.current.scale.set(1 + Math.sin(t * 6) * 0.15, 1, 1);
    }
  });

  return (
    <group ref={boatRef} position={[2.2, -0.02, 2.28]}>
      {/* Coque bleue */}
      <mesh position={[0, 0.12, 0]} castShadow>
        <boxGeometry args={[0.5, 0.22, 1.32]} />
        <meshStandardMaterial color="#1E3A8A" roughness={0.42} />
      </mesh>
      <mesh position={[0, 0.12, 0.72]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <boxGeometry args={[0.35, 0.22, 0.35]} />
        <meshStandardMaterial color="#1E3A8A" roughness={0.42} />
      </mesh>
      {/* Cabine blanche */}
      <mesh position={[0, 0.36, -0.34]} castShadow>
        <boxGeometry args={[0.38, 0.32, 0.36]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.4, -0.15]}>
        <boxGeometry args={[0.3, 0.1, 0.02]} />
        <meshStandardMaterial color="#38BDF8" emissive="#0EA5E9" emissiveIntensity={0.35} />
      </mesh>
      {/* Conteneurs */}
      <mesh position={[-0.08, 0.31, 0.12]} castShadow>
        <boxGeometry args={[0.2, 0.18, 0.4]} />
        <meshStandardMaterial color="#EF4444" roughness={0.5} />
      </mesh>
      <mesh position={[0.12, 0.31, 0.18]} castShadow>
        <boxGeometry args={[0.2, 0.18, 0.4]} />
        <meshStandardMaterial color="#F59E0B" roughness={0.5} />
      </mesh>
      {/* Sillage blanc */}
      <mesh ref={wakeRef} position={[0, 0.01, -0.92]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.42, 0.72]} />
        <meshBasicMaterial color="#FFFFFF" transparent opacity={0.55} />
      </mesh>
    </group>
  );
}

function FlyingAirplane({ fast }: { fast: boolean }) {
  const planeRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime * (fast ? 0.56 : 0.4);
    const rx = 5.4;
    const rz = 4.6;
    const x = Math.cos(t) * rx;
    const z = Math.sin(t) * rz;
    const y = 3.25 + Math.sin(t * 2) * 0.45;
    const nextX = Math.cos(t + 0.08) * rx;
    const nextZ = Math.sin(t + 0.08) * rz;
    const nextY = 3.25 + Math.sin((t + 0.08) * 2) * 0.45;

    if (planeRef.current) {
      planeRef.current.position.set(x, y, z);
      planeRef.current.lookAt(nextX, nextY, nextZ);
      planeRef.current.rotateZ(-0.28);
    }
  });

  return (
    <group ref={planeRef}>
      {/* Fuselage */}
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
        <capsuleGeometry args={[0.12, 0.92, 6, 12]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.28} metalness={0.18} />
      </mesh>
      {/* Nez / verrière */}
      <mesh position={[0, 0.06, 0.44]}>
        <boxGeometry args={[0.16, 0.07, 0.14]} />
        <meshStandardMaterial color="#38BDF8" metalness={0.6} roughness={0.15} />
      </mesh>
      {/* Ailes */}
      <mesh position={[0, 0, 0.05]} castShadow>
        <boxGeometry args={[1.56, 0.04, 0.28]} />
        <meshStandardMaterial color="#E0E7FF" roughness={0.32} />
      </mesh>
      {/* Ailerons arrière */}
      <mesh position={[0, 0.04, -0.48]} castShadow>
        <boxGeometry args={[0.56, 0.035, 0.18]} />
        <meshStandardMaterial color="#4F46E5" roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.18, -0.5]} castShadow>
        <boxGeometry args={[0.04, 0.34, 0.24]} />
        <meshStandardMaterial color="#4F46E5" roughness={0.35} />
      </mesh>
      {/* Réacteurs */}
      <mesh position={[-0.38, -0.08, 0.12]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.055, 0.055, 0.22, 8]} />
        <meshStandardMaterial color="#475569" metalness={0.6} />
      </mesh>
      <mesh position={[0.38, -0.08, 0.12]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.055, 0.055, 0.22, 8]} />
        <meshStandardMaterial color="#475569" metalness={0.6} />
      </mesh>
    </group>
  );
}
