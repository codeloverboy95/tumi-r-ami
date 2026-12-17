import * as THREE from 'three';
import { SETTINGS } from '../../data/settings.js';
import { addMesh, softMaterial } from './material.js';

export function createIsland(scene) {
  const R = SETTINGS.islandRadius;
  addMesh(scene, new THREE.CylinderGeometry(R + 0.5, R + 0.5, 0.6, 32), softMaterial('#a9e3a1'), 0, -0.3, 0);
  addMesh(scene, new THREE.ConeGeometry(R + 0.4, 6, 32), softMaterial('#d7b59a'), 0, -3.6, 0).rotation.x = Math.PI;

  const trunk = new THREE.CylinderGeometry(0.18, 0.25, 1.2, 8);
  const leaf = new THREE.SphereGeometry(0.9, 12, 10);
  const trunkMaterial = softMaterial('#b98a6f');
  ['#ffb7ce', '#8fd6a0', '#ffd98a', '#8fd6a0', '#ffb7ce', '#c9b6ff'].forEach((color, i) => {
    const angle = (i / 6) * Math.PI * 2 + 0.4;
    const x = Math.cos(angle) * (R - 1);
    const z = Math.sin(angle) * (R - 1);
    addMesh(scene, trunk, trunkMaterial, x, 0.6, z);
    addMesh(scene, leaf, softMaterial(color), x, 1.7, z);
  });
}
