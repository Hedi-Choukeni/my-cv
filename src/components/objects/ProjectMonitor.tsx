import { useMemo } from 'react';
import { CuboidCollider, RigidBody } from '@react-three/rapier';
import { getOakFloorPBR, getProjectMonitorTexture } from '../../utils/textures';
import { InteractiveBeacon } from './InteractiveBeacon';

interface ObjectProps {
  isHighlighted: boolean;
  isDiscovered: boolean;
  onSelect: () => void;
}

/**
 * OBJECT 4 — PROJECT MONITOR (My Projects Dashboard)
 * Sleek walnut media credenza with an ultrawide portfolio showcase monitor and studio speakers.
 */
export function ProjectMonitor({ isHighlighted, isDiscovered, onSelect }: ObjectProps) {
  const projTex = useMemo(() => getProjectMonitorTexture(), []);
  const walnutPbr = useMemo(() => getOakFloorPBR(), []);

  return (
    <group
      position={[1.25, 0, -3.65]}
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
        <CuboidCollider args={[0.85, 0.45, 0.36]} position={[0, 0.45, 0]} />
      </RigidBody>

      {/* Walnut Media Credenza */}
      <mesh position={[0, 0.42, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.64, 0.58, 0.6]} />
        <meshStandardMaterial
          map={walnutPbr.map}
          normalMap={walnutPbr.normalMap}
          color="#785337"
          roughness={0.58}
        />
      </mesh>
      {/* Brushed Brass / Steel Legs */}
      {[
        [-0.7, 0.065, -0.22],
        [0.7, 0.065, -0.22],
        [-0.7, 0.065, 0.22],
        [0.7, 0.065, 0.22],
      ].map(([x, y, z], i) => (
        <mesh key={i} position={[x, y, z]} castShadow>
          <cylinderGeometry args={[0.02, 0.015, 0.13, 10]} />
          <meshStandardMaterial color="#1f232b" metalness={0.85} roughness={0.25} />
        </mesh>
      ))}

      {/* Ultrawide Showcase Monitor */}
      <group position={[0, 1.15, -0.04]}>
        <mesh position={[0, -0.28, -0.02]} castShadow>
          <cylinderGeometry args={[0.028, 0.045, 0.3, 12]} />
          <meshStandardMaterial color="#232730" metalness={0.8} roughness={0.28} />
        </mesh>
        <mesh castShadow>
          <boxGeometry args={[1.26, 0.62, 0.032]} />
          <meshStandardMaterial
            color={isHighlighted ? '#f59e0b' : '#181c24'}
            metalness={0.65}
            roughness={0.3}
          />
        </mesh>
        <mesh position={[0, 0, 0.018]}>
          <planeGeometry args={[1.2, 0.56]} />
          <meshStandardMaterial
            map={projTex}
            emissive="#ffffff"
            emissiveMap={projTex}
            emissiveIntensity={isHighlighted ? 0.95 : 0.72}
            roughness={0.14}
          />
        </mesh>
      </group>

      {/* Studio Monitor Speakers */}
      {[-0.7, 0.7].map((sx, i) => (
        <mesh key={i} position={[sx, 0.83, 0.08]} castShadow>
          <boxGeometry args={[0.14, 0.22, 0.16]} />
          <meshStandardMaterial color="#1d2129" roughness={0.48} />
        </mesh>
      ))}

      <InteractiveBeacon
        position={[0, 1.66, 0.05]}
        isHighlighted={isHighlighted}
        isDiscovered={isDiscovered}
        accentColor="#f59e0b"
      />
    </group>
  );
}
