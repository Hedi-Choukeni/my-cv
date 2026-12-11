import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { CuboidCollider, RigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { getCodeScreenTexture, getOakFloorPBR } from '../../utils/textures';
import { InteractiveBeacon } from './InteractiveBeacon';

interface ObjectProps {
  isHighlighted: boolean;
  isDiscovered: boolean;
  onSelect: () => void;
}

/**
 * OBJECT 1 — MAIN COMPUTER (Software Engineering)
 * Highlight walnut & matte-steel developer workstation with dual slim-bezel displays,
 * central monitor arm, mechanical keyboard, wireless mouse, studio speakers, and task lamp.
 */
export function Computer({ isHighlighted, isDiscovered, onSelect }: ObjectProps) {
  const codeTex = useMemo(() => getCodeScreenTexture(), []);
  const walnutPbr = useMemo(() => getOakFloorPBR(), []);
  const screen1Ref = useRef<THREE.MeshStandardMaterial>(null);
  const screen2Ref = useRef<THREE.MeshStandardMaterial>(null);

  useFrame((state) => {
    const pulse = 0.72 + Math.sin(state.clock.elapsedTime * 1.8) * 0.05;
    const target = isHighlighted ? 1.0 : pulse;
    if (screen1Ref.current) screen1Ref.current.emissiveIntensity = target;
    if (screen2Ref.current) screen2Ref.current.emissiveIntensity = target * 0.9;
  });

  return (
    <group
      position={[-1.4, 0, -3.55]}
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
        <CuboidCollider args={[1.15, 0.5, 0.5]} position={[0, 0.5, 0]} />
      </RigidBody>

      {/* Solid Walnut Desk Slab */}
      <mesh position={[0, 0.78, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.24, 0.055, 0.92]} />
        <meshStandardMaterial
          map={walnutPbr.map}
          normalMap={walnutPbr.normalMap}
          roughnessMap={walnutPbr.roughnessMap}
          color="#8c6240"
          roughness={0.54}
        />
      </mesh>
      {/* Matte Black Steel Desk Frame Legs */}
      {[
        [-1.0, 0.38, -0.36],
        [1.0, 0.38, -0.36],
        [-1.0, 0.38, 0.36],
        [1.0, 0.38, 0.36],
      ].map(([x, y, z], i) => (
        <mesh key={i} position={[x, y, z]} castShadow>
          <boxGeometry args={[0.05, 0.76, 0.05]} />
          <meshStandardMaterial color="#1d2028" metalness={0.78} roughness={0.32} />
        </mesh>
      ))}

      {/* Charcoal Wool Felt Desk Mat */}
      <mesh position={[-0.02, 0.812, 0.14]} receiveShadow>
        <boxGeometry args={[1.28, 0.008, 0.44]} />
        <meshStandardMaterial color="#2a2f38" roughness={0.94} />
      </mesh>

      {/* Central Dual-Arm Monitor Mount Pole */}
      <mesh position={[0, 1.02, -0.36]} castShadow>
        <cylinderGeometry args={[0.024, 0.024, 0.46, 12]} />
        <meshStandardMaterial color="#1f232b" metalness={0.85} roughness={0.25} />
      </mesh>

      {/* Dual Thin-Bezel Professional Displays */}
      {[
        { x: -0.45, rotY: 0.13 },
        { x: 0.45, rotY: -0.13 },
      ].map((m, idx) => (
        <group key={idx} position={[m.x, 1.18, -0.22]} rotation={[0, m.rotY, 0]}>
          {/* Aluminum Bezel */}
          <mesh castShadow>
            <boxGeometry args={[0.84, 0.5, 0.026]} />
            <meshStandardMaterial
              color={isHighlighted ? '#3b82f6' : '#181c24'}
              metalness={0.65}
              roughness={0.3}
            />
          </mesh>
          {/* Crisp Display Panel */}
          <mesh position={[0, 0, 0.015]}>
            <planeGeometry args={[0.8, 0.46]} />
            <meshStandardMaterial
              ref={idx === 0 ? screen1Ref : screen2Ref}
              map={codeTex}
              emissive="#8ab4f8"
              emissiveMap={codeTex}
              emissiveIntensity={0.75}
              roughness={0.14}
              metalness={0.1}
            />
          </mesh>
        </group>
      ))}

      {/* Detailed Mechanical Keyboard */}
      <group position={[-0.08, 0.828, 0.14]}>
        <mesh castShadow>
          <boxGeometry args={[0.42, 0.022, 0.15]} />
          <meshStandardMaterial color="#252a34" metalness={0.6} roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.014, 0]}>
          <boxGeometry args={[0.39, 0.01, 0.12]} />
          <meshStandardMaterial color="#e2e5ea" roughness={0.55} />
        </mesh>
      </group>

      {/* Ergonomic Wireless Mouse */}
      <mesh position={[0.3, 0.828, 0.14]} scale={[1, 0.55, 1.35]} castShadow>
        <sphereGeometry args={[0.042, 14, 12]} />
        <meshStandardMaterial color="#232832" roughness={0.38} metalness={0.2} />
      </mesh>

      {/* Studio Monitor Speakers Flanking Desk */}
      {[-0.95, 0.95].map((sx, i) => (
        <group key={i} position={[sx, 0.93, -0.24]} rotation={[0, i === 0 ? 0.25 : -0.25, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.16, 0.24, 0.18]} />
            <meshStandardMaterial color="#1d2129" roughness={0.5} />
          </mesh>
          <mesh position={[0, -0.03, 0.092]}>
            <circleGeometry args={[0.045, 16]} />
            <meshStandardMaterial color="#b08d57" metalness={0.65} roughness={0.3} />
          </mesh>
        </group>
      ))}

      {/* Minimalist Architect Desk Lamp */}
      <group position={[0.88, 0.81, 0.12]}>
        <mesh position={[0, 0.015, 0]} castShadow>
          <cylinderGeometry args={[0.08, 0.085, 0.03, 16]} />
          <meshStandardMaterial color="#1f232b" metalness={0.8} roughness={0.25} />
        </mesh>
        <mesh position={[0, 0.24, -0.03]} rotation={[0.15, 0, 0]} castShadow>
          <cylinderGeometry args={[0.01, 0.01, 0.45, 8]} />
          <meshStandardMaterial color="#1f232b" metalness={0.8} roughness={0.25} />
        </mesh>
        <mesh position={[0, 0.45, 0.05]} rotation={[0.3, 0, 0]} castShadow>
          <boxGeometry args={[0.05, 0.025, 0.22]} />
          <meshStandardMaterial color="#1f232b" metalness={0.8} roughness={0.25} />
        </mesh>
      </group>

      {/* Ceramic Stoneware Coffee Cup */}
      <mesh position={[-0.78, 0.86, 0.18]} castShadow>
        <cylinderGeometry args={[0.045, 0.04, 0.1, 16]} />
        <meshStandardMaterial color="#d8d2c7" roughness={0.42} />
      </mesh>

      <InteractiveBeacon
        position={[0, 1.65, 0]}
        isHighlighted={isHighlighted}
        isDiscovered={isDiscovered}
        accentColor="#38bdf8"
      />
    </group>
  );
}
