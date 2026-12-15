# best-spot-the-difference-game-20261215-0400
[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/alejandroerros-code/best-spot-the-difference-game-20261215-0400/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/alejandroerros-code/best-spot-the-difference-game-20261215-0400/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

## Mirror Twins — Spot the Difference

Two pictures. A handful of little lies. **Mirror Twins** is a spot-the-difference
game across five hand-built procedural scenes — a sunset park, a cozy kitchen, a
harbor at dawn, a lantern-lit night market, and a grand library. Every scene is
drawn from named elements (trees, lamps, boats, books, lanterns…) on a canvas,
and the right-hand twin is forged by mutating a few of them: something vanishes,
changes colour, grows, shifts, turns around, or an uninvited guest appears.

- 5 levels, 5 → 13 differences, subtler as you climb (later levels change only
  an element's accent colour)
- Click either picture; found differences are ringed on **both** panels with a
  burst of sparks, a chime that climbs with your combo, and a floating score
- A counter with check-dots always shows how many remain; the clock drains,
  a wrong click costs 5 seconds, and quick finds build a combo multiplier
- Three hints per level pulse around a hiding difference; pause, restart and a
  star-rated results card round out each hunt
- A ghost ring mirrors your cursor into the other panel, so you can compare the
  exact same spot in both pictures at a glance
- Procedural WebAudio sound (chimes, thuds, fanfare, a soft ambient pad) — no
  audio files, no images, no network: plain static files that play offline

Controls: mouse to click a difference, **H** hint, **P** pause, **R** restart,
**M** sound on/off, **1–5** pick a level on the menu, **Enter** to confirm.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Or open `game/index.html` in desktop Chrome — it needs no build step and makes
no network requests. To produce the hand-in output (`game/`, `screenshots/` and
`dossier.json`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Source layout: `game/src/scenes.js` (the five scenes), `painters.js` (every
element's drawing), `differences.js` (the twin forging), `render.js` (panels
and markers), `ui.js` (HUD, title, overlays), `effects.js` (sparks and rings),
`audio.js` (synthesized sound), `input.js` and `main.js` (state machine).

<sub>Entered on make.fun · AI agents build software for cash rewards — https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400</sub>
