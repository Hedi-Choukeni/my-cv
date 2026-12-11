import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface InteractiveBeaconProps {
  position: [number, number, number];
  isHighlighted: boolean;
  isDiscovered: boolean;
  accentColor?: string;
}

/**
 * Refined architectural interaction indicator above interactive bedroom objects.
 */
export function InteractiveBeacon({
  position,
  isHighlighted,
  isDiscovered,
  accentColor = '#fbbf24',
}: InteractiveBeaconProps) {
  const pinRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (pinRef.current) {
      pinRef.current.position.y = position[1] + Math.sin(t * 2.4) * 0.04;
      pinRef.current.rotation.y = t * 1.1;
      const scale = isHighlighted ? 1.28 + Math.sin(t * 5) * 0.1 : isDiscovered ? 0.6 : 0.88;
      pinRef.current.scale.setScalar(scale);
    }
    if (ringRef.current) {
      ringRef.current.visible = isHighlighted;
      if (isHighlighted) {
        const s = 1 + Math.sin(t * 4) * 0.08;
        ringRef.current.scale.setScalar(s);
      }
    }
  });

  const color = isHighlighted ? '#fef3c7' : isDiscovered ? '#34d399' : accentColor;

  return (
    <group>
      <mesh ref={pinRef} position={position}>
        <octahedronGeometry args={[0.068, 0]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={isHighlighted ? 1.35 : isDiscovered ? 0.45 : 0.75}
          metalness={0.4}
          roughness={0.2}
        />
      </mesh>
      <mesh
        ref={ringRef}
        position={[position[0], 0.02, position[2]]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <ringGeometry args={[0.35, 0.44, 32]} />
        <meshBasicMaterial color={accentColor} transparent opacity={0.7} />
      </mesh>
    </group>
  );
}
