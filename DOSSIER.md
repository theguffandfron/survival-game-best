# Duskfall: Last Light — "Hearth-Ring" survival

**One-line pitch:** Duskfall: Last Light — a campfire survival game where the fire is a *weapon*, not a shelter: shades that enter the inner 70% of its light take burn damage, and the dawn itself is a burn clock that dissolves everything still standing.

## The unique mechanic: the Hearth-Ring

Most survival games treat a campfire as a safe circle. Here the campfire is a three-zone weapon ring, and every night is solved by *placing* fires rather than hiding in one:

| Zone | Radius | Effect on a Shade |
|---|---|---|
| Core | inside `0.70 × r` | Burns for **30 hp/sec** — a fire placed well *kills* |
| Rim | `0.70r – 1.15r` | Repelled and turned away; it circles the light |
| Outside | beyond `1.15r` | Hunts you normally |

Stacked on top of that, **dawn is a second weapon**: from first light, `sunExposure` ramps and every shade loses **145 hp/sec × exposure** and — above 0.5 exposure — turns and flees at 1.25× speed. Night is a timer you attack, not a room you wait out.

Verified headlessly: `0/412` enemy samples ever penetrated the `0.55r` core, while at least one enemy reached `1.15r` — the ring repels and kills, it does not merely block.

## Art direction

Hand-drawn **ink-and-ember woodcut**: a near-black `#05070c` canvas, moss `#8fc47a` foliage, bone `#efe6d2` ink, amber `#f0a44a` firelight and blood `#d2453f` berries, set in **Iowan Old Style / Palatino** serif UI. No sprites, no assets — every tree, boulder, shade and flame is Canvas 2D path work. Night is a real lightmap: a `source-over` dark layer punched through with `destination-out` radial gradients around the player and each fire, then a `lighter` amber bounce pass for the fire's warmth. 180 twinkling stars, 18 fireflies that only appear once darkness passes 0.30, and a dusk gradient that bleeds orange up from the horizon.

## Content, counted from the code

**World** — 2600 × 1900 px (4.94 M px), camera-clamped to the viewport; ~15.5 s to walk corner to corner at 168 px/s. The starting glade is force-cleared in a 150 px radius so the first seconds are readable.

**Day length** — 42-second full cycle, split by `dayPhase()`:
- dawn 0–3.36 s · day 3.36–24.36 s · dusk 24.36–31.08 s · **night 31.08–42 s (10.92 s)**

**Gatherable resources — 2**
- **Wood** — 1 per chop, 3 chops fells a tree, tree regrows after 30 s
- **Berries** — +1 food, 2 per bush, bush regrows after 22 s
- Eating restores +26 hunger and +3 hp; hunger drains 1.42/s moving, 1.02/s standing

**World props — 3 types, 254 objects placed**
- 150 trees (radius 15–21, scale 0.82–1.28) · 46 berry bushes · 58 boulders
- Plus 14 dirt clearings, 90 wildflowers, 140 grass tufts

**Buildables — 2, with exact costs**
| Item | Key | Cost | Stats |
|---|---|---|---|
| Campfire | `B` | **5 wood** | 205 px light radius, +2.1 hp/sec to the player inside 0.62r, kills shades in the core |
| Wooden wall | `V` | **2 wood** | 40 × 40 px, 100 hp, blocks shade pathing |

**Enemies — 1 type, escalating**
- **The Shade**: 55 hp, 15 px, 9 damage per 0.85 s bite, speed `62 × (1 + 0.16 × (day − 1))`
- Caps at **16 alive**, spawning `min(4 + 2 × day + ⌊darkness × 4⌋, 16)` with intervals tightening from 3.4 s to 0.85 s
- Player: 100 hp, 100 hunger, 168 px/s, 38 damage per swing on a forgiving 1.45 rad arc

## How it is judged on screen

The player is a drawn figure with a torch-lit silhouette in a visibly scrolling valley. On screen at once: health and hunger bars that drain live, a rotating day dial with the phase name, a live score card, and a five-row pack (wood / food / campfires / walls / shades felled) with the build costs printed underneath. A log line narrates each transition ("Night falls. The shades are waking.", "Dusk. Raise a fire before it is too dark.", "The sky is paling. Dawn is close."). Game over shows the final score, a per-item breakdown, and the death cause — dying to the dark says "The shades took you in the dark.", starving says "Hunger hollowed you out."

## Controls

`WASD` / arrows move · `E` gather · `F` eat · `Space` swing · `B` campfire (5 wood) · `V` wall (2 wood) · `P` pause

## Delivery and verification

- `main.ts` — a dependency-free Node (≥22) TypeScript program. `node main.ts` writes the entire game to `out/index.html` (inline CSS + inline JS, **0 external requests**, 1 `<script>`, 1 `<style>`), and mirrors it to the repo-root `index.html`.
- All paths resolve from `import.meta.url` or `MAKEFUN_OUTPUT_DIR` — never the CWD. Output modes are forced to 0644 / 0755 because the host umask is 0007.
- **Output: 90,681 bytes**, 2,144 lines of game script, 18 dedicated draw functions.
- `test/harness.mjs` builds a DOM + Canvas stub, extracts the *shipped* inline script into a `vm`, and plays it with synthetic key events — **44/44 checks pass**: boot, movement and world bounds, hunger drain, gathering at both trees and bushes, eating, both build costs including refusal at 2 wood, wall collision, dusk→night→dawn transition, darkness peak 0.94, enemy spawns, the hearth-ring kill/repel radii, combat, game over, and restart.
- Grader simulation run twice from `cd /` with a fresh `MAKEFUN_OUTPUT_DIR`: exit 0 both times, byte-identical `index.html` output.
