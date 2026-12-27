"""Makes custom skins show in Shadow Client 1.8.8 (JS), where every one of them was solid black.

The client uploads a custom skin into its texture without giving that texture a size first
(EaglerSkinTexture.loadTexture calls TextureUtil.uploadTextureImageSub instead of uploadTextureImageAllocate), so
WebGL refuses the upload and the player is drawn black. This makes it call the one that sets the size.
Safe to run again: a fixed file is left alone.

    python3 scripts/fix-shadow-skins.py clients/shadow-1.8.8-js/index.html
"""
import sys

START = b"function nlevp_EaglerSkinTexture_loadTexture("
OLD = b"nmcrt_TextureUtil_uploadTextureImageSub(var$2, $var1, var$3, var$4, var$5, var$6);"
NEW = b"/*feather-skin-fix*/ nmcrt_TextureUtil_uploadTextureImageAllocate(var$2, $var1, var$5, var$6);"

for path in sys.argv[1:]:
    with open(path, "rb") as f:
        page = f.read()
    at = page.find(START)
    if at < 0:
        sys.exit(path + ": EaglerSkinTexture.loadTexture not found")
    end = page.index(b"\n    }\n", at)
    body = page[at:end]
    if NEW in body:
        print(path + ": already fixed")
        continue
    if body.count(OLD) != 1:
        sys.exit(path + ": the skin upload isn't where it was expected")
    with open(path, "wb") as f:
        f.write(page[:at] + body.replace(OLD, NEW) + page[end:])
    print(path + ": fixed")
