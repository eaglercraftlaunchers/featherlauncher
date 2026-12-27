// Downloads the TopEaglerServers rankings and saves them to data/servers.json,
// which servers.html reads. Run by .github/workflows/servers.yml; run it yourself with:
//   npm install linkedom && node scripts/fetch-servers.mjs
// It reuses the same reader as the page (js/topservers.js), so a fix there fixes both.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import vm from "node:vm";
import { DOMParser } from "linkedom";
import { readVersions, aboutText } from "./server-versions.mjs";

const PAGES = +(process.env.PAGES || 10);
const ctx = { window: {}, DOMParser, URL, fetch, console, setTimeout, clearTimeout, AbortController };
vm.runInNewContext(readFileSync(new URL("../js/topservers.js", import.meta.url), "utf8"), ctx);
const { SITE, parse } = ctx.window.TES;

const HEADERS = {
  "User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36",
  "Accept": "text/html,application/xhtml+xml", "Accept-Language": "en-US,en;q=0.9" };
const all = [], seen = new Set();
let pages = null;
for (let p = 1; p <= PAGES; p++){
  const url = p > 1 ? `${SITE}/page/${p}` : SITE + "/";
  const r = await fetch(url, { headers: HEADERS });
  const html = await r.text();
  const res = parse(html);
  console.log(`page ${p}: HTTP ${r.status}, ${html.length} bytes, ${res.servers.length} servers`);
  if (!res.servers.length){
    if (p === 1){ console.error("No servers found on page 1. Start of the response:\n" + html.slice(0, 1500)); process.exit(1); }
    break;
  }
  pages = res.pages || pages;
  for (const s of res.servers) if (!seen.has(s.id)){ seen.add(s.id); all.push(s); }
  if (pages && p >= pages) break;
}

/* versions: which Minecraft versions each server says can join. They're only on the server's own page, so that's opened once a day
   per server and the answer is kept in between. */
const DAY = 24 * 60 * 60 * 1000;
let old = new Map();
try { old = new Map(JSON.parse(readFileSync(new URL("../data/servers.json", import.meta.url), "utf8")).servers.map(s => [s.id, s])); } catch (e) {}
const due = all.filter(s => {
  const o = old.get(s.id);
  if (o && o.versionsAt) Object.assign(s, { versions: o.versions, versionsAt: o.versionsAt });
  return s.url && !(Date.now() - Date.parse(s.versionsAt) < DAY);
});
const todo = [...due];
await Promise.all(Array.from({ length: 4 }, async () => {
  for (let s; (s = todo.shift());) {
    try {
      const r = await fetch(s.url, { headers: HEADERS, signal: AbortSignal.timeout(15000) });
      if (!r.ok) throw new Error("HTTP " + r.status);
      const about = aboutText(await r.text(), DOMParser);
      if (about == null) throw new Error("no description found on the page");
      s.versions = readVersions(s.desc + " | " + about);
      s.versionsAt = new Date().toISOString();
    } catch (e) { console.log(`versions of ${s.name}: ${e.message}`); }
  }
}));
console.log(`versions: read ${due.length} pages, known for ${all.filter(s => s.versions).length} of ${all.length} servers`);
mkdirSync(new URL("../data/", import.meta.url), { recursive: true });
writeFileSync(new URL("../data/servers.json", import.meta.url),
  JSON.stringify({ source: SITE, updated: new Date().toISOString(), sitePages: pages, servers: all }, null, 1) + "\n");
console.log(`saved ${all.length} servers`);
