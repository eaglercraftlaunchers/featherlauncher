/* "Download offline" for hosted clients. A single-file client downloads its page as-is; a client made of
   several files (see CLIENT_FILES in js/client-sizes.js) is zipped up in the browser, so nothing is stored twice.
   L_offline.can(b) -> true if the build can be downloaded; L_offline.get(v, b, onProgress) starts the download. */
(function () {
  const files = () => window.CLIENT_FILES || {};
  const fileName = (v, b) => (v.name + (b.ver ? " " + b.ver : "") + (b.label ? " " + b.label : "")).replace(/[\\/:*?"<>|]+/g, "").trim();
  const save = (blob, name) => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 60000);
  };
  /* CRC-32 and a plain (stored, uncompressed) zip writer */
  const CRC = new Uint32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
  const crc32 = d => { let c = 0xFFFFFFFF; for (let i = 0; i < d.length; i++) c = CRC[(c ^ d[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
  function zip(entries){
    const enc = new TextEncoder(), parts = [], central = [];
    let off = 0;
    for (const {name, data} of entries){
      const n = enc.encode(name), crc = crc32(data);
      const h = new DataView(new ArrayBuffer(30));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(8, 0, true);
      h.setUint32(14, crc, true); h.setUint32(18, data.length, true); h.setUint32(22, data.length, true); h.setUint16(26, n.length, true);
      parts.push(h, n, data);
      const c = new DataView(new ArrayBuffer(46));
      c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true);
      c.setUint32(16, crc, true); c.setUint32(20, data.length, true); c.setUint32(24, data.length, true); c.setUint16(28, n.length, true);
      c.setUint32(42, off, true);
      central.push(c, n);
      off += 30 + n.length + data.length;
    }
    const size = central.reduce((s, x) => s + x.byteLength, 0);
    const e = new DataView(new ArrayBuffer(22));
    e.setUint32(0, 0x06054b50, true); e.setUint16(8, entries.length, true); e.setUint16(10, entries.length, true);
    e.setUint32(12, size, true); e.setUint32(16, off, true);
    return new Blob([...parts, ...central, e], {type: "application/zip"});
  }
  window.L_offline = {
    can: b => !!(b && b.local),
    isZip: b => !!(b && b.local && files()[b.local]),
    async get(v, b, onProgress){
      const list = files()[b.local];
      const name = fileName(v, b);
      if (!list){
        /* one HTML file: the hosted page is the offline download (fetched, then saved, so no page transition grabs the link) */
        if (onProgress) onProgress(0, 1);
        const r = await fetch(b.local);
        if (!r.ok) throw new Error("HTTP " + r.status);
        save(new Blob([await r.arrayBuffer()], {type: "text/html"}), name + ".html");
        return;
      }
      const dir = b.local.replace(/[^/]*$/, ""), entries = [];
      for (let i = 0; i < list.length; i++){
        if (onProgress) onProgress(i, list.length);
        const r = await fetch(dir + list[i]);
        if (!r.ok) throw new Error(list[i] + ": HTTP " + r.status);
        entries.push({name: name + "/" + list[i], data: new Uint8Array(await r.arrayBuffer())});
      }
      if (onProgress) onProgress(list.length, list.length);
      save(zip(entries), name + ".zip");
    }
  };
})();
