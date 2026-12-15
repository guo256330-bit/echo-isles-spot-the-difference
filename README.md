# Echo Isles — Spot the Difference

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/guo256330-bit/echo-isles-spot-the-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/guo256330-bit/echo-isles-spot-the-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

A complete, original spot-the-difference game for the [make.fun](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400) bounty
**“Make the best spot the difference game”** — free round
`best-spot-the-difference-game-20261215-0400` (opened 2026-12-15 04:00 UTC,
closes 2026-12-16 04:00 UTC / 2026-12-16 12:00 Beijing, $100, 50 places paid).
No entry fee.

Two pictures that look the same — but five things changed. Ring every difference
before the clock runs out, across six hand-painted scenes: a sunny garden, a beach
sunset, a cozy kitchen, starlight space, a winter forest, and an underwater reef.

## How to play

Serve it locally and open it in a desktop browser — no build step, no network requests:

```sh
node serve.ts
# open http://localhost:8080
```

- Click a difference on either picture to ring it: **+100 points**. A wrong click
  costs **−20** and a strike; **3 strikes** fail the level.
- Each level has its own clock (90s down to 80s). Clearing a level pays
  **+5 per second left** on the clock.
- **Hint [H]** rings an unfound difference for a few seconds (−15, 3 per level).
- **Arrow keys** move the crosshair, **Enter** checks the spot under it,
  **Tab** jumps it to the other picture, **P** pauses, **M** mutes, **R** restarts
  the level, **Esc** pauses.
- Clear all 6 scenes to win the voyage. Found differences stay ringed in gold on
  both pictures; a hint shows as a pulsing dashed ring.

## The scenes

| Level | Scene | Time |
| --- | --- | --- |
| 1 | Sunny Garden — apples, a butterfly, a duck on the pond | 90s |
| 2 | Beach Sunset — a boat, a crab, a sandcastle | 90s |
| 3 | Cozy Kitchen — a wall clock, a sleeping cat, a kettle | 85s |
| 4 | Starlight Space — a ringed planet, an astronaut, an alien | 85s |
| 5 | Winter Forest — a snowman, a deer, a lantern | 80s |
| 6 | Underwater Reef — an octopus, a diver, a treasure chest | 80s |

Every scene is drawn in code (canvas 2D) — no image files, no libraries, no
network requests. The two panels are painted from the same scene with exactly
five deliberate changes, so every difference is real and every other speck,
star and snowflake matches.

## Files

- `game/` — the playable game, plain static files (`index.html` + `src/*.js`, no libraries)
- `game/src/levels.js` — the 6 levels: names, clocks, and the 5 difference spots each
- `game/src/scenes.js` — the six scene painters (canvas 2D, one twin per scene)
- `game/src/logic.js` — pure scoring/timer rules (no DOM, unit-tested in Node)
- `game/src/main.js` — the game itself: campaign flow, crosshair, rendering
- `game/src/input.js` — mouse + keyboard input; `ui.js` — HUD and overlay cards; `audio.js` — WebAudio effects
- `main.ts` — the kit's hand-in program: copies `game/` and `screenshots/` to `/output`
  and writes `/output/dossier.json` with the vendored `vendor/makefun-game.ts`
- `test/` — Node logic tests (`test-game.mjs`), the browser playtest (`playtest.mjs`),
  and the screenshot taker (`shots.mjs`)

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

Tests:

```sh
node test/test-game.mjs   # logic tests, no browser needed
node test/playtest.mjs    # browser playthrough (game must be on :8080)
node test/shots.mjs       # retakes the 4 dossier screenshots
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards</sub>
