# TIDEBOUND — Duel of the Sunken Court

[![make.fun](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/c/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/Kh43t/best-card-game-20261218-0000/rank.svg)](https://make.fun/c/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/Kh43t/best-card-game-20261218-0000/reward.svg)](https://make.fun/c/best-card-game-20261218-0000)

An original card-duel roguelike built for the
[make.fun "Make the best card game" bounty](https://make.fun/c/best-card-game-20261218-0000).
Five champions guard the drowned throne. Ride the turning tide, read every
intent, and build a deck worthy of the deep.

![TIDEBOUND gameplay](screenshots/1-cover.jpg)

## How to play

- **Goal:** defeat the five champions of the Sunken Court in a row, ending
  with Queen Pelagia. HP carries between battles; after each win you draft
  1 of 3 new cards into your deck.
- **The tide turns every round.** On **≋ FLOW**, Tide cards gain +2; on
  **▲ EBB**, Ember cards gain +2. The dial shows the tide and what comes next.
- **Read the intent bubble** beside the champion — it always shows exactly
  what they will do next. Guard before a heavy hit; race them before they charge.
- **Resonance ♪** — the second card of the same suit each turn draws a card.
- Suits are told apart by colour *and* shape: **▲ Ember** burns,
  **≋ Tide** chills and guards, **❧ Thorn** strikes many times,
  **✦ Star** draws and hexes. 26 cards, each with its own procedural art.
- You have 3 Energy and draw 5 cards each turn. Block absorbs damage and
  fades at round's end; Burn ticks each enemy turn; Chill and Weak blunt attacks.

**Controls:** mouse, or keyboard — `1–8` play a card, `←`/`→` + `Enter`
select and play, `Space` end turn, `H` help, `M` mute, `Esc` pause.
Progress and best score persist in `localStorage`. Sound is synthesised
WebAudio — no audio files, no libraries, no network requests.

## Run it

```sh
node serve.ts        # then open http://localhost:8080
```

Or serve `game/` with any static HTTP server. The hand-in program:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/index.html`, `game/style.css` — the stage and its styling
- `game/src/cards.js` — the 26-card catalogue and procedural card art
- `game/src/enemies.js` — the five champions, their patterns, portraits
- `game/src/engine.js` — pure combat rules (tide, resonance, intents)
- `game/src/render.js` — DOM battle scene, abyss canvas, floaters
- `game/src/audio.js` — synthesised WebAudio soundscape
- `game/src/main.js` — controller: screens, input, animation sequencing
- `main.ts` — dossier hand-in; `vendor/makefun-game.ts` — kit library

## License

MIT — see [LICENSE](LICENSE).
