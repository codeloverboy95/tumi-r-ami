import * as THREE from 'three';
import { SETTINGS } from '../../data/settings.js';
import { addMesh, softMaterial } from '../world/material.js';

// Placeholder character. A .glb model will replace the meshes later.
export class Player {
  constructor(scene, color, x) {
    this.root = new THREE.Group();
    this.body = new THREE.Group();
    this.root.add(this.body);
    this.walkTime = 0;
    this.tint = softMaterial(color); // body and arms share it, so one call recolors the character

    addMesh(this.body, new THREE.CapsuleGeometry(0.35, 0.4, 4, 12), this.tint, 0, 0.6, 0);
    addMesh(this.body, new THREE.SphereGeometry(0.45, 16, 12), softMaterial('#ffe3cf'), 0, 1.45, 0);
    const eye = new THREE.SphereGeometry(0.06, 8, 8);
    const eyeMaterial = new THREE.MeshBasicMaterial({ color: '#3b2f4a' });
    addMesh(this.body, eye, eyeMaterial, -0.15, 1.5, 0.42);
    addMesh(this.body, eye, eyeMaterial, 0.15, 1.5, 0.42);

    // Arms pivot at the shoulder
    const arm = new THREE.CapsuleGeometry(0.1, 0.45, 4, 8);
    this.arms = [-0.42, 0.42].map((side) => {
      const pivot = new THREE.Group();
      pivot.position.set(side, 1.0, 0);
      this.body.add(pivot);
      addMesh(pivot, arm, this.tint, 0, -0.3, 0);
      return pivot;
    });

    const shadow = new THREE.MeshBasicMaterial({ color: '#3d5c45', transparent: true, opacity: 0.25, depthWrite: false });
    addMesh(this.root, new THREE.CircleGeometry(0.5, 20), shadow, 0, 0.01, 0).rotation.x = -Math.PI / 2;

    this.root.position.x = x;
    scene.add(this.root);
  }

  setColor(color) {
    this.tint.color.set(color);
  }

  // Placeholder poses. Blender clips will replace these.
  setPose(name, side = 'a', time = 0) {
    const [left, right] = this.arms;
    left.rotation.set(0, 0, 0);
    right.rotation.set(0, 0, 0);
    const hand = side === 'a' ? right : left; // mirrored so hands meet
    if (name === 'wave') right.rotation.z = 2.5 + Math.sin(time * 10) * 0.3;
    if (name === 'highFive') hand.rotation.x = -2.3;
    if (name === 'handshake') hand.rotation.x = -1.3 + Math.sin(time * 12) * 0.2;
    if (name === 'hug') {
      left.rotation.set(-1.4, 0, 0.3);
      right.rotation.set(-1.4, 0, -0.3);
    }
  }

  // Walk bounce, shared by my own movement and the partner's smoothed movement
  bounce(moving, dt) {
    if (!moving) {
      this.walkTime = 0;
      this.body.position.y = 0;
      return;
    }
    this.walkTime += dt;
    this.body.position.y = Math.abs(Math.sin(this.walkTime * 10)) * 0.12;
  }

  // My own movement. direction: world-space Vector3, zero when standing still
  update(direction, dt) {
    if (direction.lengthSq() === 0) return this.bounce(false, dt);

    const position = this.root.position;
    position.addScaledVector(direction, SETTINGS.moveSpeed * dt);
    if (position.length() > SETTINGS.islandRadius) position.setLength(SETTINGS.islandRadius);

    const diff = Math.atan2(direction.x, direction.z) - this.root.rotation.y;
    const shortest = Math.atan2(Math.sin(diff), Math.cos(diff));
    this.root.rotation.y += shortest * Math.min(1, SETTINGS.turnSpeed * dt);
    this.bounce(true, dt);
  }

  // The partner: glide toward the last position received from the network
  follow(state, dt) {
    const p = this.root.position;
    const dx = state.x - p.x;
    const dz = state.z - p.z;
    const gap = Math.hypot(dx, dz);

    if (gap > 5) { // too far to glide (just reconnected): jump
      p.x = state.x;
      p.z = state.z;
    } else {
      const k = Math.min(1, 10 * dt);
      p.x += dx * k;
      p.z += dz * k;
    }

    const diff = state.r - this.root.rotation.y;
    this.root.rotation.y += Math.atan2(Math.sin(diff), Math.cos(diff)) * Math.min(1, 10 * dt);
    this.bounce(gap > 0.04, dt);
  }
}