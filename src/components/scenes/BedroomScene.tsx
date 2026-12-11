import { useCallback, useEffect, useMemo, useRef } from 'react';
import { Physics } from '@react-three/rapier';
import type { InteractableInfo, PortfolioPanelId } from '../../types/portfolio';
import { useGameStore } from '../../store/gameStore';
import { resetCameraForScene } from '../../utils/inputState';
import { soundEngine } from '../../utils/soundEngine';
import { Lighting } from '../environment/Lighting';
import { BedroomFurniture } from '../environment/BedroomFurniture';
import { Computer } from '../objects/Computer';
import { GamingPC } from '../objects/GamingPC';
import { Bookshelf } from '../objects/Bookshelf';
import { ProjectMonitor } from '../objects/ProjectMonitor';
import { TrophyShelf } from '../objects/TrophyShelf';
import { Smartphone } from '../objects/Smartphone';
import { Notebook } from '../objects/Notebook';
import { WallPosters } from '../objects/WallPosters';
import { ThirdPersonController } from '../game/ThirdPersonController';
import { FollowCamera } from '../game/FollowCamera';
import { InteractionSystem } from '../game/InteractionSystem';
import { triggerPortfolioInteraction } from '../../utils/interactionHelpers';

const BEDROOM_SPAWN: [number, number, number] = [0, 0.05, 2.0];

const BEDROOM_BOUNDS = {
  minX: -5.1,
  maxX: 5.1,
  minZ: -4.25,
  maxZ: 4.15,
};

export function BedroomScene() {
  const graphicsQuality = useGameStore((s) => s.graphicsQuality);
  const doorOpen = useGameStore((s) => s.doorOpen);
  const nearbyInteractable = useGameStore((s) => s.nearbyInteractable);
  const discoveredObjects = useGameStore((s) => s.discoveredObjects);
  const phase = useGameStore((s) => s.phase);
  const triggerDoorTransition = useGameStore((s) => s.triggerDoorTransition);
  const completeSceneSwitch = useGameStore((s) => s.completeSceneSwitch);
  const setBedroomReady = useGameStore((s) => s.setBedroomReady);

  const transitionTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setBedroomReady(true);
    return () => {
      if (transitionTimerRef.current !== null) {
        window.clearTimeout(transitionTimerRef.current);
      }
    };
  }, [setBedroomReady]);

  const interactables = useMemo<InteractableInfo[]>(
    () => [
      {
        id: 'software_engineering',
        title: 'Main Computer',
        prompt: 'Press E to explore Software Engineering',
        subtitle: 'Languages, web fundamentals & tools',
        position: [-1.4, 0.8, -2.25],
      },
      {
        id: 'game_development',
        title: 'Gaming PC',
        prompt: 'Press E to explore Game Development',
        subtitle: 'Unreal Engine 5, Chasing Game & Luca',
        position: [-3.45, 0.8, -2.0],
      },
      {
        id: 'education',
        title: 'Bookshelf',
        prompt: 'Press E to view Education',
        subtitle: 'Must University — B.Sc. Software Engineering',
        position: [-3.85, 0.8, -0.1],
      },
      {
        id: 'projects',
        title: 'Project Monitor',
        prompt: 'Press E to inspect My Projects',
        subtitle: 'Poulina Internship, Once, Dineri, Chasing Game & Luca',
        position: [1.25, 0.8, -2.3],
      },
      {
        id: 'achievements',
        title: 'Trophy Shelf',
        prompt: 'Press E to view Completed Milestones',
        subtitle: 'Internship, builds & academic progress',
        position: [3.75, 0.8, -2.55],
      },
      {
        id: 'contact',
        title: 'Smartphone',
        prompt: 'Press E to Contact Me',
        subtitle: 'Email, phone, Ezzahra Tunisia & social links',
        position: [3.7, 0.8, -0.25],
      },
      {
        id: 'about',
        title: 'Notebook',
        prompt: 'Press E to read About Me',
        subtitle: 'Bio, strengths, languages & interests',
        position: [-2.25, 0.8, 1.75],
      },
      {
        id: 'posters',
        title: 'Wall Posters',
        prompt: 'Press E to explore My Interests',
        subtitle: 'Unreal Engine, AI, Game & Web Dev',
        position: [2.15, 0.8, 1.9],
      },
      {
        id: 'bedroom_door',
        title: 'Bedroom Door',
        prompt: 'Press E to step outside',
        subtitle: 'Return to the garden & house exterior',
        position: [0, 0.8, 4.15],
      },
    ],
    []
  );

  const handleExitBedroom = useCallback(() => {
    if (phase !== 'exploring') return;
    soundEngine.playDoorOpen();
    triggerDoorTransition('exterior');

    transitionTimerRef.current = window.setTimeout(() => {
      resetCameraForScene('exterior');
      soundEngine.setScene('exterior');
      completeSceneSwitch('exterior');
    }, 950);
  }, [phase, triggerDoorTransition, completeSceneSwitch]);

  const handleTrigger = useCallback(
    (item: InteractableInfo) => {
      if (item.id === 'bedroom_door') {
        handleExitBedroom();
      } else {
        triggerPortfolioInteraction(item.id as PortfolioPanelId);
      }
    },
    [handleExitBedroom]
  );

  const isHit = (id: string) => nearbyInteractable?.id === id;
  const isFound = (id: PortfolioPanelId) => discoveredObjects.includes(id);

  return (
    <>
      <Lighting mode="bedroom" quality={graphicsQuality} />

      <Physics gravity={[0, -18, 0]}>
        <BedroomFurniture
          doorOpen={doorOpen}
          doorHighlighted={isHit('bedroom_door')}
          onDoorInteract={handleExitBedroom}
        />

        {/* 8 Interactive Portfolio Objects (A - H) */}
        <Computer
          isHighlighted={isHit('software_engineering')}
          isDiscovered={isFound('software_engineering')}
          onSelect={() => triggerPortfolioInteraction('software_engineering')}
        />
        <GamingPC
          isHighlighted={isHit('game_development')}
          isDiscovered={isFound('game_development')}
          onSelect={() => triggerPortfolioInteraction('game_development')}
        />
        <Bookshelf
          isHighlighted={isHit('education')}
          isDiscovered={isFound('education')}
          onSelect={() => triggerPortfolioInteraction('education')}
        />
        <ProjectMonitor
          isHighlighted={isHit('projects')}
          isDiscovered={isFound('projects')}
          onSelect={() => triggerPortfolioInteraction('projects')}
        />
        <TrophyShelf
          isHighlighted={isHit('achievements')}
          isDiscovered={isFound('achievements')}
          onSelect={() => triggerPortfolioInteraction('achievements')}
        />
        <Smartphone
          isHighlighted={isHit('contact')}
          isDiscovered={isFound('contact')}
          onSelect={() => triggerPortfolioInteraction('contact')}
        />
        <Notebook
          isHighlighted={isHit('about')}
          isDiscovered={isFound('about')}
          onSelect={() => triggerPortfolioInteraction('about')}
        />
        <WallPosters
          isHighlighted={isHit('posters')}
          isDiscovered={isFound('posters')}
          onSelect={() => triggerPortfolioInteraction('posters')}
        />

        <ThirdPersonController
          spawnPosition={BEDROOM_SPAWN}
          spawnYaw={Math.PI}
          bounds={BEDROOM_BOUNDS}
          surface="wood"
        />
      </Physics>

      <FollowCamera mode="bedroom" />
      <InteractionSystem
        interactables={interactables}
        maxDistance={1.95}
        onTriggerInteractable={handleTrigger}
      />
    </>
  );
}
