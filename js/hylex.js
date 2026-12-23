/* Reads the mod lists from Hylex, the Eaglercraft mod site by the Hylex Clients team. Two addresses, both read:
   hylex.space (the new Hylex Mod Repository) and hylex.hbmc.net (the older Hylex Archive).
   Each page keeps its mods in a script as `const mods = [{name:"...", ...}, ...]`. This pulls that list out as plain
   text (it never runs their code) and fixes image links so they point at the site they came from.
   Both sites allow calls from any website, so the Mods page fetches them live and new mods show up by themselves.
   data/hylex-mods.json is a saved copy, used for a site that can't be reached; scripts/fetch-hylex.mjs refreshes it. */
(function (root) {
  /* newest site first: if both list a mod with the same name, the first one wins */
  const SITES = ["https://hylex.space/", "https://hylex.hbmc.net/"];
  const GAME_FILE = "HTML game file", MOD_FILE = ".jar";
  function parse(html, site){
    const m = /const\s+mods\s*=\s*\[([\s\S]*?)\]\s*;/.exec(html);
    if (!m) return [];
    const out = [];
    for (const o of m[1].matchAll(/\{([^{}]*)\}/g)){
      const mod = {};
      for (const f of o[1].matchAll(/([A-Za-z_]\w*)\s*:\s*(["'`])((?:\\.|(?!\2)[^\\])*)\2/g))
        mod[f[1]] = f[3].replace(/\\(.)/g, "$1");
      if (!mod.name) continue;
      if (mod.desc && !mod.description) mod.description = mod.desc; // hylex.space calls it desc
      delete mod.desc;
      /* Hylex's "Client Mod" means the download is a whole game (one HTML file) with the mod already in it */
      if (/^client mod$/i.test(mod.category || "")) mod.category = GAME_FILE;
      /* hylex.space gives its mods no label; they are plain mod files */
      if (!mod.category && site === "https://hylex.space/") mod.category = MOD_FILE;
      for (const k of ["image", "download"]) if (mod[k]) try {
        const u = new URL(mod[k], site);
        if (!/^https?:$/.test(u.protocol)) throw 0;
        mod[k] = u.href;
      } catch (e) { delete mod[k]; }
      mod.site = site;
      out.push(mod);
    }
    return out;
  }
  /* reads every site. getPage(site) gives a page's text; getSaved() gives the saved list, asked for only if a site fails.
     Returns the mods, plus the sites that had to come from the saved copy. */
  async function load(getPage, getSaved){
    const lists = await Promise.all(SITES.map(async s => { try { return parse(await getPage(s), s); } catch (e) { return []; } }));
    const failed = SITES.filter((s, i) => !lists[i].length);
    if (failed.length){
      let saved = [];
      try { saved = await getSaved(); } catch (e) {}
      SITES.forEach((s, i) => { if (!lists[i].length) lists[i] = saved.filter(m => m.site === s); });
    }
    const seen = new Set();
    const mods = lists.flat().filter(m => { const k = m.name.trim().toLowerCase(); return !seen.has(k) && seen.add(k); });
    return {mods, failed};
  }
  root.HYLEX = {GAME_FILE, MOD_FILE, SITES, SITE: SITES[0], parse, load, host: s => new URL(s).host};
})(typeof window !== "undefined" ? window : globalThis);
