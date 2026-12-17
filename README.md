# Duo Space

A lightweight browser 3D hangout for exactly two players (Three.js, no build step).
Run with the VS Code "Live Server" extension.

## Folders
- `style/` CSS
- `script/main.js` connects modules and runs the loop
- `script/core/` camera and shared systems
- `script/player/` character and input
- `script/world/` environment and materials
- `script/data/` settings and content lists
- `asset/` game-ready files: character, environment, prop, audio
- `raw/` editable sources: blender, mixamo (never published)

## Rules
- Folder names: lowercase, singular. Script files: camelCase.
- One file, one job. Consider splitting near 200 lines.
- Numbers go in `script/data/`, not inside logic.
- No real-time lights or shadow maps. Reuse geometry and materials.

- `script/interaction/` request, permission, play
- `script/ui/` buttons and popups

## New interaction
Add one entry in `script/data/interactions.js`; a new pose also goes in `player.js`.

## Planned (not built yet)
- `script/network/`
- `.glb` loader and `script/data/animations.js`