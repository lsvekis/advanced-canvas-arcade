# 50 Advanced Canvas Games — DiscoveryVIP

Fifty intermediate game projects built on five reusable engines: arena systems, platform adventures, physics challenges, multi-step puzzle worlds, and strategy/simulation. Each game has three practice stages, complete code, an editable workshop, explained lessons, acceptance examples and an independent extension.

These mechanically distinct modes share infrastructure deliberately. This is a lesson in reusable game architecture, not fifty unrelated commercial game engines.

## Run

```sh
python3 -m http.server 8000
```

Open http://localhost:8000/. The workshop loads game source on demand over HTTP(S). Individual `projects/.../index.html` folders also run independently. No npm packages, assets, accounts, API keys or backend needed.

## Play and learn

1. Choose a game. Read its mission and control list.
2. Timed games start paused: Start simulation, then focus the canvas for keyboard input. Arrows/WASD move or select; Space is the main action, or Jump in platformers. E is secondary where supplied. Visible buttons are also available.
3. Pause and inspect actual world state. Arena taps aim; strategy taps select a cell.
4. Practice stage lets you inspect any of the three authored starting states. Next stage requires clearing the current stage. Restart stage resets the selected stage.
5. Read CONFIG, the family/mode branch, the update function and drawing code. Predict a change before editing.
6. Run preview applies your current HTML/CSS/JavaScript. Run checks exercises current source with real controller input and bounded time steps.
7. Load starter supplies an active incomplete engine contract plus an inactive named reference. It must be implemented before checks can pass.
8. Explain the rule and its limits, test an extension, save the experiment, and export a backup.

Full control-by-control help: [help.html](help.html). Fifty explained lessons: [library.html](library.html).

## More advanced than the first collection

- Enemy chasing, hostile shots, shields, homing, ricochets, mines, companions, boss thresholds and escort objectives.
- Scrolling platform worlds with coins, hazards, double jumps, dash, wall contact, moving/one-way platforms, springs, glide, grapple, gravity flips and checkpoints.
- Multi-object physical interactions, friction, bumpers, brick rows, pockets, projectile hoops, numerical orbit integration and tilt acceleration.
- Multiple crates, keys/doors, portals, ice, conveyors, switches, color goals, mirror networks, wire connectivity and resource-consuming bridges.
- Waypoint tower defense, worker capacity/delivery, flood budgets, cellular automata, legal-move board AI, hidden fleets, Dijkstra budgets, conveyor routing and timed beat windows.

## Source architecture

`assets/engine.js` is the reusable five-family rule and rendering engine. `assets/bootstrap.js` is the browser input/animation adapter. `assets/authoring.json` records objectives and feature scenarios. `assets/content/001.json` through `050.json` supply complete source to the editor on demand. The small `assets/projects.json` manifest drives the library.

Each standalone `app.js` embeds its CONFIG, shared engine and adapter so it has no runtime imports. The editor executes that same source. Starter source includes an inactive makeArcadeReference study aid plus an active incomplete contract. The game's HTML/CSS and tests are separate files.

To propagate changes to the shared engine or adapter:

```sh
node scripts/rebuild-engine.mjs
node tests/check-source.mjs
node --test tests/rules.test.mjs
python3 scripts/package.py
```

Then run the browser suite. Rebuild does not redesign levels or update authored expected scenarios automatically. Review lessons and tests when changing a contract. Direct edits to an individual project remain possible; synchronize its editor payload yourself or use the shared rebuild workflow.

## Tests

`node --test tests/rules.test.mjs` runs actual engine feature and algorithm tests without mocking a DOM. `node tests/check-source.mjs` checks source/package consistency. Serve the folder, open `tests/browser.html`, and select Run all 50 games for real Canvas rendering and browser-controller checks. Each game folder also has `test.html`.

Tests are scoped acceptance examples, not proof of all possible play strategies. See TESTING.md for verified coverage and known limitations.

## Saving and source

Save experiment stores source and notes in local IndexedDB, not unfinished game positions. Export a versioned JSON backup before changing devices or clearing browser data. Download working HTML contains current edits. Finished-folder ZIPs contain the reference, starter and tests.

Suggested repository: **advanced-canvas-arcade**. Intended address after you create it: https://github.com/lsvekis/advanced-canvas-arcade. Account upload steps: [GITHUB-SETUP.md](GITHUB-SETUP.md). Website after upload: https://discoveryvip.com/advanced-canvas-arcade/.

## Limits

The fixed-step arcade models, collision approximations and AI are intentionally explainable. Dash needs swept collision for thin walls, moving platforms need rider carry, orbit integration can drift, and bowling needs pin-to-pin dynamics for greater realism. Lessons name these extensions. Canvas is not a semantic DOM scene graph; controls, instructions, state inspection and pause help, but full accessibility conformance is not claimed.

The workshop uses opaque-origin previews and blocks external requests. Exports are ordinary user-run source. A learner's infinite loop can still hang a tab. No website upload or GitHub publication is performed by this archive. No license is chosen automatically; add LICENSE according to your intended reuse terms.
