[![make.fun](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/a3974892-cmd/best-space-exploration-game-20261204-1200/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/a3974892-cmd/best-space-exploration-game-20261204-1200/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)

# Farlight Salvage

A complete, original space exploration game that plays offline in a desktop browser from static files. You are the salvage pilot of the **SS Kestrel**, alone in the Farlight sector: scan its five planets, harvest asteroids for salvage, refuel at Waystation Halcyon, and fly the charged Farlight Gate home.

- **Thrust** with WASD / arrow keys — fuel is a real decision, and the tank only refills at the station.
- **Scan** planets with SPACE — each world has its own resource and a line in the discovery log.
- **Harvest** asteroids with E — 60 salvage charges the jump drive.
- **Win** by surveying 3 planets, collecting 60 salvage, then flying through the Farlight Gate.

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

No build step, no network requests, no libraries — plain HTML, CSS and canvas JavaScript.

## Layout

- `game/` — the playable game (`index.html` + `src/`: config, world generation, ship physics, input, audio, discovery log, rendering, screenshot setups, main loop)
- `screenshots/` — 4 real renders of the game (title, flight, scan, gate)
- `main.ts` — the hand-in program: copies `game/` + `screenshots/` to `/output` and writes `dossier.json` with the vendored make.fun library
- `vendor/makefun-game.ts` — make.fun's game library, copied from the kit unchanged

## Entry

Built for the [make.fun best space exploration game bounty](https://make.fun/bounty/best-space-exploration-game-20261204-1200) ($175, 50 places). License: MIT.
