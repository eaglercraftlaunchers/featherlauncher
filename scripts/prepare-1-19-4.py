"""Prepares the two offline Eaglercraft 1.19.4 U1 pages (JS and WASM-GC, 24 Dec 2026) for the versions3 site.

    python3 scripts/prepare-1-19-4.py js   Eaglercraft_1.19.4_Offline_International.html  js.html
    python3 scripts/prepare-1-19-4.py wasm Eaglercraft_1.19.4_WASM-GC_Offline.html        wasm.html

js.html is over GitHub's 100 MB limit: pack it with split-big-client-gz.py (folder 1.19.4-u1-js, name "game").
wasm.html is hosted as it is (1.19.4-u1-wasm/index.html): this build can't start from the packed page's blob: address.

The username and skin need no patch: both builds read "_net_norshare_eaglercraft_1.19.4_.p" (TARGETS in js/skins.js).
Worlds stay where the first 1.19.4 build kept them (IndexedDB "_net_norshare_eaglercraft_1.19.4_"). What changes:
  - ?joinServer=wss://... in the address (or after the #, which is where the packed JS page's loader puts it).
  - WASM only: the loading picture inside the game's EPW file becomes scripts/loading-1-19-4.png.
  - JS only: no "Game will launch in 5..." countdown before the game starts.
"""
import base64, pathlib, struct, sys, zlib

JOIN = (b'/*feather-join*/{let j=null;try{j=new URLSearchParams(location.search||location.hash.slice(1)).get("joinServer")}catch(e){}'
        b'if(j&&/^wss?:\\/\\//i.test(j))window.eaglercraftXOpts.joinServer=j}')
PICTURE = pathlib.Path(__file__).with_name("loading-1-19-4.png")

def swap(data, old, new):
    if data.count(old) != 1:
        sys.exit(f"expected {old[:70]!r} once, found it {data.count(old)} times")
    return data.replace(old, new)

def join(page, nl):
    end = nl + b"// " + b"%" * 37 + nl + nl + b"</script>"
    return swap(page, end, nl + JOIN + end)

def js(page):
    page = join(page, b"\r\n")
    page = swap(page, b"var launchSkipCountdown = false;", b"var launchSkipCountdown = true;")
    page = swap(page, b'user-select:none;" id="launch_countdown_screen"', b'user-select:none;visibility:hidden;" id="launch_countdown_screen"')
    return swap(page, b'overflow:hidden;background-color:white;" id="game_frame"', b'overflow:hidden;background-color:black;" id="game_frame"')

def wasm(page):
    page = join(page, b"\n")
    pre = b'window.eaglercraftXOpts.assetsURI = "data:application/octet-stream;base64,'
    i = page.index(pre) + len(pre)
    j = page.index(b'"', i)
    epw = bytearray(base64.b64decode(page[i:j]))
    # EPW header: +8 file size, +12 CRC32 of everything from byte 16 on, +100/+104 where the loading picture is and how long
    size, crc = struct.unpack_from("<II", epw, 8)
    if size != len(epw) or crc != zlib.crc32(epw[16:]):
        sys.exit("the EPW header isn't what this script expects")
    at, room = struct.unpack_from("<II", epw, 100)
    png = PICTURE.read_bytes()
    if epw[at:at + 4] != b"\x89PNG" or len(png) > room:
        sys.exit("the loading picture isn't where it should be, or the new one is too big")
    epw[at:at + room] = png + bytes(room - len(png))
    struct.pack_into("<I", epw, 104, len(png))
    struct.pack_into("<I", epw, 12, zlib.crc32(epw[16:]))
    return page[:i] + base64.b64encode(epw) + page[j:]

if __name__ == "__main__":
    kind, src, out = sys.argv[1:4]
    data = {"js": js, "wasm": wasm}[kind](open(src, "rb").read())
    open(out, "wb").write(data)
    print(kind, len(data))
