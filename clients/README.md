# Game files go here

Put each client in its own folder, then point that build's `local` field in `js/clients.js` at its HTML file.

| Build | Suggested folder | `local` value |
|---|---|---|
| 26.3 | `clients/26.3/` | `clients/26.3/index.html` (added) |
| 26.2 | `clients/26.2/` | `clients/26.2/index.html` (added) |
| 1.12.2 WASM | `clients/1.12.2-wasm/` | `clients/1.12.2-wasm/index.html` (added) |
| 1.12.2 JS | `clients/1.12.2-js/` | `clients/1.12.2-js/index.html` (added) |
| 1.8.8 WASM | `clients/1.8.8-wasm/` | `clients/1.8.8-wasm/index.html` (added) |
| 1.8.8 JS | `clients/1.8.8-js/` | `clients/1.8.8-js/index.html` (added) |
| 1.5.2 | `clients/1.5.2/` | `clients/1.5.2/index.html` (added) |
| Beta 1.7.3 | `clients/b1.7.3/` | `clients/b1.7.3/index.html` (added) |
| Beta 1.3 | `clients/b1.3/` | `clients/b1.3/index.html` (added) |
| Indev | `clients/indev/` | `clients/indev/index.html` (added) |

Once `local` is set, every Play button for that build opens `play.html` and runs the game inside the launcher.
Builds with an empty `local` keep linking to eaglercraft.com.

Auto-join: after adding a version here, run `python3 scripts/add-join-support.py` once. It lets the Servers page's Join button connect the game to the chosen server automatically.
