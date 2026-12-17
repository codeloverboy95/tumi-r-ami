import * as THREE from 'three';

// Unlit matcap shading: no lights, no shadow maps.
function makeMatcap() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const g = canvas.getContext('2d');
  const gradient = g.createRadialGradient(48, 40, 8, 64, 64, 80);
  gradient.addColorStop(0, '#ffffff');
  gradient.addColorStop(1, '#b7aecb');
  g.fillStyle = gradient;
  g.fillRect(0, 0, 128, 128);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

const matcap = makeMatcap();
export const softMaterial = (color) => new THREE.MeshMatcapMaterial({ color, matcap });

export function addMesh(parent, geometry, material, x = 0, y = 0, z = 0) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}
