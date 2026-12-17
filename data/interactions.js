// Add an entry here and it appears in the menu automatically.
// group: which tab it is listed under (add new tabs in GROUPS)
// bond: points earned when finished, range: max distance to ask,
// gap: distance while playing, pose: see player.js
// One range for everything: interaction buttons, the ring and the love hearts.
export const INTERACT_RANGE = 4;

export const GROUPS = [
  { id: 'hello', icon: '👋', label: 'Hello' },
  { id: 'close', icon: '💞', label: 'Close' },
];

export const INTERACTIONS = [
  { id: 'wave',      icon: '👋', label: 'Wave',      group: 'hello', bond: 1,  range: INTERACT_RANGE,   gap: 2.0, duration: 2.5, pose: 'wave',
    ask: 'Your love is waving hello 👋', wait: 'Sending a little hello…' },
  { id: 'high_five', icon: '✋', label: 'High five', group: 'hello', bond: 2,  range: INTERACT_RANGE, gap: 1.2, duration: 2,   pose: 'highFive',
    ask: 'High five, partner? ✋', wait: 'Holding my hand up for you…' },
  { id: 'handshake', icon: '🤝', label: 'Handshake', group: 'hello', bond: 3,  range: INTERACT_RANGE, gap: 1.2, duration: 3,   pose: 'handshake',
    ask: 'May I hold your hand? 🤝', wait: 'Reaching out my hand…' },
  { id: 'hug',       icon: '🫂', label: 'Hug',       group: 'close', bond: 6,  range: INTERACT_RANGE, gap: 0.8, duration: 4,   pose: 'hug',
    ask: 'Come here… can I hug you? 🫂', wait: 'Waiting with open arms…' },
  { id: 'long_hug',  icon: '💞', label: 'Long hug',  group: 'close', bond: 10, range: INTERACT_RANGE, gap: 0.7, duration: 8,   pose: 'hug',
    ask: 'Stay in my arms a while? 💞', wait: 'Hoping you will stay a while…' },
];