import { useMemo } from 'react';
import { CuboidCollider, RigidBody } from '@react-three/rapier';
import { Door } from '../game/Door';
import {
  getArchitecturalConcretePBR,
  getArchitecturalRoofPBR,
  getCedarCladdingPBR,
} from '../../utils/textures';

interface HouseProps {
  doorOpen: boolean;
  doorHighlighted: boolean;
  onDoorInteract: () => void;
}

interface ArchWindowProps {
  position: [number, number, number];
  rotationY?: number;
  width?: number;
  height?: number;
  mullions?: number;
}

function ArchitecturalWindow({
  position,
  rotationY = 0,
  width = 2.1,
  height = 1.9,
  mullions = 2,
}: ArchWindowProps) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Dark Anodized Aluminum Perimeter Frame */}
      <mesh position={[0, height / 2 + 0.04, 0]} castShadow>
        <boxGeometry args={[width + 0.16, 0.08, 0.14]} />
        <meshStandardMaterial color="#1f232b" metalness={0.75} roughness={0.3} />
      </mesh>
      <mesh position={[0, -height / 2 - 0.04, 0]} castShadow>
        <boxGeometry args={[width + 0.16, 0.08, 0.16]} />
        <meshStandardMaterial color="#1f232b" metalness={0.75} roughness={0.3} />
      </mesh>
      <mesh position={[-width / 2 - 0.04, 0, 0]} castShadow>
        <boxGeometry args={[0.08, height, 0.14]} />
        <meshStandardMaterial color="#1f232b" metalness={0.75} roughness={0.3} />
      </mesh>
      <mesh position={[width / 2 + 0.04, 0, 0]} castShadow>
        <boxGeometry args={[0.08, height, 0.14]} />
        <meshStandardMaterial color="#1f232b" metalness={0.75} roughness={0.3} />
      </mesh>

      {/* Dark Interior Backdrop & Subtle Warm Room Depth */}
      <mesh position={[0, 0, -0.04]}>
        <planeGeometry args={[width - 0.02, height - 0.02]} />
        <meshStandardMaterial
          color="#26221e"
          emissive="#ffdca8"
          emissiveIntensity={0.12}
          roughness={0.9}
        />
      </mesh>
      {/* Subtle Interior Curtain Drape */}
      <mesh position={[-width * 0.36, 0, -0.02]}>
        <planeGeometry args={[width * 0.24, height - 0.04]} />
        <meshStandardMaterial color="#d8d1c5" roughness={0.9} />
      </mesh>

      {/* Reflective Architectural Double-Glazed Glass */}
      <mesh position={[0, 0, 0.03]}>
        <planeGeometry args={[width, height]} />
        <meshPhysicalMaterial
          color="#b8cad6"
          transparent
          opacity={0.42}
          roughness={0.05}
          metalness={0.1}
          reflectivity={0.95}
          ior={1.52}
          clearcoat={1}
          clearcoatRoughness={0.04}
          envMapIntensity={1.6}
        />
      </mesh>

      {/* Slim Aluminum Mullions */}
      {Array.from({ length: mullions - 1 }).map((_, idx) => {
        const mx = -width / 2 + ((idx + 1) * width) / mullions;
        return (
          <mesh key={idx} position={[mx, 0, 0.04]}>
            <boxGeometry args={[0.045, height, 0.06]} />
            <meshStandardMaterial color="#1f232b" metalness={0.75} roughness={0.32} />
          </mesh>
        );
      })}
    </group>
  );
}

/**
 * Modern Architectural Residence — upgraded from stylized cottage to realistic contemporary home
 * while keeping exact doorway coordinates and physics colliders for seamless gameplay.
 */
