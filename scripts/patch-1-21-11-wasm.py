"""Fixes two bugs in the Eaglercraft 1.21.11 WASM-GC offline file (clients/1.21.11-wasm/index.html) by patching
its compiled game code (classes.wasm inside the EPW in assetsURI). Run it on the original upstream file:
    python3 scripts/patch-1-21-11-wasm.py original.html clients/1.21.11-wasm/index.html

1. Edit Profile's Done (and Esc) did nothing: saving the profile gzips it, and the gzip code from the TeaVM
   version the game was built with throws "Error: -5" when a flush has nothing new to write (Z_BUF_ERROR).
   Newer TeaVM treats that as "nothing to do"; the patch makes java.util.zip.Deflater.deflate do the same.
   The patch keeps the function the same size, so the game's stack-trace names still line up.
2. Capes were drawn stretched (only the left half of the picture, twice as wide): Eaglercraft's capes are 32x32
   pictures but the 1.21.11 cape model reads them as 64 wide. PlayerCapeModel.createCapeLayer's texScaleU
   goes from 1.0 to 0.5.
The new classes.wasm replaces the old one inside the EPW, and its length and the CRC32 in the header are updated.
Offsets are for the 06/10/2026 build; the script checks the bytes before changing anything.
"""
import sys,struct,zlib,lzma,base64,re
src,dst=sys.argv[1],sys.argv[2]
s=open(src,encoding='latin-1',newline='').read()
pre='assetsURI = "data:application/octet-stream;base64,'
i=s.index(pre)+len(pre); j=s.index('"',i)
b=bytearray(base64.b64decode(s[i:j]))
OFF,LEN,ULEN=struct.unpack_from('<III',b,228)
w=bytearray(lzma.decompress(bytes(b[OFF:OFF+LEN]))); assert len(w)==ULEN
# --- patch TeaVM Deflater.deflate: treat Z_BUF_ERROR (-5) like Z_OK, as newer TeaVM does ---
a=0x701684
old=bytes.fromhex('fb019a9001'+'210f200f')   # struct.new_default 18458 ; local.set 15 ; local.get 15
assert w[a:a+len(old)]==old, w[a:a+12].hex()
o2=0x7016ca; old2=bytes.fromhex('2007108102'+'1a')  # local.get 7 ; call 257 ; drop
assert w[o2:o2+6]==old2, w[o2:o2+6].hex()
seg=bytes(w[a:o2+6])
new=bytes.fromhex('2007417b460d01') + bytes.fromhex('fb019a9001'+'220f') + seg[len(old):-6] + b'\x01'
assert len(new)==len(seg)
w[a:o2+6]=new
# --- cape model: Eaglercraft capes are 32x32 textures, vanilla's cape UVs assume 64 wide. texScaleU 1.0 -> 0.5 in PlayerCapeModel.createCapeLayer ---
a3=0xcfbb76
assert w[a3:a3+5]==bytes.fromhex('430000803f') and w[a3+5:a3+10]==bytes.fromhex('430000003f'), w[a3:a3+10].hex()
w[a3:a3+5]=bytes.fromhex('430000003f')
c=lzma.compress(bytes(w),format=lzma.FORMAT_XZ,check=lzma.CHECK_CRC32,filters=[{"id":lzma.FILTER_LZMA2,"preset":9,"dict_size":32<<20}])
# the new classes.wasm goes where the old one was (zero-padded) when it fits, otherwise at the end of the file
if len(c)<=LEN:
    b[OFF:OFF+LEN]=c+bytes(LEN-len(c)); newoff=OFF
else:
    newoff=len(b); b+=c
struct.pack_into('<II',b,228,newoff,len(c))
struct.pack_into('<I',b,8,len(b))
struct.pack_into('<I',b,12,zlib.crc32(bytes(b[16:])))
out=s[:i]+base64.b64encode(bytes(b)).decode()+s[j:]
open(dst,'w',encoding='latin-1',newline='').write(out)
print('ok',len(c),len(b))
