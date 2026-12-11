import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { CuboidCollider, RigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import {
  getArchitecturalConcretePBR,
  getCedarCladdingPBR,
  getOakFloorPBR,
  getRugTexture,
  getWovenFabricPBR,
} from '../../utils/textures';
import { Door } from '../game/Door';

interface BedroomFurnitureProps {
  doorOpen: boolean;
  doorHighlighted: boolean;
  onDoorInteract: () => void;
}

export function BedroomFurniture({
  doorOpen,
  doorHighlighted,
  onDoorInteract,
}: BedroomFurnitureProps) {
  const oakPbr = useMemo(() => getOakFloorPBR(), []);
  const wallPbr = useMemo(
    () => getArchitecturalConcretePBR('bedroom-plaster', '#ebe5dc', [3, 2]),
    []
  );
  const slatPbr = useMemo(() => getCedarCladdingPBR([3, 1]), []);
  const duvetPbr = useMemo(
    () => getWovenFabricPBR('duvet', '#4b5b63', undefined, [4, 4]),
    []
  );
  const curtainPbr = useMemo(
    () => getWovenFabricPBR('curtain', '#ded7cb', undefined, [3, 4]),
    []
  );
  const rugTex = useMemo(() => getRugTexture(), []);

  const leftCurtainRef = useRef<THREE.Mesh>(null);
  const rightCurtainRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (leftCurtainRef.current) {
      leftCurtainRef.current.rotation.z = Math.sin(t * 0.9) * 0.018;
    }
    if (rightCurtainRef.current) {
      rightCurtainRef.current.rotation.z = -Math.sin(t * 0.9 + 0.7) * 0.018;
    }
  });

  return (
    <group>
      {/* Room Physics Shell (Floor + 4 Walls) */}
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[6.5, 0.5, 5.5]} position={[0, -0.5, 0]} />
        <CuboidCollider args={[6.0, 2.2, 0.25]} position={[0, 2.0, -4.75]} />
        <CuboidCollider args={[6.0, 2.2, 0.25]} position={[0, 2.0, 4.75]} />
        <CuboidCollider args={[0.25, 2.2, 5.2]} position={[-5.65, 2.0, 0]} />
        <CuboidCollider args={[0.25, 2.2, 5.2]} position={[5.65, 2.0, 0]} />
      </RigidBody>

      {/* Natural European Oak Plank Floor with PBR Normal & Roughness Maps */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[11.2, 9.4]} />
        <meshStandardMaterial
          map={oakPbr.map}
          normalMap={oakPbr.normalMap}
          roughnessMap={oakPbr.roughnessMap}
          roughness={0.55}
          envMapIntensity={0.85}
        />
      </mesh>

      {/* Woven Minimalist Area Rug */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-0.15, 0.009, 0.2]} receiveShadow>
        <planeGeometry args={[4.8, 3.8]} />
        <meshStandardMaterial map={rugTex} roughness={0.96} />
      </mesh>

      {/* Architectural Plaster Walls + Crisp Baseboards */}
      {/* North Wall */}
      <mesh position={[0, 2.0, -4.6]} receiveShadow>
        <boxGeometry args={[11.2, 4.0, 0.2]} />
        <meshStandardMaterial
          map={wallPbr.map}
          normalMap={wallPbr.normalMap}
          roughnessMap={wallPbr.roughnessMap}
          roughness={0.86}
        />
      </mesh>
      <mesh position={[0, 0.08, -4.48]}>
        <boxGeometry args={[11.0, 0.16, 0.04]} />
        <meshStandardMaterial color="#d8d1c5" roughness={0.7} />
      </mesh>

      {/* Acoustic Wood-Slat Feature Wall Behind Developer & Gaming Setup */}
      <mesh position={[-2.25, 1.9, -4.46]} receiveShadow>
        <boxGeometry args={[4.8, 3.65, 0.06]} />
        <meshStandardMaterial
          map={slatPbr.map}
          normalMap={slatPbr.normalMap}
          roughnessMap={slatPbr.roughnessMap}
          roughness={0.74}
        />
      </mesh>

      {/* Subtle Warm Architectural Cove Bias Strip Above Wood Slat Wall */}
      <mesh position={[-2.25, 3.74, -4.44]}>
        <boxGeometry args={[4.75, 0.03, 0.04]} />
        <meshStandardMaterial color="#ffe4bd" emissive="#ffd199" emissiveIntensity={1.1} />
      </mesh>

      {/* South Wall */}
      <mesh position={[0, 2.0, 4.6]} receiveShadow>
        <boxGeometry args={[11.2, 4.0, 0.2]} />
        <meshStandardMaterial
          map={wallPbr.map}
          normalMap={wallPbr.normalMap}
          roughnessMap={wallPbr.roughnessMap}
          roughness={0.86}
        />
      </mesh>

      {/* West Wall */}
      <mesh position={[-5.5, 2.0, 0]} receiveShadow>
        <boxGeometry args={[0.2, 4.0, 9.4]} />
        <meshStandardMaterial
          map={wallPbr.map}
          normalMap={wallPbr.normalMap}
          roughnessMap={wallPbr.roughnessMap}
          roughness={0.86}
        />
      </mesh>
      <mesh position={[-5.38, 0.08, 0]}>
        <boxGeometry args={[0.04, 0.16, 9.2]} />
        <meshStandardMaterial color="#d8d1c5" roughness={0.7} />
      </mesh>

      {/* East Wall */}
      <mesh position={[5.5, 2.0, 0]} receiveShadow>
        <boxGeometry args={[0.2, 4.0, 9.4]} />
        <meshStandardMaterial
          map={wallPbr.map}
          normalMap={wallPbr.normalMap}
          roughnessMap={wallPbr.roughnessMap}
          roughness={0.86}
        />
      </mesh>
      <mesh position={[5.38, 0.08, 0]}>
        <boxGeometry args={[0.04, 0.16, 9.2]} />
        <meshStandardMaterial color="#d8d1c5" roughness={0.7} />
      </mesh>

      {/* Ceiling & Recessed Architectural Downlights */}
      <mesh position={[0, 4.0, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[11.2, 9.4]} />
        <meshStandardMaterial color="#f5f1ea" roughness={0.92} />
      </mesh>
      {[
        [-2.2, -2.0],
        [2.2, -2.0],
        [-2.2, 1.8],
        [2.2, 1.8],
      ].map(([lx, lz], i) => (
        <group key={i} position={[lx, 3.98, lz]}>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.08, 0.12, 20]} />
            <meshStandardMaterial color="#2a2e38" metalness={0.6} roughness={0.3} />
          </mesh>
          <mesh position={[0, -0.005, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.08, 20]} />
            <meshStandardMaterial color="#fff7e6" emissive="#ffe5bc" emissiveIntensity={1.4} />
          </mesh>
        </group>
      ))}

      {/* Large Aluminum-Framed Sunlit Bedroom Window + Flowing Linen Curtains (East Wall) */}
      <group position={[5.38, 2.05, -1.6]} rotation={[0, -Math.PI / 2, 0]}>
        {/* Matte Black Aluminum Outer Frame */}
        <mesh position={[0, 0.96, 0]}>
          <boxGeometry args={[2.46, 0.08, 0.14]} />
          <meshStandardMaterial color="#1f232b" metalness={0.75} roughness={0.3} />
        </mesh>
        <mesh position={[0, -0.96, 0]}>
          <boxGeometry args={[2.46, 0.08, 0.16]} />
          <meshStandardMaterial color="#1f232b" metalness={0.75} roughness={0.3} />
        </mesh>
        <mesh position={[-1.19, 0, 0]}>
          <boxGeometry args={[0.08, 1.84, 0.14]} />
          <meshStandardMaterial color="#1f232b" metalness={0.75} roughness={0.3} />
        </mesh>
        <mesh position={[1.19, 0, 0]}>
          <boxGeometry args={[0.08, 1.84, 0.14]} />
          <meshStandardMaterial color="#1f232b" metalness={0.75} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0, 0.03]}>
          <boxGeometry args={[0.05, 1.84, 0.08]} />
          <meshStandardMaterial color="#1f232b" metalness={0.75} roughness={0.3} />
        </mesh>

        {/* Bright Natural Daylight Sky View Outside Window */}
        <mesh position={[0, 0, -0.03]}>
          <planeGeometry args={[2.3, 1.84]} />
          <meshBasicMaterial color="#e6f2fa" />
        </mesh>
        {/* Subtle Reflective Glass Pane */}
        <mesh position={[0, 0, 0.05]}>
          <planeGeometry args={[2.3, 1.84]} />
          <meshPhysicalMaterial
            color="#d8eaf5"
            transparent
            opacity={0.28}
            roughness={0.05}
            reflectivity={0.95}
            clearcoat={1}
          />
        </mesh>

        {/* Curtain Track & Woven Linen Curtains */}
        <mesh position={[0, 1.12, 0.14]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.015, 0.015, 2.95, 12]} />
          <meshStandardMaterial color="#232730" metalness={0.8} roughness={0.25} />
        </mesh>
        <mesh ref={leftCurtainRef} position={[-1.24, -0.1, 0.14]} castShadow>
          <cylinderGeometry args={[0.18, 0.22, 2.35, 14]} />
          <meshStandardMaterial
            map={curtainPbr.map}
            normalMap={curtainPbr.normalMap}
            roughnessMap={curtainPbr.roughnessMap}
            roughness={0.92}
          />
        </mesh>
        <mesh ref={rightCurtainRef} position={[1.24, -0.1, 0.14]} castShadow>
          <cylinderGeometry args={[0.18, 0.22, 2.35, 14]} />
          <meshStandardMaterial
            map={curtainPbr.map}
            normalMap={curtainPbr.normalMap}
            roughnessMap={curtainPbr.roughnessMap}
            roughness={0.92}
          />
        </mesh>
      </group>

      {/* Modern Upholstered Platform Bed (South-East Area) */}
      <group position={[3.85, 0, 2.0]} rotation={[0, -Math.PI / 2, 0]}>
        <RigidBody type="fixed" colliders={false}>
          <CuboidCollider args={[0.92, 0.45, 1.2]} position={[0, 0.45, 0]} />
        </RigidBody>
        {/* Walnut Bed Frame */}
        <mesh position={[0, 0.2, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.84, 0.28, 2.38]} />
          <meshStandardMaterial
            map={oakPbr.map}
            normalMap={oakPbr.normalMap}
            color="#6f4d35"
            roughness={0.62}
          />
        </mesh>
        {/* Upholstered Linen Headboard */}
        <mesh position={[0, 0.65, -1.12]} castShadow receiveShadow>
          <boxGeometry args={[1.9, 0.94, 0.14]} />
          <meshStandardMaterial
            map={curtainPbr.map}
            normalMap={curtainPbr.normalMap}
            color="#58544f"
            roughness={0.9}
          />
        </mesh>
        {/* Crisp Cotton Mattress */}
        <mesh position={[0, 0.44, 0.04]} castShadow receiveShadow>
          <boxGeometry args={[1.68, 0.24, 2.18]} />
          <meshStandardMaterial color="#f6f3ed" roughness={0.88} />
        </mesh>
        {/* Slate-Linen Duvet */}
        <mesh position={[0, 0.48, 0.35]} castShadow receiveShadow>
          <boxGeometry args={[1.74, 0.22, 1.56]} />
          <meshStandardMaterial
            map={duvetPbr.map}
            normalMap={duvetPbr.normalMap}
            roughnessMap={duvetPbr.roughnessMap}
            roughness={0.92}
          />
        </mesh>
        {/* Warm Oatmeal Throw Blanket */}
        <mesh position={[0, 0.6, 0.85]} castShadow>
          <boxGeometry args={[1.76, 0.06, 0.45]} />
          <meshStandardMaterial
            map={curtainPbr.map}
            normalMap={curtainPbr.normalMap}
            color="#c7b8a3"
            roughness={0.94}
          />
        </mesh>
        {/* Layered Pillows */}
        {[-0.42, 0.42].map((px, i) => (
          <mesh
            key={i}
            position={[px, 0.64, -0.78]}
            rotation={[0.2, 0, 0]}
            castShadow
          >
            <boxGeometry args={[0.68, 0.16, 0.42]} />
            <meshStandardMaterial
              map={curtainPbr.map}
              normalMap={curtainPbr.normalMap}
              color={i === 0 ? '#f4f0e8' : '#dfd7ca'}
              roughness={0.92}
            />
          </mesh>
        ))}
      </group>

      {/* Modern Minimalist Wardrobe (South-West Wall) */}
      <group position={[-4.85, 0, 2.75]} rotation={[0, Math.PI / 2, 0]}>
        <RigidBody type="fixed" colliders={false}>
          <CuboidCollider args={[0.78, 1.2, 0.36]} position={[0, 1.2, 0]} />
        </RigidBody>
        <mesh position={[0, 1.18, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.48, 2.36, 0.66]} />
          <meshStandardMaterial color="#e3ddd3" roughness={0.78} />
        </mesh>
        {[-0.36, 0.36].map((wx, i) => (
          <group key={i} position={[wx, 1.18, 0.34]}>
            <mesh castShadow>
              <boxGeometry args={[0.68, 2.26, 0.03]} />
              <meshStandardMaterial color="#ebe5dc" roughness={0.76} />
            </mesh>
            <mesh position={[i === 0 ? 0.28 : -0.28, 0, 0.03]}>
              <boxGeometry args={[0.018, 0.34, 0.03]} />
              <meshStandardMaterial color="#2a2e38" metalness={0.85} roughness={0.25} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Ergonomic Mesh & Aluminum Task Chair Near Developer Desk */}
      <group position={[-2.15, 0, -2.72]} rotation={[0, 2.75, 0]}>
        <RigidBody type="fixed" colliders={false}>
          <CuboidCollider args={[0.26, 0.45, 0.26]} position={[0, 0.45, 0]} />
        </RigidBody>
        <mesh position={[0, 0.06, 0]} castShadow>
          <cylinderGeometry args={[0.28, 0.32, 0.05, 16]} />
          <meshStandardMaterial color="#232730" metalness={0.75} roughness={0.28} />
        </mesh>
        <mesh position={[0, 0.26, 0]} castShadow>
          <cylinderGeometry args={[0.03, 0.03, 0.38, 12]} />
          <meshStandardMaterial color="#373d4a" metalness={0.85} roughness={0.22} />
        </mesh>
        <mesh position={[0, 0.47, 0]} castShadow>
          <boxGeometry args={[0.52, 0.08, 0.5]} />
          <meshStandardMaterial color="#1f232b" roughness={0.82} />
        </mesh>
        <mesh position={[0, 0.88, -0.22]} rotation={[-0.08, 0, 0]} castShadow>
          <boxGeometry args={[0.48, 0.74, 0.07]} />
          <meshStandardMaterial color="#262b35" roughness={0.8} />
        </mesh>
      </group>

      {/* Corner Ceramic Planter & Indoor Ficus */}
      <group position={[-4.85, 0, -4.0]}>
        <RigidBody type="fixed" colliders={false}>
          <CuboidCollider args={[0.32, 0.5, 0.32]} position={[0, 0.5, 0]} />
        </RigidBody>
        <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.22, 0.17, 0.44, 18]} />
          <meshStandardMaterial color="#cfcac2" roughness={0.68} />
        </mesh>
        <mesh position={[0, 0.42, 0]}>
          <cylinderGeometry args={[0.2, 0.2, 0.04, 16]} />
          <meshStandardMaterial color="#3b2d22" roughness={0.95} />
        </mesh>
        <mesh position={[0, 0.65, 0]} castShadow>
          <cylinderGeometry args={[0.025, 0.035, 0.5, 8]} />
          <meshStandardMaterial color="#584334" roughness={0.9} />
        </mesh>
        {[
          [0, 0.82, 0, 0.24],
          [-0.18, 0.94, 0.12, 0.19],
          [0.18, 0.9, -0.1, 0.21],
          [0.06, 1.06, 0.14, 0.17],
        ].map(([lx, ly, lz, lr], i) => (
          <mesh key={i} position={[lx, ly, lz]} scale={[1.2, 0.65, 1.0]} castShadow>
            <dodecahedronGeometry args={[lr, 1]} />
            <meshStandardMaterial color={i % 2 === 0 ? '#39612f' : '#4a773c'} roughness={0.78} />
          </mesh>
        ))}
      </group>

      {/* Bedroom Exit Door (South Wall) */}
      <Door
        position={[0, 0, 4.46]}
        rotationY={Math.PI}
        isOpen={doorOpen}
        isHighlighted={doorHighlighted}
        onInteract={onDoorInteract}
      />
    </group>
  );
}
