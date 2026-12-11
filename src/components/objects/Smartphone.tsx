import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { CuboidCollider, RigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { getOakFloorPBR, getWovenFabricPBR } from '../../utils/textures';
import { InteractiveBeacon } from './InteractiveBeacon';

interface ObjectProps {
  isHighlighted: boolean;
  isDiscovered: boolean;
  onSelect: () => void;
}

/**
 * OBJECT 6 — SMARTPHONE ON NIGHTSTAND (Contact Me)
 */
export function Smartphone({ isHighlighted, isDiscovered, onSelect }: ObjectProps) {
  const oakPbr = useMemo(() => getOakFloorPBR(), []);
  const shadePbr = useMemo(
    () => getWovenFabricPBR('lampshade', '#ede6da', undefined, [2, 2]),
    []
  );
  const screenRef = useRef<THREE.MeshStandardMaterial>(null);

  useFrame((state) => {
    if (screenRef.current) {
      const pulse = 0.72 + Math.sin(state.clock.elapsedTime * 2.5) * 0.2;
      screenRef.current.emissiveIntensity = isHighlighted ? 1.3 : pulse;
    }
  });

  return (
    <group
      position={[4.75, 0, -0.25]}
      rotation={[0, -Math.PI / 2, 0]}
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
        <CuboidCollider args={[0.36, 0.35, 0.3]} position={[0, 0.35, 0]} />
      </RigidBody>

      {/* Walnut Nightstand */}
      <mesh position={[0, 0.32, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.64, 0.56, 0.5]} />
        <meshStandardMaterial
          map={oakPbr.map}
          normalMap={oakPbr.normalMap}
          color="#8c6240"
          roughness={0.58}
        />
      </mesh>
      <mesh position={[0, 0.44, 0.255]}>
        <boxGeometry args={[0.52, 0.16, 0.02]} />
        <meshStandardMaterial color="#7b5536" roughness={0.58} />
      </mesh>
      <mesh position={[0, 0.44, 0.275]}>
        <boxGeometry args={[0.08, 0.015, 0.02]} />
        <meshStandardMaterial color="#252a34" metalness={0.85} roughness={0.25} />
      </mesh>

      {/* Linen-Shade Bedside Lamp */}
      <group position={[-0.16, 0.6, -0.08]}>
        <mesh position={[0, 0.08, 0]} castShadow>
          <cylinderGeometry args={[0.045, 0.075, 0.16, 16]} />
          <meshStandardMaterial color="#d2ccc2" roughness={0.45} />
        </mesh>
        <mesh position={[0, 0.24, 0]} castShadow>
          <cylinderGeometry args={[0.095, 0.14, 0.2, 20]} />
          <meshStandardMaterial
            map={shadePbr.map}
            emissive="#ffd699"
            emissiveIntensity={0.38}
            roughness={0.85}
          />
        </mesh>
      </group>

      {/* Smartphone on Angled Aluminum Dock */}
      <group position={[0.16, 0.69, 0.08]} rotation={[-0.38, -0.2, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.12, 0.22, 0.014]} />
          <meshStandardMaterial color="#1f232b" metalness={0.8} roughness={0.24} />
        </mesh>
        <mesh position={[0, 0, 0.009]}>
          <planeGeometry args={[0.105, 0.195]} />
          <meshStandardMaterial
            ref={screenRef}
            color="#38bdf8"
            emissive="#0ea5e9"
            emissiveIntensity={0.85}
            roughness={0.12}
          />
        </mesh>
      </group>

      <InteractiveBeacon
        position={[0.12, 1.15, 0.08]}
        isHighlighted={isHighlighted}
        isDiscovered={isDiscovered}
        accentColor="#38bdf8"
      />
    </group>
  );
}
