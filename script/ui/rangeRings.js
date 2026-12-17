import * as THREE from 'three';
import { INTERACTIONS } from '../../data/interactions.js';

// Colors (soft and warm, no red)
const FAR = new THREE.Color('#d8c9ff');   // lavender: partner is outside the ring
const NEAR = new THREE.Color('#ffc4dc');  // blush pink: partner is inside the ring
const HEART_COLORS = ['#ff9fc0', '#ffc2d9', '#ffd5a8', '#e9c8ff'].map((c) => new THREE.Color(c));

// Feel
const WAVE_PERIOD = 2.6;     // seconds for one ripple to travel outward
const HEART_COUNT = 14;      // maximum hearts alive at once
const HEARTS_PER_SECOND = 4;
const HEART_LIFE = 2.4;
const HEART_SIZE = 0.35;

// One soft ring picture, shared by every range and ripple (no shaders)
function makeRingTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const g = canvas.getContext('2d');
  const gradient = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  gradient.addColorStop(0, 'rgba(255,255,255,0)');
  gradient.addColorStop(0.7, 'rgba(255,255,255,0)');
  gradient.addColorStop(0.95, 'rgba(255,255,255,0.7)');
  gradient.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gradient;
  g.fillRect(0, 0, size, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function makeHeartTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 64;
  const g = canvas.getContext('2d');
  g.fillStyle = '#fff';
  g.beginPath();
  g.moveTo(32, 56);
  g.bezierCurveTo(4, 36, 6, 10, 24, 10);
  g.bezierCurveTo(30, 10, 32, 16, 32, 20);
  g.bezierCurveTo(32, 16, 34, 10, 40, 10);
  g.bezierCurveTo(58, 10, 60, 36, 32, 56);
  g.fill();
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

// Shows ONE ring at a time around `me`:
//  - partner beyond the biggest range: that big ring, with ripples spreading outward
//  - partner inside a bigger ring: the next smaller ring to step into, with ripples
//  - partner inside that ring: the ring turns blush pink, and hearts float up when closest
export function createRangeRings(scene, me, partner) {
  const ringTexture = makeRingTexture();
  const ranges = [...new Set(INTERACTIONS.map((action) => action.range))].sort((a, b) => a - b);
  const group = new THREE.Group();
  me.add(group);

  const makePlane = (geometry) => {
    const material = new THREE.MeshBasicMaterial({
      map: ringTexture, color: FAR, transparent: true, opacity: 0, depthWrite: false,
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.y = 0.03;
    mesh.visible = false;
    group.add(mesh);
    return mesh;
  };

  const rings = ranges.map((range) => {
    const geometry = new THREE.PlaneGeometry(range * 2, range * 2);
    return { range, still: makePlane(geometry), waves: [makePlane(geometry), makePlane(geometry)], fade: 0, warm: 0 };
  });

  // Hearts: one Points object, one draw call
  const positions = new Float32Array(HEART_COUNT * 3);
  const colors = new Float32Array(HEART_COUNT * 4);
  const age = new Float32Array(HEART_COUNT).fill(1);
  const life = new Float32Array(HEART_COUNT).fill(1);
  const speed = new Float32Array(HEART_COUNT);
  const phase = new Float32Array(HEART_COUNT);
  const geometry = new THREE.BufferGeometry();
  const positionAttribute = new THREE.BufferAttribute(positions, 3).setUsage(THREE.DynamicDrawUsage);
  const colorAttribute = new THREE.BufferAttribute(colors, 4).setUsage(THREE.DynamicDrawUsage);
  geometry.setAttribute('position', positionAttribute);
  geometry.setAttribute('color', colorAttribute);
  const hearts = new THREE.Points(geometry, new THREE.PointsMaterial({
    size: HEART_SIZE, map: makeHeartTexture(), vertexColors: true, transparent: true, depthWrite: false,
  }));
  hearts.frustumCulled = false;
  hearts.visible = false;
  scene.add(hearts);

  const color = new THREE.Color();
  let time = 0;
  let spawn = 0;

  function updateHearts(dt, close) {
    spawn = close ? Math.min(2, spawn + dt * HEARTS_PER_SECOND) : 0;
    let alive = false;
    let dirty = false;

    for (let i = 0; i < HEART_COUNT; i++) {
      if (age[i] >= life[i]) {
        if (spawn < 1) continue;
        spawn -= 1;
        age[i] = 0;
        life[i] = HEART_LIFE * (0.8 + Math.random() * 0.4);
        speed[i] = 0.45 + Math.random() * 0.35;
        phase[i] = Math.random() * Math.PI * 2;
        positions[i * 3] = (me.position.x + partner.position.x) / 2 + (Math.random() - 0.5) * 1.2;
        positions[i * 3 + 1] = 0.9 + Math.random() * 0.5;
        positions[i * 3 + 2] = (me.position.z + partner.position.z) / 2 + (Math.random() - 0.5) * 1.2;
        const c = HEART_COLORS[Math.floor(Math.random() * HEART_COLORS.length)];
        colors[i * 4] = c.r;
        colors[i * 4 + 1] = c.g;
        colors[i * 4 + 2] = c.b;
      }

      age[i] += dt;
      const t = age[i] / life[i];
      dirty = true;
      if (t >= 1) { colors[i * 4 + 3] = 0; continue; }
      alive = true;
      positions[i * 3 + 1] += speed[i] * dt;
      positions[i * 3] += Math.sin(age[i] * 2.2 + phase[i]) * 0.25 * dt;
      colors[i * 4 + 3] = Math.sin(Math.PI * t) * 0.9; // fade in and out
    }

    if (dirty) {
      positionAttribute.needsUpdate = true;
      colorAttribute.needsUpdate = true;
    }
    hearts.visible = alive;
  }

  return {
    update(dt, distance) {
      time += dt;

      // The ring to show: the biggest one the partner is still outside of,
      // or the smallest one when the partner is already inside everything.
      let shown = 0;
      for (let i = rings.length - 1; i >= 0; i--) {
        if (rings[i].range < distance) { shown = i; break; }
      }

      rings.forEach((ring, i) => {
        ring.fade += ((i === shown ? 1 : 0) - ring.fade) * Math.min(1, 5 * dt);
        const visible = ring.fade > 0.01;
        ring.still.visible = ring.waves[0].visible = ring.waves[1].visible = visible;
        if (!visible) return;

        ring.warm += ((distance <= ring.range ? 1 : 0) - ring.warm) * Math.min(1, 4 * dt);
        color.lerpColors(FAR, NEAR, ring.warm);

        const breathe = 0.85 + 0.15 * Math.sin(time * 2);
        ring.still.material.color.copy(color);
        ring.still.material.opacity = ring.fade * (0.2 + 0.3 * ring.warm * breathe);

        // Ripples spread from the player outward and fade away (only while the partner is outside)
        ring.waves.forEach((wave, k) => {
          const t = (time / WAVE_PERIOD + k * 0.5) % 1;
          const scale = 0.15 + 0.85 * (1 - (1 - t) * (1 - t));
          wave.scale.set(scale, scale, 1);
          wave.material.color.copy(color);
          wave.material.opacity = ring.fade * (1 - ring.warm) * 0.5 * Math.sin(Math.PI * t);
        });
      });

      updateHearts(dt, distance <= ranges[0]);
    },
  };
}