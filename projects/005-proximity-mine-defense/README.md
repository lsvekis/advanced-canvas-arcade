# 005 · Proximity mine defense

Create delayed arming and proximity-triggered area damage.

## Play

Place a mine with Special, then lure a chaser near it. Fire at remaining enemies and finish all three stages.

Timed games start paused. Start simulation runs real animation; Pause freezes it. Practice stage selects any of the three authored starting states for learning. Next stage becomes available after clearing a stage. Restart stage resets the currently selected stage. Focus the canvas for keyboard controls or use visible buttons. Arena taps aim; strategy taps select a cell.

## Learn

Mines have a separate arming timer and detonate only when an enemy enters their radius. Explosion damage can affect several targets.

Discover → Predict → Understand → Experiment → Build → Test → Explain → Reflect → Extend.

Read CONFIG, then locate the family and mode branches in makeArcade. The project embeds a shared five-family engine to keep editor execution and downloads self-contained. Only the selected family runs. The repository also includes assets/engine.js as the reusable engine source.

Edit one rule and run a successful and unsuccessful scenario. The starter contains an explicitly named reference function and an active incomplete contract; your job is to implement the active makeArcade. It will fail acceptance checks until completed. In a separate folder copy, replace app.js with starter.js to use that exercise.

## Test

Open test.html. It runs actual feature assertions, rendering and resets against app.js. Tests do not inject fabricated game states. These scenarios are scoped checks, not proof of every level or play strategy. Add an independent edge case and a keyboard/focus check.

## Extend

Add a warning ring and line-of-sight checks for blast damage.

## Common mistake / model limit

Area damage should be applied once per detonation, not once per rendering frame.

## Files

index.html, style.css and app.js: finished standalone game. starter.js: build scaffold with an inactive reference study aid. tests.js and test.html: browser assertions. No dependencies or API keys. Serve over localhost for the full academy, or open this individual index.html directly.
