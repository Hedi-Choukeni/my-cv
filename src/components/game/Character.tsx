import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import * as SkeletonUtils from 'three/examples/jsm/utils/SkeletonUtils.js';
import { inputState } from '../../utils/inputState';
import { useGameStore } from '../../store/gameStore';

const DEFAULT_CHARACTER_GLB = '/models/hedi_character.glb';

interface CharacterProps {
  /**
   * Path to a rigged GLB/GLTF human character asset with Idle, Walk, Run,
   * TurnLeft, TurnRight, Interact, and Jump animation clips.
   */
  modelUrl?: string;
}

type LocomotionClip = 'Idle' | 'Walk' | 'Run' | 'Jump';

export function Character({ modelUrl = DEFAULT_CHARACTER_GLB }: CharacterProps) {
  const gltf = useGLTF(modelUrl);
  const rootRef = useRef<THREE.Group>(null);
  const currentYawRef = useRef(inputState.characterYaw);
  const activeBaseClipRef = useRef<LocomotionClip>('Idle');
  const lastPulseTickRef = useRef(0);
  const interactTimerRef = useRef(0);

  const phase = useGameStore((s) => s.phase);
  const interactPulseTick = useGameStore((s) => s.interactPulseTick);

  // Clone scene safely per instance so Exterior & Bedroom each get isolated bones
  const clonedScene = useMemo(() => {
    const clone = SkeletonUtils.clone(gltf.scene);
    clone.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.frustumCulled = false;
        const mat = mesh.material;
        if (mat && !Array.isArray(mat) && 'envMapIntensity' in mat) {
          (mat as THREE.MeshStandardMaterial).envMapIntensity = 0.85;
        }
      }
    });
    return clone;
  }, [gltf.scene]);

  // Setup AnimationMixer and actions for all baked clips
  const { mixer, actions } = useMemo(() => {
    const mx = new THREE.AnimationMixer(clonedScene);
    const map = new Map<string, THREE.AnimationAction>();

    for (const clip of gltf.animations) {
      const action = mx.clipAction(clip);
      if (clip.name === 'Interact' || clip.name === 'Jump') {
        action.setLoop(THREE.LoopOnce, 1);
        action.clampWhenFinished = true;
      } else {
        action.setLoop(THREE.LoopRepeat, Infinity);
      }
      map.set(clip.name, action);
    }

    return { mixer: mx, actions: map };
  }, [clonedScene, gltf.animations]);

  // Start Idle cleanly and stop mixer actions on unmount
  useEffect(() => {
    const idleAction = actions.get('Idle');
    if (idleAction) {
      idleAction.reset().play();
      activeBaseClipRef.current = 'Idle';
    }
    return () => {
      mixer.stopAllAction();
    };
  }, [actions, mixer]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);

    // Trigger Interact animation clip on object interaction or door entry
    if (interactPulseTick !== lastPulseTickRef.current) {
      lastPulseTickRef.current = interactPulseTick;
      interactTimerRef.current = 0.85;
      const interactAction = actions.get('Interact');
      if (interactAction) {
        interactAction.reset().setEffectiveWeight(1).fadeIn(0.12).play();
      }
    }

    if (phase === 'door_entering' && interactTimerRef.current <= 0) {
      interactTimerRef.current = 0.7;
      const interactAction = actions.get('Interact');
      if (interactAction) {
        interactAction.reset().setEffectiveWeight(0.85).fadeIn(0.12).play();
      }
    }

    if (interactTimerRef.current > 0) {
      interactTimerRef.current = Math.max(0, interactTimerRef.current - dt);
      if (interactTimerRef.current === 0) {
        actions.get('Interact')?.fadeOut(0.18);
      }
    }

    // Smooth character orientation & angular turn velocity calculation
    let yawDiff = 0;
    if (rootRef.current) {
      const targetYaw = inputState.characterYaw;
      yawDiff = targetYaw - currentYawRef.current;
      while (yawDiff > Math.PI) yawDiff -= Math.PI * 2;
      while (yawDiff < -Math.PI) yawDiff += Math.PI * 2;
      currentYawRef.current += yawDiff * Math.min(1, dt * 11);
      rootRef.current.rotation.y = currentYawRef.current;
    }

    // Determine desired base locomotion clip
    let desiredClip: LocomotionClip = 'Idle';
    if (!inputState.isGrounded) {
      desiredClip = 'Jump';
    } else if (inputState.isRunning) {
      desiredClip = 'Run';
    } else if (inputState.isMoving) {
      desiredClip = 'Walk';
    }

    // Cross-fade smoothly between Idle / Walk / Run / Jump
    if (desiredClip !== activeBaseClipRef.current) {
      const prevAction = actions.get(activeBaseClipRef.current);
      const nextAction = actions.get(desiredClip);
      if (nextAction) {
        nextAction.enabled = true;
        nextAction.reset();
        if (prevAction && prevAction !== nextAction) {
          nextAction.crossFadeFrom(prevAction, 0.2, true);
        }
        nextAction.play();
        activeBaseClipRef.current = desiredClip;
      }
    }

    // Match Walk / Run playback speed to real ground velocity to prevent foot sliding
    const walkAction = actions.get('Walk');
    if (walkAction && activeBaseClipRef.current === 'Walk') {
      walkAction.timeScale = THREE.MathUtils.clamp(inputState.moveSpeed / 3.9, 0.65, 1.35);
    }
    const runAction = actions.get('Run');
    if (runAction && activeBaseClipRef.current === 'Run') {
      runAction.timeScale = THREE.MathUtils.clamp(inputState.moveSpeed / 6.4, 0.8, 1.25);
    }

    // Subtle upper-body TurnLeft / TurnRight lead when pivoting
    const turnLeft = actions.get('TurnLeft');
    const turnRight = actions.get('TurnRight');
    const turnStrength = THREE.MathUtils.clamp(Math.abs(yawDiff) * 1.2, 0, 0.5);
    if (turnLeft && turnRight) {
      if (yawDiff > 0.08) {
        if (!turnLeft.isRunning()) turnLeft.reset().play();
        turnLeft.setEffectiveWeight(turnStrength);
        turnRight.setEffectiveWeight(0);
      } else if (yawDiff < -0.08) {
        if (!turnRight.isRunning()) turnRight.reset().play();
        turnRight.setEffectiveWeight(turnStrength);
        turnLeft.setEffectiveWeight(0);
      } else {
        const nextL = THREE.MathUtils.lerp(turnLeft.getEffectiveWeight(), 0, dt * 12);
        const nextR = THREE.MathUtils.lerp(turnRight.getEffectiveWeight(), 0, dt * 12);
        turnLeft.setEffectiveWeight(nextL);
        turnRight.setEffectiveWeight(nextR);
        if (nextL < 0.01 && turnLeft.isRunning()) turnLeft.stop();
        if (nextR < 0.01 && turnRight.isRunning()) turnRight.stop();
      }
    }

    mixer.update(dt);
  });

  return (
    <group ref={rootRef}>
      {/* Grounded contact shadow */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]} receiveShadow>
        <circleGeometry args={[0.3, 24]} />
        <meshBasicMaterial color="#0f172a" transparent opacity={0.22} />
      </mesh>
      <primitive object={clonedScene} />
    </group>
  );
}

useGLTF.preload(DEFAULT_CHARACTER_GLB);
