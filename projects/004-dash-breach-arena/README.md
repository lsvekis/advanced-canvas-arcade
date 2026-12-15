# 004 · Dash breach arena

Combine a burst move, a short invulnerability window and an energy cost.

## Play

Special dashes along your facing direction. Move and aim to breach enemy positions, then clear three stages.

Timed games start paused. Start simulation runs real animation; Pause freezes it. Practice stage selects any of the three authored starting states for learning. Next stage becomes available after clearing a stage. Restart stage resets the currently selected stage. Focus the canvas for keyboard controls or use visible buttons. Arena taps aim; strategy taps select a cell.

## Learn

A burst ability changes movement state and consumes a resource; it must still respect stage boundaries and enemy damage rules.

Discover → Predict → Understand → Experiment → Build → Test → Explain → Reflect → Extend.

Read CONFIG, then locate the family and mode branches in makeArcade. The project embeds a shared five-family engine to keep editor execution and downloads self-contained. Only the selected family runs. The repository also includes assets/engine.js as the reusable engine source.

Edit one rule and run a successful and unsuccessful scenario. The starter contains an explicitly named reference function and an active incomplete contract; your job is to implement the active makeArcade. It will fail acceptance checks until completed. In a separate folder copy, replace app.js with starter.js to use that exercise.

## Test

Open test.html. It runs actual feature assertions, rendering and resets against app.js. Tests do not inject fabricated game states. These scenarios are scoped checks, not proof of every level or play strategy. Add an independent edge case and a keyboard/focus check.

## Extend

Sweep the dash against walls so it cannot cross a thin obstacle.

## Common mistake / model limit

Instant dashes need swept collision; the teaching version clamps bounds but can cross thin walls.

## Files

index.html, style.css and app.js: finished standalone game. starter.js: build scaffold with an inactive reference study aid. tests.js and test.html: browser assertions. No dependencies or API keys. Serve over localhost for the full academy, or open this individual index.html directly.
