/* Home page title "unscramble" intro (FEATHERLAUNCHER and its tagline only).
   The real words are always in the HTML (search engines and screen readers get them as-is);
   this only swaps letters for random ones for under half a second, then puts the real ones back.
   Only in the OLED theme. Skipped for reduced motion, performance (lite) mode, and crawlers. */
(() => {
  const doc = document.documentElement;
  if (doc.getAttribute("data-theme") !== "oled") return;   /* OLED theme only */
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || doc.classList.contains("lite")
    || /bot|crawl|spider|slurp|lighthouse|headless|preview/i.test(navigator.userAgent)) return;
  const main = document.querySelector(".hh"); if (!main) return;

  const UP = "ABCDEFGHIJKLMNOPQRSTUVWXYZ", LO = "abcdefghijklmnopqrstuvwxyz", NUM = "0123456789";
  const pick = s => s[Math.random() * s.length | 0];
  /* swap like for like (upper for upper, lower for lower, digit for digit) so words keep roughly their width */
  const junk = c => c >= "A" && c <= "Z" ? pick(UP) : c >= "a" && c <= "z" ? pick(LO) : c >= "0" && c <= "9" ? pick(NUM) : c;

  /* the title's text nodes, grouped by the element that holds it */
  const groups = new Map();
  const walk = document.createTreeWalker(main, NodeFilter.SHOW_TEXT, {
    acceptNode: n => !n.data.trim() || n.parentElement.closest("svg,script,style,code,[aria-hidden=true]")
      ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT
  });
  for (let n; (n = walk.nextNode());){
    const el = n.parentElement;
    (groups.get(el) || groups.set(el, []).get(el)).push(n);
  }
  if (!groups.size) return;

  const live = [];          /* nodes currently animating */
  let raf = 0, t0 = 0;
  function start(nodes, el){
    const now = performance.now(), h = el.getBoundingClientRect().height;
    for (const n of nodes){
      const text = n.data, len = text.length;
      /* each letter settles somewhere in 0.08s to 0.43s, loosely left to right */
      const at = [];
      let shown = "";
      for (let i = 0; i < len; i++){ at.push(now + 75 + (i / len) * 200 + Math.random() * 150); shown += junk(text[i]); }
      n.data = shown;           /* scrambled straight away, so the real words don't flash first */
      live.push({n, text, at, shown});
    }
    /* random letters can be a little wider than the real ones; if that would wrap the line, keep it on one
       line until the real text is back (it fit before, so nothing else on the page moves) */
    if (el.getBoundingClientRect().height > h + 1){
      el.style.whiteSpace = "nowrap";
      setTimeout(() => el.style.whiteSpace = "", 500);
    }
    if (!raf) raf = requestAnimationFrame(tick);
  }
  function tick(now){
    const reroll = now - t0 > 30;   /* new random letters about 30 times a second */
    if (reroll) t0 = now;
    for (let k = live.length - 1; k >= 0; k--){
      const a = live[k];
      /* the page changed this text itself (e.g. a stat updated): leave it alone */
      if (a.n.data !== a.shown){ live.splice(k, 1); continue; }
      let done = true, out = "";
      for (let i = 0; i < a.text.length; i++){
        if (now >= a.at[i]) out += a.text[i];
        else { done = false; out += reroll ? junk(a.text[i]) : a.shown[i]; }
      }
      if (out !== a.n.data) a.n.data = out;
      a.shown = out;
      if (done) live.splice(k, 1);
    }
    raf = live.length ? requestAnimationFrame(tick) : 0;
  }

  /* each block scrambles and settles the first time it is on screen */
  const io = new IntersectionObserver(entries => {
    for (const e of entries) if (e.isIntersecting){ io.unobserve(e.target); start(groups.get(e.target), e.target); }
  });
  /* wait until the page is shown (launcher.js removes html.boot once styles are in) */
  const go = () => groups.forEach((nodes, el) => {
    const r = el.getBoundingClientRect();
    if (r.bottom > 0 && r.top < innerHeight && r.width) start(nodes, el); else io.observe(el);
  });
  if (!doc.classList.contains("boot")) go();
  else new MutationObserver((m, o) => { if (!doc.classList.contains("boot")){ o.disconnect(); go(); } })
    .observe(doc, {attributes: true, attributeFilter: ["class"]});
})();
