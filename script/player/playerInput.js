import * as THREE from 'three';
import { joystick } from '../ui/joystick.js';

const keys = new Set();
const typing = (e) => e.target instanceof HTMLInputElement; // ignore keys while typing the room code

window.addEventListener('keydown', (e) => {
  if (typing(e)) return;
  if (e.code.startsWith('Arrow')) e.preventDefault();
  keys.add(e.code);
});
window.addEventListener('keyup', (e) => keys.delete(e.code));
window.addEventListener('blur', () => keys.clear());

const pressed = (...codes) => (codes.some((code) => keys.has(code)) ? 1 : 0);
const direction = new THREE.Vector3();

// Movement relative to the camera angle (keyboard + joystick)
export function getMoveDirection(yaw) {
  const x = pressed('KeyD', 'ArrowRight') - pressed('KeyA', 'ArrowLeft') + joystick.x;
  const y = pressed('KeyW', 'ArrowUp') - pressed('KeyS', 'ArrowDown') + joystick.y;
  return direction
    .set(Math.cos(yaw) * x - Math.sin(yaw) * y, 0, -Math.sin(yaw) * x - Math.cos(yaw) * y)
    .normalize();
}