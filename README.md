# NEON//QUARTER — Pixel Drag Racing

A zero-build, touch-friendly Phaser 3.80.1 quarter-mile drag racer designed for GitHub Pages. No npm install, bundler, or local asset downloads are required.

## Run

Enable GitHub Pages from the main branch and repository root, then open the published URL. The page loads Phaser first (with a sequential CDN fallback), then loads the game scripts in dependency order. Progress is saved to browser localStorage.

## Dealership

- 28 cars across ASIA, EUROPE, and NORTH AMERICA.
- Starter garage: Mazda Miata NA, Honda Civic EG6, Subaru WRX STI, Volkswagen Golf R, and Ford Focus RS.
- The Sandbox toggle unlocks every car for testing.
- Each listing includes price, horsepower, weight, drivetrain, redline, and gear count.

## Parts and tuning

- Engine swaps: stock, 2JZ-GTE, RB26, LSX, Coyote, F136 V8, 4-rotor rotary, and W16.
- Forced induction, intake/intercooler/exhaust, four NOS kits, tires, clutch, dogbox, suspension, weight reduction, rims, splitter, and rear wing.
- Paint swatches, individual gear ratios, final drive, launch RPM, boost target, and a live estimated dyno graph.
- Equipment and tune settings are saved per car.

## Racing

- Responsive Phaser RESIZE layout for portrait and landscape screens.
- 402-metre strip, rival progress marker, tachometer, shift lights, speed, boost, NOS charge, and touch controls for clutch, shifting, NOS, and throttle.
- Hold the clutch, select first gear, stage the launch, then release on green. Manual upshifts and downshifts control the run.
- Web Audio engine pitch, shift pops, turbo chirp, nitrous backfire, and tire screech; audio starts after a user gesture.

## Source layout

- src/cars.js — continent roster and procedural 160×56 pixel car sprites
- src/parts.js — upgrade catalogue and performance/visual modifiers
- src/audio.js — synthesized engine and race effects
- src/scenes/GarageScene.js — dealership, parts shop, customization, dyno and tuning
- src/scenes/RaceScene.js — responsive drag strip, race HUD, controls and simulation
- src/main.js — Phaser bootstrap

The dyno graph and race calculations are game estimates, not a physical engine simulation. Browser testing on actual phones remains recommended before treating the game as fully production-verified.


## Latest mobile race update

- Compact race HUD (68 px header panel) with an always-visible Garage return control.
- Multi-touch GAS / clutch / NOS / shift controls with pointer-up, pointer-up-outside, pointer-cancel and lost-capture cleanup.
- Clutch is optional for normal launches; holding GAS through the tree launches automatically in first gear. Clutch + GAS in staging acts as line-lock burnout and heats the tires.
- 1/4-mile (402 m) and 1/2-mile (804 m) quick-race distance selection.
- Per-gear speed limits make manual upshifts meaningful; rival launch and progress are simulated alongside the player.
- Personal best quarter-mile and half-mile ETs and top speed are saved locally.
- Distinct inline/rotary/V8/exotic Web Audio engine families and a persistent sound toggle.

Tournament elimination, Wangan traffic cruising, crate rewards, and the full livery catalogue are not yet implemented.
