"""Writes js/client-sizes.js: the size of every hosted game page, so the loading screen can show
a real progress bar. Run it after adding or replacing a client in clients/:
    python3 scripts/update-sizes.py
"""
import json, pathlib, re

root = pathlib.Path(__file__).resolve().parent.parent
clients = (root / "js" / "clients.js").read_text()
sizes = {}
for local in sorted(set(re.findall(r'local:"(clients/[^"]+)"', clients))):
    f = root / local
    if f.is_file():
        sizes[local] = f.stat().st_size
(root / "js" / "client-sizes.js").write_text(
    "/* Made by scripts/update-sizes.py: bytes of each hosted game page, for the loading screen's progress bar. */\n"
    "window.CLIENT_SIZES = " + json.dumps(sizes, indent=1) + ";\n")
print(len(sizes), "clients")
