# EMBERWING — Dragon Card Duel

A complete, original card game that runs offline in a desktop browser.
Five dragons guard the Ember Crown above the clouds. Climb the ladder,
read each dragon's intent, chain your suits into Resonance, and take the sky.

Built for the make.fun bounty **"Make the best card game"**:
https://make.fun/c/best-card-game-20261218-0000

![Cover — final duel against VORATH, the Ember Dragon](screenshots/1-cover.jpg)

## How to play

- **Goal.** Defeat five dragons in a row, ending with VORATH, the Ember
  Dragon. Your life carries between duels; winning heals 10 and lets you
  draft one of three new cards into your deck.
- **Your turn.** Spend Ember (the gems at bottom-left) to play cards from
  your hand: click a card, or press its number key `1`–`7`. Ember refills
  and grows by one each turn, up to 6. Draw a card each turn.
- **Suits.** Twenty cards across four suits, told apart by colour and
  shape: Ember (flame), Gale (wing), Stone (peak), Star (star).
- **Resonance.** Play two cards of the same suit in one turn to trigger
  its Resonance — Ember deals 3 damage, Gale draws a card, Stone gains
  5 Shield, Star heals 3.
- **Creatures.** Summoned creatures fight beside you. Click a glowing
  creature, then click the dragon or an enemy creature to attack.
  Taunt creatures must be attacked first; Swift creatures attack at once.
- **Intent.** The banner over the enemy board shows what the dragon plans
  to do next turn — Strike (with expected damage), Summon, or Guard —
  so you can shield up, clear the board, or race it down.
- **Status.** Shield absorbs damage first. Burn sears its owner at the
  start of their turn. Weak halves the next damage its owner deals.
- **Keys.** `1`–`7` play a card, `←`/`→` choose, `Space`/`Enter` end
  turn, `H` help, `P` pause, `M` mute, `R` restart. The Hint button
  suggests a strong move and explains why.
- Best score, ladder wins and an in-progress run persist in
  `localStorage` (Continue on the title screen).

## Screenshots

| Title | Victory | Defeat |
| --- | --- | --- |
| ![Title screen](screenshots/2-title.jpg) | ![Victory screen](screenshots/3-victory.jpg) | ![Defeat screen](screenshots/4-defeat.jpg) |

## Running it

No build step, no network, no external assets — all art is painted
procedurally on a canvas and all sound is synthesised with WebAudio.

```sh
node serve.ts          # serves game/ at http://localhost:8080
```

Then open the page in desktop Chrome. `game/index.html` also plays from
any static file server.

Hand-in (writes `game/`, `screenshots/` and `dossier.json` to the
output directory, using the kit's vendored `buildDossier`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/index.html` + `game/style.css` — page shell, one 1280×720 canvas.
- `game/src/cards.js` — suits, the twenty cards, five dragon opponents.
- `game/src/engine.js` — pure duel rules and dragon AI (no DOM), with a
  readable, counterable intent preview simulated from the AI itself.
- `game/src/art.js` — procedural painting: dusk sky, floating islands,
  layered dragons, the sky-knight, and a distinct scene in every card.
- `game/src/render.js` — table layout and every screen; the player's
  hand is never overlapped or clipped.
- `game/src/audio.js` — WebAudio synthesis: whooshes, roars, chimes,
  resonance chords, high-altitude wind.
- `game/src/main.js` — input, animation playback, game flow, persistence.
- `main.ts` / `serve.ts` / `shots.json` — hand-in, local server, and the
  screenshot scenes (`?shot=cover|title|victory|defeat`).

Balance was tuned with a headless simulation of the real engine: a
greedy bot wins the full five-dragon ladder about 25% of the time,
with the final duel won about 35% of the times it is reached.

## License

MIT — see [LICENSE](LICENSE).