export function House({
  doorOpen,
  doorHighlighted,
  onDoorInteract,
}: HouseProps) {
  const plasterPbr = useMemo(
    () => getArchitecturalConcretePBR('facade', '#ece7df', [3, 2]),
    []
  );
  const concretePbr = useMemo(
    () => getArchitecturalConcretePBR('plinth', '#8d8880', [4, 1]),
    []
  );
  const cedarPbr = useMemo(() => getCedarCladdingPBR([3, 2]), []);
  const roofPbr = useMemo(() => getArchitecturalRoofPBR(), []);

  return (
    <group position={[0, 0, -4.4]}>
      {/* Physics Colliders for House Volume, Porch Deck, Ramp & Columns */}
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[4.4, 2.8, 2.9]} position={[0, 2.8, 0]} />
        <CuboidCollider args={[2.25, 0.11, 0.95]} position={[0, 0.11, 3.45]} />
        {/* Smooth porch step ramp */}
        <CuboidCollider
          args={[1.3, 0.06, 0.48]}
          position={[0, 0.1, 4.65]}
          rotation={[0.25, 0, 0]}
        />
        <CuboidCollider args={[0.16, 1.4, 0.16]} position={[-1.95, 1.4, 4.2]} />
        <CuboidCollider args={[0.16, 1.4, 0.16]} position={[1.95, 1.4, 4.2]} />
      </RigidBody>

      {/* Architectural Concrete Foundation Plinth */}
      <mesh position={[0, 0.22, 0]} receiveShadow castShadow>
        <boxGeometry args={[9.2, 0.44, 6.2]} />
        <meshStandardMaterial
          map={concretePbr.map}
          normalMap={concretePbr.normalMap}
          roughnessMap={concretePbr.roughnessMap}
          roughness={0.86}
        />
      </mesh>

      {/* Ground Floor — Smooth Architectural Plaster Volume */}
      <mesh position={[0, 1.9, 0]} castShadow receiveShadow>
        <boxGeometry args={[8.8, 3.0, 5.8]} />
        <meshStandardMaterial
          map={plasterPbr.map}
          normalMap={plasterPbr.normalMap}
          roughnessMap={plasterPbr.roughnessMap}
          roughness={0.84}
        />
      </mesh>

      {/* Ground Floor — Natural Vertical Cedar Wood Cladding Feature Wall */}
      <mesh position={[-2.65, 1.9, 2.91]} castShadow receiveShadow>
        <boxGeometry args={[3.45, 2.92, 0.06]} />
        <meshStandardMaterial
          map={cedarPbr.map}
          normalMap={cedarPbr.normalMap}
          roughnessMap={cedarPbr.roughnessMap}
          roughness={0.72}
        />
      </mesh>
      <mesh position={[2.65, 1.9, 2.91]} castShadow receiveShadow>
        <boxGeometry args={[3.45, 2.92, 0.06]} />
        <meshStandardMaterial
          map={cedarPbr.map}
          normalMap={cedarPbr.normalMap}
          roughnessMap={cedarPbr.roughnessMap}
          roughness={0.72}
        />
      </mesh>

      {/* Second Story — Cantilevered Contemporary Volume */}
      <mesh position={[0.2, 4.55, 0.15]} castShadow receiveShadow>
        <boxGeometry args={[8.7, 2.35, 5.7]} />
        <meshStandardMaterial
          map={plasterPbr.map}
          normalMap={plasterPbr.normalMap}
          roughnessMap={plasterPbr.roughnessMap}
          roughness={0.82}
        />
      </mesh>

      {/* Dark Charcoal Architectural Band & Fascia Trim */}
      <mesh position={[0.2, 3.36, 0.15]} castShadow>
        <boxGeometry args={[8.9, 0.16, 5.9]} />
        <meshStandardMaterial color="#252932" metalness={0.45} roughness={0.48} />
      </mesh>

      {/* Standing-Seam Dark Zinc Sloped Architectural Roof */}
      <group position={[0.2, 5.72, 0.15]}>
        <mesh position={[0, 0.25, 0]} rotation={[0.09, 0, 0]} castShadow receiveShadow>
          <boxGeometry args={[9.4, 0.22, 6.45]} />
          <meshStandardMaterial
            map={roofPbr.map}
            normalMap={roofPbr.normalMap}
            roughnessMap={roofPbr.roughnessMap}
            metalness={0.42}
            roughness={0.46}
          />
        </mesh>
        {/* Crisp Roof Perimeter Metal Fascia */}
        <mesh position={[0, 0.22, 3.22]} castShadow>
          <boxGeometry args={[9.44, 0.26, 0.06]} />
          <meshStandardMaterial color="#1d2028" metalness={0.65} roughness={0.35} />
        </mesh>
        {/* Subtle Exterior Downspout Pipe on Right Corner */}
        <mesh position={[4.42, -2.8, 2.95]} castShadow>
          <cylinderGeometry args={[0.045, 0.045, 5.6, 12]} />
          <meshStandardMaterial color="#232832" metalness={0.65} roughness={0.35} />
        </mesh>
      </group>

      {/* Upper Glass Terrace Balustrade (Right Cantilever Accent) */}
      <group position={[2.4, 3.72, 3.04]}>
        <mesh position={[0, 0.12, 0]}>
          <boxGeometry args={[3.4, 0.56, 0.04]} />
          <meshPhysicalMaterial
            color="#c5d6e2"
            transparent
            opacity={0.38}
            roughness={0.05}
            reflectivity={0.95}
          />
        </mesh>
        <mesh position={[0, 0.42, 0]} castShadow>
          <boxGeometry args={[3.44, 0.04, 0.06]} />
          <meshStandardMaterial color="#1f232b" metalness={0.8} roughness={0.28} />
        </mesh>
      </group>

      {/* Front Architectural Porch Deck, Concrete Steps & Canopy */}
      <group position={[0, 0, 3.4]}>
        {/* Porch Slab */}
        <mesh position={[0, 0.11, 0.1]} receiveShadow castShadow>
          <boxGeometry args={[4.6, 0.22, 1.96]} />
          <meshStandardMaterial
            map={concretePbr.map}
            normalMap={concretePbr.normalMap}
            roughnessMap={concretePbr.roughnessMap}
            roughness={0.84}
          />
        </mesh>
        {/* Floating Architectural Concrete Step Tread */}
        <mesh position={[0, 0.07, 1.3]} receiveShadow castShadow>
          <boxGeometry args={[2.7, 0.14, 0.58]} />
          <meshStandardMaterial
            map={concretePbr.map}
            normalMap={concretePbr.normalMap}
            roughnessMap={concretePbr.roughnessMap}
            roughness={0.85}
          />
        </mesh>
        {/* Subtle Dark Charcoal Door Mat */}
        <mesh position={[0, 0.23, 0.18]} receiveShadow>
          <boxGeometry args={[1.3, 0.02, 0.72]} />
          <meshStandardMaterial color="#2b2e35" roughness={0.94} />
        </mesh>

        {/* Matte Black Steel Porch Columns */}
        <mesh position={[-1.95, 1.56, 0.8]} castShadow>
          <boxGeometry args={[0.14, 2.9, 0.14]} />
          <meshStandardMaterial color="#1f232b" metalness={0.72} roughness={0.34} />
        </mesh>
        <mesh position={[1.95, 1.56, 0.8]} castShadow>
          <boxGeometry args={[0.14, 2.9, 0.14]} />
          <meshStandardMaterial color="#1f232b" metalness={0.72} roughness={0.34} />
        </mesh>

        {/* Sleek Flat Architectural Canopy Over Porch with Cedar Soffit */}
        <mesh position={[0, 3.04, 0.12]} castShadow receiveShadow>
          <boxGeometry args={[4.8, 0.18, 2.18]} />
          <meshStandardMaterial color="#232730" metalness={0.55} roughness={0.38} />
        </mesh>
        <mesh position={[0, 2.94, 0.12]}>
          <boxGeometry args={[4.64, 0.04, 2.02]} />
          <meshStandardMaterial
            map={cedarPbr.map}
            normalMap={cedarPbr.normalMap}
            roughness={0.72}
          />
        </mesh>

        {/* Architectural Warm Wall Sconces Flanking Entrance */}
        {[-1.12, 1.12].map((lx, i) => (
          <group key={i} position={[lx, 2.02, -0.44]}>
            <mesh castShadow>
              <boxGeometry args={[0.1, 0.24, 0.1]} />
              <meshStandardMaterial color="#1f232b" metalness={0.75} roughness={0.3} />
            </mesh>
            <mesh position={[0, -0.125, 0]}>
              <circleGeometry args={[0.038, 12]} />
              <meshStandardMaterial
                color="#fff3d1"
                emissive="#ffd699"
                emissiveIntensity={1.6}
              />
            </mesh>
            <pointLight color="#ffdfb0" intensity={0.75} distance={4.5} decay={2} />
          </group>
        ))}

        {/* Architectural Concrete Planter Boxes Beside Steps */}
        {[-1.72, 1.72].map((px, i) => (
          <group key={i} position={[px, 0.24, 1.25]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[0.72, 0.44, 0.54]} />
              <meshStandardMaterial
                map={concretePbr.map}
                normalMap={concretePbr.normalMap}
                roughness={0.86}
              />
            </mesh>
            <mesh position={[0, 0.2, 0]}>
              <boxGeometry args={[0.62, 0.08, 0.44]} />
              <meshStandardMaterial color="#3b2f26" roughness={0.95} />
            </mesh>
            {[-0.16, 0, 0.16].map((sx, j) => (
              <mesh key={j} position={[sx, 0.34, (j % 2 === 0 ? 0.05 : -0.05)]} castShadow>
                <dodecahedronGeometry args={[0.14, 1]} />
                <meshStandardMaterial color={j === 1 ? '#4f7a3e' : '#3d6330'} roughness={0.86} />
              </mesh>
            ))}
          </group>
        ))}
      </group>

      {/* Interactive Architectural Front Door */}
      <Door
        position={[0, 0.22, 2.92]}
        isOpen={doorOpen}
        isHighlighted={doorHighlighted}
        onInteract={onDoorInteract}
      />

      {/* Ground Floor Architectural Glass Windows */}
      <ArchitecturalWindow position={[-2.75, 1.85, 2.95]} width={2.15} height={1.85} mullions={2} />
      <ArchitecturalWindow position={[2.75, 1.85, 2.95]} width={2.15} height={1.85} mullions={2} />

      {/* Second Story Panoramic Windows */}
      <ArchitecturalWindow position={[-2.15, 4.55, 3.01]} width={2.45} height={1.55} mullions={3} />
      <ArchitecturalWindow position={[2.35, 4.55, 3.01]} width={2.55} height={1.55} mullions={3} />

      {/* Side Windows */}
      <ArchitecturalWindow position={[-4.42, 1.85, 0]} rotationY={-Math.PI / 2} width={2.2} height={1.75} />
      <ArchitecturalWindow position={[4.42, 1.85, 0]} rotationY={Math.PI / 2} width={2.2} height={1.75} />
    </group>
  );
}
