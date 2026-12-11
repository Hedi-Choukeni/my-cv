import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { inputState } from '../../utils/inputState';
import { useGameStore } from '../../store/gameStore';

interface FollowCameraProps {
  mode: 'exterior' | 'bedroom';
}

function computeInitialCameraState(mode: 'exterior' | 'bedroom'): {
  camPos: THREE.Vector3;
  lookTarget: THREE.Vector3;
} {
  if (mode === 'exterior') {
    return {
      camPos: new THREE.Vector3(8, 5.8, 16),
      lookTarget: new THREE.Vector3(0, 2.3, -1.2),
    };
  }
  const [cx, cy, cz] = inputState.characterPos;
  const lookTarget = new THREE.Vector3(cx, cy + 1.38, cz);
  const yaw = inputState.cameraYaw;
  const pitch = inputState.cameraPitch;
  const dist = inputState.cameraDistance;
  const camPos = new THREE.Vector3(
    THREE.MathUtils.clamp(lookTarget.x + Math.sin(yaw) * Math.cos(pitch) * dist, -4.9, 4.9),
    THREE.MathUtils.clamp(lookTarget.y + Math.sin(pitch) * dist, 0.75, 3.55),
    THREE.MathUtils.clamp(lookTarget.z + Math.cos(yaw) * Math.cos(pitch) * dist, -4.15, 4.15)
  );
  return { camPos, lookTarget };
}

