# Twin Pantry — Spot the Difference

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![make.fun rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/seviragrup45/twin-pantry-spot-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![make.fun reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/seviragrup45/twin-pantry-spot-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)

Entry for the make.fun bounty **"Make the best spot the difference game"**:
https://make.fun/bounty/best-spot-the-difference-game-20261216-0400

Two near-identical pantry pictures sit side by side — **ORIGINAL** and **THE
TWIN** — and the twin has quietly changed eleven things. Find them all before
the clock runs out, across three rooms: **Pantry Shelf**, **Tea Corner**, and
**Market Crate**. Every scene is drawn live on a canvas (labelled jars, cans,
a teapot, a fruit bowl, a wall clock, a sunny window, hanging utensils, a
potted plant) — no images, no network, no libraries.

## How to play

- **Click** a difference in *either* picture. A bold orange ring with a ✓
  stamps both panels, +150 points, and the big counter drops: `6 LEFT`.
- **Wrong click:** red ✗, the panels shake, −40 points and −5 seconds.
- **Hint (H key or HINT button):** 3 per room, −75 points; a pulsing cyan
  ring circles one difference you have not found yet.
- **Keyboard:** arrow keys move the purple sight (it crosses between panels),
  **Enter** guesses, **H** hint, **R** restart, **N** next room after a clear.
- Finish a room for a time bonus (5 points per second left). Clear all three
  rooms — 33 differences — to become Pantry Master and earn up to ★★★.
- The footer checklist ticks off each find; the progress bar and `X LEFT`
  counter always show how many are still hiding.

Changes include a curtain recolour, a vanished sun, a different clock time, a
jar label that changed its mind (RICE → OATS), a missing red can, a corkless
bottle, a repainted plant pot, a mug in a new colour, and one apple fewer in
the bowl.

## Run it

```sh
node serve.ts          # then open http://localhost:8080
```

Or open `game/index.html` through any static file server. Screenshot states
used for the entry cover: `?shot=play`, `?shot=level2`, `?shot=hint`,
`?shot=win`.

Hand-in build (copies `game/` + `screenshots/` and writes `dossier.json`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/index.html` — page shell
- `game/src/levels.js` — the three rooms, the eleven differences as data, and
  the pure picking/scoring rules (unit-testable in Node)
- `game/src/render.js` — all canvas drawing; one scene function draws both
  panels, flipping exactly the data-defined differences for the twin
- `game/src/main.js` — input, timer, hints, keyboard sight, screenshot states
- `main.ts` / `serve.ts` — make.fun hand-in and local server
- `screenshots/` — 1280×720 captures (first is the cover)

MIT licensed. Sound is a short optional click only — no music.
