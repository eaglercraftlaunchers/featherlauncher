"""Builds the offline launcher: one zip with the whole launcher and every hosted game, for "Install launcher".

    python3 scripts/build-offline.py [--extras ../featherlauncher-clientextras] [--out dist/FeatherLauncher-offline.zip]

The zip holds a FeatherLauncher/ folder. Unzip it and double-click FeatherLauncher/index.html: the launcher
opens from file:// and every hosted game opens from its own file, so nothing is downloaded.

What changes in the offline copy (the website itself is not touched):
  * Clients on the second site (featherlauncher-clientextras) are copied into clients/extras/, rebuilt into
    the files they were before they were split for GitHub (see CLIENT_FILES in js/client-sizes.js), and every
    link to the second site points at clients/extras/ instead.
  * Browsers can't fetch() local JSON from file://, so data/*.json is put inside js/clients.js and a small
    fetch() wrapper hands it out.
  * "START HERE.txt" explains how to open it.
Online features (Discover, servers, Google sign-in, play counter, versions on eaglercraft.com) still need the
internet; the launcher checks location.protocol === "file:" and skips or labels them.

GitHub Actions runs this in .github/workflows/offline.yml and puts the zip on the "offline" release.
"""
import argparse, base64, json, os, re, shutil, sys, tempfile, zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EXTRAS_URL = "https://eaglercraftlaunchers.github.io/featherlauncher-clientextras/"
EXTRAS_LOCAL = "clients/extras/"
# what the site is made of; everything else in the repo (scripts, screenshots, api, ...) stays out of the zip
SITE_DIRS = ["css", "js", "fonts", "images", "data", "clients"]
SKIP_NAMES = {".DS_Store", "Thumbs.db"}
STORED = (".png", ".jpg", ".jpeg", ".gif", ".webp", ".woff", ".woff2", ".zip", ".mp3", ".ogg")

START_HERE = """FeatherLauncher offline
=======================

How to start the launcher
  1. Unzip this zip file (on Windows: right-click it, then "Extract All").
  2. Open the FeatherLauncher folder.
  3. Double-click index.html. The launcher opens in your browser.

Pick a version and press Play. Every game in this folder runs from your computer,
so you don't need the internet to play singleplayer.

Still need the internet:
  * Servers and multiplayer, Discover (mods, texture packs, servers)
  * Google sign-in and settings sync
  * Versions that open on eaglercraft.com (they say "needs internet")

Worlds are saved by your browser. Keep using the same browser to keep your worlds.
Tip: Chrome or Edge work best. WASM builds need a recent browser; try the JS build if one stays blank.

Website: https://eaglercraftlaunchers.github.io/featherlauncher
FeatherLauncher is fan-made and isn't affiliated with Mojang or Microsoft.
"""


def js_object(src, name):
    """Reads `window.NAME = {...};` from a JS file made by update-sizes.py (it's plain JSON)."""
    m = re.search(r"window\." + name + r"\s*=\s*(\{.*?\n\}|\[.*?\n\]);", src, re.S)
    return json.loads(m.group(1)) if m else {}


def read(path):
    with open(path, "rb") as f:
        return f.read()


def copy_extras(extras, stage):
    """Copies every client on the second site into clients/extras/, joined back into its original files."""
    sizes_js = open(os.path.join(ROOT, "js", "client-sizes.js"), encoding="utf-8").read()
    sizes, files = js_object(sizes_js, "CLIENT_SIZES"), js_object(sizes_js, "CLIENT_FILES")
    pages = [u for u in sizes if u.startswith(EXTRAS_URL)]
    clients_js = open(os.path.join(ROOT, "js", "clients.js"), encoding="utf-8").read()
    pages += [u for u in re.findall(r'"(' + re.escape(EXTRAS_URL) + r'[^"]+)"', clients_js) if u not in pages]
    done = set()
    for url in pages:
        rel = url[len(EXTRAS_URL):]
        folder = rel.rsplit("/", 1)[0] if "/" in rel else ""
        src_dir = os.path.join(extras, *folder.split("/")) if folder else extras
        dst_dir = os.path.join(stage, *EXTRAS_LOCAL.strip("/").split("/"), *(folder.split("/") if folder else []))
        os.makedirs(dst_dir, exist_ok=True)
        page = rel.rsplit("/", 1)[-1]
        name = _unquote(page)
        entry = files.get(url)

        def joined(parts):
            data = b"".join(read(os.path.join(src_dir, p)) for p in parts)
            # part 0 holds a <base> placeholder that only the hosted copy needs
            return re.sub(rb'\n?<base href="" data-feather-base>', b"", data, count=1)

        def put(fname, data):
            key = os.path.join(dst_dir, fname)
            if key in done: return
            done.add(key)
            with open(key, "wb") as f: f.write(data)

        if isinstance(entry, dict) and entry.get("epw"):
            # assets split into assets.epw.N: put them back inside the page as a data: URL (as the original single file was)
            html = read(os.path.join(src_dir, name)).decode("utf-8")
            mark = 'assetsURI = "assets.epw";'
            if mark not in html: sys.exit(f"{url}: can't find {mark}")
            blob = b"".join(read(os.path.join(src_dir, p)) for p in entry["epw"])
            data_url = "data:application/octet-stream;base64," + base64.b64encode(blob).decode("ascii")
            put(name, html.replace(mark, 'assetsURI = "' + data_url + '";', 1).encode("utf-8"))
        elif isinstance(entry, dict) and entry.get("parts"):
            put(name, joined(entry["parts"]))
        elif isinstance(entry, dict) and entry.get("zip"):
            for e in entry["zip"]:
                if isinstance(e, str): put(e, read(os.path.join(src_dir, e)))
                else: put(e["name"], joined(e["parts"]))
        elif isinstance(entry, list):
            for f in entry: put(f, read(os.path.join(src_dir, f)))
        else:
            put(name, read(os.path.join(src_dir, name)))
        print("  extras:", rel)


