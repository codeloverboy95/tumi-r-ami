import { BOND_LEVELS } from '../../data/bond.js';
import { SETTINGS } from '../../data/settings.js';
import { INTERACT_RANGE } from '../../data/interactions.js';
import { load, save as store } from '../core/storage.js';

const MAX = BOND_LEVELS[BOND_LEVELS.length - 1].need;

// How close the two players are. Grows by interacting and by staying together.
export class Bond {
  constructor() {
    this.points = Math.min(MAX, Number(load('bond', 0)) || 0);
    this.unsaved = 0;
  }

  get level() {
    let level = 0;
    BOND_LEVELS.forEach((entry, index) => {
      if (this.points >= entry.need) level = index;
    });
    return level;
  }

  // 0..1 progress toward the next level
  get progress() {
    const level = this.level;
    const next = BOND_LEVELS[level + 1];
    if (!next) return 1;
    const start = BOND_LEVELS[level].need;
    return (this.points - start) / (next.need - start);
  }

  add(amount) {
    this.points = Math.min(MAX, this.points + amount);
    this.save();
  }

  // When two players meet, both keep the higher bond
  merge(points) {
    const value = Math.min(MAX, Number(points) || 0);
    if (value > this.points) {
      this.points = value;
      this.save();
    }
  }

  // Slow growth while the two are close together
  update(dt, distance) {
    if (distance > INTERACT_RANGE) return;
    this.points = Math.min(MAX, this.points + SETTINGS.bondPerSecond * dt);
    this.unsaved += dt;
    if (this.unsaved > 5) this.save();
  }

  reset() {
    this.points = 0;
    this.save();
  }

  save() {
    this.unsaved = 0;
    store('bond', Math.round(this.points * 10) / 10);
  }
}