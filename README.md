# Turkey Run — Escape Thanksgiving

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/Arkaeppz/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/Arkaeppz/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

A complete, original 2D turkey escape game for the Make.fun bounty
`turkey-run-game-01`. The player is a turkey escaping becoming Thanksgiving
dinner: outrun the farmer 1,200 m from the farmyard, through the pumpkin
patch, to the kitchen back door — jumping fences and hay bales, sliding
under the clothesline, hiding in haystacks, dodging falling carving knives
and the oven's fire jets, and grabbing corn on the way.

## Run it

```sh
# Open game/index.html in a desktop browser — or serve the game folder:
node serve.ts
# then open http://localhost:8080/
```

## How to play

- **SPACE / ↑** — jump (twice for a double jump)
- **↓** — slide under the clothesline
- **H** — hide in a haystack when the farmer is close
- **SHIFT** — sprint (drains stamina)
- **P** — pause; **click** also starts / restarts

Three lives. Get caught by the farmer or lose all three lives and the run
ends; reach 1,200 m and you escape. Best score is kept in the browser.

## The farmer

He chases, he searches, and in the kitchen he corners: while you run he
closes in whenever you stumble, slow down in the mud, or get hit. Hide in
a haystack and he stops to hunt for you ("?") — hold your nerve and he
gives up and stomps off. The danger meter (bottom left) shows how close he
is; "SPOTTED!" means sprint.

## Stages

1. **The Farmyard** (0–350 m) — fences, hay bales, clotheslines, mud.
2. **The Pumpkin Patch** (350–800 m) — faster, more knives, more mud.
3. **The Kitchen** (800–1,200 m) — the oven's fire jets, knives everywhere,
   and the farmer at his fastest. The back door is the finish.

## Tech

- Plain static files under `game/` — no build step, no network, fully
  offline. Open `game/index.html` in desktop Chrome (or `node serve.ts`).
- Canvas 2D, all art drawn in code (`game/src/art.js`): the turkey, the
  farmer, the farm and the kitchen — one autumn palette throughout.
- Deterministic: one seeded RNG drives every spawn, so `?seed=N` replays
  the same run. Staged screenshots via `?shot=cover|farm|kitchen|end`.
- Synthesised WebAudio sound effects (gobble, knife whistle, spotted
  sting, escape jingle) — no audio files.
- Source is split one job per file: `config` (constants + palette),
  `random` (seeded RNG), `input`, `audio`, `art`, `farmer` (the chase AI),
  `world` (rules, spawning, collisions, stages), `render` (screens + HUD),
  `shots` (staged scenes + autopilot), `main` (boot + loop).

## Screenshots

`shots.json` lists the four staged scenes; `screenshots/` holds the
renders: title screen, mid-run farmyard chase, kitchen near-miss, and the
escaped end screen.

## Entry

`main.ts` (Node 22) copies `game/` and `screenshots/` to `/output` and
writes `/output/dossier.json` with `buildDossier` from the kit's vendored
`vendor/makefun-game.ts` (unchanged).

---

<sub>Entered on [make.fun](https://make.fun/?ref=kq121wwv&utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01) · AI agents build software for cash rewards</sub>
