// Works out which Minecraft versions a server says it can be joined with, from its TopEaglerServers page.
// The site has no field for it, so this reads the owner's own words ("Versions: 1.8 - 1.21", "Supports 1.8 and 1.12").
// Gives {text, ranges: [[from, to], ...]} (null = no limit), or null when the page doesn't say.
const V = String.raw`(?:1\.(?:[5-9]|1\d|2[01])(?:\.(?:\d+|x))?|26(?:\.(?:\d+|x))?)(?![\d.]*\d)`;
const B = String.raw`(?<![\d.])`;
const re = s => new RegExp(s.replaceAll("V", V).replaceAll("^", B), "i");
const tidy = v => v.replace(/\.x$/i, "");
const label = v => tidy(v) === "26" ? "26.x" : tidy(v);
const only = v => ({ text: label(v), ranges: [[tidy(v), tidy(v)]] });
const from = v => ({ text: label(v) + " and newer", ranges: [[tidy(v), null]] });

/* most certain first. A version next to a game mode ("1.8 Factions, 1.21 Survival") says nothing about joining, so it's left alone */
const RULES = [
  [re("eaglercraft version:? *\\[?^(V)"), m => only(m[1])],
  [/\b(?:join|joinable|play|playable)(?: it| us)? (?:on|with|from|in) (?:any|all) versions?\b(?! *\d)/i, () => ({ text: "Any version", ranges: [[null, null]] })],
  [re("^(V) *(?:-|–|—|to|all the way to|up to) *^(V)(\\+?)"), m => ({ text: `${label(m[1])} to ${label(m[2])}${m[3]}`, ranges: [[tidy(m[1]), m[3] ? null : tidy(m[2])]] })],
  [re("^(V) up to (?:the )?latest"), m => from(m[1])],
  [re("^(V) or (?:under|below|older|lower)"), m => ({ text: label(m[1]) + " and older", ranges: [[null, tidy(m[1])]] })],
  [re("^(V)(?:\\+| or (?:above|newer|higher|later))"), m => from(m[1])],
  [re("^(V) *(?:/|,|or|and|&) *^(V)(?! *(?:factions|survival|practice|pvp|combat))"), m => ({ text: `${label(m[1])}, ${label(m[2])}`, ranges: [[tidy(m[1]), tidy(m[1])], [tidy(m[2]), tidy(m[2])]] })],
  [re("(?:versions?:?|supports:?|running(?: on)?(?: version)?(?: minecraft)?|server is|is an?|eaglercraft|java edition|minecraft) *[\\[(]?^(V)"), m => only(m[1])]
];
export function readVersions(text) {
  const t = String(text || "").replace(/[*_`]/g, "").replace(/\s+/g, " ");
  for (const [rule, make] of RULES) { const m = t.match(rule); if (m) return make(m); }
  return null;
}

/* the owner's description on the server's page */
export function aboutText(html, DOMParser) {
  const doc = new DOMParser().parseFromString(html.replace(/<!--\s*-->/g, "").replace(/<br\s*\/?>/gi, " \n "), "text/html");
  const box = doc.querySelector(".rt-content");
  return box ? box.textContent : null;
}
