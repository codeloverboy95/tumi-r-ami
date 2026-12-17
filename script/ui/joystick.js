// On-screen joystick, only created on touch devices.
// x: right is +1, y: forward is +1
export const joystick = { x: 0, y: 0 };

const RADIUS = 45;
const DEAD_ZONE = 0.15;

export function createJoystick() {
  if (!matchMedia('(pointer: coarse)').matches) return;

  const base = document.createElement('div');
  const knob = document.createElement('div');
  base.className = 'joystick';
  knob.className = 'knob';
  base.appendChild(knob);
  document.body.appendChild(base);

  let activeId = null;

  const update = (event) => {
    const rect = base.getBoundingClientRect();
    let dx = event.clientX - (rect.left + rect.width / 2);
    let dy = event.clientY - (rect.top + rect.height / 2);
    const length = Math.hypot(dx, dy);
    if (length > RADIUS) {
      dx = (dx / length) * RADIUS;
      dy = (dy / length) * RADIUS;
    }
    knob.style.transform = `translate(${dx}px, ${dy}px)`;
    const strength = Math.hypot(dx, dy) / RADIUS;
    joystick.x = strength < DEAD_ZONE ? 0 : dx / RADIUS;
    joystick.y = strength < DEAD_ZONE ? 0 : -dy / RADIUS;
  };

  const release = (event) => {
    if (event.pointerId !== activeId) return;
    activeId = null;
    joystick.x = 0;
    joystick.y = 0;
    knob.style.transform = '';
  };

  base.addEventListener('pointerdown', (event) => {
    if (activeId !== null) return;
    activeId = event.pointerId;
    base.setPointerCapture(activeId);
    update(event);
  });
  base.addEventListener('pointermove', (event) => {
    if (event.pointerId === activeId) update(event);
  });
  base.addEventListener('pointerup', release);
  base.addEventListener('pointercancel', release);
}