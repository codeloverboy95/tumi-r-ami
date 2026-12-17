// Add an entry here and it appears in the menu automatically.
// group: which tab it is listed under (add new tabs in GROUPS)
// bond: points earned when finished, range: max distance to ask,
// gap: distance while playing, pose: see player.js
export const GROUPS = [
  { id: 'hello', icon: '👋', label: 'Hello' },
  { id: 'close', icon: '💞', label: 'Close' },
];

export const INTERACTIONS = [
  { id: 'wave',      icon: '👋', label: 'Wave',      group: 'hello', bond: 1,  range: 6,   gap: 2.0, duration: 2.5, pose: 'wave' },
  { id: 'high_five', icon: '✋', label: 'High five', group: 'hello', bond: 2,  range: 2.5, gap: 1.2, duration: 2,   pose: 'highFive' },
  { id: 'handshake', icon: '🤝', label: 'Handshake', group: 'hello', bond: 3,  range: 2.5, gap: 1.2, duration: 3,   pose: 'handshake' },
  { id: 'hug',       icon: '🫂', label: 'Hug',       group: 'close', bond: 6,  range: 2.5, gap: 0.8, duration: 4,   pose: 'hug' },
  { id: 'long_hug',  icon: '💞', label: 'Long hug',  group: 'close', bond: 10, range: 2.5, gap: 0.7, duration: 8,   pose: 'hug' },
];