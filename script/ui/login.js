import { CHARACTERS, characterById } from '../../data/characters.js';
import { SETTINGS } from '../../data/settings.js';
import { load, save } from '../core/storage.js';

// Start screen: pick who you are (and type the password if it is on).
// Resolves with { character, room } when the player taps Enter.
export function requireLogin() {
  const screen = document.createElement('div');
  screen.className = 'login';
  screen.innerHTML = `
    <form>
      <h1>Duo Space</h1>
      <div class="pick"></div>
      ${SETTINGS.passwordOn ? '<input class="code" type="password" inputmode="numeric" maxlength="6" placeholder="Password" autocomplete="off">' : ''}
      <button class="go">Enter</button>
      <p></p>
    </form>`;
  document.body.appendChild(screen);

  const form = screen.querySelector('form');
  const pick = screen.querySelector('.pick');
  const input = screen.querySelector('.code');
  const message = screen.querySelector('p');

  let chosen = characterById(load('character', CHARACTERS[0].id)).id;
  const options = CHARACTERS.map((character) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'opt';
    button.innerHTML = `<span class="ico">${character.icon}</span><span>${character.label}</span>`;
    button.onclick = () => { chosen = character.id; mark(); };
    pick.appendChild(button);
    return { button, id: character.id };
  });
  const mark = () => options.forEach((o) => o.button.classList.toggle('on', o.id === chosen));
  mark();

  return new Promise((resolve) => {
    form.onsubmit = (event) => {
      event.preventDefault();
      if (SETTINGS.passwordOn && input.value !== SETTINGS.password) {
        message.textContent = 'Wrong password, try again';
        input.value = '';
        return;
      }
      save('character', chosen);
      screen.remove();
      resolve({ character: characterById(chosen), room: SETTINGS.roomCode });
    };
  });
}