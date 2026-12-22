// Saves Hylex's mod lists (hylex.space and hylex.hbmc.net) to data/hylex-mods.json, the backup the Mods page uses
// when a live site can't be reached, and what the Ctrl K search looks through.
// Run by .github/workflows/hylex.yml, or yourself with: node scripts/fetch-hylex.mjs
// If one site can't be read, its mods from the last saved copy are kept.
import { readFileSync, writeFileSync } from "node:fs";
import vm from "node:vm";
const ctx = { window: {}, URL };
vm.runInNewContext(readFileSync(new URL("../js/hylex.js", import.meta.url), "utf8"), ctx);
const { SITES, load } = ctx.window.HYLEX;
const FILE = new URL("../data/hylex-mods.json", import.meta.url);
const { mods, failed } = await load(async site => {
  const r = await fetch(site, { headers: { "User-Agent": "FeatherLauncher mods page (github.com/eaglercraftlaunchers/featherlauncher)" } });
  if (!r.ok) throw new Error(r.status);
  return r.text();
}, async () => JSON.parse(readFileSync(FILE, "utf8")).mods);
for (const s of failed) console.warn(`No mods read from ${s}, kept the saved ones`);
if (failed.length === SITES.length){ console.error("No mods found on any site"); process.exit(1); }
writeFileSync(FILE, JSON.stringify({ sources: SITES, updated: new Date().toISOString(), mods }, null, 1) + "\n");
console.log(`saved ${mods.length} mods`);
