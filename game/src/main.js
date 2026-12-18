// Last Lantern — burn a card to play a card: a 432-card ember duel.
// Turn flow, keyboard/mouse input, and deterministic screenshot states.
import { newDuel, resolvePlay, wardenMove } from './engine.js';
import { renderTable, renderOverlay } from './render.js';
import { sfx } from './audio.js';

const root = document.getElementById('app');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 7);
let state = newDuel(seed);

function draw() {
  if (state.phase === 'title' || state.phase === 'win' || state.phase === 'loss')
    renderOverlay(root, state, handlers);
  else renderTable(root, state, handlers);
}

const handlers = {
  onStart() { state.phase = 'play'; sfx.match(); draw(); },
  onRestart() { state = newDuel(seed + state.round); state.phase = 'play'; draw(); },
  onCard(index) {
    if (state.phase !== 'play') return;
    if (state.selected == null) { state.selected = index; sfx.pick(); }
    else if (index === state.selected) { state.selected = null; state.fuel = null; }
    else if (state.fuel == null) { state.fuel = index; sfx.fuel(); }
    else if (index === state.fuel) state.fuel = null;
    else state.fuel = index;
    draw();
  },
  onStrike() {
    if (state.phase !== 'play' || state.selected == null || state.fuel == null) return;
    const matched = state.you.hand[state.selected].suit === state.you.hand[state.fuel].suit;
    resolvePlay(state, state.you, state.warden, state.selected, state.fuel);
    state.selected = null; state.fuel = null;
    matched ? sfx.match() : sfx.strike();
    if (state.phase === 'win') { sfx.win(); draw(); return; }
    state.phase = 'warden';
    draw();
    setTimeout(() => {
      wardenMove(state);
      if (state.phase === 'loss') sfx.loss();
      else if (state.phase !== 'win') state.phase = 'play';
      draw();
    }, 900);
  },
};

document.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key >= '1' && key <= '6') handlers.onCard(Number(key) - 1);
  else if (key === 'enter') {
    if (state.phase === 'title') handlers.onStart();
    else handlers.onStrike();
  } else if (key === 'escape') { state.selected = null; state.fuel = null; draw(); }
  else if (key === 'r' && state.phase !== 'title') handlers.onRestart();
});

// Deterministic screenshot states (?shot=table|title|win|loss&seed=7):
// real renders of this same code, staged mid-duel / at the end screens.
function stageShot(kind) {
  state = newDuel(seed);
  if (kind === 'title') { state.phase = 'title'; return; }
  state.phase = 'play';
  // Two honest exchanges through the real engine, then a live decision.
  resolvePlay(state, state.you, state.warden, 0, 1);
  wardenMove(state);
  resolvePlay(state, state.you, state.warden, 0, 2);
  wardenMove(state);
  state.phase = 'play';
  if (kind === 'table') {
    // Pre-select a play card and a same-suit fuel if the hand offers one.
    state.selected = 0;
    const match = state.you.hand.findIndex((c, i) => i > 0 && c.suit === state.you.hand[0].suit);
    state.fuel = match > 0 ? match : 1;
  } else if (kind === 'win') {
    state.warden.life = 0; state.you.life = Math.max(state.you.life, 17);
    state.you.score += 40; state.phase = 'win'; state.winner = 'You';
  } else if (kind === 'loss') {
    state.you.life = 0; state.warden.life = Math.max(state.warden.life, 9);
    state.phase = 'loss'; state.winner = 'The Warden';
  }
}

if (params.get('shot')) stageShot(params.get('shot'));
draw();
