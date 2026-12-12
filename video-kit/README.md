# EduPlay Naija video kit

`eduplay-naija-launch/` is an OpenMontage project: copy it into `OpenMontage/projects/` and follow `eduplay-naija-launch/README.md`.

`tools/` holds the scripts that made the footage, so you can re-record after changing the app. Serve the app first (`python3 -m http.server 8765` in the repo root) and have Playwright and ffmpeg installed.

- `node tools/record.cjs <outDir> mobile|desktop [clip names…]` records the screen clips and stills.
- `node tools/sfx.cjs <outDir>` renders the app's sound effects to WAV.
- `node tools/graphics.cjs <outDir> [names…]` renders the logo, cards, phone frame and overlays (it needs internet for the Nunito font).
