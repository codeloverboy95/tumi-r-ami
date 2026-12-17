import { INTERACTIONS } from '../../data/interactions.js';

function element(tag, parent, text = '', className = '') {
  const node = Object.assign(document.createElement(tag), { textContent: text, className });
  parent.appendChild(node);
  return node;
}

export function createActionMenu() {
  const panel = element('div', document.body, '', 'panel options');
  const bar = element('div', document.body, '', 'panel actions');
  const status = element('div', document.body, '', 'status');
  const popup = element('div', document.body, '', 'panel popup');
  const question = element('p', popup);
  const yes = element('button', popup, 'Accept');
  const no = element('button', popup, 'Decline');
  popup.hidden = true;

  const toggle = (label, onChange) => {
    const row = element('label', panel);
    const box = element('input', row);
    box.type = 'checkbox';
    row.append(` ${label}`);
    box.onchange = () => onChange(box.checked);
  };

  let manager;
  const buttons = INTERACTIONS.map((action) => {
    const button = element('button', bar, action.label);
    button.onclick = () => { button.blur(); manager.request(action); };
    return { button, action };
  });

  toggle('I allow partner everything', (on) => { manager.iAllowAll = on; });
  toggle('Practice: partner allows me', (on) => { manager.partnerAllowsAll = on; });
  element('button', panel, 'Practice: partner asks hug').onclick = () =>
    manager.receive(INTERACTIONS.find((action) => action.id === 'hug'));
  yes.onclick = () => manager.answer(true);
  no.onclick = () => manager.answer(false);

  return {
    connect(value) { manager = value; },
    setStatus(text) { status.textContent = text; },
    showPopup(visible, text = '') { popup.hidden = !visible; question.textContent = text; },
    refresh() {
      const distance = manager.distance();
      for (const { button, action } of buttons) {
        button.disabled = manager.state !== 'idle' || distance > action.range;
      }
    },
  };
}