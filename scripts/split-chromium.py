"""Updates a Chromium Client game page on the second site (eaglercraftlaunchers/featherlauncher-clientextras).

Takes the single-file page from chromiumclient.com and writes, in chromium-26.2/:
  Chromium-Client-<engine>.html      the small page that downloads and joins the pieces (its PARTS and TOTAL are updated)
  Chromium-Client-<engine>.html.0    the start of the page, with a <base> placeholder
  Chromium-Client-<engine>-<tag>-0.bin, -1.bin...   the rest, with join support added, gzipped and cut up

Use a new <tag> for every update (the build date): saved copies of the old pieces are then never mixed with new ones.
Delete the old pieces, add them to dropOld() in sw.js, and update REMOTE in scripts/update-sizes.py.

    python3 scripts/split-chromium.py Chromium-Client-vanilla.html ../featherlauncher-clientextras/chromium-26.2 vanilla 20261109
"""
import gzip, json, pathlib, re, sys

CHUNK = 72_000_000
HEAD = b'<!DOCTYPE html>\n<html style="width:100%;height:100%;background-color:black;">\n<head>'
BASE = b'\n<base href="" data-feather-base>'
OPTS_END = b"meshWorkerCount: chooseMeshWorkerCount()\n\t\t};\n"
JOIN = (b"\t\t// Feather Launcher: ?joinServer=wss://... in the address joins that server when the game starts.\n"
        b'\t\t/*feather-join*/ (function () { try { var j = new URLSearchParams(window.__featherSearch || location.search).get("joinServer");'
        b" if (j && /^wss?:\\/\\//i.test(j)) window.eaglercraftXOpts.joinServer = j; } catch (e) {} })();\n\n")

def main():
    src, folder, engine, tag = sys.argv[1], pathlib.Path(sys.argv[2]), sys.argv[3], sys.argv[4]
    page = pathlib.Path(src).read_bytes()
    if not page.startswith(HEAD) or page.count(OPTS_END) != 1:
        sys.exit("This page isn't laid out like the earlier Chromium builds: check HEAD and OPTS_END in this script")
    rest = page[len(HEAD):].replace(OPTS_END, OPTS_END + JOIN)
    packed = gzip.compress(rest, compresslevel=9, mtime=0)
    name = f"Chromium-Client-{engine}"
    head = HEAD + BASE
    (folder / f"{name}.html.0").write_bytes(head)
    parts = [f"{name}.html.0"]
    for n, i in enumerate(range(0, len(packed), CHUNK)):
        parts.append(f"{name}-{tag}-{n}.bin")
        (folder / parts[-1]).write_bytes(packed[i:i + CHUNK])
    loader = folder / f"{name}.html"
    text, n = re.subn(r"var PARTS = \[.*?\], TOTAL = \d+;",
                      f"var PARTS = {json.dumps(parts)}, TOTAL = {len(head) + len(packed)};", loader.read_text(encoding="utf-8"))
    if n != 1:
        sys.exit(f"Couldn't find PARTS in {loader}")
    loader.write_text(text, encoding="utf-8")
    print(f"{name}: {len(parts) - 1} parts, {len(packed) / 1048576:.0f} MB, {name}.html is {loader.stat().st_size} bytes")

if __name__ == "__main__":
    main()
