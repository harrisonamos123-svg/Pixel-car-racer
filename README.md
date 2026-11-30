# NEON//QUARTER — Pixel Drag Racing

A zero-build Phaser 3 drag racer for GitHub Pages. Phaser 3.80.1 is loaded from jsDelivr; the game uses plain scripts and localStorage.

## Run
Open `index.html` or enable GitHub Pages from the repository's `main` branch and `/ (root)`.

## Garage
- 26 cars across D / C / B / A / X dealership classes.
- First five Class D cars are available at the start; purchase the rest with race winnings.
- Sandbox toggle unlocks the complete roster for testing.
- Parts Store includes engine swaps, forced induction, intake/exhaust, NOS, tires, clutch/transmission, suspension, and weight reduction.
- Visual shop includes paint, rims, wings, splitters, intercooler and hood-exit pipes.
- Dyno / Tune lets you adjust per-gear ratios, final drive, launch RPM and boost pressure, and plots estimated WHP / torque curves.
- Cars, ownership, upgrades, equipped parts, paint and tune settings save automatically in localStorage.

## Race controls
- Hold **Clutch** and **Gas** to stage/rev; release clutch on green.
- **W / Up Arrow** = throttle; **S** = shift down; **Right Arrow** = shift up; **Space** = clutch.
- On-screen touch controls include Clutch, Shift Down, Shift Up, NOS and Gas.
- NOS provides a short power burst; launch before green and receive a false-start DQ.

## Source layout
- `src/cars.js` — 26-car data and procedural offscreen-canvas pixel sprites
- `src/parts.js` — parts, engine swaps and visual catalog
- `src/audio.js` — synthesized Web Audio engine and effects
- `src/scenes/GarageScene.js` — dealership, parts store, visual shop, dyno and tuning
- `src/scenes/RaceScene.js` — staging, race simulation, HUD, NOS and results
- `src/main.js` — Phaser bootstrap

No bundler, npm install, or local asset downloads are required. The dyno curve is a game estimate rather than a physical engine simulation; browser playtesting is recommended before publishing.
