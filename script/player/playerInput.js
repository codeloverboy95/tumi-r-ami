import * as THREE from 'three';

const keys = new Set();
window.addEventListener('keydown', (e) => {
  if (e.code.startsWith('Arrow')) e.preventDefault();
  keys.add(e.code);
});
window.addEventListener('keyup', (e) => keys.delete(e.code));
window.addEventListener('blur', () => keys.clear());

const pressed = (...codes) => (codes.some((code) => keys.has(code)) ? 1 : 0);
const direction = new THREE.Vector3();

// Movement relative to the camera angle
export function getMoveDirection(yaw) {
  const x = pressed('KeyD', 'ArrowRight') - pressed('KeyA', 'ArrowLeft');
  const y = pressed('KeyW', 'ArrowUp') - pressed('KeyS', 'ArrowDown');
  return direction
    .set(Math.cos(yaw) * x - Math.sin(yaw) * y, 0, -Math.sin(yaw) * x - Math.cos(yaw) * y)
    .normalize();
}
