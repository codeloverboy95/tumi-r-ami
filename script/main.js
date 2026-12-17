import * as THREE from 'three';
import { SETTINGS } from '../data/settings.js';
import { otherCharacter } from '../data/characters.js';
import { createIsland } from './world/island.js';
import { Player } from './player/player.js';
import { getMoveDirection } from './player/playerInput.js';
import { Bond } from './interaction/bond.js';
import { InteractionManager } from './interaction/interactionManager.js';
import { createNet } from './network/net.js';
import { createSession } from './network/session.js';
import { createActionMenu } from './ui/actionMenu.js';
import { createBondHud } from './ui/bondHud.js';
import { createRangeRings } from './ui/rangeRings.js';
import { createJoystick } from './ui/joystick.js';
import { requireLogin } from './ui/login.js';
import { createMomentBar } from './ui/momentBar.js';
import { CameraFollow } from './core/cameraFollow.js';
import { enableDebugKeys } from './core/debug.js';

const { character, room } = await requireLogin();

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'low-power' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, SETTINGS.maxPixelRatio));
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color('#bfe3ff');
createIsland(scene);

const me = new Player(scene, character.color, -1.5);
const partner = new Player(scene, otherCharacter(character.id).color, 1.5);
partner.root.visible = false; // shown once the partner connects

const bond = new Bond();
const net = createNet(room);
const menu = createActionMenu();
const hud = createBondHud(bond, menu.setStatus);
createJoystick();
const interaction = new InteractionManager(me, partner, menu, bond, hud, net);
menu.connect(interaction);
const moment = createMomentBar(interaction);
const session = createSession({ net, me, partner, bond, interaction, ui: menu, character });
const rings = SETTINGS.showRanges ? createRangeRings(scene, me.root, partner.root) : null;
if (SETTINGS.debug) enableDebugKeys(bond);
net.start();

const follow = new CameraFollow(renderer.domElement, me.root);

window.addEventListener('resize', () => {
  follow.resize();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// Everything that moves the game forward (drawing is separate)
function step(dt) {
  const direction = getMoveDirection(follow.yaw);
  if (interaction.busy) direction.set(0, 0, 0); // no walking during a moment
  me.update(direction, dt);
  interaction.update(dt);
  session.update(dt);

  const distance = interaction.distance();
  bond.update(dt, distance);
  rings?.update(dt, distance);
  menu.refresh();
  hud.refresh();
  moment.refresh();

  follow.update(dt);
}

const frameTime = 1000 / SETTINGS.maxFps;
let last = 0;
renderer.setAnimationLoop((now) => {
  const elapsed = now - last;
  if (elapsed < frameTime - 1) return; // frame cap saves battery
  last = now;
  step(Math.min(elapsed / 1000, 0.05));
  renderer.render(scene, follow.camera);
});

// A hidden tab stops drawing frames. Keep the game logic and the partner in sync anyway.
let lastTick = performance.now();
setInterval(() => {
  const now = performance.now();
  const dt = Math.min((now - lastTick) / 1000, 1);
  lastTick = now;
  if (document.hidden) step(dt);
}, 250);