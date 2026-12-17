import { INTERACTIONS, GROUPS } from '../../data/interactions.js';
import { load, save } from '../core/storage.js';

const isTouch = matchMedia('(pointer: coarse)').matches;
const HINT = isTouch ? 'Joystick: move · Drag: look' : 'WASD / arrows: move · Drag: look · E: gestures';

function element(tag, parent, text = '', className = '') {
  const node = Object.assign(document.createElement(tag), { textContent: text, className });
  parent.appendChild(node);
  return node;
}

export function createActionMenu() {
  const toastBox = element('div', document.body, '', 'toast');
  const sheet = element('div', document.body, '', 'card sheet');
  const tabs = element('div', sheet, '', 'tabs');
  const grid = element('div', sheet, '', 'grid');
  const fab = element('button', document.body, '🙌', 'icon fab');
  const popup = element('div', document.body, '', 'card popup');
  const question = element('p', popup);
  const yes = element('button', popup, 'Accept');
  const no = element('button', popup, 'Decline');
  toastBox.hidden = sheet.hidden = popup.hidden = true;

  let manager;
  let lastKey = '';
  let timer;
  let sticky = '';     // message that stays until replaced (e.g. waiting for partner)
  let showing = false; // a temporary toast is on screen

  const show = (text) => {
    toastBox.textContent = text;
    toastBox.hidden = !text;
  };
  const toast = (text, ms = 3500) => {
    clearTimeout(timer);
    showing = Boolean(text);
    show(text || sticky);
    if (text) timer = setTimeout(() => { showing = false; show(sticky); }, ms);
  };

  const setOpen = (open) => {
    sheet.hidden = !open;
    fab.classList.toggle('open', open);
  };

  // One tile per entry in data/interactions.js
  const tiles = INTERACTIONS.map((action) => {
    const button = element('button', grid, '', 'tile');
    element('span', button, action.icon, 'ico');
    element('span', button, action.label, 'lbl');
    button.onclick = () => {
      if (!manager.net.connected) return toast('Partner is not here yet');
      if (manager.state !== 'idle') return;
      if (manager.distance() > action.range) return toast('Move closer');
      setOpen(false);
      manager.request(action);
    };
    return { button, action };
  });

  // Tabs: All + one per group (hidden if there is only one group)
  let tab = load('tab', 'all');
  if (tab !== 'all' && !GROUPS.some((group) => group.id === tab)) tab = 'all';

  const tabButtons = [{ id: 'all', icon: '✨', label: 'All' }, ...GROUPS].map((group) => {
    const button = element('button', tabs, `${group.icon} ${group.label}`, 'tab');
    button.onclick = () => showTab(group.id);
    return { button, id: group.id };
  });
  if (GROUPS.length < 2) tabs.hidden = true;

  function showTab(id) {
    tab = id;
    save('tab', id);
    tabButtons.forEach((entry) => entry.button.classList.toggle('on', entry.id === id));
    tiles.forEach(({ button, action }) => { button.hidden = id !== 'all' && action.group !== id; });
    grid.scrollTop = 0;
  }
  showTab(tab);

  fab.onclick = () => setOpen(sheet.hidden);

  // Tap outside to close, E toggles, Esc closes
  document.addEventListener('pointerdown', (event) => {
    if (!sheet.hidden && !sheet.contains(event.target) && !fab.contains(event.target)) setOpen(false);
  }, true);
  window.addEventListener('keydown', (event) => {
    if (event.code === 'KeyE') setOpen(sheet.hidden);
    if (event.code === 'Escape') setOpen(false);
  });

  yes.onclick = () => manager.answer(true);
  no.onclick = () => manager.answer(false);

  return {
    connect(value) {
      manager = value;
      toast(HINT, 6000);
    },
    setStatus(text) { toast(text); },
    setSticky(text) {
      sticky = text;
      if (!showing) show(text);
    },
    showPopup(visible, text = '') {
      if (visible) setOpen(false);
      popup.hidden = !visible;
      question.textContent = text;
    },
    // Runs every frame, but only touches the page when something changed
    refresh() {
      const distance = manager.distance();
      const idle = manager.state === 'idle';
      const states = tiles.map(({ action }) => (idle && distance <= action.range ? 'ok' : 'far'));
      const key = states.join();
      if (key === lastKey) return;
      lastKey = key;
      tiles.forEach(({ button }, i) => button.classList.toggle('far', states[i] !== 'ok'));
      fab.classList.toggle('dim', !states.includes('ok'));
    },
  };
}