"""Prepares Eaglercraft 1.17.1 (q13x's port, from https://eaglercraft.q13x.com/1.17.1/) for the versions4 site.

    python3 scripts/prepare-1-17-1.py <folder> <versions4 repo>/1.17.1-wasm

<folder> holds the game's files as q13x's site serves them, with the .parts pieces joined (segments.json lists them):
    wasm/       index.html, classes.js, classes.wasm, favicon.png
    wasm/join/  eagler-join.js, eagler-account.js, srv-resolver.js, epoxy-tls.js, epoxy-tls.wasm
    assets/     assets.epk, data.epk, sounds.epk

What changes:
  - Everything is in one folder.
  - No music.epk: every player's browser would get its 184 MB in the background, more than the whole rest of the game.
    The game plays on without music, like 26.4.1.
  - Unlike in 26.4.1, ?joinServer= can't be added: the game reads that option but never joins. Servers work from its Multiplayer screen.
  - q13x's page normally wraps this one and hands it its options; here it runs by itself.
The game keeps its own profile ("_eaglercraftX_1_17_1") and worlds. The launcher's username and skin reach it through
"_eaglercraftX_1_17_1" in TARGETS in js/skins.js.
"""
import pathlib, re, shutil, sys

src, out = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])

def swap(text, old, new):
    if text.count(old) != 1:
        sys.exit(f"expected {old[:70]!r} once, found it {text.count(old)} times")
    return text.replace(old, new)

def cut(text, pattern, new=""):
    text, n = re.subn(pattern, lambda m: new, text, flags=re.S)
    if n != 1:
        sys.exit(f"expected {pattern[:70]!r} once, found it {n} times")
    return text

page = (src / "wasm/index.html").read_text()
page = cut(page, r"<script>/\* q13x's site:.*?</script>", "<!-- Eaglercraft 1.17.1, ported by q13x (https://eaglercraft.q13x.com/). Prepared for Feather Launcher by scripts/prepare-1-17-1.py -->")
page = cut(page, r'<a href="https://eaglercraft\.q13x\.com/cdn-cgi/[^>]*></a>')
page = cut(page, r"<!-- Cloudflare Pages Analytics -->.*(?=</body>)")  # Cloudflare adds these to every page on q13x's site
page = swap(page, 'src="join/eagler-join.js"', 'src="eagler-join.js"')
page = swap(page, "Object.assign(window.eaglercraftXOpts, window.__siteOptions || {}); ", "")

code = (src / "wasm/classes.js").read_text()
code = swap(code, '["../assets/assets.epk", "../assets/sounds.epk", "../assets/music.epk"]', '["assets.epk", "sounds.epk"]')
code = swap(code, 'url("../assets/data.epk")', 'url("data.epk")')
if "../" in re.sub(r"data:[^\"')]+", "", page) or "cdn-cgi" in page or "../assets" in code:
    sys.exit("something in the page still points at q13x's site")

out.mkdir(parents=True, exist_ok=True)
(out / "index.html").write_text(page)
(out / "classes.js").write_text(code)
for n in ("wasm/classes.wasm", "wasm/favicon.png", "wasm/join/eagler-join.js", "wasm/join/eagler-account.js", "wasm/join/srv-resolver.js",
          "wasm/join/epoxy-tls.js", "wasm/join/epoxy-tls.wasm", "assets/assets.epk", "assets/data.epk", "assets/sounds.epk"):
    shutil.copyfile(src / n, out / n.split("/")[-1])
for f in sorted(out.iterdir()):
    print(f"{f.stat().st_size:>10}  {f.name}")
print(f"{sum(f.stat().st_size for f in out.iterdir()):>10}  total")
