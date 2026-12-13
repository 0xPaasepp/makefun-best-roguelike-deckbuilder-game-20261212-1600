# GLOAMWARDEN — Deck of the Hollow Crown

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/0xPaasepp/makefun-best-roguelike-deckbuilder-game-20261212-1600/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/0xPaasepp/makefun-best-roguelike-deckbuilder-game-20261212-1600/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

A complete roguelike deckbuilder in static files. You are the Warden of a
drowned observatory-library; your deck is bound pages, your energy is Ink,
your block is Ward. Climb thirteen floors of branching rooms — combat,
elites, rest sites, the Ink Merchant, omens, the reliquary — draft a deck
from 44 pages, collect relics, and unseat the Hollow Crown.

## Play

```sh
node serve.ts        # then open http://localhost:8080
```

Any static file server works; `game/index.html` needs no build step and
makes no network requests. Add `?seed=123` to replay a specific climb.

Controls: click a card, then click its target. Keys `1`–`9` select cards,
`Enter` ends the turn, `M` views the map, `D` views your deck, `Esc`
cancels. Enemy intents are telegraphed above their heads; hover any
status or relic icon to read it.

## What's inside

- **44 cards** across starter/common/uncommon/rare and attack/skill/power,
  each with an upgraded form: multi-hit, AoE, draw, Ink gain, Scorch,
  Venom, Chill, Shaken, Exposed, Might, exhaust, retain, innate, powers.
- **12 enemies** with distinct intent patterns — 9 haunts, 2 elites, and
  the Hollow Crown, a two-phase boss that charges its Sunder.
- **14 relics** with real hooks (extra Ink, first-skill draw, storm
  pages, a phoenix revive…), a shop with card removal, rest-site upgrades,
  and five choice omens with teeth.
- Seeded runs, synthesized WebAudio (drone + paper-and-ink effects),
  canvas backdrop with moon, arches, mist and black water, particles,
  floating damage, and hand-drawn SVG creatures and card art.
- Pure engine modules (`combat.js`, `map-gen.js`, `run-state.js`) with no
  DOM, so the rules can be unit-checked headlessly.

## Layout

- `game/index.html`, `game/styles.css` — shell and presentation
- `game/src/` — config, rng, cards, enemies, relics, map-gen, run-state,
  combat, audio, particles, backdrop, creatures, ui, main
- `main.ts` — hand-in program (copies `game/` + `screenshots/`, writes the
  dossier); `serve.ts` — local play; `shots.mjs`/`shots.json` — the
  deterministic screenshot scenes (`?shot=cover|map|draft|boss&seed=7`)

## Verify

```sh
node shots.mjs                                   # retake screenshots
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # build the dossier
```

---

Entered on [make.fun](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600).
