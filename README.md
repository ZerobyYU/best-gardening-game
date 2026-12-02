# Sprout Hollow

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/ZerobyYU/best-gardening-game/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/ZerobyYU/best-gardening-game/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

A season of gardening, played in the browser: plant seeds, keep the soil
moist, pick crops when they ripen, and earn 1200 coins in 30 days before the
season ends.

## How it plays

- 24 plots in two beds. Click a plot with a tool, or move the gardener with
  the arrow keys / WASD and press Space.
- Four crops on different schedules: radish (2 days, cheap), carrot
  (3 days), sunflower (4 days), pumpkin (5 days, the big payout). A crop
  only grows on a dawn when its soil is moist, so water is the real resource
  — and moisture carries between days.
- Every season pays double for one crop: spring rewards radishes, summer
  sunflowers, autumn pumpkins. The choice is always what to plant now
  against what the season rewards.
- Rain waters every bed for free; sun dries the soil. Aphids settle on
  growing, watered plots and eat a growth stage each dawn until clicked away.
- Press N (or the End Day button) to sleep: the weather rolls, crops grow,
  pests feed. After day 30 the season ends with a grade — S at 2000 coins,
  A at the 1200-coin goal, then B and C.

## Controls

- Mouse: click plots, seed rows, tool buttons and End Day. Clicking the
  right half of a seed row buys a seed.
- Keyboard: arrows/WASD move, Space/Enter uses the tool, 1/2/3 pick
  plant/water/harvest, N ends the day, P pauses, M mutes, R starts a new
  garden after the season ends.

## Files

- `game/index.html` — the page; `game/src/config.js` — every number the
  rules use; `game/src/world.js` — plots, crops, water, weather, pests and
  the calendar; `game/src/render.js` — all canvas drawing; `game/src/input.js`
  — keyboard and mouse; `game/src/audio.js` — WebAudio beeps, no audio files;
  `game/src/shots.js` — the four deterministic screenshot scenes;
  `game/src/main.js` — the loop and the title/play/results screens.
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` with the kit's `buildDossier`.
- `serve.ts` — serves `game/` on http://localhost:8080 for local play.
- `shots.json` — the four screenshot scenes and their seeds.

## Screenshots

Four real renders of the game (1280×720, JPEG): the title over a fresh
garden, a mid-season garden with crops at several stages and the watering
can in hand, a harvest morning with ripe crops glowing, and the season's
results. Each is driven by `shots.json` (`?shot=…&seed=7`), which plays the
real rules forward from a fixed seed, so every shot is reproducible.

Play it locally with `node serve.ts`, then open http://localhost:8080.
