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

# Older versions played from the Beacon Launcher repo (window.BEACON in js/clients.js): folder -> size of its index.html
BEACON = MODPACKS[:-len("modpacks/")]
for _name, _size in {"26.1.2-wasm": 12980148, "1.19.4-wasm": 72011474, "1.19.4": 48245667, "1.16.5-wasm": 12608848, "1.16.5": 39965922, "1.15.2-wasm": 41015338, "1.15.2": 38698816, "1.14.4-wasm": 36009903, "1.14.4": 25951190, "1.13.2-wasm": 46508648, "1.13.2": 38698816, "1.9.4-wasm": 14065588, "1.9.4": 17838920, "1.7.10-wasm": 10428671, "1.7.10": 6920446, "1.6.4-offline": 30058601, "1.4.7-wasm": 33863640, "1.4.7": 32665549, "1.3.2-wasm": 20283622, "1.2.5-wasm": 20482614, "1.2.5-offline": 8643625, "1.2.3-wasm": 20458475, "1.2.3": 19050928, "1.1": 3631919, "1.0-wasm-offline": 23719306, "1.0-offline": 27428673, "b1.9-wasm": 20318133, "b1.9": 18839312, "b1.8.1-wasm": 18588430, "b1.8.1": 17543900, "b1.6.4": 19159510, "b1.5": 16152751, "b1.1-offline": 24413936, "b1.0.2": 1766837, "a1.0.16_02-wasm": 17489854, "a1.0.6_03": 29669652, "a1.0.4": 677034, "a1.0.1_01": 674923, "indev-20100214-wasm": 18216922, "indev-20100214": 17537056, "indev-20100219-wasm": 18168465, "indev-20100223-wasm": 18225430, "c0.30-offline": 3749490, "c0.0.25a_05-wasm": 8614539, "c0.0.24a_03-wasm": 8608637, "c0.0.23a_01-wasm": 8586540, "c0.0.22a_05-wasm": 8568235, "c0.0.21a-wasm": 918216, "c0.0.20a_02-wasm": 917329, "c0.0.19a_06-wasm": 907402, "c0.0.18a_02-wasm": 896898, "c0.0.17a-wasm": 892136, "c0.0.16a_02-wasm": 887474, "c0.0.15a-wasm": 883246, "c0.0.14a_08-wasm": 863767, "c0.0.13a_03-wasm": 834863, "c0.0.12a_03-wasm": 824423, "c0.0.11a-wasm": 813235, "rd-161348-wasm": 808127, "rd-160052-wasm": 804175, "rd-132328-wasm-offline": 949671, "rd-132328-offline": 996069, "rd-132211-wasm-offline": 942631, "rd-132211-offline": 985805, "rd-131655-wasm": 787879, "a1.2.6-wasm": 18737588, "a1.2.6-offline": 8643625}.items():
    REMOTE[BEACON + _name + "/index.html"] = {"size": _size}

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