def _unquote(s):
    from urllib.parse import unquote
    return unquote(s)


def offline_data_shim(stage):
    """data/*.json inside clients.js, with a fetch() wrapper, because browsers can't fetch() files from file://."""
    data = {}
    ddir = os.path.join(stage, "data")
    for f in sorted(os.listdir(ddir)) if os.path.isdir(ddir) else []:
        if f.endswith(".json"):
            with open(os.path.join(ddir, f), encoding="utf-8") as fh:
                data["data/" + f] = json.load(fh)
    return ("\n/* Offline copy (scripts/build-offline.py): browsers can't fetch() local files from file://, so the\n"
            "   launcher's JSON data is kept here and handed out by this fetch() wrapper. */\n"
            "(function(){if(location.protocol!==\"file:\")return;var D=" + json.dumps(data, separators=(",", ":")) + ";"
            "var f=window.fetch;window.fetch=function(u,o){var k=typeof u===\"string\"?u.split(\"?\")[0].replace(/^\\.\\//,\"\"):\"\";"
            "if(Object.prototype.hasOwnProperty.call(D,k))return Promise.resolve(new Response(JSON.stringify(D[k]),{status:200,headers:{\"Content-Type\":\"application/json\"}}));"
            "return f.apply(this,arguments);};})();\n")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--extras", default=os.path.join(os.path.dirname(ROOT), "featherlauncher-clientextras"),
                    help="checkout of eaglercraftlaunchers/featherlauncher-clientextras")
    ap.add_argument("--out", default=os.path.join(ROOT, "dist", "FeatherLauncher-offline.zip"))
    ap.add_argument("--stage", help="keep the unzipped folder here (for testing) instead of a temp folder")
    ap.add_argument("--no-zip", action="store_true", help="only make the folder (use with --stage)")
    a = ap.parse_args()
    if not os.path.isdir(a.extras): sys.exit(f"clientextras checkout not found: {a.extras}")

    tmp = None
    if a.stage:
        stage_root = a.stage
        if os.path.exists(stage_root): shutil.rmtree(stage_root)
    else:
        tmp = tempfile.mkdtemp(prefix="feather-offline-")
        stage_root = tmp
    stage = os.path.join(stage_root, "FeatherLauncher")
    os.makedirs(stage)

    print("Copying the launcher")
    for f in sorted(os.listdir(ROOT)):
        if f.endswith(".html"): shutil.copy2(os.path.join(ROOT, f), stage)
    for d in SITE_DIRS:
        if os.path.isdir(os.path.join(ROOT, d)):
            shutil.copytree(os.path.join(ROOT, d), os.path.join(stage, d), ignore=shutil.ignore_patterns(*SKIP_NAMES, "README.md"))

    print("Copying the clients from the second site")
    copy_extras(a.extras, stage)

    print("Pointing links at the local copies")
    for base, _, fs in os.walk(stage):
        if os.path.relpath(base, stage).startswith("clients"): continue  # game files stay as they are
        for f in fs:
            if not f.endswith((".html", ".js")): continue
            p = os.path.join(base, f)
            s = open(p, encoding="utf-8").read()
            if EXTRAS_URL in s:
                open(p, "w", encoding="utf-8").write(s.replace(EXTRAS_URL, EXTRAS_LOCAL))
    # Chrome won't load fonts from file:// (they're fetched with CORS), so they go inside the CSS as data: URLs,
    # and the font preloads in each page are dropped
    css_p = os.path.join(stage, "css", "launcher.css")
    css = open(css_p, encoding="utf-8").read()
    css = re.sub(r"url\(\.\./fonts/([^)]+\.woff2)\)", lambda m: "url(data:font/woff2;base64," +
                 base64.b64encode(read(os.path.join(stage, "fonts", m.group(1)))).decode("ascii") + ")", css)
    open(css_p, "w", encoding="utf-8").write(css)
    for f in os.listdir(stage):
        if f.endswith(".html"):
            p = os.path.join(stage, f)
            s = open(p, encoding="utf-8").read()
            open(p, "w", encoding="utf-8").write(re.sub(r'<link rel="preload"[^>]*as="font"[^>]*>\n?', "", s))
    with open(os.path.join(stage, "js", "clients.js"), "a", encoding="utf-8") as fh:
        fh.write(offline_data_shim(stage))
    with open(os.path.join(stage, "START HERE.txt"), "w", encoding="utf-8", newline="\r\n") as fh:
        fh.write(START_HERE)

    if a.no_zip:
        print("Done:", stage); return
    print("Zipping", a.out)
    os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
    tmp_out = a.out + ".part"
    with zipfile.ZipFile(tmp_out, "w", zipfile.ZIP_DEFLATED, allowZip64=True, compresslevel=6) as z:
        # START HERE.txt first, so it's at the top of the list in zip viewers
        z.write(os.path.join(stage, "START HERE.txt"), "FeatherLauncher/START HERE.txt")
        for base, dirs, fs in os.walk(stage):
            dirs.sort()
            for f in sorted(fs):
                p = os.path.join(base, f)
                arc = os.path.relpath(p, stage_root).replace(os.sep, "/")
                if arc == "FeatherLauncher/START HERE.txt": continue
                z.write(p, arc, compress_type=zipfile.ZIP_STORED if f.lower().endswith(STORED) else zipfile.ZIP_DEFLATED)
    os.replace(tmp_out, a.out)
    print(f"Done: {a.out} ({os.path.getsize(a.out) / 1048576:.0f} MB)")
    if tmp: shutil.rmtree(tmp)


if __name__ == "__main__":
    main()
