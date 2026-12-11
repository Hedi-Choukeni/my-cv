import { useMemo } from 'react';
import { CuboidCollider, RigidBody } from '@react-three/rapier';
import { getOakFloorPBR, getWovenFabricPBR } from '../../utils/textures';
import { InteractiveBeacon } from './InteractiveBeacon';

interface ObjectProps {
  isHighlighted: boolean;
  isDiscovered: boolean;
  onSelect: () => void;
}

/**
 * OBJECT 7 — NOTEBOOK (About Me)
 * Round walnut coffee table with open leather notebook, pen, ceramic cup, and woven linen pouf.
 */
export function Notebook({ isHighlighted, isDiscovered, onSelect }: ObjectProps) {
  const oakPbr = useMemo(() => getOakFloorPBR(), []);
  const poufPbr = useMemo(
    () => getWovenFabricPBR('pouf', '#9c6e54', undefined, [3, 3]),
    []
  );

  return (
    <group
      position={[-2.65, 0, 2.5]}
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
        <CuboidCollider args={[0.48, 0.35, 0.48]} position={[0, 0.35, 0]} />
      </RigidBody>

      {/* Round Walnut Side Table */}
      <mesh position={[0, 0.52, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.48, 0.48, 0.045, 28]} />
        <meshStandardMaterial
          map={oakPbr.map}
          normalMap={oakPbr.normalMap}
          color="#8a603e"
          roughness={0.56}
        />
      </mesh>
      <mesh position={[0, 0.25, 0]} castShadow>
        <cylinderGeometry args={[0.055, 0.085, 0.5, 16]} />
        <meshStandardMaterial color="#1f232b" metalness={0.75} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.02, 0]} castShadow>
        <cylinderGeometry args={[0.25, 0.26, 0.035, 24]} />
        <meshStandardMaterial color="#1f232b" metalness={0.75} roughness={0.3} />
      </mesh>

      {/* Open Leather Notebook */}
      <group position={[-0.04, 0.555, 0.03]} rotation={[0, 0.32, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.42, 0.016, 0.3]} />
          <meshStandardMaterial
            color={isHighlighted ? '#c26b36' : '#6c4228'}
            roughness={0.68}
          />
        </mesh>
        <mesh position={[-0.1, 0.012, 0]}>
          <boxGeometry args={[0.18, 0.014, 0.26]} />
          <meshStandardMaterial color="#f6f1e6" roughness={0.9} />
        </mesh>
        <mesh position={[0.1, 0.012, 0]}>
          <boxGeometry args={[0.18, 0.014, 0.26]} />
          <meshStandardMaterial color="#f6f1e6" roughness={0.9} />
        </mesh>
        <mesh position={[0.12, 0.026, 0.02]} rotation={[0, 0.4, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.008, 0.006, 0.2, 10]} />
          <meshStandardMaterial color="#232730" metalness={0.8} roughness={0.25} />
        </mesh>
      </group>

      {/* Stoneware Mug */}
      <mesh position={[0.24, 0.6, -0.12]} castShadow>
        <cylinderGeometry args={[0.048, 0.042, 0.1, 16]} />
        <meshStandardMaterial color="#586e6c" roughness={0.42} />
      </mesh>

      {/* Woven Linen Floor Pouf */}
      <mesh position={[-0.78, 0.16, 0.25]} scale={[1, 0.62, 1]} castShadow receiveShadow>
        <cylinderGeometry args={[0.32, 0.34, 0.5, 24]} />
        <meshStandardMaterial
          map={poufPbr.map}
          normalMap={poufPbr.normalMap}
          roughnessMap={poufPbr.roughnessMap}
          roughness={0.92}
        />
      </mesh>

      <InteractiveBeacon
        position={[0, 1.02, 0]}
        isHighlighted={isHighlighted}
        isDiscovered={isDiscovered}
        accentColor="#f97316"
      />
    </group>
  );
}
