import { useFrame } from '@react-three/fiber';
import type { InteractableInfo } from '../../types/portfolio';
import { inputState } from '../../utils/inputState';
import { useGameStore } from '../../store/gameStore';

interface InteractionSystemProps {
  interactables: InteractableInfo[];
  maxDistance?: number;
  onTriggerInteractable: (item: InteractableInfo) => void;
}

export function InteractionSystem({
  interactables,
  maxDistance = 2.35,
  onTriggerInteractable,
}: InteractionSystemProps) {
  const phase = useGameStore((s) => s.phase);
  const setNearbyInteractable = useGameStore((s) => s.setNearbyInteractable);

  useFrame(() => {
    if (phase !== 'exploring') {
      inputState.interactQueued = false;
      return;
    }

    const [cx, , cz] = inputState.characterPos;
    let closest: InteractableInfo | null = null;
    let closestDist = maxDistance;

    for (const item of interactables) {
      const dx = item.position[0] - cx;
      const dz = item.position[2] - cz;
      const dist = Math.hypot(dx, dz);
      if (dist < closestDist) {
        closestDist = dist;
        closest = item;
      }
    }

    setNearbyInteractable(closest);

    if (inputState.interactQueued) {
      inputState.interactQueued = false;
      if (closest) {
        onTriggerInteractable(closest);
      }
    }
  });

  return null;
}
