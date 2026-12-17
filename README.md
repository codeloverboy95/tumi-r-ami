# Duo Space

A lightweight browser 3D hangout for exactly two players (Three.js + PeerJS, no build step, no server).

## Run it
1. Open the folder in VS Code and install the **Live Server** extension.
2. Right click `index.html` and choose **Open with Live Server**.
3. Pick a character, type a room code, press Enter.

## Test multiplayer
- **Same computer:** open the Live Server link in two browser tabs, use the same room code, pick different characters.
- **Phone + computer on the same Wi-Fi:** on the phone open `http://COMPUTER-IP:5500` (Live Server port).
- **Anywhere:** publish to GitHub Pages (below) and share the link. Adding `?room=yourcode` to the link fills the code in.
- The room code is the shared secret. Use a long one (for example `tumirami2847`). Only two players fit in a room.

## Controls
| Action | Computer | Phone |
| --- | --- | --- |
| Move | W A S D or arrow keys | joystick (bottom left) |
| Look around | drag with mouse | drag with a finger |
| Gestures list | E, or the 🙌 button | 🙌 button |
| Close the list | Esc, or click outside | tap outside |
| Permission | click the heart (top left) | tap the heart |

The heart in the top left is your permission switch:
- filled heart = requests from your partner start right away
- outline heart = you are asked Accept / Decline each time
- at the deepest bond level the heart fills by itself, and you can switch it off again

Test shortcuts (only when `debug: true` in `data/settings.js`): **B** = bond +20, **R** = reset bond.

## Publish for free (GitHub Pages)
1. In `data/settings.js` set `debug: false`.
2. Push the project to a GitHub repository.
3. GitHub: Settings, then Pages, then Deploy from a branch, branch `main`, folder `/ (root)`.
4. After a minute the site is live at `https://YOURNAME.github.io/REPO/`.

## Folders
- `data/` all numbers and lists you edit: `settings.js`, `interactions.js`, `bond.js`, `characters.js`
- `script/main.js` connects the modules and runs the loop
- `script/core/` camera, saving, debug keys
- `script/player/` character and input
- `script/interaction/` bond and the request / permission / play logic
- `script/network/` `net.js` (connection) and `session.js` (what is shared)
- `script/ui/` start screen, buttons, bond pill, range rings, joystick
- `script/world/` island and materials
- `style/` CSS
- `asset/` game-ready files (planned): character, environment, prop, audio
- `raw/` editable sources (planned): blender, mixamo (never published, put it in `.gitignore`)

## How to change things
- **New gesture:** add one line in `data/interactions.js`. Choose its `group` (tab), `range`, `bond` points, `duration`. A new `pose` name also needs a few lines in `player.js` (`setPose`).
- **New tab:** add a line in `GROUPS` in `data/interactions.js`, then use its `id` as `group` on gestures.
- **Bond levels and names:** `data/bond.js`. Speed of passive growth: `bondPerSecond` in `data/settings.js`.
- **Characters / colors:** `data/characters.js`.
- **Range ring colors, ripple speed, hearts:** the constants at the top of `script/ui/rangeRings.js`.
- **Battery / heat:** lower `maxPixelRatio` and `maxFps` in `data/settings.js`.

## How multiplayer works
- PeerJS (free public signaling server) introduces the two devices, then they talk directly (WebRTC).
- The first person to use a room code becomes the host, the second joins, a third gets "Room is full".
- Shared: positions (15 times per second), gesture requests and answers, bond (both keep the higher value).
- Not shared: your settings, your permission heart. Each person decides for themselves.
- Some networks block direct connections (PeerJS stopped its free TURN service). If two devices cannot connect, add a TURN server to `iceServers` in `data/settings.js`.

## Rules
- Folder names: lowercase, singular. Script files: camelCase.
- One file, one job. Consider splitting near 200 lines.
- Numbers go in `data/`, not inside logic.
- No real-time lights or shadow maps. Reuse geometry and materials.

## Planned
- `.glb` character and environment loader, `data/animations.js` for Blender clips
- Blender workflow: sources in `raw/blender/`, exported `.glb` in `asset/`