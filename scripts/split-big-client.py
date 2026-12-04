"""Hosts a game page that is too big for GitHub (100 MB per file).

Splits <page>.html into 45 MB parts under <folder>/parts/ and writes a small <page>.html in its
place that downloads the parts, joins them in the browser and opens the original page.

    python3 scripts/split-big-client.py path/to/Big-Client.html clients/<folder>/ [name]

The folder keeps everything else the page links to (scripts, packs) next to it as usual.
"""
import json, os, sys

TEMPLATE = r'''<!DOCTYPE html>
<html lang="en" style="width:100%;height:100%;background:#0e0e11">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Chromium Client</title>
<style>
body{margin:0;height:100%;display:flex;align-items:center;justify-content:center;font:16px system-ui,sans-serif;color:#e9e6f5;background:radial-gradient(circle at 50% 30%,#2a0f6b,#0e0e11 70%)}
.box{width:min(420px,86vw);text-align:center}
h1{font-size:22px;margin:0 0 6px}
p{margin:0 0 18px;color:#b4acd0;font-size:14px}
.bar{height:10px;border-radius:99px;background:#ffffff1a;overflow:hidden}
.bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#8a3dff,#ff2d8f);transition:width .2s}
.err{color:#ff8a9a}
</style>
</head>
<body>
<div class="box"><h1>Starting Chromium Client</h1><p id="st">Downloading game files… 0%</p><div class="bar"><i id="bar"></i></div></div>
<script>
/* Feather Launcher: GitHub can't store files over 100 MB, so this engine's page is split into
   parts/ files. This page downloads them, joins them back into the original page and opens it.
   Made by scripts/split-big-client.py; "base" points the joined page's relative links (chromium-packs.js) here. */
(function () {
  var PARTS = __PARTS__, SIZE = __SIZE__;
  var st = document.getElementById("st"), bar = document.getElementById("bar");
  var got = new Array(PARTS.length).fill(0);
  function show() {
    var n = got.reduce(function (a, b) { return a + b; }, 0), pct = Math.min(100, Math.floor(n / SIZE * 100));
    st.textContent = "Downloading game files… " + pct + "% (" + (n / 1048576).toFixed(0) + " of " + (SIZE / 1048576).toFixed(0) + " MB)";
    bar.style.width = pct + "%";
  }
  function get(i) {
    return fetch("parts/" + PARTS[i]).then(function (r) {
      if (!r.ok) throw new Error(PARTS[i] + ": " + r.status);
      if (!r.body || !r.body.getReader) return r.arrayBuffer().then(function (b) { got[i] = b.byteLength; show(); return [b]; });
      var reader = r.body.getReader(), chunks = [];
      return (function pump() {
        return reader.read().then(function (x) {
          if (x.done) return chunks;
          chunks.push(x.value); got[i] += x.value.byteLength; show(); return pump();
        });
      })();
    });
  }
  /* two downloads at a time keeps memory and bandwidth reasonable on slower devices */
  var out = new Array(PARTS.length), next = 0;
  function worker() { if (next >= PARTS.length) return Promise.resolve(); var i = next++; return get(i).then(function (c) { out[i] = new Blob(c); return worker(); }); }
  Promise.all([worker(), worker()]).then(function () {
    st.textContent = "Opening the game…"; bar.style.width = "100%";
    var base = new URL("./", location.href).href;
    var head = new Blob(['<base href="' + base.replace(/"/g, "&quot;") + '">']);
    var all = [out[0], head].concat(out.slice(1));
    var url = URL.createObjectURL(new Blob(all, { type: "text/html;charset=utf-8" }));
    location.replace(url + location.hash);
  }).catch(function (e) {
    st.className = "err";
    st.textContent = "Couldn't download the game files (" + e.message + "). Check your connection and reload.";
  });
})();
</script>
</body>
</html>
'''
CHUNK = 45 * 1024 * 1024

def main():
    src, folder = sys.argv[1], sys.argv[2]
    page = os.path.basename(src)
    name = sys.argv[3] if len(sys.argv) > 3 else os.path.splitext(page)[0].lower()
    data = open(src, "rb").read()
    head = data.find(b"<head>")
    if head < 0 or head > 4096:
        sys.exit("no <head> near the start of the page")
    head += len(b"<head>")
    os.makedirs(os.path.join(folder, "parts"), exist_ok=True)
    parts = [data[:head]] + [data[i:i + CHUNK] for i in range(head, len(data), CHUNK)]
    names = []
    for n, chunk in enumerate(parts):
        fn = f"{name}-{n}.txt"
        open(os.path.join(folder, "parts", fn), "wb").write(chunk)
        names.append(fn)
    html = TEMPLATE.replace("__PARTS__", json.dumps(names)).replace("__SIZE__", str(len(data)))
    open(os.path.join(folder, page), "w", encoding="utf-8").write(html)
    print(f"{page}: {len(names)} parts, {len(data) / 1048576:.0f} MB")

if __name__ == "__main__":
    main()
