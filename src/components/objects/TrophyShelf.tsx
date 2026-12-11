import { useMemo } from 'react';
import { CuboidCollider, RigidBody } from '@react-three/rapier';
import { getOakFloorPBR } from '../../utils/textures';
import { InteractiveBeacon } from './InteractiveBeacon';

interface ObjectProps {
  isHighlighted: boolean;
  isDiscovered: boolean;
  onSelect: () => void;
}

/**
 * OBJECT 5 — TROPHY SHELF (Completed Projects & Learning Milestones)
 */
export function TrophyShelf({ isHighlighted, isDiscovered, onSelect }: ObjectProps) {
  const oakPbr = useMemo(() => getOakFloorPBR(), []);

  return (
    <group
      position={[3.85, 0, -3.75]}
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
        <CuboidCollider args={[0.62, 0.5, 0.34]} position={[0, 0.5, 0.1]} />
      </RigidBody>

      {/* Minimalist Sideboard */}
      <mesh position={[0, 0.37, 0.12]} castShadow receiveShadow>
        <boxGeometry args={[1.2, 0.7, 0.5]} />
        <meshStandardMaterial color="#dfd8cd" roughness={0.78} />
      </mesh>
      <mesh position={[0, 0.74, 0.12]} castShadow>
        <boxGeometry args={[1.24, 0.045, 0.54]} />
        <meshStandardMaterial map={oakPbr.map} normalMap={oakPbr.normalMap} color="#8c6342" roughness={0.58} />
      </mesh>

      {/* Framed Project Print */}
      <group position={[-0.28, 0.96, 0.06]} rotation={[-0.14, 0.18, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.34, 0.4, 0.025]} />
          <meshStandardMaterial color="#2a241f" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0, 0.015]}>
          <planeGeometry args={[0.27, 0.33]} />
          <meshStandardMaterial color="#f8f5ee" roughness={0.85} />
        </mesh>
      </group>

      {/* Floating Walnut Display Shelf */}
      <group position={[0, 1.62, -0.2]}>
        <mesh castShadow>
          <boxGeometry args={[1.38, 0.05, 0.32]} />
          <meshStandardMaterial
            map={oakPbr.map}
            normalMap={oakPbr.normalMap}
            color={isHighlighted ? '#c49664' : '#8c6342'}
            roughness={0.56}
          />
        </mesh>

        {/* Brushed Brass Milestone Award */}
        <group position={[-0.36, 0.17, 0.02]}>
          <mesh position={[0, -0.09, 0]} castShadow>
            <boxGeometry args={[0.1, 0.07, 0.1]} />
            <meshStandardMaterial color="#23201e" roughness={0.45} />
          </mesh>
          <mesh position={[0, 0.04, 0]} castShadow>
            <cylinderGeometry args={[0.075, 0.035, 0.17, 20]} />
            <meshStandardMaterial color="#cfa15a" metalness={0.88} roughness={0.2} />
          </mesh>
        </group>

        {/* Brushed Aluminum Geometric Sculpture */}
        <group position={[0.04, 0.17, 0.02]}>
          <mesh position={[0, -0.09, 0]} castShadow>
            <cylinderGeometry args={[0.055, 0.065, 0.05, 14]} />
            <meshStandardMaterial color="#1f232b" roughness={0.4} />
          </mesh>
          <mesh position={[0, 0.045, 0]} castShadow>
            <octahedronGeometry args={[0.095, 0]} />
            <meshStandardMaterial color="#d2d6de" metalness={0.9} roughness={0.18} />
          </mesh>
        </group>

        {/* Glass & Slate Keepsake */}
        <group position={[0.42, 0.16, 0.02]}>
          <mesh position={[0, -0.08, 0]} castShadow>
            <boxGeometry args={[0.09, 0.06, 0.09]} />
            <meshStandardMaterial color="#232730" roughness={0.45} />
          </mesh>
          <mesh position={[0, 0.03, 0]} castShadow>
            <sphereGeometry args={[0.07, 18, 18]} />
            <meshPhysicalMaterial color="#b7cad6" roughness={0.08} reflectivity={0.95} clearcoat={1} />
          </mesh>
        </group>
      </group>

      <InteractiveBeacon
        position={[0, 2.15, 0]}
        isHighlighted={isHighlighted}
        isDiscovered={isDiscovered}
        accentColor="#eab308"
      />
    </group>
  );
}
