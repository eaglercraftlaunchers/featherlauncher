"""Prepares the modded Eaglercraft 1.21.11 WASM-GC page (26 Oct 2026, with Wispcraft and HeroBot) for the versions3 site.

    python3 scripts/prepare-1-21-11-wispcraft.py wispcraft-Eaglercraft_1.21.11_WASM_Offline_Download.html wispcraft-1.21.11-wasm/index.html

What changes:
  - Its own settings and profile (localStorageNamespace): the plain 1.21.11 fails to read options saved here. The username
    and skin reach it through "_eaglercraft_1.21_wispcraft" in TARGETS in js/skins.js.
  - ?joinServer=wss://... in the address joins that server when the game starts.
  - The page title said 1.12.
Worlds stay shared with the plain 1.21.11 on purpose: its June WASM build gets stuck reopening a saved world
("Registry Loading", missing tags), and this one opens the same worlds fine (checked 31 Dec 2026).
"""
import pathlib, sys

JOIN = (b'/*feather-join*/{let j=null;try{j=new URLSearchParams(location.search||location.hash.slice(1)).get("joinServer")}catch(e){}'
        b'if(j&&/^wss?:\\/\\//i.test(j))window.eaglercraftXOpts.joinServer=j}')

def swap(data, old, new):
    if data.count(old) != 1:
        sys.exit(f"expected {old[:70]!r} once, found it {data.count(old)} times")
    return data.replace(old, new)

page = pathlib.Path(sys.argv[1]).read_bytes()
end = b"\n// " + b"%" * 37 + b"\n\n</script>"
page = swap(page, end, b"\n" + JOIN + end)
page = swap(page, b"<title>EaglercraftX 1.12 WASM-GC</title>", b"<title>Eaglercraft 1.21.11 Wispcraft</title>")
page = swap(page, b'\tworldsDB: "worlds",\n', b'\tworldsDB: "worlds",\n\tlocalStorageNamespace: "_eaglercraft_1.21_wispcraft",\n')
out = pathlib.Path(sys.argv[2])
out.parent.mkdir(parents=True, exist_ok=True)
out.write_bytes(page)
print(len(page))
