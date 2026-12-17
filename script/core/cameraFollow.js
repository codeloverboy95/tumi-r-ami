import * as THREE from 'three';
import { SETTINGS } from '../../data/settings.js';

export class CameraFollow {
  constructor(canvas, target) {
    this.camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 100);
    this.target = target;
    this.lookAt = target.position.clone();
    this.yaw = 0;
    this.pitch = 0.45;

    canvas.addEventListener('pointerdown', (e) => canvas.setPointerCapture(e.pointerId));
    canvas.addEventListener('pointermove', (e) => {
      if (!canvas.hasPointerCapture(e.pointerId)) return;
      this.yaw -= e.movementX * SETTINGS.dragSensitivity;
      this.pitch = THREE.MathUtils.clamp(this.pitch + e.movementY * SETTINGS.dragSensitivity, 0.15, 1.2);
    });
  }

  update(dt) {
    this.lookAt.lerp(this.target.position, 1 - Math.exp(-8 * dt));
    const d = SETTINGS.cameraDistance;
    const flat = Math.cos(this.pitch) * d;
    this.camera.position.set(
      this.lookAt.x + Math.sin(this.yaw) * flat,
      this.lookAt.y + 1 + Math.sin(this.pitch) * d,
      this.lookAt.z + Math.cos(this.yaw) * flat,
    );
    this.camera.lookAt(this.lookAt.x, this.lookAt.y + 1, this.lookAt.z);
  }

  resize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
  }
}
