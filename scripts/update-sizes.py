"""Writes js/client-sizes.js after adding or replacing a client in clients/:
    python3 scripts/update-sizes.py

- CLIENT_SIZES: bytes of each hosted game page, for the loading screen's progress bar.
- CLIENT_JOIN: the pages that read ?joinServer= (they have the /*feather-join*/ snippet), for the Servers page's Join.
- CLIENT_FILES: for clients made of several files (a folder with more than index.html), the list of
  files, so "Download offline" can zip them up in the browser. Single-file clients download as-is.
"""
import json, pathlib, re

# Clients hosted on the second site (eaglercraftlaunchers/featherlauncher-clientextras), which this script
# can't see. Size of each index.html (plus its asset parts, which the loading screen downloads too), plus the parts its game assets are split into (offline.js joins them back
# into one HTML file). Update these when a client there changes.
EXTRAS = "https://eaglercraftlaunchers.github.io/featherlauncher-clientextras/"
REMOTE = {
    EXTRAS + "1.20.6-wasm/index.html": {"join": True, "size": 55586111},
    EXTRAS + "enhanced-1.14.4-wasm/index.html": {"join": True, "size": 91156584},
    EXTRAS + "modpack-1.14.4-wasm/index.html": {"join": True, "size": 19922 + 146956719, "epw": ["assets.epw.0", "assets.epw.1"]},
    EXTRAS + "festivecraft-1.8.8-wasm/index.html": {"join": True, "size": 15070455 + 114327204, "epw": ["assets.epw.0", "assets.epw.1"]},
    EXTRAS + "chromium-26.2/Chromium%20Launcher.html": {"size": 2394677, "files": {"zip": [
        "Chromium Launcher.html",
        {"name": "Chromium-Client-vanilla.html", "parts": [f"Chromium-Client-vanilla.html.{k}" for k in range(5)]},
        {"name": "Chromium-Client-shaders.html", "parts": [f"Chromium-Client-shaders.html.{k}" for k in range(4)]},
        "chromium-packs.js", "presets-info.js", "READ ME.txt"]}},
    EXTRAS + "chromium-26.2/Chromium-Client-vanilla.html": {"join": True, "size": 2515, "files": {"parts": [f"Chromium-Client-vanilla.html.{k}" for k in range(5)]}},
    EXTRAS + "chromium-26.2/Chromium-Client-shaders.html": {"join": True, "size": 2481, "files": {"parts": [f"Chromium-Client-shaders.html.{k}" for k in range(4)]}},
}

# Eaglercraft Official Modpacks, played from the Beacon Launcher repo on GitHub (window.MODPACKS in js/clients.js).
MODPACKS = "https://raw.githubusercontent.com/BeaconLauncher/BeaconLauncher.github.io/b6ee4b09a233fa46d6ea21c7f105f6c0fbc60893/mc/modpacks/"
for _name, _size in {
    "ultimate-wasm": 61200294, "ultimate": 77243682, "explore-wasm": 54620230, "explore": 66981178,
    "tech-wasm": 37343222, "tech": 47049290, "magic-wasm": 39667510, "magic": 48280566,
    "skyfactory-wasm": 34832446, "skyfactory": 43096678, "lite-wasm": 33846994, "lite": 41595062,
    "vanilla-wasm": 12347366, "vanilla": 14850470}.items():
    REMOTE[MODPACKS + _name + "/index.html"] = {"size": _size}

root = pathlib.Path(__file__).resolve().parent.parent
clients = (root / "js" / "clients.js").read_text()
sizes, files, join = {}, {}, []
for local in sorted(set(re.findall(r'local:"(clients/[^"]+)"', clients))):
    f = root / local
    if not f.is_file():
        continue
    sizes[local] = f.stat().st_size
    if b"/*feather-join*/" in f.read_bytes():
        join.append(local)
    others = sorted(p.relative_to(f.parent).as_posix() for p in f.parent.rglob("*") if p.is_file() and p.name != "README.md")
    if others != [f.name]:
        files[local] = others
for local, r in REMOTE.items():
    sizes[local] = r["size"]
    if r.get("join"):
        join.append(local)
    if "epw" in r:
        files[local] = {"epw": r["epw"]}
    if "files" in r:
        files[local] = r["files"]
(root / "js" / "client-sizes.js").write_text(
    "/* Made by scripts/update-sizes.py. Sizes are for the loading screen; file lists are for offline downloads; CLIENT_JOIN lists pages that can join a server. */\n"
    "window.CLIENT_SIZES = " + json.dumps(sizes, indent=1) + ";\n"
    "window.CLIENT_FILES = " + json.dumps(files, indent=1) + ";\n"
    "window.CLIENT_JOIN = " + json.dumps(sorted(join), indent=1) + ";\n")
print(len(sizes), "clients,", len(files), "multi-file")
