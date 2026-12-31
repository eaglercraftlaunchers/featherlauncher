/* Soap bubble buttons, on every page. The bubbles are Bubble UI from reactdrops.dev, drawn by js/soap-bubble.js (its
   license is at the top of that file). This file finds the launcher's buttons and gives each one a bubble.

   How it stays light: every bubble is drawn by one shared graphics context, only while it's on screen, and with fewer
   pixels when the graphics chip can't keep up. If the page still runs slowly, resting bubbles hold still and only react
   to hovering and pressing. They also hold still while a game is running or "reduce motion" is on.
   html.soap is set while it's on. In Performance mode, or without a graphics chip, it's off and every button is the normal one. */
(() => {
const root = document.documentElement;
/* what counts as a button. Left alone: picture cards, plain text links, rows in menus and lists, dropdown fields and on/off switches */
const YES = "button,.btn,a.ibtn,a.sdet,a.sjoin,a.back,a.vinst,a.mgo,a.gb-btn,a.hplay,a.hpbtn,a.srplay,a.gplay,a.fplay";
const NO = ".gart,.bgopt,.skpre button,.flinks button,.rlink,.dd,.tog,.mlist button,.gb-menu button,.srlist button,.back.label,[data-nosoap]";
/* the look: Bubble UI's own button settings, then the values from the example on its page.
   environment "soft" is the lighting the example gets; the dark tint in look() is only there so words stay readable */
const LOOK = {glass: .95, filmScale: 4.85, oilEdge: 18, thickness: 480, drainage: .35, swirl: .5, refraction: .15, dispersion: 1,
  reflectivity: 1.3, mirage: .7, reach: 2, bevel: 14, wobble: .4, environment: "soft",
  iridescence: .5, oilCoverage: .73, oilEdgeFade: 2.33, clearCenter: .57, windowLength: 1.3, windowMargin: .85, windowBend: .75, windowSize: .75,
  windowWidth: .8, windowGradient: .96, windowHead: .7, windowTail: .6, glintSize: 1.65, glintIntensity: 0, glintDistance: -.45, glintHeight: .65,
  windowIntensity: .85, windowTwin: false, bottomShadeColor: "#ffffff"};
let on = false, dead = false, calm = false, checks = 0;   /* calm: resting bubbles hold still, this computer is slow */
const all = new Map();   /* every bubble by its button */
const busy = () => root.classList.contains("gaming");

/* a computer that would have to draw this without its graphics chip keeps the normal buttons */
function able(){
  if (!window.SoapBubble || !window.IntersectionObserver || !window.ResizeObserver) return false;
  try {
    const gl = document.createElement("canvas").getContext("webgl2", {failIfMajorPerformanceCaveat: true});
    if (!gl) return false;
    const x = gl.getExtension("WEBGL_lose_context"); if (x) x.loseContext();   /* only a test, give it back */
    return true;
  } catch (e) { return false; }
}

/* ---------- finding buttons and reading their own look ---------- */
const nums = s => (s.match(/[\d.]+/g) || []).map(Number);
let accent = [.6, .5, 1];
function readAccent(){
  const m = /#(\w\w)(\w\w)(\w\w)/.exec(getComputedStyle(root).getPropertyValue("--acc2"));
  if (m) accent = m.slice(1).map(x => parseInt(x, 16) / 255);
}
/* buttons keep their meaning: the green ones stay green, red stays red, the picked tab stays lit */
function look(b){
  const cs = getComputedStyle(b.el), [R, G, B, A = 1] = nums(cs.backgroundColor), rad = cs.borderTopLeftRadius;
  const hi = Math.max(R, G, B), color = hi - Math.min(R, G, B) > 45 && A > .1;
  const picked = b.el.matches("[aria-pressed=true],[aria-selected=true],[aria-checked=true],[aria-current]") && !b.el.matches(".fav");
  b.tint = color ? [R / 255, G / 255, B / 255, A > .5 ? .92 : .35] : picked ? [...accent, .45] : [.05, .04, .08, .28];
  /* the film measures corners at a 16 px font and grows them with the text */
  b.r = rad.endsWith("%") ? 9999 : (parseFloat(rad) || 0) * 16 / (parseFloat(cs.fontSize) || 16);
  b.pos = cs.position === "static" ? "s" : "p";
}
function readAll(list){   /* all the reading first, then all the writing, so the page is only laid out once */
  if (!list.length) return;
  list.forEach(b => { b.el.removeAttribute("data-soap"); b.el.setAttribute("data-soap-read", ""); });
  list.forEach(look);
  list.forEach(b => { b.el.removeAttribute("data-soap-read"); b.el.setAttribute("data-soap", b.pos); });
}
/* ---------- one bubble per button ---------- */
const look3 = b => SoapBubble.normalizeSoapBubble({...LOOK, radius: b.r, seed: b.seed, paused: calm || busy(),
  tint: `rgb(${b.tint.slice(0, 3).map(v => Math.round(v * 255)).join(" ")})`, opacity: b.tint[3]});
function dress(b){
  b.el.style.setProperty("--soap", `rgb(${b.tint.slice(0, 3).map(v => Math.round(v * 255)).join(" ")} / ${b.tint[3]})`);
  if (b.film) b.film.update(look3(b));
}
/* made the first time its button is on screen, so hidden windows and long lists cost nothing */
function blow(b){
  try { b.film = SoapBubble.createSoapBubbleRenderer(b.cv, b.el, look3(b), () => b.el.setAttribute("data-soap-ready", "")); } catch (e) { console.warn("[soap]", e); }
  if (!b.film){ dead = true; sync(); return; }
  b.film.setLightTheme(false);
  const t = Date.now() / 1000 % 600;   /* the clock, not the page's age, so the colors carry on when you change page */
  b.film.adopt({...b.film.motion(), time: t, flow: t});
}
const io = window.IntersectionObserver && new IntersectionObserver(es => {
  for (const e of es){ const b = all.get(e.target); if (b && e.isIntersecting && !b.film && on) blow(b); }
}, {rootMargin: "60px"});
let next = 0;
function add(els){
  const fresh = [];
  for (const el of els){
    if (all.has(el) || !el.matches(YES) || el.matches(NO)) continue;
    el.querySelectorAll(".soapcv").forEach(c => c.remove());   /* left over from copied markup */
    el.removeAttribute("data-soap-ready");
    const cv = document.createElement("canvas"); cv.className = "soapcv"; cv.setAttribute("aria-hidden", "true");
    const b = {el, cv, seed: next++ * 3.7 % 60 + 1, film: null};
    b.hear = [["pointerenter", e => at(b, e, true)], ["pointermove", e => at(b, e, true)], ["pointerleave", e => { at(b, e, false); press(b, false); }],
      ["pointercancel", e => { at(b, e, false); press(b, false); }], ["pointerdown", () => press(b, true)], ["pointerup", () => press(b, false)], ["blur", () => press(b, false)],
      ["keydown", e => { if ((e.key === " " || e.key === "Enter") && !e.repeat) press(b, true); }], ["keyup", e => { if (e.key === " " || e.key === "Enter") press(b, false); }]];
    all.set(el, b); fresh.push(b);
  }
  readAll(fresh);
  fresh.forEach(b => { dress(b); b.el.appendChild(b.cv); b.hear.forEach(([k, f]) => b.el.addEventListener(k, f, {passive: true})); io.observe(b.el); });
}
function drop(b){
  all.delete(b.el); io.unobserve(b.el); if (b.film) b.film.dispose();
  b.hear.forEach(([k, f]) => b.el.removeEventListener(k, f));
  b.cv.remove(); b.el.removeAttribute("data-soap"); b.el.removeAttribute("data-soap-ready"); b.el.style.removeProperty("--soap");
}
/* where the pointer is, in bubble radii from the middle */
function at(b, e, inside){
  if (!b.film || busy() || e.pointerType === "touch" && inside) return;
  const r = b.el.getBoundingClientRect(), u = Math.max(1, Math.min(r.width, r.height) / 2);
  b.film.pointer((e.clientX - r.left - r.width / 2) / u, -(e.clientY - r.top - r.height / 2) / u, inside);
}
function press(b, down){ if (b.film && !(down && (b.el.disabled || busy()))) b.film.press(down); }

const STATE = ["class", "aria-pressed", "aria-selected", "aria-checked", "aria-current"];
const mo = new MutationObserver(ms => {
  const add1 = new Set(), re = new Set(); let gone = false;
  for (const m of ms){
    if (m.type === "attributes"){ const b = all.get(m.target); if (b) re.add(b); continue; }
    if (m.removedNodes.length) gone = true;
    const own = m.target.closest && all.get(m.target.closest("[data-soap]"));
    if (own && own.cv.parentNode !== own.el){   /* the page rewrote the button's words */
      own.el.querySelectorAll(".soapcv").forEach(c => c.remove()); own.el.appendChild(own.cv);
    }
    for (const n of m.addedNodes) if (n.nodeType === 1 && n.className !== "soapcv"){ add1.add(n); n.querySelectorAll(YES).forEach(e => add1.add(e)); }
  }
  if (gone) for (const b of [...all.values()]) if (!b.el.isConnected) drop(b);
  if (add1.size) add(add1);
  const list = [...re].filter(b => b.el.isConnected);
  if (list.length){ readAll(list); list.forEach(dress); }
});
const watch = () => mo.observe(document.body, {childList: true, subtree: true, attributes: true, attributeFilter: STATE});

/* time some frames once the page has settled; under about 45 a second, resting bubbles hold still */
function check(){
  if (!on || calm || busy() || document.hidden || checks++ > 2) return;
  const gaps = []; let last = 0;
  requestAnimationFrame(function f(t){
    if (last) gaps.push(t - last); last = t;
    if (!on || document.hidden) return;
    if (gaps.length < 45) return requestAnimationFrame(f);
    gaps.sort((a, b) => a - b);
    if (gaps[22] > 22){ calm = true; try { sessionStorage.setItem("featherapp.soapcalm", "1"); } catch (e) {} all.forEach(dress); }
    else setTimeout(check, 8000);
  });
}
try { calm = sessionStorage.getItem("featherapp.soapcalm") === "1"; } catch (e) {}

/* bubbles or normal buttons, whenever something that decides it changes */
function sync(){
  let want = !dead && !root.classList.contains("lite");
  if (want && !on && !able()){ dead = true; want = false; }
  if (want === on) return;
  on = want; root.classList.toggle("soap", on);
  if (on){ readAccent(); add(document.querySelectorAll(YES)); watch(); setTimeout(check, 2500); }
  else { mo.disconnect(); [...all.values()].forEach(drop); }
}
let theme = root.dataset.theme || "", game = busy();
new MutationObserver(() => {   /* Performance mode, theme, or a game starting */
  sync();
  const t = root.dataset.theme || "", g = busy();
  if (on && t !== theme){ readAccent(); readAll([...all.values()]); }
  if (on && (t !== theme || g !== game)) all.forEach(dress);
  theme = t; game = g;
}).observe(root, {attributes: true, attributeFilter: ["class", "data-theme"]});
sync();
})();
