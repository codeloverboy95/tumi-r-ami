// Who you can play as. color is the placeholder body color until a .glb model replaces it.
export const CHARACTERS = [
  { id: 'boy',  icon: '👦', label: 'Boy',  color: '#7fb8ff' },
  { id: 'girl', icon: '👧', label: 'Girl', color: '#ff8fb1' },
];

export const characterById = (id) => CHARACTERS.find((c) => c.id === id) || CHARACTERS[0];
export const otherCharacter = (id) => CHARACTERS.find((c) => c.id !== id) || CHARACTERS[0];