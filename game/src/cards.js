// The 432-card pool is generated, never listed by hand:
// 6 suits x 12 ranks x 6 traits = 432 unique cards, each with its own
// name, cost, power and rules text derived from its three coordinates.
export const SUITS = [
  { id: 'ember', name: 'Ember', glyph: '◆', color: '#ff7a3c', verb: 'Burns',
    text: (p) => `Deal ${p} damage and set a 2-turn burn.` },
  { id: 'tide', name: 'Tide', glyph: '≈', color: '#39c2d7', verb: 'Mends',
    text: (p) => `Deal ${Math.ceil(p / 2)} damage and mend ${Math.ceil(p / 2)} life.` },
  { id: 'thorn', name: 'Thorn', glyph: '✦', color: '#7ed957', verb: 'Bites back',
    text: (p) => `Deal ${p} damage and raise ${Math.ceil(p / 2)} thorns.` },
  { id: 'stone', name: 'Stone', glyph: '⬟', color: '#c9a86a', verb: 'Walls',
    text: (p) => `Deal ${Math.ceil(p / 2)} damage and gain ${p} shield.` },
  { id: 'gale', name: 'Gale', glyph: '≋', color: '#b8e6ff', verb: 'Draws',
    text: (p) => `Deal ${p} damage and draw a card.` },
  { id: 'star', name: 'Star', glyph: '★', color: '#ffd94d', verb: 'Flares',
    text: (p) => `Deal ${p} damage; +4 more if its fuel matches.` },
];
export const RANKS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
export const TRAITS = [
  { id: 'kindled', name: 'Kindled', bonus: 2, text: '+2 power.' },
  { id: 'patient', name: 'Patient', bonus: 0, text: 'Gain 3 shield.' },
  { id: 'greedy', name: 'Greedy', bonus: 0, text: 'Score +5 if fuel rank ≥ VIII.' },
  { id: 'thrifty', name: 'Thrifty', bonus: 0, text: 'Draw a card if fuel rank ≤ III.' },
  { id: 'cruel', name: 'Cruel', bonus: 1, text: '+1 power, +1 burn tick.' },
  { id: 'bright', name: 'Bright', bonus: 0, text: 'Mend 3 life.' },
];

export function makeCard(suitIndex, rank, traitIndex) {
  const suit = SUITS[suitIndex];
  const trait = TRAITS[traitIndex];
  const power = 2 + Math.floor(rank * 0.7) + trait.bonus;
  return {
    id: `${suit.id}-${rank}-${trait.id}`,
    suit: suit.id, suitName: suit.name, glyph: suit.glyph, color: suit.color,
    rank, rankLabel: RANKS[rank - 1], trait: trait.id, traitName: trait.name,
    name: `${suit.name} ${RANKS[rank - 1]}`,
    epithet: trait.name,
    cost: rank,
    power,
    text: `${suit.text(power)} ${trait.text}`,
  };
}

export function generatePool() {
  const pool = [];
  for (let s = 0; s < SUITS.length; s++)
    for (let rank = 1; rank <= RANKS.length; rank++)
      for (let t = 0; t < TRAITS.length; t++) pool.push(makeCard(s, rank, t));
  return pool; // exactly 6 * 12 * 6 = 432
}

export function seededShuffle(list, seed) {
  let state = seed >>> 0 || 1;
  const next = () => (state = (state * 1664525 + 1013904223) >>> 0) / 4294967296;
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
