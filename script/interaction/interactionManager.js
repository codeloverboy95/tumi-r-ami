const REQUEST_TIMEOUT = 10;
const PRACTICE_REPLY_DELAY = 1.5;

// States: idle -> asking | asked -> align -> play -> idle
export class InteractionManager {
  constructor(me, partner, ui) {
    Object.assign(this, { me, partner, ui });
    this.partnerAllowsAll = false; // partner's permission for me
    this.iAllowAll = false;        // my permission for partner
    this.reset('');
  }

  reset(message) {
    this.state = 'idle';
    this.action = null;
    this.time = 0;
    this.me.setPose(null);
    this.partner.setPose(null);
    this.ui.showPopup(false);
    this.ui.setStatus(message);
  }

  distance() {
    return this.me.root.position.distanceTo(this.partner.root.position);
  }

  // I ask the partner (practice partner says yes after a moment)
  request(action) {
    if (this.state !== 'idle' || this.distance() > action.range) return;
    this.action = action;
    if (this.partnerAllowsAll) return this.start(this.me, this.partner);
    this.state = 'asking';
    this.ui.setStatus(`Asking for: ${action.label}…`);
  }

  // Partner asks me
  receive(action) {
    if (this.state !== 'idle') return;
    if (this.distance() > action.range) return this.ui.setStatus('Move closer first');
    this.action = action;
    if (this.iAllowAll) return this.start(this.partner, this.me);
    this.state = 'asked';
    this.ui.showPopup(true, `Partner wants: ${action.label}`);
  }

  answer(accepted) {
    if (this.state !== 'asked') return;
    if (accepted) this.start(this.partner, this.me);
    else this.reset('Declined');
  }

  // Turn both to face each other at the right distance
  start(from, to) {
    const a = from.root.position;
    const b = to.root.position;
    const axis = b.clone().sub(a);
    if (axis.lengthSq() < 0.001) axis.set(1, 0, 0);
    axis.normalize();
    const middle = a.clone().add(b).multiplyScalar(0.5);
    const half = axis.clone().multiplyScalar(this.action.gap / 2);
    const angle = Math.atan2(axis.x, axis.z);
    this.roles = [
      { player: from, position: middle.clone().sub(half), angle, side: 'a' },
      { player: to, position: middle.clone().add(half), angle: angle + Math.PI, side: 'b' },
    ];
    this.state = 'align';
    this.time = 0;
    this.ui.showPopup(false);
    this.ui.setStatus(`${this.action.label}! Move to stop.`);
  }

  cancel() {
    if (this.state === 'align' || this.state === 'play') this.reset('Stopped');
  }

  update(dt) {
    if (this.state === 'idle') return;
    this.time += dt;

    if (this.state === 'asking' || this.state === 'asked') {
      if (this.distance() > this.action.range) this.reset('Too far, request cancelled');
      else if (this.time > REQUEST_TIMEOUT) this.reset('No answer');
      else if (this.state === 'asking' && this.time > PRACTICE_REPLY_DELAY) this.start(this.me, this.partner);
      return;
    }

    if (this.state === 'align') {
      for (const { player, position, angle } of this.roles) {
        player.root.position.lerp(position, Math.min(1, 8 * dt));
        player.root.rotation.y = angle;
      }
      if (this.time > 0.5) { this.state = 'play'; this.time = 0; }
      return;
    }

    for (const { player, side } of this.roles) player.setPose(this.action.pose, side, this.time);
    if (this.time > this.action.duration) this.reset('');
  }
}