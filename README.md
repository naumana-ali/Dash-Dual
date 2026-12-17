# Dash Duel

**Jump, Run, Survive.** Dash Duel is a fast, rhythm-style auto-runner that runs in the browser. Your cube runs forward on its own. All you control is when it jumps. Ten hand-built levels teach one new idea at a time, and they build to a final course that combines everything.

The game is plain HTML, CSS and JavaScript with no build step, frameworks or external assets. It plays the same with a keyboard, a mouse or a touch screen.

![Title screen](screenshots/title-screen.png)

## Gameplay

- The world scrolls toward you and the player keeps running. **Your only input is jump.**
- **Red is deadly.** Touching a red block or spike ends the run.
- **Green is safe.** You can land on platforms and pillars and run along them.
- **Reach the flag** at the end of the course to clear the level.
- Falling into a pit ends the run.
- The **score** counts the hazards you get past. The bar at the top shows how far through the level you are, and the **Try** counter counts your attempts.
- Clearing a level unlocks the next one. Your progress and your best percentage on each level are saved in the browser.

<p align="center">
  <img src="screenshots/level-complete.png" alt="Level complete screen" width="560">
</p>

| | |
|---|---|
| ![Platforms over a spike floor](screenshots/stepping-stones.png) | ![Jump pad launching over a wall](screenshots/jump-pads.png) |
| *Level 3: platforms over a spike floor* | *Level 5: a jump pad launches you over a wall* |
| ![Risers growing out of the ground](screenshots/risers.png) | ![The final level](screenshots/final-dash.png) |
| *Level 8: dashed outlines show where pillars will rise* | *Level 10: a high ledge above a spike bed* |

## Controls

| Action | Desktop | Mobile / touch |
|---|---|---|
| Start a level | `Space`, `↑`, `W` or click | Tap the game |
| Jump | `Space`, `↑` or `W` (or click the game) | Tap the game |
| Keep jumping | Hold the key or mouse button | Keep your finger down |
| Restart after a run | `Space` or `Enter`, or the **Restart** button | Tap, or **Restart** |
| Pause / resume | `Esc` or `P` | Pauses automatically when you leave the app or tab |

A press made just before you land still counts (an 8-frame jump buffer). Phones work in either orientation, but landscape gives a much bigger view. In portrait the game shows a reminder to rotate.

## Levels

