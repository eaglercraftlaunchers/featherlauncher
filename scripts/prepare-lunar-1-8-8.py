"""Prepares Lunar 1.8.8 (an unofficial Lunar-style client for EaglercraftX 1.8.8 by xXJ0NXx, WASM and JS) for the versions4 site.

    python3 scripts/prepare-lunar-1-8-8.py "Lunar 1.8.8 WASM.html" page.html
    python3 scripts/split-big-client-gz.py page.html <versions4 repo>/lunar-1.8.8-wasm game "Lunar 1.8.8"

(the same for the JS file, into lunar-1.8.8-js). It changes the offline page's settings only:
- its own profile, options, worlds and resource packs ("_eaglercraftX_lunar188", "lunar188_..."). As it comes, it shares
  them with every other 1.8.8 client and 26.x. The launcher's username and skin reach it through TARGETS in js/skins.js.
- ?joinServer=wss://... (or the same after a #, which is how split-big-client-gz.py's page hands it on) joins that
  server when the game starts.
"""
import pathlib, sys

data = pathlib.Path(sys.argv[1]).read_bytes()

def swap(old, new):
    global data
    if data.count(old) != 1:
        sys.exit(f"expected {old!r} once, found it {data.count(old)} times")
    data = data.replace(old, new)

swap(b'\tworldsDB: "worlds",\r\n', b'\tworldsDB: "lunar188_worlds",\n\tresourcePacksDB: "lunar188_resourcePacks",\n'
     b'\tlocalStorageNamespace: "_eaglercraftX_lunar188",\n')
i = data.index(b"};", data.index(b"window.eaglercraftXOpts = {")) + 2
data = data[:i] + (b'\n/*feather-join*/{let j=null;try{j=new URLSearchParams(location.search||location.hash.slice(1)).get("joinServer")}catch(e){}'
                   b'if(j&&/^wss?:\\/\\//i.test(j))window.eaglercraftXOpts.joinServer=j}\n') + data[i:]
out = pathlib.Path(sys.argv[2])
out.write_bytes(data)
print(out, len(data))
