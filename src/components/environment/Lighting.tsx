import { useMemo } from 'react';
import { ContactShadows, Environment, Lightformer, Sky } from '@react-three/drei';
import type { GraphicsQuality } from '../../store/gameStore';

interface LightingProps {
  mode: 'exterior' | 'bedroom';
  quality: GraphicsQuality;
}

export function Lighting({ mode, quality }: LightingProps) {
  const shadowSize = useMemo(
    () => (quality === 'high' ? 2048 : quality === 'medium' ? 1536 : 1024),
    [quality]
  );
  const envResolution = quality === 'high' ? 256 : quality === 'medium' ? 128 : 64;

  if (mode === 'exterior') {
    return (
      <>
        <color attach="background" args={['#b7d8ee']} />
        <fog attach="fog" args={['#d6e8f2', 32, 72]} />

        <Sky
          distance={450000}
          sunPosition={[22, 16, 14]}
          inclination={0.46}
          azimuth={0.21}
          turbidity={2.6}
          rayleigh={0.85}
          mieCoefficient={0.004}
          mieDirectionalG={0.82}
        />

        {/* Procedural Studio/Daylight IBL Environment for realistic glass & metal reflections */}
        <Environment resolution={envResolution} frames={1}>
          <Lightformer
            form="rect"
            intensity={2.6}
            color="#fff6e6"
            scale={[18, 12, 1]}
            position={[15, 14, 12]}
            target={[0, 0, 0]}
          />
          <Lightformer
            form="ring"
            intensity={1.1}
            color="#d8eeff"
            scale={[24, 24, 1]}
            position={[0, 18, 0]}
            rotation={[Math.PI / 2, 0, 0]}
          />
          <Lightformer
            form="rect"
            intensity={0.7}
            color="#738760"
            scale={[40, 40, 1]}
            position={[0, -5, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
          />
        </Environment>

        {/* Natural Sky-to-Lawn Ambient Bounce */}
        <hemisphereLight args={['#e2f1ff', '#5d6b4d', 0.68]} />

        {/* Crisp Warm Afternoon Sunlight */}
        <directionalLight
          position={[18, 19, 14]}
          intensity={2.45}
          color="#fff3dc"
          castShadow
          shadow-mapSize-width={shadowSize}
          shadow-mapSize-height={shadowSize}
          shadow-camera-near={1}
          shadow-camera-far={62}
          shadow-camera-left={-19}
          shadow-camera-right={19}
          shadow-camera-top={19}
          shadow-camera-bottom={-19}
          shadow-bias={-0.0003}
          shadow-normalBias={0.025}
        />

        {/* Subtle Cool Sky Fill */}
        <directionalLight position={[-14, 9, -12]} intensity={0.42} color="#cce5ff" />
      </>
    );
  }

  return (
    <>
      <color attach="background" args={['#141821']} />
      <fog attach="fog" args={['#141821', 16, 32]} />

      {/* Realistic Interior IBL Reflections (Window daylight bounce + warm room interior) */}
      <Environment resolution={envResolution} frames={1}>
        {/* East Window Daylight Card */}
        <Lightformer
          form="rect"
          intensity={4.2}
          color="#fff4e0"
          scale={[6, 4.5, 1]}
          position={[8, 2.5, -1.5]}
          target={[0, 1, -1]}
        />
        {/* Warm Ceiling Soft Bounce */}
        <Lightformer
          form="rect"
          intensity={1.1}
          color="#f7e5cc"
          scale={[10, 8, 1]}
          position={[0, 5, 0]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        {/* Dark Hardwood Floor Absorption */}
        <Lightformer
          form="rect"
          intensity={0.35}
          color="#4c3828"
          scale={[12, 10, 1]}
          position={[0, -3, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        />
      </Environment>

      {/* Soft Indirect Global Illumination Approximation */}
      <hemisphereLight args={['#f6ead8', '#46382c', 0.58]} />

      {/* Natural Sunlight Streaming Through East Window */}
      <directionalLight
        position={[9.5, 5.4, -1.6]}
        intensity={2.65}
        color="#ffefd4"
        castShadow
        shadow-mapSize-width={shadowSize}
        shadow-mapSize-height={shadowSize}
        shadow-camera-near={0.5}
        shadow-camera-far={24}
        shadow-camera-left={-7.5}
        shadow-camera-right={7.5}
        shadow-camera-top={7.5}
        shadow-camera-bottom={-7.5}
        shadow-bias={-0.00035}
        shadow-normalBias={0.02}
      />

      {/* Recessed Architectural Ceiling Warm Fill */}
      <pointLight
        position={[0, 3.55, 0.2]}
        intensity={1.65}
        distance={13}
        decay={1.7}
        color="#ffe5c4"
      />

      {/* Subtle Warm Desk Task & Bias Illumination */}
      <pointLight
        position={[-1.4, 2.2, -3.1]}
        intensity={0.95}
        distance={5.5}
        decay={2}
        color="#ffdcb8"
      />

      {/* Subtle Cool Window Bounce Fill */}
      <directionalLight position={[-6, 3.5, 3]} intensity={0.28} color="#c7ddf5" />

      {/* Grounded Contact Shadows for Furniture & Character on High/Medium */}
      {quality !== 'low' && (
        <ContactShadows
          position={[0, 0.004, 0]}
          opacity={0.36}
          scale={13}
          blur={2.1}
          far={2.4}
          resolution={quality === 'high' ? 512 : 256}
          color="#17120e"
        />
      )}
    </>
  );
}
