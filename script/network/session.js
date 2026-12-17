import { INTERACTIONS } from '../../data/interactions.js';
import { SETTINGS } from '../../data/settings.js';
import { characterById, otherCharacter } from '../../data/characters.js';

const GUEST_SPAWN_X = 1.5;

// Connects the transport (net.js) to the game:
// introduces the two players, shares positions, passes interaction messages along.
export function createSession({ net, me, partner, bond, interaction, ui, character }) {
  let mine = character;
  let placed = false;
  let clock = 0;
  const target = { x: 0, z: 0, r: 0, fresh: false }; // where the partner says they are
  const sent = { x: Infinity, z: 0, r: 0 };           // what I last told the partner

  partner.reported = target; // lets the interaction read the real distance

  net.onStatus = (text) => ui.setSticky(text);

  net.onConnect = (isHost) => {
    ui.setSticky('');
    partner.root.visible = true;
    target.fresh = false;
    sent.x = Infinity; // forces a position update right away
    if (!isHost) {
      if (!placed) { me.root.position.set(GUEST_SPAWN_X, 0, 0); placed = true; }
      net.send({ t: 'hello', c: mine.id, bond: bond.points });
    }
    ui.setStatus('💗 Partner is here');
  };

  net.onDisconnect = () => {
    partner.root.visible = false;
    target.fresh = false;
    interaction.reset('Partner left');
  };

  net.onMessage = (msg) => {
    switch (msg.t) {
      case 's': // partner position
        target.x = msg.x;
        target.z = msg.z;
        target.r = msg.r;
        if (!target.fresh) {
          target.fresh = true;
          partner.root.position.set(msg.x, 0, msg.z);
          partner.root.rotation.y = msg.r;
        }
        break;

      case 'hello': { // I am the host: the guest introduces itself
        const theirs = msg.c === mine.id ? otherCharacter(mine.id) : characterById(msg.c);
        partner.setColor(theirs.color);
        bond.merge(msg.bond);
        net.send({ t: 'welcome', c: mine.id, assign: theirs.id, bond: bond.points });
        break;
      }

      case 'welcome': { // I am the guest: the host may have changed my character
        const assigned = characterById(msg.assign);
        if (assigned.id !== mine.id) {
          ui.setStatus(`Partner is ${characterById(msg.c).label} · you are ${assigned.label}`);
        }
        mine = assigned;
        me.setColor(mine.color);
        partner.setColor(characterById(msg.c).color);
        bond.merge(msg.bond);
        break;
      }

      case 'ask': {
        const action = INTERACTIONS.find((a) => a.id === msg.id);
        if (action) interaction.receive(action);
        break;
      }
      case 'no': interaction.refused(msg); break;
      case 'go': interaction.go(msg); break;
      case 'ctl': interaction.control(msg); break;
      case 'stop': interaction.stopped(); break;
      default: break;
    }
  };

  return {
    update(dt) {
      if (!net.connected) return;

      clock += dt;
      if (clock >= 1 / SETTINGS.netSendRate) {
        clock = 0;
        const p = me.root.position;
        const r = me.root.rotation.y;
        if (Math.abs(p.x - sent.x) > 0.01 || Math.abs(p.z - sent.z) > 0.01 || Math.abs(r - sent.r) > 0.02) {
          sent.x = p.x;
          sent.z = p.z;
          sent.r = r;
          net.send({ t: 's', x: +p.x.toFixed(2), z: +p.z.toFixed(2), r: +r.toFixed(2) });
        }
      }

      // While a gesture plays, both players are placed by the interaction, not by the network
      if (!interaction.busy && target.fresh) partner.follow(target, dt);
    },
  };
}