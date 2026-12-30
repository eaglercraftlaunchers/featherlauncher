"""Prepares the two offline Eaglercraft 1.18.2 pages (JS and WASM-GC) for the versions3 site.

    python3 scripts/prepare-1-18-2.py js   Eaglecraft_1.18.2_Offline_JS.html     js.html
    python3 scripts/prepare-1-18-2.py wasm Eaglercraft_1.18.2_Offline_WASM.html  wasm.html

Then pack each one with split-big-client-gz.py (folders 1.18.2-js and 1.18.2-wasm, name "game").

The username and skin need no patch: both builds read "_eaglercraft_1.18.p" (TARGETS in js/skins.js). What changes:
  - Files: both builds call their IndexedDB databases "..._PlatformFilesystem_1_12_2_<name>", the same as 1.12.2, so the
    two versions would open each other's worlds. Renamed to "..._1_18_2_<name>" (same length, so the WASM stays valid).
  - WASM only: at start it reads every game database on this address into memory (all versions' worlds). Now only its own.
  - ?joinServer=wss://... in the address (or after the #, which is where the packed page's loader puts it).
"""
import base64, gzip, re, sys

OLD, NEW = b"internal_PlatformFilesystem_1_12_2_", b"internal_PlatformFilesystem_1_18_2_"
FIND = (b'(function(){try{var j=new URLSearchParams(location.search||location.hash.slice(1)).get("joinServer");'
        b'if(j&&/^wss?:\\/\\//i.test(j))return j}catch(e){}})()')

def swap(data, old, new, times):
    if data.count(old) != times:
        sys.exit(f"expected {old[:70]!r} {times} times, found it {data.count(old)} times")
    return data.replace(old, new)

def js(page):
    page = swap(page, OLD, NEW, 2)  # the game and its singleplayer worker
    opts = b'window.eaglercraftXOpts={container:"game_frame",worldsDB:"worlds"};'
    return swap(page, opts, opts + b"/*feather-join*/{let j=" + FIND + b";if(j)window.eaglercraftXOpts.joinServer=j}", 1)

def wasm(page):
    # the game's code is gzipped, in base64, in a few <script data-eagblob="wasmgz"> tags
    tags = list(re.finditer(rb'(<script type="application/x-eaglerb64chunk" data-eagblob="wasmgz">)([^<]*)(</script>)', page))
    old_gz = base64.b64decode(b"".join(t.group(2) for t in tags))
    code = swap(gzip.decompress(old_gz), OLD, NEW, 1)
    gz = gzip.compress(code, compresslevel=9, mtime=0)
    b64, size = base64.b64encode(gz), 4 * 1024 * 1024  # chunks of whole base64 groups, like the original
    chunks = b"".join(tags[0].group(1) + b64[i:i + size] + b"</script>" for i in range(0, len(b64), size))
    page = page[:tags[0].start()] + chunks + page[tags[-1].end():]
    page = swap(page, b"wasmgz:%d," % len(old_gz), b"wasmgz:%d," % len(gz), 1)
    names = b"e=(await indexedDB.databases()).map(function(e){return e.name}).filter(function(e){return!!e})"
    page = swap(page, names, names[:-len(b"return!!e})")] + b'return!!e&&e.includes("PlatformFilesystem_1_18_2_")})', 2)
    opts = b'L={demoMode:!1,worldsDB:"worlds",'
    return swap(page, opts, opts + b"joinServer:/*feather-join*/" + FIND + b",", 1)

if __name__ == "__main__":
    kind, src, out = sys.argv[1:4]
    data = {"js": js, "wasm": wasm}[kind](open(src, "rb").read())
    open(out, "wb").write(data)
    print(kind, len(data))
