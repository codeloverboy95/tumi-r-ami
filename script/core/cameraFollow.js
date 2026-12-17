import * as THREE from 'three';
import { SETTINGS } from '../../data/settings.js';

export class CameraFollow {
  constructor(canvas, target) {
    this.camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 100);
    this.target = target;
    this.lookAt = target.position.clone();
    this.yaw = 0;
    this.pitch = 0.45;

    // One finger/mouse looks around. Positions are tracked by hand
    // because movementX is unreliable on touch screens.
    let activeId = null;
    let lastX = 0;
    let lastY = 0;

    canvas.addEventListener('pointerdown', (e) => {
      if (activeId !== null) return;
      activeId = e.pointerId;
      lastX = e.clientX;
      lastY = e.clientY;
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener('pointermove', (e) => {
      if (e.pointerId !== activeId) return;
      this.yaw -= (e.clientX - lastX) * SETTINGS.dragSensitivity;
      this.pitch = THREE.MathUtils.clamp(this.pitch + (e.clientY - lastY) * SETTINGS.dragSensitivity, 0.15, 1.2);
      lastX = e.clientX;
      lastY = e.clientY;
    });
    const release = (e) => { if (e.pointerId === activeId) activeId = null; };
    canvas.addEventListener('pointerup', release);
    canvas.addEventListener('pointercancel', release);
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