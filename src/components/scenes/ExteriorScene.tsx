import { useCallback, useEffect, useMemo, useRef } from 'react';
import { Physics } from '@react-three/rapier';
import type { InteractableInfo } from '../../types/portfolio';
import { useGameStore } from '../../store/gameStore';
import { resetCameraForScene } from '../../utils/inputState';
import { soundEngine } from '../../utils/soundEngine';
import { Lighting } from '../environment/Lighting';
import { House } from '../environment/House';
import { Garden } from '../environment/Garden';
import { ThirdPersonController } from '../game/ThirdPersonController';
import { FollowCamera } from '../game/FollowCamera';
import { InteractionSystem } from '../game/InteractionSystem';

const EXTERIOR_SPAWN: [number, number, number] = [0, 0.05, 10.2];

const EXTERIOR_BOUNDS = {
  minX: -14.2,
  maxX: 14.2,
  minZ: -12.2,
  maxZ: 13.4,
};

export function ExteriorScene() {
  const graphicsQuality = useGameStore((s) => s.graphicsQuality);
  const doorOpen = useGameStore((s) => s.doorOpen);
  const nearbyInteractable = useGameStore((s) => s.nearbyInteractable);
  const triggerDoorTransition = useGameStore((s) => s.triggerDoorTransition);
  const completeSceneSwitch = useGameStore((s) => s.completeSceneSwitch);
  const phase = useGameStore((s) => s.phase);

  const transitionTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (transitionTimerRef.current !== null) {
        window.clearTimeout(transitionTimerRef.current);
      }
    };
  }, []);

  const interactables = useMemo<InteractableInfo[]>(
    () => [
      {
        id: 'front_door',
        title: 'Front Entrance',
        prompt: 'Press E to enter my room.',
        subtitle: "Step inside Hedi's developer workspace",
        position: [0, 0.8, -0.75],
      },
    ],
    []
  );

  const handleEnterHouse = useCallback(() => {
    if (phase !== 'exploring') return;
    soundEngine.playDoorOpen();
    triggerDoorTransition('bedroom');

    transitionTimerRef.current = window.setTimeout(() => {
      resetCameraForScene('bedroom');
      soundEngine.setScene('bedroom');
      completeSceneSwitch('bedroom');
    }, 1050);
  }, [phase, triggerDoorTransition, completeSceneSwitch]);

  const handleTrigger = useCallback(
    (item: InteractableInfo) => {
      if (item.id === 'front_door') {
        handleEnterHouse();
      }
    },
    [handleEnterHouse]
  );

  return (
    <>
      <Lighting mode="exterior" quality={graphicsQuality} />

      <Physics gravity={[0, -18, 0]}>
        <Garden />
        <House
          doorOpen={doorOpen}
          doorHighlighted={nearbyInteractable?.id === 'front_door'}
          onDoorInteract={handleEnterHouse}
        />
        <ThirdPersonController
          spawnPosition={EXTERIOR_SPAWN}
          spawnYaw={Math.PI}
          bounds={EXTERIOR_BOUNDS}
          surface="grass"
        />
      </Physics>

      <FollowCamera mode="exterior" />
      <InteractionSystem
        interactables={interactables}
        maxDistance={2.5}
        onTriggerInteractable={handleTrigger}
      />
    </>
  );
}
