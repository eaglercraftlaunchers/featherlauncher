"""Prepares Eaglercraft 1.10.2 and 1.11.2 (q13x's ports, from https://eaglercraft.q13x.com/) for the versions3 site.

    python3 scripts/prepare-1-10-2.py 1.10.2 wasm <folder> page.html
    python3 scripts/split-big-client-gz.py page.html <versions3 repo>/1.10.2-wasm game "Eaglercraft 1.10.2"

<folder> holds that version's files: wasm/bootstrap.js, and the pieces its meta.json files list, saved under their
"filename" (assets.epw for WASM, classes.js and assets.epk for JS).

It makes the same single page as the "Download" button on q13x's site, plus: ?joinServer=wss://... (or the same after
a #, which is how split-big-client-gz.py's page hands it on) joins that server when the game starts.
The game keeps its own profile ("_eaglercraftX_1_10_2") and worlds ("..._1_10_2_worlds"). The launcher's username and
skin reach it through TARGETS in js/skins.js.
"""
import base64, pathlib, re, sys

version, kind, src, out = sys.argv[1], sys.argv[2], pathlib.Path(sys.argv[3]), pathlib.Path(sys.argv[4])
code = (src / ("bootstrap.js" if kind == "wasm" else "classes.js")).read_text()
code = re.sub(r"</script", r"<\\/script", code, flags=re.I)
assets = base64.b64encode((src / ("assets.epw" if kind == "wasm" else "assets.epk")).read_bytes()).decode()
out.write_text(f"""<!DOCTYPE html>
<!-- Eaglercraft {version}, ported by q13x (https://eaglercraft.q13x.com/). Prepared for Feather Launcher by scripts/prepare-1-10-2.py -->
<html lang="en" style="width:100%;height:100%;background:#000">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Eaglercraft {version}</title>
<script>
"use strict";
window.eaglercraftXOpts = {{
	container: "game_frame",
	worldsDB: "worlds",
	demoMode: false,
	servers: [],
	relays: [
		{{ addr: "wss://relay.lax1dude.net/", comment: "lax1dude relay", primary: true }},
		{{ addr: "wss://relay.shhnowisnottheti.me/", comment: "ayunami relay #1" }}
	]
}};
/*feather-join*/{{let j=null;try{{j=new URLSearchParams(location.search||location.hash.slice(1)).get("joinServer")}}catch(e){{}}if(j&&/^wss?:\\/\\//i.test(j))window.eaglercraftXOpts.joinServer=j}}
</script>
<script>{code}</script>
<script>window.eaglercraftXOpts.assetsURI = "data:application/octet-stream;base64,{assets}";
window.addEventListener("load", function () {{ main(); }});</script>
</head>
<body style="margin:0;width:100%;height:100%;overflow:hidden;background:#000" id="game_frame"></body>
</html>
""")
print(out, out.stat().st_size)
