"""Prepares Chromium's other versions (single HTML files from chromiumclient.com) for the second and versions3 sites.

    python3 scripts/prepare-chromium-versions.py <folder with the pages> <output folder>

Then pack each prepared page with split-big-client-gz.py. What changes in the pages:
  1.8.8, 1.12.2   ?joinServer=wss://... support
  1.16.1          the same, and its own settings, profile and worlds ("_chromium_1161", see TARGETS in js/skins.js):
                  it used the same storage as the 1.8.8 clients, whose worlds and settings are in another format
  26.2 Rust, Live Mods   ?joinServer=wss://... support (these two go on the versions3 site)
  26.3            nothing
"""
import pathlib, sys

JOIN = (b"\n/* Feather Launcher: ?joinServer=wss://... in the address joins that server when the game starts. */\n"
        b'/*feather-join*/ (function () { try { var j = new URLSearchParams(location.search || location.hash.slice(1)).get("joinServer");'
        b" if (j && /^wss?:\\/\\//i.test(j)) window.eaglercraftXOpts.joinServer = j; } catch (e) {} })();\n")
LEGACY = [(b" window.eaglercraftXOpts = opts;", b" window.eaglercraftXOpts = opts;" + JOIN)]
OPTS_END = b"meshWorkerCount: chooseMeshWorkerCount()\n\t\t};\n"
NEWER = [(OPTS_END, OPTS_END + JOIN)]
PAGES = {
    "rust": NEWER, "live": NEWER,
    "oneeight": LEGACY, "oneeightwasm": LEGACY, "onetwelve": LEGACY,
    "wasm1161": [
        (b'window.eaglercraftXOpts={container:"game_frame",worldsDB:"worlds",',
         b'window.eaglercraftXOpts={container:"game_frame",worldsDB:"chromium-1161-worlds",resourcePacksDB:"chromium-1161-packs",localStorageNamespace:"_chromium_1161",'),
        (b'comment:"ayunami relay #1",primary:false}]};\n', b'comment:"ayunami relay #1",primary:false}]};' + JOIN)],
    "wasm263": [],
}
src, out = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])
out.mkdir(parents=True, exist_ok=True)
for name, edits in PAGES.items():
    if not (src / f"{name}.html").is_file():
        print(name, "not in the folder, skipped")
        continue
    page = (src / f"{name}.html").read_bytes()
    for old, new in edits:
        if page.count(old) != 1:
            sys.exit(f"{name}: expected {old[:60]!r} once, found it {page.count(old)} times")
        page = page.replace(old, new)
    (out / f"{name}.html").write_bytes(page)
    print(name, len(page))
