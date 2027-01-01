"""Prepares Eaglercraft 26.4.1 (q13x's port, from https://eaglercraft.q13x.com/26.4.1/) for the versions3 site.

    python3 scripts/prepare-26-4-1.py <folder> <versions3 repo>/26.4.1-wasm

<folder> holds the game's files as q13x's site serves them, with the .parts pieces joined (segments.json lists them):
    wasm/    index.html, classes.wasm, mesh-worker.wasm, server-worker.wasm, worker-bootstrap.js, classes.wasm-runtime.js,
             eagler-account.js, srv-resolver.js, zeus-runtime.js, epk-store.js, epk-index.js, epoxy-tls.js, epoxy-tls.wasm
    assets/  assets.epk, sounds.epk

What changes:
  - Everything is in one folder, and the three big .wasm files are gzipped (145 MB -> 40 MB) and unpacked by the page.
  - No music.epk: it's 295 MB, more than the versions3 site has room for. q13x's own page offers the same
    "Sounds, no music" choice, and the game plays on without music.
  - ?joinServer=wss://... in the address joins that server when the game starts.
  - q13x's page normally wraps this one and hands it its options; here it runs by itself.
The game already keeps its own profile ("_eaglercraftX_26_4") and worlds ("worlds_26_4"), apart from 26.4's. The launcher's
username and skin reach it through "_eaglercraftX_26_4" in TARGETS in js/skins.js.
"""
import concurrent.futures, gzip, pathlib, re, shutil, sys

src, out = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])
page = (src / "wasm/index.html").read_text()

def swap(old, new, times=1):
    global page
    if page.count(old) != times:
        sys.exit(f"expected {old[:70]!r} {times} times, found it {page.count(old)} times")
    page = page.replace(old, new)

def cut(pattern, new=""):
    global page
    page, n = re.subn(pattern, lambda m: new, page, flags=re.S)
    if n != 1:
        sys.exit(f"expected {pattern[:70]!r} once, found it {n} times")

build = re.search(r'__eaglerBuildId = "([0-9a-f]+)"', page).group(1)
q = "?v=" + build

cut(r"<script>/\* q13x's site:.*?</script>", """<!-- Eaglercraft 26.4.1, ported by q13x (https://eaglercraft.q13x.com/). Prepared for Feather Launcher by scripts/prepare-26-4-1.py -->
<script>
/* the big .wasm files are stored gzipped */
function featherWasm(name) {
	return fetch(name.split("?")[0] + ".gz.bin").then(function (r) {
		if (!r.ok || !r.body) throw new Error("Failed to download " + name + ": HTTP " + r.status);
		return new Response(r.body.pipeThrough(new DecompressionStream("gzip")), { headers: { "Content-Type": "application/wasm" } });
	});
}
</script>""")
cut(r'\t*<link rel="preload" href="classes\.wasm[^>]*>\s*<link rel="preload" href="\.\./assets/assets\.epk[^>]*>\n')
cut(r'<a href="https://eaglercraft\.q13x\.com/cdn-cgi/[^>]*></a>')
cut(r"<!-- Cloudflare Pages Analytics -->.*(?=</body>)")  # Cloudflare adds these to every page on q13x's site
swap(f'{{ url: "../assets/assets.epk{q}", path: "" }}', f'{{ url: "assets.epk{q}", path: "" }}')
swap(f'{{ url: "../assets/sounds.epk{q}", path: "" }},\n\t\t\t\t{{ url: "../assets/music.epk{q}", path: "" }}', f'{{ url: "sounds.epk{q}", path: "" }}')
swap("\t\t\t// Java updates the early boot UI and harness log.\n", """\t\t\t// Feather Launcher: ?joinServer=wss://... in the address joins that server when the game starts.
			/*feather-join*/ (function () { try { var j = new URLSearchParams(location.search).get("joinServer"); if (j && /^wss?:\\/\\//i.test(j)) window.eaglercraftXOpts.joinServer = j; } catch (e) {} })();
			// Java updates the early boot UI and harness log.
""")
swap("WebAssembly.compileStreaming(fetch(url)", "WebAssembly.compileStreaming(featherWasm(url)")
swap("return fetch(url).then(function (r) { return r.arrayBuffer(); })", "return featherWasm(url).then(function (r) { return r.arrayBuffer(); })")
swap(f'fetch("classes.wasm{q}")', 'featherWasm("classes.wasm")', 2)
swap(f'TeaVM.wasmGC.load("classes.wasm{q}"', 'TeaVM.wasmGC.load(await (await featherWasm("classes.wasm")).arrayBuffer()')
# what the loading text counts: the packs that are left
packs = sum((src / "assets" / n).stat().st_size for n in ("assets.epk", "sounds.epk"))
cut(r'Number\("\d+"\) \|\| 0', f'Number("{packs}") || 0')
if "../" in re.sub(r"data:[^\"')]+", "", page) or "cdn-cgi" in page:
    sys.exit("something in the page still points at q13x's site")

out.mkdir(parents=True, exist_ok=True)
(out / "index.html").write_text(page)
def pack(n):
    (out / f"{n}.wasm.gz.bin").write_bytes(gzip.compress((src / f"wasm/{n}.wasm").read_bytes(), 9, mtime=0))
with concurrent.futures.ThreadPoolExecutor() as pool:
    list(pool.map(pack, ("classes", "mesh-worker", "server-worker")))
for n in ("worker-bootstrap.js", "classes.wasm-runtime.js", "eagler-account.js", "srv-resolver.js", "zeus-runtime.js",
          "epk-store.js", "epk-index.js", "epoxy-tls.js", "epoxy-tls.wasm", "favicon.png"):
    shutil.copyfile(src / "wasm" / n, out / n)
for n in ("assets.epk", "sounds.epk"):
    shutil.copyfile(src / "assets" / n, out / n)
for f in sorted(out.iterdir()):
    print(f"{f.stat().st_size:>10}  {f.name}")
print(f"{sum(f.stat().st_size for f in out.iterdir()):>10}  total")
