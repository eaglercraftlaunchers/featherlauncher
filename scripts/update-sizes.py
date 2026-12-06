"""Writes js/client-sizes.js after adding or replacing a client in clients/:
    python3 scripts/update-sizes.py

- CLIENT_SIZES: bytes of each hosted game page, for the loading screen's progress bar.
- CLIENT_FILES: for clients made of several files (a folder with more than index.html), the list of
  files, so "Download offline" can zip them up in the browser. Single-file clients download as-is.
"""
import json, pathlib, re

# Clients hosted on the second site (eaglercraftlaunchers/featherlauncher-clientextras), which this script
# can't see. Size of each index.html (plus its asset parts, which the loading screen downloads too), plus the parts its game assets are split into (offline.js joins them back
# into one HTML file). Update these when a client there changes.
EXTRAS = "https://eaglercraftlaunchers.github.io/featherlauncher-clientextras/"
REMOTE = {
    EXTRAS + "enhanced-1.14.4-wasm/index.html": {"size": 91156584},
    EXTRAS + "modpack-1.14.4-wasm/index.html": {"size": 19922 + 146956719, "epw": ["assets.epw.0", "assets.epw.1"]},
    EXTRAS + "festivecraft-1.8.8-wasm/index.html": {"size": 15070455 + 114327204, "epw": ["assets.epw.0", "assets.epw.1"]},
    EXTRAS + "chromium-26.2/Chromium%20Launcher.html": {"size": 2394677, "files": {"zip": [
        "Chromium Launcher.html",
        {"name": "Chromium-Client-vanilla.html", "parts": [f"Chromium-Client-vanilla.html.{k}" for k in range(5)]},
        {"name": "Chromium-Client-shaders.html", "parts": [f"Chromium-Client-shaders.html.{k}" for k in range(4)]},
        "chromium-packs.js", "presets-info.js", "READ ME.txt"]}},
    EXTRAS + "chromium-26.2/Chromium-Client-vanilla.html": {"size": 2515, "files": {"parts": [f"Chromium-Client-vanilla.html.{k}" for k in range(5)]}},
    EXTRAS + "chromium-26.2/Chromium-Client-shaders.html": {"size": 2481, "files": {"parts": [f"Chromium-Client-shaders.html.{k}" for k in range(4)]}},
}

root = pathlib.Path(__file__).resolve().parent.parent
clients = (root / "js" / "clients.js").read_text()
sizes, files = {}, {}
for local in sorted(set(re.findall(r'local:"(clients/[^"]+)"', clients))):
    f = root / local
    if not f.is_file():
        continue
    sizes[local] = f.stat().st_size
    others = sorted(p.relative_to(f.parent).as_posix() for p in f.parent.rglob("*") if p.is_file() and p.name != "README.md")
    if others != [f.name]:
        files[local] = others
for local, r in REMOTE.items():
    sizes[local] = r["size"]
    if "epw" in r:
        files[local] = {"epw": r["epw"]}
    if "files" in r:
        files[local] = r["files"]
(root / "js" / "client-sizes.js").write_text(
    "/* Made by scripts/update-sizes.py. Sizes are for the loading screen; file lists are for zipping multi-file clients. */\n"
    "window.CLIENT_SIZES = " + json.dumps(sizes, indent=1) + ";\n"
    "window.CLIENT_FILES = " + json.dumps(files, indent=1) + ";\n")
print(len(sizes), "clients,", len(files), "multi-file")
