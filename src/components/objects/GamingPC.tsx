import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { CuboidCollider, RigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { getGameEngineScreenTexture, getOakFloorPBR } from '../../utils/textures';
import { InteractiveBeacon } from './InteractiveBeacon';

interface ObjectProps {
  isHighlighted: boolean;
  isDiscovered: boolean;
  onSelect: () => void;
}

/**
 * OBJECT 2 — GAMING PC (Game Development & Unreal Engine 5 Rig)
 * Tempered-glass workstation tower with visible internal GPU & cooler hardware,
 * curved UE5 viewport display, controller, and aluminum headphone stand.
 */
export function GamingPC({ isHighlighted, isDiscovered, onSelect }: ObjectProps) {
  const gameTex = useMemo(() => getGameEngineScreenTexture(), []);
  const walnutPbr = useMemo(() => getOakFloorPBR(), []);
  const fan1Ref = useRef<THREE.Mesh>(null);
  const fan2Ref = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (fan1Ref.current) fan1Ref.current.rotation.z += delta * 5.2;
    if (fan2Ref.current) fan2Ref.current.rotation.z -= delta * 5.2;
  });

  return (
    <group
      position={[-3.6, 0, -3.25]}
      rotation={[0, 0.28, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
      onPointerOver={() => {
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto';
      }}
    >
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[0.82, 0.5, 0.5]} position={[0, 0.5, 0]} />
      </RigidBody>

      {/* Dark Walnut / Charcoal Desk Wing */}
      <mesh position={[0, 0.78, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.6, 0.055, 0.9]} />
        <meshStandardMaterial
          map={walnutPbr.map}
          normalMap={walnutPbr.normalMap}
          color="#584333"
          roughness={0.55}
        />
      </mesh>
      {[
        [-0.7, 0.38, -0.34],
        [0.7, 0.38, -0.34],
        [-0.7, 0.38, 0.34],
        [0.7, 0.38, 0.34],
      ].map(([x, y, z], i) => (
        <mesh key={i} position={[x, y, z]} castShadow>
          <boxGeometry args={[0.05, 0.76, 0.05]} />
          <meshStandardMaterial color="#1a1d24" metalness={0.78} roughness={0.32} />
        </mesh>
      ))}

      {/* Brushed Aluminum & Tempered Glass PC Tower */}
      <group position={[-0.48, 1.07, -0.05]}>
        {/* Main Chassis */}
        <mesh castShadow>
          <boxGeometry args={[0.28, 0.52, 0.48]} />
          <meshStandardMaterial
            color={isHighlighted ? '#2b3242' : '#181b22'}
            metalness={0.7}
            roughness={0.32}
          />
        </mesh>
        {/* Internal Dark Motherboard & CPU Cooler + Horizontal GPU Shroud */}
        <mesh position={[0.02, 0.05, -0.04]}>
          <boxGeometry args={[0.14, 0.16, 0.14]} />
          <meshStandardMaterial color="#2a2f3a" metalness={0.8} roughness={0.28} />
        </mesh>
        <mesh position={[0.04, -0.09, 0.02]}>
          <boxGeometry args={[0.16, 0.055, 0.3]} />
          <meshStandardMaterial color="#323846" metalness={0.75} roughness={0.28} />
        </mesh>
        {/* Subtle Warm White / Amber Internal Accent Strip */}
        <mesh position={[0.08, 0.19, 0]}>
          <boxGeometry args={[0.02, 0.015, 0.38]} />
          <meshStandardMaterial color="#ffe4bd" emissive="#ffd199" emissiveIntensity={1.2} />
        </mesh>

        {/* Reflective Tempered Glass Side Window */}
        <mesh position={[0.143, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[0.42, 0.44]} />
          <meshPhysicalMaterial
            color="#202836"
            transparent
            opacity={0.45}
            roughness={0.06}
            metalness={0.1}
            reflectivity={0.95}
            clearcoat={1}
          />
        </mesh>

        {/* Subtle Intake Fans Behind Mesh Front */}
        <mesh ref={fan1Ref} position={[0, 0.11, 0.244]}>
          <torusGeometry args={[0.07, 0.012, 8, 18]} />
          <meshStandardMaterial color="#94a3b8" emissive="#cbd5e1" emissiveIntensity={0.6} />
        </mesh>
        <mesh ref={fan2Ref} position={[0, -0.09, 0.244]}>
          <torusGeometry args={[0.07, 0.012, 8, 18]} />
          <meshStandardMaterial color="#94a3b8" emissive="#cbd5e1" emissiveIntensity={0.6} />
        </mesh>
      </group>

      {/* Unreal Engine 5 Display Monitor */}
      <group position={[0.26, 1.18, -0.18]}>
        <mesh position={[0, -0.24, -0.03]} castShadow>
          <cylinderGeometry args={[0.026, 0.04, 0.3, 12]} />
          <meshStandardMaterial color="#1f232b" metalness={0.8} roughness={0.28} />
        </mesh>
        <mesh castShadow>
          <boxGeometry args={[0.88, 0.48, 0.026]} />
          <meshStandardMaterial
            color={isHighlighted ? '#8b5cf6' : '#181c24'}
            metalness={0.65}
            roughness={0.3}
          />
        </mesh>
        <mesh position={[0, 0, 0.015]}>
          <planeGeometry args={[0.84, 0.44]} />
          <meshStandardMaterial
            map={gameTex}
            emissive="#d8c8f8"
            emissiveMap={gameTex}
            emissiveIntensity={isHighlighted ? 0.95 : 0.72}
            roughness={0.14}
          />
        </mesh>
      </group>

      {/* Wireless Controller */}
      <group position={[0.22, 0.83, 0.22]} rotation={[0, -0.25, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.2, 0.042, 0.12]} />
          <meshStandardMaterial color="#e5e7eb" roughness={0.42} />
        </mesh>
      </group>

      {/* Brushed Aluminum Headphone Stand & Over-Ear Studio Headphones */}
      <group position={[0.64, 0.81, 0.08]}>
        <mesh position={[0, 0.14, 0]} castShadow>
          <cylinderGeometry args={[0.012, 0.035, 0.28, 12]} />
          <meshStandardMaterial color="#252932" metalness={0.82} roughness={0.24} />
        </mesh>
        <mesh position={[0, 0.26, 0]} rotation={[0, Math.PI / 2, 0]} castShadow>
          <torusGeometry args={[0.082, 0.015, 10, 20, Math.PI]} />
          <meshStandardMaterial color="#1e222b" roughness={0.55} />
        </mesh>
        <mesh position={[-0.082, 0.2, 0]}>
          <cylinderGeometry args={[0.038, 0.038, 0.034, 14]} />
          <meshStandardMaterial color="#2c313c" roughness={0.45} />
        </mesh>
        <mesh position={[0.082, 0.2, 0]}>
          <cylinderGeometry args={[0.038, 0.038, 0.034, 14]} />
          <meshStandardMaterial color="#2c313c" roughness={0.45} />
        </mesh>
      </group>

      <InteractiveBeacon
        position={[0.1, 1.66, 0]}
        isHighlighted={isHighlighted}
        isDiscovered={isDiscovered}
        accentColor="#a855f7"
      />
    </group>
  );
}
