# Duskfall: Last Light — Dossier

## The game
A 2D canvas survival game in a single self-contained HTML file. You are the last keeper of a failing light in a valley that turns hostile at dusk. Gather by day, build before dark, and survive the night — every night is longer on your food and health than the last.

## How it is delivered
- `main.ts` (TypeScript, zero dependencies) is the generator. Run `node main.ts` (Node 22+) and it writes the complete game to `out/index.html` — all CSS and JavaScript inline, no network requests, no external assets. A copy of the generated file is also kept at the repository root as `index.html` for convenience.
- Everything runs from static files in a desktop browser, played with keyboard and mouse.

## What is on screen
- A character on a scrolling world of trees, berry bushes, rocks and open ground.
- A day/night cycle (42-second days) with a visible day counter and a dusk warning; the world darkens at night and light sources glow.
- Health and hunger readouts that drain over time; eating gathered food restores hunger, and starving drains health.
- A live inventory panel: wood, food, and built items, updated as you play.
- A threat: night creatures spawn in the dark and hunt the player; the player fights back with a swing attack.

## Systems
- **Gathering** — chop trees for wood, pick bushes for food (E key).
- **Building** — spend wood to place a campfire (B, 5 wood) whose light repels night creatures and slowly restores health nearby, and wooden walls (V, 2 wood) that block creature movement.
- **Survival loop** — hunger falls steadily, faster at night; campfires and food management decide how many days you last.
- **Scoring** — days survived plus resources gathered and creatures defeated; game-over screen shows the final score with one-click restart.

## Controls
- WASD / arrow keys — move
- E — gather / interact
- Space — swing attack
- B — build campfire (5 wood)
- V — build wall (2 wood)

## Tech notes
- Single-file output (~54 KB), Canvas 2D rendering, fixed-timestep update loop, no libraries.
- The generator was verified headlessly: the game state machine (day/night transitions, hunger/health economy, building costs, combat and game-over flow) is exercised by an automated logic harness in addition to manual play.
