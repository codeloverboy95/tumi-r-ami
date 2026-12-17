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

    addMesh(this.body, new THREE.CapsuleGeometry(0.35, 0.4, 4, 12), softMaterial(color), 0, 0.6, 0);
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
      addMesh(pivot, arm, softMaterial(color), 0, -0.3, 0);
      return pivot;
    });

    const shadow = new THREE.MeshBasicMaterial({ color: '#3d5c45', transparent: true, opacity: 0.25, depthWrite: false });
    addMesh(this.root, new THREE.CircleGeometry(0.5, 20), shadow, 0, 0.01, 0).rotation.x = -Math.PI / 2;

    this.root.position.x = x;
    scene.add(this.root);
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

  // direction: world-space Vector3, zero when standing still
  update(direction, dt) {
    if (direction.lengthSq() === 0) {
      this.walkTime = 0;
      this.body.position.y = 0;
      return;
    }
    const position = this.root.position;
    position.addScaledVector(direction, SETTINGS.moveSpeed * dt);
    if (position.length() > SETTINGS.islandRadius) position.setLength(SETTINGS.islandRadius);

    const diff = Math.atan2(direction.x, direction.z) - this.root.rotation.y;
    const shortest = Math.atan2(Math.sin(diff), Math.cos(diff));
    this.root.rotation.y += shortest * Math.min(1, SETTINGS.turnSpeed * dt);

    this.walkTime += dt;
    this.body.position.y = Math.abs(Math.sin(this.walkTime * 10)) * 0.12;
  }
}