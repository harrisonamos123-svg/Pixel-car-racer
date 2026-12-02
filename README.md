# Pixel Street Garage — BUILD v5.0

A zero-build Phaser 3 drag racer for GitHub Pages. Open the Pages URL directly; Phaser is loaded from CDN and game artwork is generated as standalone RGBA PNGs by Pillow.

## BUILD v5.0
- Replaced the previous interface and scene wiring with a clean single-entry Phaser 3 game.
- Original Pillow-generated pixel-art sprites: 23 distinct 256×96 transparent car bodies, alloy wheels, workshop garage, night drag strip, Christmas tree and dual-dial dashboard.
- Mobile-first garage, continent dealership, parts shop, paint selection, dyno screen and 402m race.
- Twin live analog gauges, gear readout, shift LEDs, boost/temperature readouts, CLUTCH/BRAKE, SHIFT −, NOS, SHIFT + and hold-to-accelerate GAS.
- Responsive Phaser RESIZE layout; portrait and landscape are supported.
- Cash, ownership, sandbox mode and selected car persist in localStorage.

## Generate art
\`python -m pip install pillow\`
\`python scripts/generate-artwork.py\`

## Run
Serve the repository root (or enable GitHub Pages on main). No build or bundler is required.

## Browser QA
GitHub Actions generates and validates all RGBA PNGs, checks JavaScript syntax, and runs headless Chromium on portrait and landscape viewports. The test measures speed after holding SHIFT + and GAS for 3 seconds.
