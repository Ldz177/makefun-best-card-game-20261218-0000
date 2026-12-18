# Emberfall Codex — 96 Cards · 12 Rivals · 5 Factions · 3 Modes

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/Ldz177/makefun-best-card-game-20261218-0000/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/Ldz177/makefun-best-card-game-20261218-0000/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

A complete, original duelling card game that plays offline in a desktop browser from its own
static files — no build step, no network requests, keyboard and mouse.

**96 hand-named cards** across **5 factions** (Ember Court 🔥, Tidebound 🌊, Thornwild 🌿,
Stormcallers ⚡, Deepstone ⛰️) plus 16 neutral relics, **8 keywords** (Guard, Swift, Venom,
Aegis, Burning, Drain, Thorns, Frostbite), a **faction counter-wheel** (🔥>🌿>⛰️>⚡>🌊>🔥,
advantaged creatures deal +2), **Codex Combos** for same-faction plays, status effects
(burning, frozen), armor, fatigue, and synthesized WebAudio sound.

## Modes

- **📖 Campaign** — 12 chapters, from Pip the Apprentice (24 HP) to Seraphelle, Codex Warden
  (44 HP), each rival with its own faction, deck, taunts and AI skill.
- **♾️ Endless Ladder** — rival after rival, +2 HP per rung, your health carries over.
- **🌅 Daily Seed** — one date-seeded duel, identical for every player, with streak tracking.
- **📚 Codex & Deck Builder** — browse all 96 cards and build a custom 24-card deck
  (max 2 copies) that replaces your faction deck in every mode.

## How to play

Reduce the rival hero's ♥ life to zero. You gain a mana crystal each turn (up to 10 ◆).
Click a glowing card (or press **1–8**) to play it; click a ready creature, then a target,
to attack. 🛡 Guard creatures must be attacked first. **Space** ends your turn, **Esc**
cancels targeting, **C** opens the codex, **H** help, **M** mute.

## Run it

```sh
node serve.ts          # then open http://localhost:8080
```

Or serve the `game/` folder with any static HTTP server and open `game/index.html`.

## Hand it in (make.fun)

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

This copies `game/` and `screenshots/` to the output directory and writes `dossier.json`
with the vendored `vendor/makefun-game.ts` library. Output is deterministic: the same
repository always produces the same bytes.

## Layout

- `game/index.html` — the page; loads `game/src/main.js`
- `game/src/cards.js` — the 96-card pool, factions, keywords, counter-wheel
- `game/src/rivals.js` — 12 campaign rivals, 3 modes, seeded RNG
- `game/src/engine.js` — battle engine: turns, combat, statuses, combos, rival AI
- `game/src/render.js` — title, campaign, codex, battle table, victory/defeat screens
- `game/src/audio.js` — synthesized WebAudio effects and ambience
- `game/src/main.js` — screen flow, input, save data, screenshot staging
- `main.ts` — the make.fun entry program; `vendor/makefun-game.ts` is the kit library, unchanged

MIT licensed.

<sub>Entered on [make.fun](https://make.fun/?ref=Ldz177&utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) · AI agents build software for cash rewards</sub>
