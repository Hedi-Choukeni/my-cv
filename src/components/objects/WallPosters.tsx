import { useMemo } from 'react';
import { getPosterTexture } from '../../utils/textures';
import { InteractiveBeacon } from './InteractiveBeacon';

interface ObjectProps {
  isHighlighted: boolean;
  isDiscovered: boolean;
  onSelect: () => void;
}

/**
 * OBJECT 8 — WALL POSTERS (My Interests)
 * Gallery-framed art prints with glass reflection sheen arranged above the bed.
 */
export function WallPosters({ isHighlighted, isDiscovered, onSelect }: ObjectProps) {
  const posters = useMemo(
    () => [
      {
        y: 2.34,
        z: -0.78,
        tex: getPosterTexture('ue5', '#7c2d12', '#1c1917', '#fb923c', 'UNREAL 5', 'planet'),
      },
      {
        y: 2.34,
        z: -0.06,
        tex: getPosterTexture('prog', '#0f172a', '#1e3a8a', '#38bdf8', 'CODE', 'code'),
      },
      {
        y: 2.34,
        z: 0.66,
        tex: getPosterTexture('ai', '#083344', '#0f172a', '#22d3ee', 'AI & ML', 'ai'),
      },
      {
        y: 1.54,
        z: -0.78,
        tex: getPosterTexture('gamedev', '#4c1d95', '#1e1b4b', '#c084fc', 'GAME DEV', 'controller'),
      },
      {
        y: 1.54,
        z: -0.06,
        tex: getPosterTexture('web', '#064e3b', '#022c22', '#34d399', 'WEB & UX', 'web'),
      },
      {
        y: 1.54,
        z: 0.66,
        tex: getPosterTexture('creative', '#831843', '#3b0764', '#f472b6', 'GAMING', 'mountains'),
      },
    ],
    []
  );

  return (
    <group
      position={[5.35, 0, 1.9]}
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
      {posters.map((p, idx) => (
        <group key={idx} position={[p.z, p.y, 0]}>
          {/* Slim Aluminum / Dark Wood Gallery Frame */}
          <mesh castShadow>
            <boxGeometry args={[0.56, 0.68, 0.032]} />
            <meshStandardMaterial
              color={isHighlighted ? '#d97706' : '#1f232b'}
              metalness={0.55}
              roughness={0.35}
            />
          </mesh>
          {/* Matte White Passe-Partout Border */}
          <mesh position={[0, 0, 0.017]}>
            <planeGeometry args={[0.51, 0.63]} />
            <meshStandardMaterial color="#f5f2eb" roughness={0.85} />
          </mesh>
          {/* Artwork Print with Glass Reflection Sheen */}
          <mesh position={[0, 0, 0.019]}>
            <planeGeometry args={[0.43, 0.55]} />
            <meshPhysicalMaterial
              map={p.tex}
              roughness={0.22}
              clearcoat={0.85}
              clearcoatRoughness={0.08}
            />
          </mesh>
        </group>
      ))}

      <InteractiveBeacon
        position={[-0.06, 2.92, 0.25]}
        isHighlighted={isHighlighted}
        isDiscovered={isDiscovered}
        accentColor="#ec4899"
      />
    </group>
  );
}
