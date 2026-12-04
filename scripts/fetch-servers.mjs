// Downloads the TopEaglerServers rankings and saves them to data/servers.json,
// which servers.html reads. Run by .github/workflows/servers.yml; run it yourself with:
//   npm install linkedom && node scripts/fetch-servers.mjs
// It reuses the same reader as the page (js/topservers.js), so a fix there fixes both.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import vm from "node:vm";
import { DOMParser } from "linkedom";

const PAGES = +(process.env.PAGES || 10);
const ctx = { window: {}, DOMParser, URL, fetch, console, setTimeout, clearTimeout, AbortController };
vm.runInNewContext(readFileSync(new URL("../js/topservers.js", import.meta.url), "utf8"), ctx);
const { SITE, parse } = ctx.window.TES;

const all = [], seen = new Set();
let pages = null;
for (let p = 1; p <= PAGES; p++){
  const url = p > 1 ? `${SITE}/page/${p}` : SITE + "/";
  const r = await fetch(url, { headers: {
    "User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36",
    "Accept": "text/html,application/xhtml+xml", "Accept-Language": "en-US,en;q=0.9" } });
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
mkdirSync(new URL("../data/", import.meta.url), { recursive: true });
writeFileSync(new URL("../data/servers.json", import.meta.url),
  JSON.stringify({ source: SITE, updated: new Date().toISOString(), sitePages: pages, servers: all }, null, 1) + "\n");
console.log(`saved ${all.length} servers`);
