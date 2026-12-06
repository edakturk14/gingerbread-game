# Gingerbread Nights

A tiny indoor Christmas action-platformer. Take a candy-cane staff through the stained-glass Frosting Arcade and the Candy Workshop, then wake up the tree in Evergreen Hall.

## Play

From this folder, run:

```sh
node server.mjs
```

Open [localhost:5173](http://localhost:5173/). Requires Node.js 18+ and a browser with WebGL2. No dependencies to install. If the port is already in use, run `PORT=5174 node server.mjs` and open that port.

| Action | Keys |
| --- | --- |
| Start or replay | Enter or Space |
| Move | Left/Right or A/D |
| Jump | Space, W or Up |
| Candy-cane staff | J or X |
| Throw gumdrops | K or C |
| Mute | M |

Press Enter or Space to start in the hall already on screen. Jump the floor gaps, clear the two guards at each door, and watch the steam vents. Move against a conveyor when needed. Jump the Nutcracker's charge, then hit it during its recovery. Peppermints are optional; you keep the ones you've picked up if you lose a life. Checkpoints bring you back inside the current area. The full route takes about two minutes on a practiced run.

## Demo and checks

- [Watch the v3 trailer](trailer-reference-v3.mp4) or [open the short GIF preview](trailer-preview-reference-v3.gif).
- [Watch the demo](http://localhost:5173/?demo=1). It takes a shorter route through the same levels and drives the real movement, attacks, physics and boss fight.
- [Watch the 29-second showcase](http://localhost:5173/?showcase=1). It opens near the Arcade exit, runs through Workshop and a longer Hall approach, then fights the Nutcracker in front of the tree. It uses the same game rules and also supports replay.
- Run `node --test game.test.mjs` for movement, combat, checkpoints, full-route and deterministic demo tests.
- Capture either route by adding `&capture=1`. The page exposes `window.__pixelcore` for the [Pixelcore recorder](https://github.com/xikhar/pixelcore): one `step(1)` per frame at 60 fps, including the HUD and greeting. A 4× integer upscale takes the 180×180 source to 720×720. The 29-second showcase holds the greeting for 6.45 seconds; the 55-second demo holds it for about 3 seconds.

If the development copy of Pixelcore is installed and Node.js 22+, Chrome and FFmpeg are available, record it with:

```sh
node .claude/skills/pixelcore/scripts/record.mjs \
  'http://127.0.0.1:5173/?showcase=1&capture=1' \
  --hook __pixelcore --mode step --hold --hud --fps 60 --seconds 29 --upscale 4 \
  --out gingerbread-nights-reference-match.mp4
```

The game uses plain JavaScript and procedural art rendered by the bundled [Pixelcore 0.2.0](https://github.com/xikhar/pixelcore) WebGL2 engine. The engine's MIT license is included in `engine/LICENSE`. The source archive does not include the trailer or the skill's development tools.
