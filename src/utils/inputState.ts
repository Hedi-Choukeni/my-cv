/**
 * High-frequency mutable input and spatial state read inside R3F useFrame at 60fps.
 * Kept outside React/Zustand state to avoid per-frame re-renders.
 */
export interface AnalogInputState {
  forward: boolean;
  backward: boolean;
  left: boolean;
  right: boolean;
  sprint: boolean;
  jumpQueued: boolean;
  interactQueued: boolean;
  // Virtual joystick axes (-1 to 1)
  joyX: number;
  joyY: number;
  touchSprint: boolean;
  // Camera orbit state (radians & distance)
  cameraYaw: number;
  cameraPitch: number;
  cameraDistance: number;
  // Live character position & facing for proximity checks & guided walking
  characterPos: [number, number, number];
  characterYaw: number;
  isMoving: boolean;
  isRunning: boolean;
  isGrounded: boolean;
  moveSpeed: number;
}

export const inputState: AnalogInputState = {
  forward: false,
  backward: false,
  left: false,
  right: false,
  sprint: false,
  jumpQueued: false,
  interactQueued: false,
  joyX: 0,
  joyY: 0,
  touchSprint: false,
  cameraYaw: 0.25,
  cameraPitch: 0.34,
  cameraDistance: 7.2,
  characterPos: [0, 0.05, 10.2],
  characterYaw: Math.PI,
  isMoving: false,
  isRunning: false,
  isGrounded: true,
  moveSpeed: 0,
};

export function clearMovementKeys(): void {
  inputState.forward = false;
  inputState.backward = false;
  inputState.left = false;
  inputState.right = false;
  inputState.sprint = false;
  inputState.jumpQueued = false;
  inputState.interactQueued = false;
  inputState.joyX = 0;
  inputState.joyY = 0;
  inputState.isMoving = false;
  inputState.isRunning = false;
  inputState.moveSpeed = 0;
}

export function resetCameraForScene(scene: 'exterior' | 'bedroom'): void {
  clearMovementKeys();
  if (scene === 'exterior') {
    inputState.cameraYaw = 0.25;
    inputState.cameraPitch = 0.32;
    inputState.cameraDistance = 7.4;
    inputState.characterPos = [0, 0.05, 10.2];
    inputState.characterYaw = Math.PI;
  } else {
    inputState.cameraYaw = 0.14;
    inputState.cameraPitch = 0.32;
    inputState.cameraDistance = 2.65;
    inputState.characterPos = [0, 0.05, 2.0];
    inputState.characterYaw = Math.PI;
  }
}
