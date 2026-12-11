import { Suspense, useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { CapsuleCollider, RigidBody, type RapierRigidBody } from '@react-three/rapier';
import * as THREE from 'three';
import { Character } from './Character';
import { clearMovementKeys, inputState } from '../../utils/inputState';
import { useGameStore } from '../../store/gameStore';
import { soundEngine } from '../../utils/soundEngine';

interface ThirdPersonControllerProps {
  spawnPosition: [number, number, number];
  spawnYaw: number;
  bounds: { minX: number; maxX: number; minZ: number; maxZ: number };
  surface: 'grass' | 'wood';
}

const WALK_SPEED = 4.2;
const RUN_SPEED = 6.8;
const JUMP_VELOCITY = 5.4;

export function ThirdPersonController({
  spawnPosition,
  spawnYaw,
  bounds,
  surface,
}: ThirdPersonControllerProps) {
  const bodyRef = useRef<RapierRigidBody>(null);
  const velRef = useRef(new THREE.Vector2(0, 0));
  const groundedRef = useRef(true);
  const initializedRef = useRef(false);

  const phase = useGameStore((s) => s.phase);
  const guidedTarget = useGameStore((s) => s.guidedTarget);
  const setGuidedTarget = useGameStore((s) => s.setGuidedTarget);

  const spawnX = spawnPosition[0];
  const spawnY = spawnPosition[1];
  const spawnZ = spawnPosition[2];

  // Position character at spawn ONLY on initial mount (never on parent re-renders)
  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;
    const body = bodyRef.current;
    if (body) {
      body.setTranslation({ x: spawnX, y: spawnY, z: spawnZ }, true);
      body.setLinvel({ x: 0, y: 0, z: 0 }, true);
    }
    velRef.current.set(0, 0);
    inputState.characterPos = [spawnX, spawnY, spawnZ];
    inputState.characterYaw = spawnYaw;
  }, [spawnX, spawnY, spawnZ, spawnYaw]);

  // Keyboard bindings
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      switch (e.code) {
        case 'KeyW':
        case 'ArrowUp':
          e.preventDefault();
          inputState.forward = true;
          break;
        case 'KeyS':
        case 'ArrowDown':
          e.preventDefault();
          inputState.backward = true;
          break;
        case 'KeyA':
        case 'ArrowLeft':
          e.preventDefault();
          inputState.left = true;
          break;
        case 'KeyD':
        case 'ArrowRight':
          e.preventDefault();
          inputState.right = true;
          break;
        case 'ShiftLeft':
        case 'ShiftRight':
          inputState.sprint = true;
          break;
        case 'Space':
          e.preventDefault();
          if (document.activeElement instanceof HTMLButtonElement) {
            document.activeElement.blur();
          }
          inputState.jumpQueued = true;
          break;
        case 'KeyE':
          if (!e.repeat) {
            inputState.interactQueued = true;
          }
          break;
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      switch (e.code) {
        case 'KeyW':
        case 'ArrowUp':
          inputState.forward = false;
          break;
        case 'KeyS':
        case 'ArrowDown':
          inputState.backward = false;
          break;
        case 'KeyA':
        case 'ArrowLeft':
          inputState.left = false;
          break;
        case 'KeyD':
        case 'ArrowRight':
          inputState.right = false;
          break;
        case 'ShiftLeft':
        case 'ShiftRight':
          inputState.sprint = false;
          break;
      }
    };

    const onBlur = () => {
      clearMovementKeys();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, []);

  useFrame((_, delta) => {
    const body = bodyRef.current;
    if (!body) return;
    const dt = Math.min(delta, 0.05);

    const pos = body.translation();
    const curVel = body.linvel();

    // Grounded check (works on flat floor y=0 and porch deck y=0.22)
    groundedRef.current = pos.y <= 0.42 && Math.abs(curVel.y) < 0.3;
    inputState.isGrounded = groundedRef.current;

    // During door transition: gently walk character toward the doorway
    if (phase === 'door_entering') {
      const doorWalkZ = surface === 'grass' ? -1.4 : 1.4;
      const moveZ = doorWalkZ * 2.1;
      body.setLinvel({ x: 0, y: curVel.y, z: moveZ }, true);
      inputState.isMoving = true;
      inputState.isRunning = false;
      inputState.moveSpeed = 2.1;
      inputState.characterYaw = surface === 'grass' ? Math.PI : 0;
      inputState.characterPos = [pos.x, pos.y, pos.z];
      return;
    }

    if (phase !== 'exploring') {
      velRef.current.lerp(new THREE.Vector2(0, 0), Math.min(1, dt * 12));
      body.setLinvel({ x: 0, y: curVel.y, z: 0 }, true);
      inputState.isMoving = false;
      inputState.isRunning = false;
      inputState.moveSpeed = 0;
      inputState.jumpQueued = false;
      inputState.characterPos = [pos.x, pos.y, pos.z];
      return;
    }

    // Compute movement vector from keyboard + virtual joystick
    let inputX = (inputState.right ? 1 : 0) - (inputState.left ? 1 : 0) + inputState.joyX;
    let inputZ = (inputState.backward ? 1 : 0) - (inputState.forward ? 1 : 0) + inputState.joyY;

    const hasManualInput = Math.abs(inputX) > 0.05 || Math.abs(inputZ) > 0.05;
    if (hasManualInput && guidedTarget) {
      setGuidedTarget(null);
    }

    let moveDirX = 0;
    let moveDirZ = 0;
    let wantsRun = inputState.sprint || inputState.touchSprint;

    if (hasManualInput) {
      const len = Math.hypot(inputX, inputZ);
      if (len > 1) {
        inputX /= len;
        inputZ /= len;
      }
      // Rotate movement relative to camera yaw
      const yaw = inputState.cameraYaw;
      const sin = Math.sin(yaw);
      const cos = Math.cos(yaw);
      moveDirX = inputX * cos + inputZ * sin;
      moveDirZ = -inputX * sin + inputZ * cos;
    } else if (guidedTarget) {
      const dx = guidedTarget[0] - pos.x;
      const dz = guidedTarget[2] - pos.z;
      const dist = Math.hypot(dx, dz);
      if (dist < 0.75) {
        setGuidedTarget(null);
      } else {
        moveDirX = dx / dist;
        moveDirZ = dz / dist;
        wantsRun = dist > 3.2;
      }
    }

    const dirLen = Math.hypot(moveDirX, moveDirZ);
    const isMovingNow = dirLen > 0.05;
    const targetSpeed = isMovingNow ? (wantsRun ? RUN_SPEED : WALK_SPEED) : 0;

    const targetVx = isMovingNow ? (moveDirX / dirLen) * targetSpeed : 0;
    const targetVz = isMovingNow ? (moveDirZ / dirLen) * targetSpeed : 0;

    const accel = isMovingNow ? 14 : 16;
    velRef.current.x = THREE.MathUtils.lerp(velRef.current.x, targetVx, Math.min(1, dt * accel));
    velRef.current.y = THREE.MathUtils.lerp(velRef.current.y, targetVz, Math.min(1, dt * accel));

    // Boundary safety clamp so character stays inside playable floor
    let nextVx = velRef.current.x;
    let nextVz = velRef.current.y;
    if (pos.x <= bounds.minX && nextVx < 0) nextVx = 0;
    if (pos.x >= bounds.maxX && nextVx > 0) nextVx = 0;
    if (pos.z <= bounds.minZ && nextVz < 0) nextVz = 0;
    if (pos.z >= bounds.maxZ && nextVz > 0) nextVz = 0;

    // Jump impulse
    let nextVy = curVel.y;
    if (inputState.jumpQueued) {
      inputState.jumpQueued = false;
      if (groundedRef.current) {
        nextVy = JUMP_VELOCITY;
        groundedRef.current = false;
      }
    }

    // Safety net against falling below the floor
    if (pos.y < -0.5) {
      body.setTranslation({ x: spawnX, y: 0.2, z: spawnZ }, true);
      nextVy = 0;
    }

    body.setLinvel({ x: nextVx, y: nextVy, z: nextVz }, true);

    const speedMag = Math.hypot(nextVx, nextVz);
    inputState.moveSpeed = speedMag;
    inputState.isMoving = speedMag > 0.35;
    inputState.isRunning = speedMag > WALK_SPEED + 0.8;

    if (speedMag > 0.25) {
      inputState.characterYaw = Math.atan2(nextVx, nextVz);
      if (groundedRef.current) {
        soundEngine.playFootstep(inputState.isRunning, surface);
      }
    }

    inputState.characterPos = [pos.x, pos.y, pos.z];
  });

  return (
    <RigidBody
      ref={bodyRef}
      colliders={false}
      type="dynamic"
      position={spawnPosition}
      enabledRotations={[false, false, false]}
      friction={0}
      restitution={0}
      linearDamping={0}
    >
      <CapsuleCollider args={[0.52, 0.28]} position={[0, 0.8, 0]} friction={0} />
      <Suspense fallback={null}>
        <Character />
      </Suspense>
    </RigidBody>
  );
}
