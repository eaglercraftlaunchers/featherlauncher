"""Lets a hosted Eaglercraft client join a server straight away.

Adds a few lines to clients/<version>/index.html, right after its window.eaglercraftXOpts settings,
that copy ?joinServer=wss://... from the page address into eaglercraftXOpts.joinServer. The game
reads that option when it starts and connects to the server. The Servers page uses it through play.html.

Run it after adding a new version to clients/ (it skips files it has already changed):
    python3 scripts/add-join-support.py
"""
import pathlib, sys

MARK = b"/*feather-join*/"
SNIPPET = (b'\n\t\t// Feather Launcher: ?joinServer=wss://... in the address joins that server when the game starts.\n'
           b'\t\t' + MARK + b' (function () { try { var j = new URLSearchParams(location.search).get("joinServer");'
           b' if (j && /^wss?:\\/\\//i.test(j)) window.eaglercraftXOpts.joinServer = j; } catch (e) {} })();\n')
START = b"window.eaglercraftXOpts = {"

root = pathlib.Path(__file__).resolve().parent.parent / "clients"
for page in sorted(root.glob("*/index.html")):
    data = page.read_bytes()
    if MARK in data:
        print(f"{page.parent.name}: already done")
        continue
    i = data.find(START)
    if i < 0:
        print(f"{page.parent.name}: no eaglercraftXOpts found, skipped", file=sys.stderr)
        continue
    end = data.find(b"};", i)
    if end < 0:
        print(f"{page.parent.name}: couldn't find the end of eaglercraftXOpts, skipped", file=sys.stderr)
        continue
    end += 2
    page.write_bytes(data[:end] + SNIPPET + data[end:])
    print(f"{page.parent.name}: added")
