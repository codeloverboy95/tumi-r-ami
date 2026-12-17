// Waiting card and playback controls. Shown only while an interaction is active.
export function createMomentBar(manager) {
  const bar = document.createElement('div');
  bar.className = 'card moment';
  bar.hidden = true;
  bar.innerHTML = `
    <p></p>
    <div class="track"><i></i></div>
    <div class="controls">
      <button class="speed" title="Speed"></button>
      <button class="hold" title="Keep going">∞</button>
      <button class="close" title="Close">✕</button>
    </div>`;
  document.body.appendChild(bar);
  const [text, track, fill, speed, hold, close] =
    ['p', '.track', 'i', '.speed', '.hold', '.close'].map((s) => bar.querySelector(s));
  const speeds = [1, 1.5, 2];

  speed.onclick = () => manager.setControls(speeds[(speeds.indexOf(manager.speed) + 1) % 3], manager.hold);
  hold.onclick = () => manager.setControls(manager.speed, !manager.hold);
  close.onclick = () => manager.close();

  return {
    refresh() {
      const { state, action, busy } = manager;
      bar.hidden = !(busy || state === 'asking');
      document.body.classList.toggle('playing', busy);
      if (bar.hidden) return;
      const label = busy ? `${action.icon} ${action.label}` : action.wait;
      if (text.textContent !== label) text.textContent = label;
      track.hidden = speed.hidden = hold.hidden = !busy;
      speed.textContent = `${manager.speed}×`;
      hold.classList.toggle('on', manager.hold);
      const left = manager.end - manager.time;
      const done = state === 'play' ? 1 - left / action.duration : 0;
      fill.style.width = `${Math.min(1, Math.max(0, done)) * 100}%`;
    },
  };
}