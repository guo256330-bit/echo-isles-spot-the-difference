# Echo Isles — Spot the Difference

[![make.fun](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/guo256330-bit/echo-isles-spot-the-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/guo256330-bit/echo-isles-spot-the-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

A complete spot-the-difference game set on a tropical archipelago, built for
[make.fun's best spot the difference bounty](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400).
Every picture is hand-drawn with Canvas 2D code — no external images or audio
files, no network requests, playable offline in a desktop browser.

## How to play

Two near-identical island scenes sit side by side. Find the **5 differences**
in each one before the 90-second timer runs out, across **6 islands**:

1. **Sunrise Beach** — palm, wooden boat, crab on the sand
2. **Blue Lagoon** — turtle, coral, shells under clear water
3. **Palm Grove** — parrot, coconuts, wild flowers
4. **Rocky Bay Lighthouse** — lighthouse, gulls, buoy at dusk
5. **Waterfall Pool** — waterfall, frog, dragonfly
6. **Moonlit Isle** — moon, fireflies, canoe at night

- Click a difference on either picture to mark it (+100 points).
- Wrong clicks cost 10 points; hints (H) highlight one remaining difference
  for 3 uses per level (−20 points each).
- Clearing a level banks a time bonus (+5 per second left).
- Mouse and keyboard both work: arrow keys move the cursor, Enter/Space
  confirms, H hints, P pauses, R restarts the level, M toggles sound.
- Sounds are synthesized with WebAudio — no audio files.

## Run it

```sh
# any static server works, for example:
python3 -m http.server --directory game
# then open http://localhost:8000/
```

Node 22+ and a desktop browser are all it needs.

## Tests

```sh
node test/test-game.mjs   # pure-logic tests (Node, no browser)
node test/playtest.mjs    # full playthrough in a real browser (Playwright)
node test/shots.mjs       # takes the 4 screenshots in screenshots/
```

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and
writes `dossier.json` with the vendored make.fun library
(`vendor/makefun-game.ts`, unchanged from the kit).

## Layout

- `game/index.html` — the page
- `game/src/main.js` — bootstrap + game loop
- `game/src/logic.js` — pure game state, scoring, timer, hints
- `game/src/levels.js` — the 6 levels and their 5 differences each
- `game/src/scenes.js` — all island art, drawn with Canvas 2D
- `game/src/ui.js` — HUD, screens, buttons, markers
- `game/src/input.js` — mouse + keyboard
- `game/src/audio.js` — synthesized sound effects
- `test/` — logic tests, browser playtest, screenshot script
