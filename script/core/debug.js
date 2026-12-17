// Keyboard shortcuts for testing, no on-screen UI. Only used when SETTINGS.debug is true.
// B = bond +20, R = reset bond
export function enableDebugKeys(bond) {
  window.addEventListener('keydown', (e) => {
    if (e.code === 'KeyB') bond.add(20);
    if (e.code === 'KeyR') bond.reset();
  });
}