// Last Lantern engine: every card you play must be lit by burning
// another card from your own hand. The fuel is gone for the duel, so
// a strong play always costs a future turn. That is the whole game.
import { generatePool, seededShuffle } from './cards.js';

export const MAX_LIFE = 42;
export const HAND_SIZE = 6;
export const DECK_SIZE = 36;

function duelist(name) {
  return { name, life: MAX_LIFE, shield: 0, thorns: 0, burnTicks: 0,
           hand: [], deck: [], burned: [], played: [], score: 0 };
}

export function newDuel(seed = 7) {
  const pool = seededShuffle(generatePool(), seed);
  const you = duelist('You');
  const warden = duelist('The Warden');
  you.deck = pool.slice(0, DECK_SIZE);
  warden.deck = pool.slice(DECK_SIZE, DECK_SIZE * 2);
  draw(you, HAND_SIZE); draw(warden, HAND_SIZE);
  return { you, warden, round: 1, phase: 'title', selected: null, fuel: null,
           log: ['The lantern reveals both hands. Nothing is hidden but the deck.'],
           lastPlay: null, winner: null, poolSize: pool.length };
}

export function draw(side, count) {
  for (let i = 0; i < count && side.deck.length; i++) side.hand.push(side.deck.pop());
}

function hurt(target, amount, events, label) {
  const blocked = Math.min(target.shield, amount);
  target.shield -= blocked;
  const dealt = amount - blocked;
  target.life = Math.max(0, target.life - dealt);
  events.push(`${label} ${dealt}${blocked ? ` (${blocked} blocked)` : ''}`);
  return dealt;
}

// Resolve one played card lit by one burned fuel card.
export function resolvePlay(state, side, foe, playIndex, fuelIndex) {
  const events = [];
  const card = side.hand[playIndex];
  const fuel = side.hand[fuelIndex];
  side.hand = side.hand.filter((_, i) => i !== playIndex && i !== fuelIndex);
  side.played.push(card);
  side.burned.push(fuel);
  const matched = fuel.suit === card.suit;
  const richFuel = fuel.rank >= 8;
  let power = card.power + (matched ? 3 : 0) + (richFuel ? 2 : 0);
  events.push(`${side.name} play ${card.name} · ${card.epithet}, burning ${fuel.name} as fuel${matched ? ' — suit match +3' : ''}${richFuel ? ' — rich fuel +2' : ''}.`);

  if (side.burnTicks > 0) { hurt(side, 2, events, `${side.name} burn for`); side.burnTicks--; }

  let damage = power;
  if (card.suit === 'tide' || card.suit === 'stone') damage = Math.ceil(power / 2);
  if (card.suit === 'star' && matched) damage += 4;
  const dealt = hurt(foe, damage, events, `${card.name} hits ${foe.name} for`);
  side.score += dealt * 2 + (matched ? 5 : 0);

  if (foe.thorns > 0 && dealt > 0) hurt(side, Math.min(foe.thorns, 4), events, `Thorns bite ${side.name} for`);
  if (card.suit === 'ember') foe.burnTicks += 2 + (card.trait === 'cruel' ? 1 : 0);
  if (card.suit === 'tide') side.life = Math.min(MAX_LIFE, side.life + Math.ceil(power / 2));
  if (card.suit === 'thorn') side.thorns += Math.ceil(power / 2);
  if (card.suit === 'stone') side.shield += power;
  if (card.suit === 'gale') draw(side, 1);
  if (card.trait === 'patient') side.shield += 3;
  if (card.trait === 'bright') side.life = Math.min(MAX_LIFE, side.life + 3);
  if (card.trait === 'greedy' && richFuel) side.score += 5;
  if (card.trait === 'thrifty' && fuel.rank <= 3) draw(side, 1);

  draw(side, 2);
  state.lastPlay = { card, fuel, by: side.name, matched };
  state.log = [...events, ...state.log].slice(0, 6);
  if (foe.life <= 0) { state.winner = side.name; state.phase = side === state.you ? 'win' : 'loss'; }
  else if (side.life <= 0) { state.winner = foe.name; state.phase = foe === state.you ? 'win' : 'loss'; }
  else if (!side.hand.length && !foe.hand.length) {
    state.winner = state.you.life >= state.warden.life ? 'You' : 'The Warden';
    state.phase = state.winner === 'You' ? 'win' : 'loss';
  }
  return events;
}

// The Warden weighs damage against the future it must burn to get it.
export function wardenMove(state) {
  const side = state.warden, foe = state.you;
  let best = null;
  for (let p = 0; p < side.hand.length; p++)
    for (let f = 0; f < side.hand.length; f++) {
      if (p === f) continue;
      const card = side.hand[p], fuel = side.hand[f];
      let value = card.power + (fuel.suit === card.suit ? 3 : 0);
      if (card.suit === 'tide' && side.life < 18) value += 4;
      if (card.suit === 'stone' && side.shield < 4) value += 3;
      if (foe.life <= card.power + 3) value += 20;
      value -= fuel.rank * 0.55; // burning a XII should hurt to choose
      if (!best || value > best.value) best = { p, f, value };
    }
  if (best) resolvePlay(state, side, foe, best.p, best.f);
  state.round++;
}
