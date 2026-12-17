import { CHARACTERS, characterById } from '../../data/characters.js';
import { SETTINGS } from '../../data/settings.js';
import { load, save } from '../core/storage.js';

const clean = (text) => String(text).toLowerCase().replace(/[^a-z0-9]/g, '');

// Start screen: pick who you are and type the room code you share with your partner.
// Resolves with { character, room } when the player taps Enter.
export function requireLogin() {
  const screen = document.createElement('div');
  screen.className = 'login';
  screen.innerHTML = `
    <form>
      <h1>Duo Space</h1>
      <div class="pick"></div>
      <input class="code" type="text" placeholder="Room code" autocomplete="off" autocapitalize="none" spellcheck="false" maxlength="24">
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

  // A link like ...?room=mycode fills the code in
  input.value = clean(new URLSearchParams(location.search).get('room') || load('room', ''));

  return new Promise((resolve) => {
    form.onsubmit = (event) => {
      event.preventDefault();
      const room = clean(input.value);
      if (room.length < SETTINGS.minRoomLength) {
        message.textContent = `Room code needs at least ${SETTINGS.minRoomLength} letters or numbers`;
        return;
      }
      save('character', chosen);
      save('room', room);
      screen.remove();
      resolve({ character: characterById(chosen), room });
    };
  });
}