"""Writes js/client-sizes.js after adding or replacing a client in clients/:
    python3 scripts/update-sizes.py

- CLIENT_SIZES: bytes of each hosted game page, for the loading screen's progress bar.
- CLIENT_FILES: for clients made of several files (a folder with more than index.html), the list of
  files, so "Download offline" can zip them up in the browser. Single-file clients download as-is.
"""
import json, pathlib, re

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
(root / "js" / "client-sizes.js").write_text(
    "/* Made by scripts/update-sizes.py. Sizes are for the loading screen; file lists are for zipping multi-file clients. */\n"
    "window.CLIENT_SIZES = " + json.dumps(sizes, indent=1) + ";\n"
    "window.CLIENT_FILES = " + json.dumps(files, indent=1) + ";\n")
print(len(sizes), "clients,", len(files), "multi-file")
