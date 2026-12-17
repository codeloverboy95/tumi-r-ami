const REQUEST_TIMEOUT = 10;
const LAG_SLACK = 0.6; // the partner position arrives a little late

// States: idle -> asking | asked -> align -> play -> idle
// The player who asks is the "asker". The other player decides, then sends the
// layout ("go") so both screens place the two characters exactly the same way.
export class InteractionManager {
  constructor(me, partner, ui, bond, permission, net) {
    Object.assign(this, { me, partner, ui, bond, permission, net });
    this.reset('');
  }

  get busy() {
    return this.state === 'align' || this.state === 'play';
  }

  reset(message) {
    this.state = 'idle';
    this.action = null;
    this.time = 0;
    this.end = 0;
    this.speed = 1;
    this.hold = false;
    this.me.setPose(null);
    this.partner.setPose(null);
    this.ui.showPopup(false);
    this.ui.setStatus(message);
  }

  // Stop here and tell the partner to stop too
  abort(message) {
    if (this.state !== 'idle') this.net.send({ t: 'stop' });
    this.reset(message);
  }

  distance() {
    if (!this.net.connected) return Infinity;
    // Use the position the partner last reported, not the smoothed picture on screen
    const there = this.partner.reported;
    const to = there && there.fresh ? there : this.partner.root.position;
    return Math.hypot(this.me.root.position.x - to.x, this.me.root.position.z - to.z);
  }

  // I ask the partner
  request(action) {
    if (this.state !== 'idle' || this.distance() > action.range) return;
    this.action = action;
    this.state = 'asking';
    this.time = 0;
    this.net.send({ t: 'ask', id: action.id });
  }

  // The partner asks me
  receive(action) {
    // Both asked at the same moment: the host's request wins
    if (this.state === 'asking' && !this.net.isHost) this.reset('');
    if (this.state !== 'idle') return this.net.send({ t: 'no', busy: true });
    if (this.distance() > action.range + LAG_SLACK) return this.net.send({ t: 'no', far: true });

    this.action = action;
    if (this.permission.auto) return this.accept();
    this.state = 'asked';
    this.time = 0;
    this.ui.showPopup(true, action.ask);
  }

  answer(accepted) {
    if (this.state !== 'asked') return;
    if (accepted) {
      this.accept();
    } else {
      this.net.send({ t: 'no' });
      this.reset('Maybe later 🌸');
    }
  }

  // I am the one answering: work out the layout, tell the asker, start
  accept() {
    const layout = this.layout(this.partner, this.me);
    this.net.send({ t: 'go', id: this.action.id, layout });
    this.begin(this.partner, this.me, layout);
  }

  // Where each player stands and which way they face (a = asker, b = the other)
  layout(asker, receiver) {
    const a = asker.root.position;
    const b = receiver.root.position;
    const axis = b.clone().sub(a);
    if (axis.lengthSq() < 0.001) axis.set(1, 0, 0);
    axis.normalize();
    const middle = a.clone().add(b).multiplyScalar(0.5);
    const half = axis.clone().multiplyScalar(this.action.gap / 2);
    const angle = Math.atan2(axis.x, axis.z);
    const first = middle.clone().sub(half);
    const second = middle.clone().add(half);
    return {
      a: { x: first.x, z: first.z, r: angle },
      b: { x: second.x, z: second.z, r: angle + Math.PI },
    };
  }

  begin(asker, receiver, layout) {
    this.roles = [
      { player: asker, target: layout.a, side: 'a' },
      { player: receiver, target: layout.b, side: 'b' },
    ];
    this.state = 'align';
    this.time = 0;
    this.ui.showPopup(false);
    this.ui.setStatus('');
  }

  // Messages from the partner
  refused(message) {
    if (this.state !== 'asking') return;
    this.reset(message.far ? 'Too far' : message.busy ? 'Partner is busy' : 'Maybe later 🌸');
  }

  go(message) {
    if (this.state === 'asking' && this.action.id === message.id) {
      this.begin(this.me, this.partner, message.layout);
    }
  }

  stopped() {
    if (this.busy) this.complete('Partner ended the moment');
    else if (this.state !== 'idle') this.reset('');
  }

  // Close button: cancels a request or ends the moment for both players
  close() {
    if (this.state === 'idle') return;
    this.net.send({ t: 'stop' });
    if (this.busy) this.complete('');
    else this.reset('');
  }

  // Leaving early still counts if one full round was played
  complete(message) {
    if (this.state === 'play' && this.time >= this.action.duration) this.bond.add(this.action.bond);
    this.reset(message);
  }

  // Speed and hold are shared: either player can change them
  setControls(speed, hold) {
    if (!this.busy) return;
    this.speed = speed;
    this.hold = hold;
    this.net.send({ t: 'ctl', speed, hold });
  }

  control({ speed, hold }) {
    if (!this.busy) return;
    this.speed = speed;
    this.hold = hold;
  }

  // Finished normally: the bond grows (level-up message comes from the bond HUD)
  finish() {
    this.bond.add(this.action.bond);
    this.reset('');
  }

  update(dt) {
    if (this.state === 'idle') return;
    this.time += this.state === 'play' ? dt * this.speed : dt;

    if (this.state === 'asking' || this.state === 'asked') {
      if (this.distance() > this.action.range + LAG_SLACK) this.abort('Too far, request cancelled');
      else if (this.time > REQUEST_TIMEOUT) this.abort('No answer');
      return;
    }

    if (this.state === 'align') {
      const k = Math.min(1, 8 * dt);
      for (const { player, target } of this.roles) {
        const p = player.root.position;
        p.x += (target.x - p.x) * k;
        p.z += (target.z - p.z) * k;
        player.root.rotation.y = target.r;
      }
      if (this.time > 0.5) { this.state = 'play'; this.time = 0; this.end = this.action.duration; }
      return;
    }

    for (const { player, side } of this.roles) player.setPose(this.action.pose, side, this.time);
    if (this.time >= this.end) {
      if (this.hold) this.end += this.action.duration;
      else this.finish();
    }
  }
}