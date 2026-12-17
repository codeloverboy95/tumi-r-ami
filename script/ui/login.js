import { SETTINGS } from '../../data/settings.js';

// Resolves when the player may enter. This is a simple screen lock, not real security.
export function requireLogin() {
  if (!SETTINGS.passwordOn) return Promise.resolve();

  const screen = document.createElement('div');
  screen.className = 'login';
  screen.innerHTML = `
    <form>
      <input type="password" inputmode="numeric" placeholder="Password" autocomplete="off">
      <button>Enter</button>
      <p></p>
    </form>`;
  document.body.appendChild(screen);

  const form = screen.querySelector('form');
  const input = screen.querySelector('input');
  input.focus();

  return new Promise((resolve) => {
    form.onsubmit = (event) => {
      event.preventDefault();
      if (input.value === SETTINGS.password) {
        screen.remove();
        resolve();
      } else {
        screen.querySelector('p').textContent = 'Wrong password, try again';
        input.value = '';
      }
    };
  });
}