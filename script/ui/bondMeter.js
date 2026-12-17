import { BOND_LEVELS } from '../../data/bond.js';

// Small heart + level name + progress bar, top left.
export function createBondMeter(bond) {
  const box = document.createElement('div');
  box.className = 'bond';
  box.innerHTML = '<div class="name"></div><div class="bar"><div class="fill"></div></div>';
  document.body.appendChild(box);

  const name = box.querySelector('.name');
  const fill = box.querySelector('.fill');
  let lastName = '';
  let lastPercent = -1;

  return {
    refresh() {
      const label = `💗 ${BOND_LEVELS[bond.level].name}`;
      const percent = Math.round(bond.progress * 100);
      if (label !== lastName) { lastName = label; name.textContent = label; }
      if (percent !== lastPercent) { lastPercent = percent; fill.style.width = `${percent}%`; }
    },
  };
}