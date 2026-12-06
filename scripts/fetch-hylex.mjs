// Saves Hylex's mod list (hylex.hbmc.net) to data/hylex-mods.json, the backup the Mods page uses
// when the live site can't be reached. Run by .github/workflows/hylex.yml, or yourself with:
//   node scripts/fetch-hylex.mjs            (reads the live site)
//   node scripts/fetch-hylex.mjs page.html  (reads a saved copy of the page)
import { readFileSync, writeFileSync } from "node:fs";
import vm from "node:vm";
const ctx = { window: {}, URL };
vm.runInNewContext(readFileSync(new URL("../js/hylex.js", import.meta.url), "utf8"), ctx);
const { SITE, parse } = ctx.window.HYLEX;
const html = process.argv[2] ? readFileSync(process.argv[2], "utf8")
  : await (await fetch(SITE, { headers: { "User-Agent": "FeatherLauncher mods page (github.com/eaglercraftlaunchers/featherlauncher)" } })).text();
const mods = parse(html);
if (!mods.length){ console.error("No mods found. Start of the page:\n" + html.slice(0, 800)); process.exit(1); }
writeFileSync(new URL("../data/hylex-mods.json", import.meta.url),
  JSON.stringify({ source: SITE, updated: new Date().toISOString(), mods }, null, 1) + "\n");
console.log(`saved ${mods.length} mods`);
