import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { CuboidCollider, RigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { useGameStore } from '../../store/gameStore';
import { getOakFloorPBR } from '../../utils/textures';
import { InteractiveBeacon } from './InteractiveBeacon';

interface ObjectProps {
  isHighlighted: boolean;
  isDiscovered: boolean;
  onSelect: () => void;
}

/**
 * OBJECT 3 — BOOKSHELF (Education)
 * Natural oak bookcase with varied realistic book spines, ceramic vessel,
 * metallic globe, and animated hinged study book.
 */
export function Bookshelf({ isHighlighted, isDiscovered, onSelect }: ObjectProps) {
  const oakPbr = useMemo(() => getOakFloorPBR(), []);
  const activePanel = useGameStore((s) => s.activePanel);
  const leftCoverRef = useRef<THREE.Group>(null);
  const rightCoverRef = useRef<THREE.Group>(null);

  const shouldOpenBook = isHighlighted || activePanel === 'education';

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const targetOpen = shouldOpenBook ? 1.12 : 0.14;
    if (leftCoverRef.current && rightCoverRef.current) {
      leftCoverRef.current.rotation.z = THREE.MathUtils.lerp(
        leftCoverRef.current.rotation.z,
        targetOpen,
        dt * 7
      );
      rightCoverRef.current.rotation.z = THREE.MathUtils.lerp(
        rightCoverRef.current.rotation.z,
        -targetOpen,
        dt * 7
      );
    }
  });

  const books = useMemo(
    () => [
      { x: -0.48, y: 0.36, h: 0.31, w: 0.065, c: '#7c3f34' },
      { x: -0.4, y: 0.38, h: 0.35, w: 0.075, c: '#2e4a62' },
      { x: -0.31, y: 0.35, h: 0.29, w: 0.06, c: '#b48a54' },
      { x: -0.23, y: 0.37, h: 0.33, w: 0.065, c: '#3d5a4c' },
      { x: 0.26, y: 0.36, h: 0.31, w: 0.075, c: '#4c3f5c' },
      { x: 0.36, y: 0.35, h: 0.29, w: 0.07, c: '#8a5d42' },
      // Middle shelf
      { x: -0.46, y: 0.96, h: 0.33, w: 0.07, c: '#324d5c' },
      { x: -0.37, y: 0.94, h: 0.29, w: 0.075, c: '#a46949' },
      { x: -0.28, y: 0.97, h: 0.35, w: 0.065, c: '#36584b' },
      { x: 0.34, y: 0.96, h: 0.33, w: 0.075, c: '#6e5e4f' },
      { x: 0.44, y: 0.94, h: 0.29, w: 0.065, c: '#7b3e42' },
      // Top shelf
      { x: -0.46, y: 1.56, h: 0.33, w: 0.075, c: '#27425c' },
      { x: -0.37, y: 1.54, h: 0.29, w: 0.065, c: '#9e7540' },
      { x: -0.28, y: 1.55, h: 0.31, w: 0.065, c: '#2d5347' },
    ],
    []
  );

  return (
    <group
      position={[-4.95, 0, -0.1]}
      rotation={[0, Math.PI / 2, 0]}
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
        <CuboidCollider args={[0.7, 1.1, 0.28]} position={[0, 1.1, 0]} />
      </RigidBody>

      {/* Back Panel */}
      <mesh position={[0, 1.04, -0.2]} castShadow receiveShadow>
        <boxGeometry args={[1.34, 2.08, 0.04]} />
        <meshStandardMaterial map={oakPbr.map} normalMap={oakPbr.normalMap} color="#7e5b3f" roughness={0.68} />
      </mesh>
      {/* Side Uprights */}
      <mesh position={[-0.64, 1.05, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.06, 2.1, 0.44]} />
        <meshStandardMaterial
          map={oakPbr.map}
          normalMap={oakPbr.normalMap}
          color={isHighlighted ? '#a87d56' : '#8e6645'}
          roughness={0.62}
        />
      </mesh>
      <mesh position={[0.64, 1.05, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.06, 2.1, 0.44]} />
        <meshStandardMaterial
          map={oakPbr.map}
          normalMap={oakPbr.normalMap}
          color={isHighlighted ? '#a87d56' : '#8e6645'}
          roughness={0.62}
        />
      </mesh>

      {/* Shelves */}
      {[0.16, 0.76, 1.36, 2.04].map((sy, idx) => (
        <mesh key={idx} position={[0, sy, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.28, 0.05, 0.43]} />
          <meshStandardMaterial map={oakPbr.map} normalMap={oakPbr.normalMap} color="#966c49" roughness={0.6} />
        </mesh>
      ))}

      {/* Books */}
      {books.map((b, idx) => (
        <mesh key={idx} position={[b.x, b.y, 0.02]} castShadow>
          <boxGeometry args={[b.w, b.h, 0.26]} />
          <meshStandardMaterial color={b.c} roughness={0.76} />
        </mesh>
      ))}

      {/* Animated Opening Study Book */}
      <group position={[0.06, 0.82, 0.06]} rotation={[0.42, 0, 0]}>
        <mesh>
          <boxGeometry args={[0.036, 0.026, 0.22]} />
          <meshStandardMaterial color="#1f4c46" roughness={0.6} />
        </mesh>
        <group ref={leftCoverRef} position={[-0.014, 0, 0]}>
          <mesh position={[-0.08, 0, 0]} castShadow>
            <boxGeometry args={[0.16, 0.02, 0.22]} />
            <meshStandardMaterial color="#1f4c46" roughness={0.6} />
          </mesh>
          <mesh position={[-0.078, 0.013, 0]}>
            <boxGeometry args={[0.145, 0.014, 0.2]} />
            <meshStandardMaterial color="#f5f0e6" roughness={0.9} />
          </mesh>
        </group>
        <group ref={rightCoverRef} position={[0.014, 0, 0]}>
          <mesh position={[0.08, 0, 0]} castShadow>
            <boxGeometry args={[0.16, 0.02, 0.22]} />
            <meshStandardMaterial color="#1f4c46" roughness={0.6} />
          </mesh>
          <mesh position={[0.078, 0.013, 0]}>
            <boxGeometry args={[0.145, 0.014, 0.2]} />
            <meshStandardMaterial color="#f5f0e6" roughness={0.9} />
          </mesh>
        </group>
      </group>

      {/* Brushed Brass Globe */}
      <group position={[0.32, 1.56, 0.02]}>
        <mesh position={[0, -0.1, 0]} castShadow>
          <cylinderGeometry args={[0.055, 0.075, 0.05, 14]} />
          <meshStandardMaterial color="#a68452" metalness={0.82} roughness={0.28} />
        </mesh>
        <mesh castShadow>
          <sphereGeometry args={[0.115, 20, 20]} />
          <meshStandardMaterial color="#3c6b82" roughness={0.48} metalness={0.15} />
        </mesh>
      </group>

      {/* Matte Ceramic Vase */}
      <mesh position={[-0.25, 2.15, 0.02]} castShadow>
        <cylinderGeometry args={[0.055, 0.075, 0.16, 16]} />
        <meshStandardMaterial color="#d6d0c6" roughness={0.55} />
      </mesh>

      <InteractiveBeacon
        position={[0, 2.42, 0.15]}
        isHighlighted={isHighlighted}
        isDiscovered={isDiscovered}
        accentColor="#10b981"
      />
    </group>
  );
}
