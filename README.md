# Last Lantern — Burn a Card to Play a Card: 432-Card Ember Duel

[![make.fun bounty](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/akdeaso/last-lantern-card-duel/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/akdeaso/last-lantern-card-duel/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

An original card game for the browser, made for the make.fun bounty
[Make the best card game](https://make.fun/bounty/best-card-game-20261218-0000).

**Every card you play must be lit by burning another card from your own
hand.** The pool is 432 generated cards — 6 suits × 12 ranks × 6 traits,
each with its own name, cost, power and rules text, none listed by hand.
Match the fuel's suit for +3 power, burn a rich VIII–XII for +2 more,
and lose that card for the rest of the duel. The lantern reveals both
hands, so the only secret is what you are willing to spend. Ember burns,
Tide mends, Thorn bites back, Stone walls, Gale draws, Star flares on a
match. First to take the other duelist from 42 life to 0 wins; when the
decks run dry, hands shrink and every burn is a future turn gone.

![The lantern table: both hands face up, a card chosen to play and one marked to burn as fuel](screenshots/1-table.jpg)
![Title screen](screenshots/2-title.jpg)
![Win screen](screenshots/3-win.jpg)
![Loss screen](screenshots/4-loss.jpg)

## Play

Serve `game/` with any static server, or from this repository:

```sh
node serve.ts   # http://localhost:8080
```

Mouse or keys 1–6: first pick is the card you play, second pick is the
fuel you burn. Enter strikes, Esc resets the picks, R starts a new duel.
No network requests, no libraries, synthesized sound only.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

MIT licensed; `vendor/makefun-game.ts` is the kit's copy, unchanged.
