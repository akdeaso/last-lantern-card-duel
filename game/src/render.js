// Rendering: one lantern-lit table, both hands face up, every number
// a judge (or a player) needs readable at a glance.
import { MAX_LIFE } from './engine.js';

const el = (tag, cls, text) => {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text != null) node.textContent = text;
  return node;
};

export function cardNode(card, opts = {}) {
  const node = el('button', `card${opts.small ? ' small' : ''}${opts.state ? ' ' + opts.state : ''}`);
  node.style.setProperty('--suit', card.color);
  node.dataset.id = card.id;
  node.setAttribute('aria-label', `${card.name} ${card.epithet}, power ${card.power}. ${card.text}`);
  const top = el('div', 'card-top');
  top.append(el('span', 'rank', card.rankLabel), el('span', 'glyph', card.glyph), el('span', 'cost', `cost ${card.cost}`));
  const art = el('div', 'card-art', card.glyph);
  const name = el('div', 'card-name', card.name);
  const epithet = el('div', 'card-epithet', `· ${card.epithet} ·`);
  const power = el('div', 'card-power', `POWER ${card.power}`);
  const text = el('div', 'card-text', card.text);
  node.append(top, art, name, epithet, power, text);
  if (opts.badge) node.append(el('div', 'card-badge', opts.badge));
  if (opts.key) node.append(el('div', 'card-key', opts.key));
  if (opts.onClick) node.addEventListener('click', opts.onClick);
  else node.disabled = true;
  return node;
}

function lifeBar(side, label) {
  const wrap = el('div', 'duelist');
  const head = el('div', 'duelist-head');
  head.append(el('span', 'duelist-name', label),
              el('span', 'duelist-life', `♥ ${side.life} / ${MAX_LIFE}`));
  const bar = el('div', 'life-bar');
  const fill = el('div', 'life-fill');
  fill.style.width = `${(side.life / MAX_LIFE) * 100}%`;
  bar.append(fill);
  const stats = el('div', 'duelist-stats',
    `🛡 shield ${side.shield}   ✦ thorns ${side.thorns}   ◆ burn ${side.burnTicks}   ` +
    `deck ${side.deck.length}   burned ${side.burned.length}   score ${side.score}`);
  wrap.append(head, bar, stats);
  return wrap;
}

export function renderTable(root, state, handlers) {
  root.replaceChildren();
  const table = el('main', 'table');

  const hud = el('header', 'hud');
  hud.append(el('div', 'hud-title', 'LAST LANTERN'),
             el('div', 'hud-sub', 'Burn a card to play a card — 432-card ember duel'),
             el('div', 'hud-round', `ROUND ${state.round} · pool ${state.poolSize} cards`));
  table.append(hud);

  table.append(lifeBar(state.warden, 'THE WARDEN — hand revealed by the lantern'));
  const foeHand = el('section', 'hand foe-hand');
  state.warden.hand.forEach((card) => foeHand.append(cardNode(card, { small: true })));
  table.append(foeHand);

  const centre = el('section', 'centre');
  const prompt = state.phase === 'play'
    ? (state.selected == null
        ? 'Choose a card to PLAY — then choose the card you will BURN as its fuel.'
        : state.fuel == null
          ? 'Now choose the fuel: that card burns forever. Match its suit for +3 power.'
          : 'Lit. Press STRIKE — or Esc to choose again.')
    : 'The Warden is choosing what to burn…';
  centre.append(el('div', 'prompt', prompt));
  if (state.lastPlay) {
    const lp = state.lastPlay;
    const row = el('div', 'last-play');
    row.append(el('span', 'last-label', `${lp.by} played`),
               cardNode(lp.card, { small: true, badge: 'PLAYED' }),
               el('span', 'last-arrow', 'lit by burning →'),
               cardNode(lp.fuel, { small: true, badge: 'BURNED AS FUEL', state: 'burned' }));
    centre.append(row);
  }
  const log = el('div', 'log');
  state.log.slice(0, 2).forEach((line) => log.append(el('div', 'log-line', line)));
  centre.append(log);
  if (state.selected != null && state.fuel != null && state.phase === 'play') {
    const strike = el('button', 'strike', '🔥 STRIKE — burn the fuel');
    strike.addEventListener('click', handlers.onStrike);
    centre.append(strike);
  }
  table.append(centre);

  table.append(lifeBar(state.you, 'YOU'));
  const hand = el('section', 'hand your-hand');
  state.you.hand.forEach((card, i) => {
    const stateName = i === state.selected ? 'selected' : i === state.fuel ? 'fuel' : '';
    const badge = i === state.selected ? '▶ PLAY THIS' : i === state.fuel ? '🔥 BURN AS FUEL' : '';
    hand.append(cardNode(card, { state: stateName, badge, key: String(i + 1),
                                 onClick: () => handlers.onCard(i) }));
  });
  table.append(hand);
  table.append(el('footer', 'keys', 'Mouse or keys 1–6: first pick = play, second pick = fuel · Enter = strike · Esc = reset picks · R = new duel'));
  root.append(table);
}

export function renderOverlay(root, state, handlers) {
  renderTable(root, state, handlers);
  const shade = el('div', 'shade');
  const panel = el('section', 'panel');
  if (state.phase === 'title') {
    panel.append(
      el('div', 'panel-glyph', '🏮'),
      el('h1', 'panel-title', 'LAST LANTERN'),
      el('p', 'panel-tag', 'Burn a card to play a card.'),
      el('p', 'panel-body',
        'A 432-card ember duel: 6 suits × 12 ranks × 6 traits, every card generated. ' +
        'Each turn you play one card — and burn another from your own hand to light it. ' +
        'Match the fuel suit for +3 power; burn a rich VIII–XII for +2 more, and lose it forever. ' +
        'The lantern reveals both hands. First to take the other from 42 life to 0 wins.'),
      el('p', 'panel-rules', '◆ Ember burns · ≈ Tide mends · ✦ Thorn bites back · ⬟ Stone walls · ≋ Gale draws · ★ Star flares on a match'),
    );
    const start = el('button', 'strike big', 'Light the lantern — duel');
    start.addEventListener('click', handlers.onStart);
    panel.append(start, el('p', 'panel-keys', 'Mouse or keys 1–6 · Enter strikes · Esc resets'));
  } else {
    const won = state.phase === 'win';
    panel.append(
      el('div', 'panel-glyph', won ? '🏆' : '🕯'),
      el('h1', 'panel-title', won ? 'YOU WIN' : 'YOU LOSE'),
      el('p', 'panel-tag', won ? 'The Warden’s lantern goes dark. Yours still burns.'
                               : 'Your last card is ash. The Warden keeps the light.'),
      el('p', 'panel-body',
        `Final life — You ${state.you.life} ♥ · The Warden ${state.warden.life} ♥ · ` +
        `Rounds ${state.round} · Your score ${state.you.score} · ` +
        `Cards you burned as fuel: ${state.you.burned.length} · Warden burned: ${state.warden.burned.length}`),
    );
    const again = el('button', 'strike big', 'Duel again (R)');
    again.addEventListener('click', handlers.onRestart);
    panel.append(again);
  }
  shade.append(panel);
  root.append(shade);
}