export function FollowCamera({ mode }: FollowCameraProps) {
  const { camera, gl } = useThree();
  const phase = useGameStore((s) => s.phase);
  const finishIntroCinematic = useGameStore((s) => s.finishIntroCinematic);

  const smoothLookTarget = useRef(new THREE.Vector3(0, 2.3, -1.2));
  const smoothCamPos = useRef(new THREE.Vector3(8, 5.8, 16));
  const introTimer = useRef(0);
  const isDragging = useRef(false);
  const lastPointer = useRef({ x: 0, y: 0 });
  const activePointerId = useRef<number | null>(null);

  // Immediately snap camera inside the room on bedroom mount so it never swoops through walls
  useEffect(() => {
    const next = computeInitialCameraState(mode);
    smoothCamPos.current.copy(next.camPos);
    smoothLookTarget.current.copy(next.lookTarget);
    if (mode === 'bedroom') {
      camera.position.copy(next.camPos);
      camera.lookAt(next.lookTarget);
    }
  }, [mode, camera]);

  useEffect(() => {
    if (phase === 'intro_cinematic') {
      introTimer.current = 0;
    }
    if (phase !== 'exploring') {
      isDragging.current = false;
      activePointerId.current = null;
    }
  }, [phase]);

  // Pointer drag orbit + scroll wheel zoom on canvas
  useEffect(() => {
    const dom = gl.domElement;

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      isDragging.current = true;
      activePointerId.current = e.pointerId;
      lastPointer.current = { x: e.clientX, y: e.clientY };
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging.current || activePointerId.current !== e.pointerId) return;
      const dx = e.clientX - lastPointer.current.x;
      const dy = e.clientY - lastPointer.current.y;
      lastPointer.current = { x: e.clientX, y: e.clientY };

      inputState.cameraYaw -= dx * 0.0058;
      inputState.cameraPitch = THREE.MathUtils.clamp(
        inputState.cameraPitch + dy * 0.0045,
        0.1,
        0.95
      );
    };

    const onPointerUp = (e: PointerEvent) => {
      if (activePointerId.current === e.pointerId) {
        isDragging.current = false;
        activePointerId.current = null;
      }
    };

    const onWheel = (e: WheelEvent) => {
      const minD = mode === 'exterior' ? 4.2 : 1.9;
      const maxD = mode === 'exterior' ? 12.5 : 5.2;
      inputState.cameraDistance = THREE.MathUtils.clamp(
        inputState.cameraDistance + e.deltaY * 0.0035,
        minD,
        maxD
      );
    };

    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    dom.addEventListener('wheel', onWheel, { passive: true });

    return () => {
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      dom.removeEventListener('wheel', onWheel);
    };
  }, [gl, mode]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    // 1. Welcome screen cinematic establishing shot of the Pixar house & garden
    if (phase === 'welcome' && mode === 'exterior') {
      const orbitAngle = Math.sin(t * 0.16) * 0.34 + 0.32;
      const targetPos = new THREE.Vector3(
        Math.sin(orbitAngle) * 16.5,
        5.8 + Math.sin(t * 0.35) * 0.35,
        Math.cos(orbitAngle) * 16.5 + 1.5
      );
      const lookAt = new THREE.Vector3(0, 2.3, -1.2);
      smoothCamPos.current.lerp(targetPos, Math.min(1, dt * 3));
      smoothLookTarget.current.lerp(lookAt, Math.min(1, dt * 3));
      camera.position.copy(smoothCamPos.current);
      camera.lookAt(smoothLookTarget.current);
      return;
    }

    const [cx, cy, cz] = inputState.characterPos;
    const charTarget = new THREE.Vector3(cx, cy + 1.38, cz);

    // 2. Brief intro sweep behind character when clicking ENTER MY WORLD
    if (phase === 'intro_cinematic') {
      introTimer.current += dt;
      const progress = Math.min(1, introTimer.current / 1.7);
      const yaw = inputState.cameraYaw;
      const pitch = inputState.cameraPitch;
      const dist = THREE.MathUtils.lerp(13.5, inputState.cameraDistance, progress);

      const desired = new THREE.Vector3(
        charTarget.x + Math.sin(yaw) * Math.cos(pitch) * dist,
        charTarget.y + Math.sin(pitch) * dist,
        charTarget.z + Math.cos(yaw) * Math.cos(pitch) * dist
      );
      smoothCamPos.current.lerp(desired, Math.min(1, dt * 4.5));
      smoothLookTarget.current.lerp(charTarget, Math.min(1, dt * 5));
      camera.position.copy(smoothCamPos.current);
      camera.lookAt(smoothLookTarget.current);

      if (progress >= 1) {
        finishIntroCinematic();
      }
      return;
    }

    // 3. Door cinematic pull-in
    if (phase === 'door_entering') {
      const doorFocus =
        mode === 'exterior'
          ? new THREE.Vector3(0, 1.5, -1.8)
          : new THREE.Vector3(0, 1.5, 4.4);
      const desiredCam =
        mode === 'exterior'
          ? new THREE.Vector3(0.4, 2.1, 2.3)
          : new THREE.Vector3(0.4, 2.1, 1.2);
      smoothCamPos.current.lerp(desiredCam, Math.min(1, dt * 4));
      smoothLookTarget.current.lerp(doorFocus, Math.min(1, dt * 5));
      camera.position.copy(smoothCamPos.current);
      camera.lookAt(smoothLookTarget.current);
      return;
    }

    // 4. Smooth third-person follow camera with strict wall & boundary containment
    const yaw = inputState.cameraYaw;
    const pitch = inputState.cameraPitch;
    const dist = inputState.cameraDistance;

    const dirX = Math.sin(yaw) * Math.cos(pitch);
    const dirY = Math.sin(pitch);
    const dirZ = Math.cos(yaw) * Math.cos(pitch);

    let effectiveDist = dist;
    const desiredPos = new THREE.Vector3();

    if (mode === 'bedroom') {
      // Strictly stay inside interior walls (walls are at x=+-5.5, z=+-4.6, ceiling=4.0)
      const maxX = 5.05;
      const minX = -5.05;
      const maxZ = 4.2;
      const minZ = -4.2;
      const maxY = 3.55;
      const minY = 0.7;

      if (dirX > 0.001) effectiveDist = Math.min(effectiveDist, (maxX - charTarget.x) / dirX);
      if (dirX < -0.001) effectiveDist = Math.min(effectiveDist, (minX - charTarget.x) / dirX);
      if (dirZ > 0.001) effectiveDist = Math.min(effectiveDist, (maxZ - charTarget.z) / dirZ);
      if (dirZ < -0.001) effectiveDist = Math.min(effectiveDist, (minZ - charTarget.z) / dirZ);
      if (dirY > 0.001) effectiveDist = Math.min(effectiveDist, (maxY - charTarget.y) / dirY);
      if (dirY < -0.001) effectiveDist = Math.min(effectiveDist, (minY - charTarget.y) / dirY);

      effectiveDist = Math.max(0.65, effectiveDist);

      desiredPos.set(
        THREE.MathUtils.clamp(charTarget.x + dirX * effectiveDist, minX, maxX),
        THREE.MathUtils.clamp(charTarget.y + dirY * effectiveDist, minY, maxY),
        THREE.MathUtils.clamp(charTarget.z + dirZ * effectiveDist, minZ, maxZ)
      );
    } else {
      if (dirY < -0.001) {
        effectiveDist = Math.min(effectiveDist, (0.75 - charTarget.y) / dirY);
      }
      effectiveDist = Math.max(2.0, effectiveDist);

      desiredPos.set(
        THREE.MathUtils.clamp(charTarget.x + dirX * effectiveDist, -21, 21),
        Math.max(0.75, charTarget.y + dirY * effectiveDist),
        THREE.MathUtils.clamp(charTarget.z + dirZ * effectiveDist, -16, 22)
      );

      // Avoid clipping inside exterior house walls
      if (
        desiredPos.x > -5.1 &&
        desiredPos.x < 5.1 &&
        desiredPos.z > -7.4 &&
        desiredPos.z < -1.1 &&
        desiredPos.y < 6.4
      ) {
        desiredPos.y = 6.5;
      }
    }

    smoothCamPos.current.lerp(desiredPos, Math.min(1, dt * 11));
    smoothLookTarget.current.lerp(charTarget, Math.min(1, dt * 13));
    camera.position.copy(smoothCamPos.current);
    camera.lookAt(smoothLookTarget.current);
  });

  return null;
}
