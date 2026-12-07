# ARUNIKA — Ekspedisi Bintang Fajar

[![make.fun](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/c/best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/rifanrstu/arunika-space-exploration/rank.svg)](https://make.fun/c/best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/rifanrstu/arunika-space-exploration/reward.svg)](https://make.fun/c/best-space-exploration-game-20261204-1200)

Entry for the [make.fun best space exploration game bounty](https://make.fun/c/best-space-exploration-game-20261204-1200): a complete, original 2D space exploration game that runs offline in a desktop browser from static files.

## The game

You fly the survey ship **KRI Arunika** through the Fajar star system — 5 planets with Nusantara names, an asteroid belt, a derelict station and the home base Pangkalan Fajar. Thrust physics with real gravity slingshots around the star and planets, solar storms, fuel management, scanning and mining.

- **Fly** with WASD / arrow keys (thrust + turn), **Space** to scan sites and mine asteroids, mouse for menus.
- **Mission:** follow the golden arrow — scan the 3 mission targets in order (Monolit Arunika → Reruntuhan Kirana → Stasiun Karam), then return to Pangkalan Fajar before fuel runs out. A HUD checklist ticks targets off one by one and the score climbs in real time with every scan and mining run.
- **Resources:** fuel, titanium and helium-3, all shown big in the HUD, plus hull integrity, a discovery log, a system minimap and mission objectives.
- **Dangers:** solar storms, drifting asteroids, gravity wells. Fuel empty in deep space = mission lost.
- **Sound:** synthesized WebAudio engine hum, scan/mining beeps and storm alarm — no audio files, no network.

## Play it

Serve `game/` with any static server and open it in desktop Chrome:

```sh
node serve.ts
# open http://localhost:8080
```

## Layout

- `game/index.html` — the page, `game/src/` — the game, one job per file:
  `config.js` (star system data), `world.js` (physics, scan, mining, storms, mission),
  `render.js` (all vector canvas art, HUD, minimap, discovery log), `audio.js` (WebAudio),
  `input.js` (keyboard + mouse), `shots.js` (deterministic screenshot staging), `main.js` (game loop).
- `main.ts` — the hand-in program: copies `game/` + `screenshots/` to `/output` and writes `dossier.json`.
- `screenshots/` — 4 real renders of the game's own code: cover (ship approaching ringed Kirana), asteroid mining, solar storm, mission complete.

## License

MIT — see `LICENSE`.
