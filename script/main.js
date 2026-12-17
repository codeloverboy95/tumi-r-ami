import * as THREE from 'three';
import { SETTINGS } from '../data/settings.js';
import { createIsland } from './world/island.js';
import { Player } from './player/player.js';
import { getMoveDirection } from './player/playerInput.js';
import { InteractionManager } from './interaction/interactionManager.js';
import { createActionMenu } from './ui/actionMenu.js';
import { requireLogin } from './ui/login.js';
import { CameraFollow } from './core/cameraFollow.js';

await requireLogin();

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'low-power' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, SETTINGS.maxPixelRatio));
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color('#bfe3ff');
createIsland(scene);

const player1 = new Player(scene, '#ff8fb1', -1.5);
const player2 = new Player(scene, '#7fb8ff', 1.5); // practice partner

const menu = createActionMenu();
const interaction = new InteractionManager(player1, player2, menu);
menu.connect(interaction);

const follow = new CameraFollow(renderer.domElement, player1.root);

window.addEventListener('resize', () => {
  follow.resize();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

const frameTime = 1000 / SETTINGS.maxFps;
let last = 0;
renderer.setAnimationLoop((now) => {
  const elapsed = now - last;
  if (elapsed < frameTime - 1) return; // frame cap saves battery
  last = now;
  const dt = Math.min(elapsed / 1000, 0.05);
  const direction = getMoveDirection(follow.yaw);
  if (direction.lengthSq() > 0) interaction.cancel();
  player1.update(direction, dt);
  interaction.update(dt);
  menu.refresh();
  follow.update(dt);
  renderer.render(scene, follow.camera);
});