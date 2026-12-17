import { BOND_LEVELS } from '../../data/bond.js';
import { load, save } from '../core/storage.js';

const LAST = BOND_LEVELS.length - 1;
const HEART = 'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z';

// Top-left pill. Heart = permission: filled means requests start right away,
// outline means I am asked every time. Name + bar = how deep the bond is.
// At the deepest level the heart fills by itself until the player chooses otherwise.
export function createBondHud(bond, toast) {
  const button = document.createElement('button');
  button.className = 'hud';
  button.innerHTML =
    `<svg viewBox="0 0 24 24"><path d="${HEART}"/></svg>` +
    '<span class="meter"><span class="name"></span><span class="bar"><span class="fill"></span></span></span>';
  document.body.appendChild(button);

  const name = button.querySelector('.name');
  const fill = button.querySelector('.fill');

  let choice = load('autoAccept', null); // null = follow the bond level
  const isAuto = () => (choice === null ? bond.level === LAST : choice);

  button.onclick = () => {
    choice = !isAuto();
    save('autoAccept', choice);
    toast(choice ? '💗 Requests start right away' : '🤍 You will be asked each time');
  };

  let lastLevel = bond.level;
  let lastName = '';
  let lastPercent = -1;
  let lastAuto = null;

  return {
    get auto() { return isAuto(); },

    // Runs every frame, but only touches the page when something changed
    refresh() {
      const level = bond.level;
      if (level !== lastLevel) {
        if (level > lastLevel) {
          const label = BOND_LEVELS[level].name;
          toast(level === LAST && choice === null
            ? `💗 ${label} · requests now start by themselves`
            : `💗 ${label}`);
        }
        lastLevel = level;
      }

      const label = BOND_LEVELS[level].name;
      if (label !== lastName) { lastName = label; name.textContent = label; }

      const percent = Math.round(bond.progress * 100);
      if (percent !== lastPercent) { lastPercent = percent; fill.style.width = `${percent}%`; }

      const auto = isAuto();
      if (auto !== lastAuto) { lastAuto = auto; button.classList.toggle('on', auto); }
    },
  };
}