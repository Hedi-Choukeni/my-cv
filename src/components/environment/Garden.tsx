import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { CuboidCollider, CylinderCollider, RigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import {
  getArchitecturalConcretePBR,
  getCedarCladdingPBR,
  getNaturalGrassPBR,
} from '../../utils/textures';
import { useGameStore } from '../../store/gameStore';

/**
 * Naturalistic Multi-Branched Tree with Textured Bark and Subtle Wind Sway
 */
function NaturalTree({
  position,
  scale = 1,
  phaseOffset = 0,
}: {
  position: [number, number, number];
  scale?: number;
  phaseOffset?: number;
}) {
  const canopyRef = useRef<THREE.Group>(null);
  const barkPbr = useMemo(() => getCedarCladdingPBR([1, 2]), []);

  useFrame((state) => {
    if (canopyRef.current) {
      const t = state.clock.elapsedTime + phaseOffset;
      canopyRef.current.rotation.z = Math.sin(t * 0.8) * 0.022;
      canopyRef.current.rotation.x = Math.cos(t * 0.65) * 0.015;
    }
  });

  const foliageClusters: { pos: [number, number, number]; r: number; c: string }[] = [
    { pos: [0, 0.75, 0], r: 1.05, c: '#3f6b34' },
    { pos: [-0.72, 0.35, 0.38], r: 0.78, c: '#4c7c3e' },
    { pos: [0.76, 0.42, -0.28], r: 0.82, c: '#38602e' },
    { pos: [0.15, 1.32, 0.18], r: 0.74, c: '#568846' },
    { pos: [-0.42, 0.95, -0.52], r: 0.68, c: '#457138' },
    { pos: [0.48, 0.88, 0.52], r: 0.7, c: '#518142' },
  ];

  return (
    <group position={position} scale={scale}>
      <RigidBody type="fixed" colliders={false}>
        <CylinderCollider args={[1.2, 0.34]} position={[0, 1.2, 0]} />
      </RigidBody>

      {/* Main Trunk & Primary Branches */}
      <mesh position={[0, 1.2, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.18, 0.34, 2.4, 12]} />
        <meshStandardMaterial
          map={barkPbr.map}
          normalMap={barkPbr.normalMap}
          color="#5c4636"
          roughness={0.92}
        />
      </mesh>
      <mesh position={[-0.36, 2.05, 0.18]} rotation={[0.2, 0, 0.52]} castShadow>
        <cylinderGeometry args={[0.07, 0.12, 0.95, 8]} />
        <meshStandardMaterial color="#584334" roughness={0.92} />
      </mesh>
      <mesh position={[0.38, 2.1, -0.14]} rotation={[-0.18, 0, -0.48]} castShadow>
        <cylinderGeometry args={[0.07, 0.12, 0.95, 8]} />
        <meshStandardMaterial color="#584334" roughness={0.92} />
      </mesh>

      {/* Organic Leaf Canopy Clusters */}
      <group ref={canopyRef} position={[0, 2.45, 0]}>
        {foliageClusters.map((cl, idx) => (
          <mesh key={idx} position={cl.pos} castShadow receiveShadow>
            <dodecahedronGeometry args={[cl.r, 1]} />
            <meshStandardMaterial color={cl.c} roughness={0.88} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/**
 * High-Performance Instanced Grass Blades with Subtle Wind Sway
 */
function InstancedLawnGrass({ count }: { count: number }) {
  const meshRef = useRef<THREE.InstancedMesh>(null);

  const bladeData = useMemo(() => {
    const items: { x: number; z: number; h: number; rot: number; color: THREE.Color }[] = [];
    const palette = ['#4b7435', '#5a8740', '#68964b', '#3f642c'];
    let seed = 42;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };

    let attempts = 0;
    while (items.length < count && attempts < count * 4) {
      attempts++;
      const x = (rand() - 0.5) * 27.5;
      const z = (rand() - 0.5) * 25.5;

      // Exclude house footprint & walkway center corridor
      if (x > -5.1 && x < 5.1 && z > -7.8 && z < -0.5) continue;
      if (Math.abs(x - Math.sin(z * 0.45) * 0.45) < 1.05 && z > -0.8 && z < 13.5) continue;

      items.push({
        x,
        z,
        h: 0.75 + rand() * 0.85,
        rot: rand() * Math.PI * 2,
        color: new THREE.Color(palette[Math.floor(rand() * palette.length)]),
      });
    }
    return items;
  }, [count]);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    bladeData.forEach((b, i) => {
      dummy.position.set(b.x, 0.08 * b.h, b.z);
      dummy.rotation.set(0, b.rot, 0);
      dummy.scale.set(1, b.h, 1);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      mesh.setColorAt(i, b.color);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [bladeData]);

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, bladeData.length]} receiveShadow>
      <coneGeometry args={[0.045, 0.22, 3]} />
      <meshStandardMaterial roughness={0.9} />
    </instancedMesh>
  );
}

function WildflowerBed({
  position,
  color,
  seed = 0,
}: {
  position: [number, number, number];
  color: string;
  seed?: number;
}) {
  const ref = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (ref.current) {
      ref.current.rotation.z = Math.sin(state.clock.elapsedTime * 1.6 + seed) * 0.06;
    }
  });
  return (
    <group ref={ref} position={position}>
      <mesh position={[0, 0.14, 0]}>
        <cylinderGeometry args={[0.015, 0.02, 0.28, 6]} />
        <meshStandardMaterial color="#3c662e" roughness={0.88} />
      </mesh>
      <mesh position={[0, 0.29, 0]} castShadow>
        <dodecahedronGeometry args={[0.065, 0]} />
        <meshStandardMaterial color={color} roughness={0.62} />
      </mesh>
    </group>
  );
}

function SubtleCloud({
  initialPos,
  speed,
  scale = 1,
}: {
  initialPos: [number, number, number];
  speed: number;
  scale?: number;
}) {
  const ref = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (ref.current) {
      const span = 64;
      ref.current.position.x =
        ((initialPos[0] + state.clock.elapsedTime * speed + 32) % span) - 32;
    }
  });
  return (
    <group ref={ref} position={initialPos} scale={scale}>
      <mesh>
        <sphereGeometry args={[1.6, 12, 12]} />
        <meshStandardMaterial color="#f5f7fa" roughness={1} transparent opacity={0.82} />
      </mesh>
      <mesh position={[-1.4, -0.25, 0.2]} scale={[1.2, 0.75, 1]}>
        <sphereGeometry args={[1.2, 10, 10]} />
        <meshStandardMaterial color="#eff3f8" roughness={1} transparent opacity={0.78} />
      </mesh>
      <mesh position={[1.5, -0.22, -0.1]} scale={[1.3, 0.8, 1]}>
        <sphereGeometry args={[1.25, 10, 10]} />
        <meshStandardMaterial color="#eff3f8" roughness={1} transparent opacity={0.78} />
      </mesh>
    </group>
  );
}

