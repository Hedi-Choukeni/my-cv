import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getCedarCladdingPBR } from '../../utils/textures';

interface DoorProps {
  position: [number, number, number];
  rotationY?: number;
  isOpen: boolean;
  isHighlighted: boolean;
  onInteract?: () => void;
}

export function Door({
  position,
  rotationY = 0,
  isOpen,
  isHighlighted,
  onInteract,
}: DoorProps) {
  const hingeRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const woodPbr = useMemo(() => getCedarCladdingPBR([1, 1]), []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    if (hingeRef.current) {
      const targetAngle = isOpen ? -Math.PI * 0.58 : 0;
      hingeRef.current.rotation.y = THREE.MathUtils.lerp(
        hingeRef.current.rotation.y,
        targetAngle,
        dt * 5.5
      );
    }
    if (ringRef.current) {
      const pulse = 1 + Math.sin(state.clock.elapsedTime * 4) * 0.06;
      ringRef.current.scale.setScalar(isHighlighted ? pulse : 0.001);
      ringRef.current.visible = isHighlighted;
    }
  });

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Dark Anodized Aluminum Door Frame */}
      <mesh position={[-0.66, 1.18, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.09, 2.36, 0.18]} />
        <meshStandardMaterial color="#20242c" metalness={0.72} roughness={0.32} />
      </mesh>
      <mesh position={[0.66, 1.18, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.09, 2.36, 0.18]} />
        <meshStandardMaterial color="#20242c" metalness={0.72} roughness={0.32} />
      </mesh>
      <mesh position={[0, 2.33, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.41, 0.09, 0.18]} />
        <meshStandardMaterial color="#20242c" metalness={0.72} roughness={0.32} />
      </mesh>

      {/* Threshold Sill */}
      <mesh position={[0, 0.015, 0]} receiveShadow>
        <boxGeometry args={[1.28, 0.03, 0.2]} />
        <meshStandardMaterial color="#4b5058" metalness={0.5} roughness={0.45} />
      </mesh>

      {/* Dark Warm Interior Recess */}
      <mesh position={[0, 1.14, -0.04]}>
        <planeGeometry args={[1.22, 2.24]} />
        <meshBasicMaterial color="#14110f" />
      </mesh>

      {/* Hinged Architectural Walnut Door Leaf */}
      <group ref={hingeRef} position={[-0.6, 0, 0.03]}>
        <group
          position={[0.6, 0, 0]}
          onClick={(e) => {
            e.stopPropagation();
            onInteract?.();
          }}
          onPointerOver={() => {
            document.body.style.cursor = 'pointer';
          }}
          onPointerOut={() => {
            document.body.style.cursor = 'auto';
          }}
        >
          <mesh position={[0, 1.12, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.2, 2.24, 0.085]} />
            <meshStandardMaterial
              map={woodPbr.map}
              normalMap={woodPbr.normalMap}
              roughnessMap={woodPbr.roughnessMap}
              color={isHighlighted ? '#9d6b47' : '#7a4e30'}
              roughness={0.62}
              emissive={isHighlighted ? '#d97706' : '#000000'}
              emissiveIntensity={isHighlighted ? 0.1 : 0}
            />
          </mesh>

          {/* Vertical Frosted Glass Sidelight Insert */}
          <mesh position={[-0.32, 1.15, 0.046]}>
            <planeGeometry args={[0.18, 1.68]} />
            <meshPhysicalMaterial
              color="#dbe7f0"
              roughness={0.18}
              metalness={0.05}
              reflectivity={0.85}
              emissive="#ffdfa8"
              emissiveIntensity={0.22}
            />
          </mesh>

          {/* Brushed Stainless Steel Long Vertical Pull Handle (Front & Back) */}
          <mesh position={[0.42, 1.06, 0.075]} castShadow>
            <cylinderGeometry args={[0.016, 0.016, 0.72, 12]} />
            <meshStandardMaterial color="#d4d8df" metalness={0.9} roughness={0.22} />
          </mesh>
          <mesh position={[0.42, 1.06, -0.075]} castShadow>
            <cylinderGeometry args={[0.016, 0.016, 0.72, 12]} />
            <meshStandardMaterial color="#d4d8df" metalness={0.9} roughness={0.22} />
          </mesh>
        </group>
      </group>

      {/* Subtle Ground Interaction Indicator */}
      <mesh
        ref={ringRef}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.025, 0.72]}
      >
        <ringGeometry args={[0.44, 0.54, 32]} />
        <meshBasicMaterial color="#fbbf24" transparent opacity={0.78} />
      </mesh>
    </group>
  );
}