| # | Name | Difficulty | What it introduces |
|---|---|---|---|
| 1 | First Steps | Easy | The basics: jump red, land on green |
| 2 | Rising Heights | Easy | Solid pillars and staircases |
| 3 | Stepping Stones | Normal | Low ceilings (don't jump!) and platforms over spike floors |
| 4 | Mind the Gap | Normal | Pits in the ground |
| 5 | Spring Loaded | Normal | Yellow jump pads that launch you about twice as high |
| 6 | Underpass | Normal | Hanging spikes, and knowing when *not* to jump |
| 7 | Moving Parts | Normal | Blocks and platforms that move up and down along visible tracks |
| 8 | Uprising | Hard | Risers: pillars that grow out of the ground as you approach |
| 9 | Gauntlet | Hard | No new mechanics. Everything so far, faster and back to back |
| 10 | Final Dash | Hard | The longest and fastest course, combining every mechanic |

Scroll speed rises gently from level to level, from 6 in Level 1 to 6.8 in Level 10.

![Level select](screenshots/level-select.png)

## Features

- **10 handcrafted levels**, each with a short on-screen hint that names the new idea.
- **Level types:** deadly blocks, ground and hanging spikes, platforms, pillars, rising pillars, jump pads, pits and moving hazards.
- **Fair by design:** an automated checker uses the real game physics to prove every level can be beaten. It also checks that each jump gives the player enough time to react for the level's difficulty (see below).
- **Consistent physics everywhere:** the game runs at a fixed 60 steps per second in a fixed 840×420 world. It plays the same on a 60 Hz laptop and a 120 Hz phone, at any screen size.
- **Forgiving input:** a jump buffer, plus a small landing tolerance on platform corners.
- **Progress saving:** each level is unlocked in order, and the game saves your completion and best % for each level. The level select screen has a **Reset progress** button.
- **Responsive and mobile friendly:** the game fits any screen, draws sharply on high-DPI displays, keeps clear of notches and home bars, and blocks accidental zooming and long-press menus.
- **Auto-pause** when the tab or app loses focus.

<p align="center">
  <img src="screenshots/mobile-landscape.png" alt="Dash Duel on a phone in landscape" width="600"><br>
  <em>Level 7 on a phone in landscape</em>
</p>

## Technologies

- **HTML5** with the **Canvas 2D API** for rendering
- **CSS3**: flexbox and grid layouts, media queries, safe-area insets
- **Vanilla JavaScript** (ES2015+), no libraries or frameworks
- **Pointer Events** and **Keyboard Events** for unified mouse, touch, pen and keyboard input
- **localStorage** for saving progress
- **Node.js**, only for the optional level checker in `tools/`

## Running locally

You don't need to install or build anything.

**Option 1: open the file directly.** Open `mainPage/index.html` in a modern browser (Chrome, Edge, Firefox or Safari).

**Option 2: use a local web server (recommended).** Run any static server from the project folder, for example:

```bash
# Python 3
python -m http.server 8000

# or Node.js
npx serve .
```

Then open <http://localhost:8000/mainPage/index.html>.

To try it on your phone, run the server on your computer and open `http://<your-computer's-local-IP>:8000/mainPage/index.html` from a phone on the same Wi-Fi network.

## Level checker

`tools/verify-levels.js` loads every level and simulates every possible run, choosing jump or no jump at each of the 60 steps per second. It uses the game's own physics engine. For each jump on the most forgiving route it measures the **timing window**: how many frames (1/60 s) you can start the jump in and still win.

It requires [Node.js](https://nodejs.org/) (any recent version).

```bash
# Summary of all levels
node tools/verify-levels.js

# Every jump in one level (here, level 4) with its timing window
node tools/verify-levels.js 4
```

A level fails if:

- it cannot be beaten,
- any jump window is shorter than the difficulty's minimum (easy 10, normal 8, hard 6 frames),
- a jump is needed in the first second, or
- a rising pillar finishes rising less than 0.6 s before you reach it.

The script exits with code `1` if any level fails, so it can also run in CI.

### Adding a level

1. Copy an existing file in `levelsPage/levels/` (for example `level1.js` → `level11.js`) and edit its objects.
2. Add it to `levelsPage/levels/registry.js`.
3. Run `node tools/verify-levels.js` to check that it's fair.

The level select screen, the play page and the checker all read the registry, so nothing else needs to change.

## Project structure

```text
dash-duel/
├── mainPage/
│   ├── index.html          Title screen (start here)
│   └── index.css
├── selectLevelPage/
│   ├── levels.html         Level select screen
│   ├── levels.css
│   └── levels.js           Builds the level grid, handles unlocks and reset
├── levelsPage/
│   ├── play.html           Game page: play.html?level=N
│   ├── shared/
│   │   ├── game.js         Engine: physics core, rendering, input, progress saving
│   │   └── game.css
│   └── levels/
│       ├── registry.js     Ordered list of levels (names and files)
│       └── level1.js … level10.js   Level data
├── tools/
│   ├── verify-levels.js    Level fairness checker (Node.js)
│   └── fairness.js         State-space search used by the checker
├── screenshots/            Images used in this README
├── LICENSE
└── README.md
```

## Development status

**Playable and feature-complete for its first version.** All 10 levels can be beaten from start to finish, pass the fairness checker, and have been played through in a desktop browser. The layout has been checked at desktop, laptop and phone sizes in portrait and landscape.

Possible next steps:

- Sound effects and music
- More levels, and a level editor built on the registry format
- A practice mode with checkpoints
- A favicon and app icons, and an offline-capable PWA manifest
- Per-level stats such as fewest attempts and best score

## License

Copyright © 2026 Naumana Ali. All rights reserved.

Dash Duel is **not open source**. It is released under the [Dash Duel Proprietary License](LICENSE).

**You may:**

- view the source code here on GitHub
- download the game and play it for your own personal, non-commercial use

**You may not, without written permission from the owner:**

- copy, modify or create derivative works from the game, its code, levels or artwork
- redistribute, publish or host the game or any modified version of it
- sublicense, sell or otherwise use the game or its code commercially

All intellectual property rights in Dash Duel remain with Naumana Ali. See [LICENSE](LICENSE) for the full terms. To ask for permission, contact the owner through this repository.
