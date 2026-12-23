# Rift Runner — Boss Edition

**Quick start:** Open the root `index.html` in a modern browser — no dependencies or installation required. The modular source and tests are included below.

An original top-down sci-fi action roguelite. Explore five procedural facilities, collect all energy shards, enter each boss gate and defeat the guardian. Choose weapon and movement upgrades between levels. Complete all five bosses to escape the Nexus.

## Play

Open `source.html` in Chrome, Edge or another modern browser. No installation, account, external network connection or dependencies required. Alternatively, serve the static folder:

```sh
python -m http.server 8000
```

Then open http://localhost:8000.

| Input | Action |
| --- | --- |
| WASD / arrows | Move |
| Space | Phase dash (brief temporary immunity) |
| E | Shock pulse (damages/stuns nearby enemies and destroys nearby enemy projectiles) |
| J | Hold to fire at the nearest visible enemy |
| Mouse press and drag | Aim and fire |
| F | Toggle automatic targeting/fire (enabled by default) |
| P / Esc | Pause or resume |
| M | Mute or unmute |
| 1–3 | Choose an upgrade |
| Touch | Analog movement joystick; Fire, Dash and Pulse buttons |

Casual begins with four integrity points, faster ability recharge, slower enemies and reduced boss health. Arcade starts with three integrity points and standard enemies. The menu's **Levels** button offers all five individual practice levels; each practice run ends after its boss. Practice scores do not change the campaign best score.

## Levels and bosses

| Level | Location | Boss | Mechanic |
| --- | --- | --- | --- |
| 1 | Derelict Hangar | Hangar Warden | Three-shot spreads and radial volleys |
| 2 | Crystal Foundry | Prism Weaver | Five-way spreads and crystal rings |
| 3 | Biohazard Lab | Volt Hound | Telegraphed charge and shockwave |
| 4 | Reactor Core | Reactor Titan | Delayed blast zones and radial barrages |
| 5 | The Nexus | Rift Sovereign | Three phases, telegraphed laser beams and plasma storms |

Each level first explores a freshly generated, fully connected arena. Collect the required shards, enter the glowing boss gate, and fight in a dedicated arena. Boss phases change as health falls, with a brief shield during the transition.

## Mechanics

- Multiple drone AI types navigate using a shared BFS flow field.
- Projectile collision, armor damage, repair pickups, cooldowns and temporary immunity.
- Plasma blaster with auto-fire or manual aim, and weapon upgrades for damage, firing speed and extra barrels.
- Randomized upgrade choices; restore integrity when beginning a boss and the next level.
- Score combos, defeat bonuses and time-based clear rewards.
- Local personal best per difficulty for the Boss Edition.
- Original cinematic art and metal texture, generated specifically for this game; layered 2D canvas shading imitates metallic machinery, depth and lighting. Not a full 3D renderer.

## Architecture

| File | Role |
| --- | --- |
| source.html | Semantic game shell, boss HUD and controls |
| style.css | Responsive layout and menus |
| engine.js | Seeded procedural generation, BFS navigation, collision physics, combat and boss state machines |
| render.js | Canvas rendering, metallic materials, textures, lighting, hazard telegraphs, particles |
| app.js | Menu and level picker, HUD, accessibility hooks, keyboard/touch input, Web Audio, local storage |
| rift-cover.webp, rift-floor.webp | Compressed original cinematic cover and industrial floor texture |
| engine.test.cjs | Automated engine tests |
| ui-smoke.test.cjs | Mocked interface runtime smoke test |

## Tests

```sh
node engine.test.cjs
node ui-smoke.test.cjs
```

The engine suite covers 500 generated maps, deterministic generation, collision, enemy pathfinding, blaster and abilities, five different boss patterns, phase shields, damage, campaign progression, practice mode, and autonomous walkthroughs from level 1 to defeating the final boss in both difficulties. The UI smoke test exercises runtime paths in a mocked DOM and Canvas; it is not a visual browser test.

## Scope

This is a standalone single-player 2D browser game with realistic-style art, no external services and browser-local scores. No multiplayer, server leaderboard or true 3D engine.
