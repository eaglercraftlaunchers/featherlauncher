/* Reads the mod list from Hylex (hylex.hbmc.net), the Eaglercraft mod site by the Hylex Clients team.
   Their page keeps its mods in a script as `const mods=[{id:"...", name:"...", ...}, ...]`. This pulls that list
   out as plain text (it never runs their code) and fixes image links so they point at hylex.hbmc.net.
   The site allows calls from any website, so the Mods page fetches it live. data/hylex-mods.json is a saved
   copy used only if the live site can't be reached; scripts/fetch-hylex.mjs refreshes it. */
(function (root) {
  const SITE = "https://hylex.hbmc.net/";
  function parse(html){
    const m = /const\s+mods\s*=\s*\[([\s\S]*?)\]\s*;/.exec(html);
    if (!m) return [];
    const out = [];
    for (const o of m[1].matchAll(/\{([^{}]*)\}/g)){
      const mod = {};
      for (const f of o[1].matchAll(/([A-Za-z_]\w*)\s*:\s*(["'`])((?:\\.|(?!\2)[^\\])*)\2/g))
        mod[f[1]] = f[3].replace(/\\(.)/g, "$1");
      if (!mod.name) continue;
      if (mod.image) try { mod.image = new URL(mod.image, SITE).href; } catch (e) { delete mod.image; }
      if (mod.download && !/^https?:\/\//i.test(mod.download)) try { mod.download = new URL(mod.download, SITE).href; } catch (e) { delete mod.download; }
      out.push(mod);
    }
    return out;
  }
  root.HYLEX = {SITE, parse};
})(typeof window !== "undefined" ? window : globalThis);