export function Garden() {
  const graphicsQuality = useGameStore((s) => s.graphicsQuality);
  const grassPbr = useMemo(() => getNaturalGrassPBR(), []);
  const concretePbr = useMemo(
    () => getArchitecturalConcretePBR('paver', '#b6afa5', [1, 1]),
    []
  );
  const cedarPbr = useMemo(() => getCedarCladdingPBR([2, 1]), []);

  const grassCount =
    graphicsQuality === 'high' ? 2200 : graphicsQuality === 'medium' ? 1100 : 350;

  // Architectural travertine stepping pavers leading to porch
  const pavers = useMemo(() => {
    const arr: { pos: [number, number, number]; rot: number; size: [number, number, number] }[] = [];
    for (let i = 0; i < 13; i++) {
      const z = -0.35 + i * 1.05;
      const x = Math.sin(i * 0.32) * 0.28;
      arr.push({
        pos: [x, 0.025, z],
        rot: Math.sin(i) * 0.04,
        size: [1.15, 0.05, 0.72],
      });
    }
    return arr;
  }, []);

  const flowers = useMemo(
    () => [
      { pos: [-2.6, 0, 1.3] as [number, number, number], color: '#d9777b', seed: 1 },
      { pos: [-3.1, 0, 2.0] as [number, number, number], color: '#e0b35e', seed: 2 },
      { pos: [-2.4, 0, 2.9] as [number, number, number], color: '#a584c7', seed: 3 },
      { pos: [2.6, 0, 1.5] as [number, number, number], color: '#8da9d4', seed: 4 },
      { pos: [3.1, 0, 2.3] as [number, number, number], color: '#d9777b', seed: 5 },
      { pos: [2.5, 0, 3.2] as [number, number, number], color: '#a584c7', seed: 6 },
      { pos: [-4.2, 0, 6.2] as [number, number, number], color: '#e0b35e', seed: 7 },
      { pos: [4.2, 0, 6.5] as [number, number, number], color: '#d9777b', seed: 8 },
    ],
    []
  );

  return (
    <group>
      {/* Solid Ground & Perimeter Fence Physics Boundaries */}
      <RigidBody type="fixed" colliders={false}>
        <CuboidCollider args={[35, 0.5, 35]} position={[0, -0.5, 0]} />
        <CuboidCollider args={[15.5, 1.2, 0.35]} position={[0, 1.2, -13]} />
        <CuboidCollider args={[0.35, 1.2, 14]} position={[-15, 1.2, 0.5]} />
        <CuboidCollider args={[0.35, 1.2, 14]} position={[15, 1.2, 0.5]} />
        <CuboidCollider args={[6.2, 1.2, 0.35]} position={[-8.8, 1.2, 13.8]} />
        <CuboidCollider args={[6.2, 1.2, 0.35]} position={[8.8, 1.2, 13.8]} />
        <CuboidCollider args={[3.2, 1.2, 0.35]} position={[0, 1.2, 14.5]} />
      </RigidBody>

      {/* Natural Meadow Lawn Plane with PBR Maps */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <circleGeometry args={[56, 48]} />
        <meshStandardMaterial
          map={grassPbr.map}
          normalMap={grassPbr.normalMap}
          roughnessMap={grassPbr.roughnessMap}
          roughness={0.94}
        />
      </mesh>

      {/* Instanced 3D Grass Blades */}
      <InstancedLawnGrass count={grassCount} />

      {/* Subtle Distant Rolling Landscape */}
      {[
        [-24, -1.6, -24, 12],
        [25, -1.8, -22, 14],
        [-28, -1.7, 12, 13],
        [27, -1.5, 14, 12],
      ].map(([x, y, z, r], i) => (
        <mesh key={i} position={[x, y, z]} scale={[1.7, 0.4, 1.5]} receiveShadow>
          <sphereGeometry args={[r, 18, 14]} />
          <meshStandardMaterial color="#4c6e38" roughness={0.96} />
        </mesh>
      ))}

      {/* Architectural Travertine Stepping Pavers */}
      {pavers.map((p, idx) => (
        <mesh
          key={idx}
          position={p.pos}
          rotation={[0, p.rot, 0]}
          receiveShadow
          castShadow
        >
          <boxGeometry args={p.size} />
          <meshStandardMaterial
            map={concretePbr.map}
            normalMap={concretePbr.normalMap}
            roughnessMap={concretePbr.roughnessMap}
            color={idx % 2 === 0 ? '#cbc4ba' : '#bfb7ac'}
            roughness={0.86}
          />
        </mesh>
      ))}

      {/* Modern Matte-Steel & Cedar Architectural Mailbox */}
      <group position={[1.95, 0, 7.8]}>
        <RigidBody type="fixed" colliders="cuboid">
          <mesh position={[0, 0.55, 0]} castShadow>
            <boxGeometry args={[0.1, 1.1, 0.1]} />
            <meshStandardMaterial color="#232730" metalness={0.65} roughness={0.35} />
          </mesh>
        </RigidBody>
        <mesh position={[0, 1.16, 0]} castShadow>
          <boxGeometry args={[0.38, 0.28, 0.48]} />
          <meshStandardMaterial color="#2a2f3a" metalness={0.55} roughness={0.38} />
        </mesh>
        <mesh position={[0, 1.16, 0.245]}>
          <boxGeometry args={[0.32, 0.05, 0.02]} />
          <meshStandardMaterial
            map={cedarPbr.map}
            normalMap={cedarPbr.normalMap}
            roughness={0.7}
          />
        </mesh>
      </group>

      {/* Low Architectural Garden Path Bollard Lights */}
      {[
        [-1.15, 2.8],
        [1.15, 5.2],
        [-1.15, 8.4],
      ].map(([lx, lz], i) => (
        <group key={i} position={[lx, 0, lz]}>
          <mesh position={[0, 0.26, 0]} castShadow>
            <boxGeometry args={[0.09, 0.52, 0.09]} />
            <meshStandardMaterial color="#22262e" metalness={0.7} roughness={0.32} />
          </mesh>
          <mesh position={[0, 0.48, 0]}>
            <boxGeometry args={[0.095, 0.06, 0.095]} />
            <meshStandardMaterial
              color="#fff1cf"
              emissive="#ffd699"
              emissiveIntensity={1.1}
            />
          </mesh>
        </group>
      ))}

      {/* Natural Shrubs Around Foundation & Yard */}
      {[
        [-3.6, 0, 0.1, 0.95],
        [3.7, 0, 0.2, 1.05],
        [-5.8, 0, -2.5, 1.2],
        [5.9, 0, -2.2, 1.15],
        [-5.1, 0, 8.8, 0.95],
        [5.1, 0, 9.5, 1.1],
      ].map(([bx, by, bz, bs], idx) => (
        <group key={idx} position={[bx, by, bz]} scale={bs}>
          <mesh position={[0, 0.38, 0]} castShadow receiveShadow>
            <dodecahedronGeometry args={[0.56, 1]} />
            <meshStandardMaterial color="#3c662e" roughness={0.9} />
          </mesh>
          <mesh position={[0.38, 0.28, 0.18]} castShadow>
            <dodecahedronGeometry args={[0.38, 1]} />
            <meshStandardMaterial color="#4a7739" roughness={0.9} />
          </mesh>
          <mesh position={[-0.34, 0.26, -0.14]} castShadow>
            <dodecahedronGeometry args={[0.36, 1]} />
            <meshStandardMaterial color="#355b29" roughness={0.9} />
          </mesh>
        </group>
      ))}

      {/* Subtle Wildflowers */}
      {flowers.map((f, i) => (
        <WildflowerBed key={i} position={f.pos} color={f.color} seed={f.seed} />
      ))}

      {/* Naturalistic Multi-Branched Trees */}
      <NaturalTree position={[-9.0, 0, -4.6]} scale={1.32} phaseOffset={0.5} />
      <NaturalTree position={[9.4, 0, -5.2]} scale={1.22} phaseOffset={1.8} />
      <NaturalTree position={[-10.6, 0, 5.0]} scale={1.12} phaseOffset={2.7} />
      <NaturalTree position={[10.5, 0, 6.4]} scale={1.25} phaseOffset={3.4} />
      <NaturalTree position={[-6.8, 0, -10.4]} scale={1.42} phaseOffset={4.1} />
      <NaturalTree position={[7.0, 0, -10.6]} scale={1.38} phaseOffset={5.0} />

      {/* Modern Concrete Pillar & Horizontal Cedar-Slat Perimeter Fence */}
      {[-13.5, -10.5, -7.5, -4.5, 4.5, 7.5, 10.5, 13.5].map((fx, i) => (
        <mesh key={`fp-${i}`} position={[fx, 0.52, 13.5]} castShadow receiveShadow>
          <boxGeometry args={[0.24, 1.04, 0.24]} />
          <meshStandardMaterial
            map={concretePbr.map}
            normalMap={concretePbr.normalMap}
            roughness={0.86}
          />
        </mesh>
      ))}
      {/* Horizontal Cedar Slats on Front Left & Right */}
      {[0.32, 0.56, 0.8].map((sy, r) => (
        <group key={`slats-${r}`}>
          <mesh position={[-9.0, sy, 13.5]} castShadow>
            <boxGeometry args={[9.0, 0.14, 0.06]} />
            <meshStandardMaterial map={cedarPbr.map} normalMap={cedarPbr.normalMap} roughness={0.75} />
          </mesh>
          <mesh position={[9.0, sy, 13.5]} castShadow>
            <boxGeometry args={[9.0, 0.14, 0.06]} />
            <meshStandardMaterial map={cedarPbr.map} normalMap={cedarPbr.normalMap} roughness={0.75} />
          </mesh>
          <mesh position={[-14.6, sy, 0.5]} castShadow>
            <boxGeometry args={[0.06, 0.14, 26.5]} />
            <meshStandardMaterial map={cedarPbr.map} normalMap={cedarPbr.normalMap} roughness={0.75} />
          </mesh>
          <mesh position={[14.6, sy, 0.5]} castShadow>
            <boxGeometry args={[0.06, 0.14, 26.5]} />
            <meshStandardMaterial map={cedarPbr.map} normalMap={cedarPbr.normalMap} roughness={0.75} />
          </mesh>
        </group>
      ))}

      {/* Soft Realistic Clouds Drifting High */}
      <SubtleCloud initialPos={[-18, 16, -24]} speed={0.45} scale={1.7} />
      <SubtleCloud initialPos={[6, 18, -28]} speed={0.32} scale={2.1} />
      <SubtleCloud initialPos={[20, 15, -20]} speed={0.5} scale={1.4} />
    </group>
  );
}
