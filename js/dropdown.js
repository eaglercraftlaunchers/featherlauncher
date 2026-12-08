/* Dropdowns: every <select> on the launcher's pages becomes a button that opens a rounded dark list
   (label, a muted hint, a check on the chosen row). The real <select> stays in the page, hidden, and is
   still what the page's code reads and writes: .value, .innerHTML and "change" events work as before.
   Per option, optional: data-hint="Faster" (muted text after the label), data-icon="images/x.png" (small icon).
   Keyboard: Enter, Space or the arrow keys open it; arrows, Home, End and typing a letter move; Enter or Space picks; Esc closes. */
(() => {
  const done = new WeakSet(), CHECK = '<svg class="ddcheck" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>';
  const CHEV = '<svg class="ddchev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
  const pop = "popover" in HTMLElement.prototype;
  let uid = 0, openDD = null;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"})[c]);
  const hintOf = o => o.dataset.hint || "";
  const nameOf = s => {
    const l = s.labels && s.labels[0]; if (!l) return s.getAttribute("aria-label") || "";
    const sr = l.querySelector(".sr"); if (sr) return sr.textContent.trim();
    const c = l.cloneNode(true); c.querySelectorAll("select,button,.dd").forEach(x => x.remove()); return c.textContent.trim();
  };

  function enhance(sel){
    if (done.has(sel) || sel.multiple || sel.size > 1 || sel.closest("[data-native]")) return;
    done.add(sel);
    const id = "dd" + (++uid);
    const btn = document.createElement("button");
    btn.type = "button"; btn.className = "dd"; btn.id = id + "b";
    btn.setAttribute("aria-haspopup", "listbox"); btn.setAttribute("aria-expanded", "false"); btn.setAttribute("aria-controls", id + "l");
    btn.innerHTML = `<span class="ddval"></span>${CHEV}`;
    sel.before(btn);
    sel.classList.add("ddnative"); sel.tabIndex = -1; sel.setAttribute("aria-hidden", "true");
    /* <label for="x"> now names the button */
    [...(sel.labels || [])].forEach(l => { if (l.htmlFor === sel.id) l.htmlFor = btn.id; });
    const box = sel.parentElement; if (box) box.classList.add("hasdd");
    const list = document.createElement("div");
    list.className = "ddlist"; list.id = id + "l"; list.setAttribute("role", "listbox"); list.tabIndex = -1; list.hidden = true;
    if (pop) list.popover = "manual";
    let opts = [], active = -1, typed = "", typedT = 0;

    function paintBtn(){
      const o = sel.options[sel.selectedIndex];
      btn.querySelector(".ddval").innerHTML = o ? `${o.dataset.icon ? `<img src="${esc(o.dataset.icon)}" alt="">` : ""}<span>${esc(o.text)}</span>` : "";
      const nm = nameOf(sel);
      btn.setAttribute("aria-label", (nm ? nm + ": " : "") + (o ? o.text : ""));
      btn.disabled = sel.disabled;
      if (!list.hidden) build();
    }
    function build(){
      opts = []; let html = "";
      const row = o => {
        const i = opts.push(o) - 1, on = o.selected, h = hintOf(o);
        return `<div class="ddopt${on ? " on" : ""}" role="option" id="${id}o${i}" data-i="${i}" aria-selected="${on}"${o.disabled ? ' aria-disabled="true"' : ""}>` +
          `${o.dataset.icon ? `<img class="ddicon" src="${esc(o.dataset.icon)}" alt="">` : ""}<span class="ddtxt"><b>${esc(o.text)}</b>${h ? `<small>${esc(h)}</small>` : ""}</span>${CHECK}</div>`;
      };
      for (const c of sel.children){
        if (c.tagName === "OPTGROUP") html += `<div class="ddgroup" role="presentation">${esc(c.label)}</div>` + [...c.children].map(row).join("");
        else if (c.tagName === "OPTION" && !c.hidden) html += row(c);
      }
      list.innerHTML = html || '<div class="ddnone">Nothing here yet</div>';
      list.setAttribute("aria-label", nameOf(sel) || "Options");
      mark();
    }
    function mark(){
      list.querySelectorAll(".ddopt").forEach(r => r.classList.toggle("act", +r.dataset.i === active));
      if (active >= 0){ list.setAttribute("aria-activedescendant", `${id}o${active}`); const r = list.querySelector(`[data-i="${active}"]`); if (r) r.scrollIntoView({block: "nearest"}); }
      else list.removeAttribute("aria-activedescendant");
    }
    function place(){
      const r = btn.closest(".vsort,.dselect,.hasdd") ? btn.closest(".vsort,.dselect,.hasdd").getBoundingClientRect() : btn.getBoundingClientRect();
      const vw = document.documentElement.clientWidth, vh = innerHeight, gap = 8, pad = 10;
      /* at least as wide as the pill, wider if a row needs it, never wider than the screen */
      list.style.minWidth = Math.min(Math.max(r.width, 220), vw - pad * 2) + "px";
      list.style.maxWidth = Math.min(440, vw - pad * 2) + "px";
      list.style.width = "max-content";
      const w = list.offsetWidth;
      list.style.left = Math.min(Math.max(pad, r.left), vw - w - pad) + "px";
      const below = vh - r.bottom - gap - pad, above = r.top - gap - pad, want = Math.min(list.scrollHeight, 360);
      const up = below < Math.min(want, 220) && above > below;
      list.style.maxHeight = Math.max(120, Math.min(360, up ? above : below)) + "px";
      list.style.top = up ? "" : (r.bottom + gap) + "px";
      list.style.bottom = up ? (vh - r.top + gap) + "px" : "";
      list.classList.toggle("up", up);
    }
    function open(at){
      if (sel.disabled || !list.hidden) return;
      if (openDD) openDD.close(false);
      /* inside an open <dialog> the list goes in it, so it isn't hidden behind the dialog */
      const host = sel.closest("dialog[open]") || document.body;
      if (list.parentNode !== host) host.appendChild(list);
      build(); list.hidden = false;
      if (pop) try { list.showPopover(); } catch (e) {}
      active = at === "last" ? lastOk() : sel.selectedIndex >= 0 && !sel.options[sel.selectedIndex].disabled ? opts.indexOf(sel.options[sel.selectedIndex]) : step(-1, 1);
      place(); mark();
      btn.setAttribute("aria-expanded", "true"); box && box.classList.add("ddopen");
      list.focus({preventScroll: true});
      openDD = api;
    }
    function close(refocus){
      if (list.hidden) return;
      if (pop) try { list.hidePopover(); } catch (e) {}
      list.hidden = true; btn.setAttribute("aria-expanded", "false"); box && box.classList.remove("ddopen");
      if (openDD === api) openDD = null;
      if (refocus !== false) btn.focus({preventScroll: true});
    }
    function pick(i){
      const o = opts[i]; if (!o || o.disabled) return;
      const changed = !o.selected; o.selected = true; close();
      paintBtn();
      if (changed){ sel.dispatchEvent(new Event("input", {bubbles: true})); sel.dispatchEvent(new Event("change", {bubbles: true})); }
    }
    const step = (from, d) => { for (let i = from + d; i >= 0 && i < opts.length; i += d) if (!opts[i].disabled) return i; return from; };
    const lastOk = () => step(opts.length, -1);
    const api = {close, place};

    /* a tap on the button can close the list (focus leaves it) before the click arrives, so remember how it was */
    let wasOpen = null;
    btn.addEventListener("pointerdown", () => { wasOpen = !list.hidden; });
    btn.addEventListener("click", () => { const w = wasOpen === null ? !list.hidden : wasOpen; wasOpen = null; w ? close() : open(); });
    btn.addEventListener("keydown", e => {
      if (e.key === "ArrowDown" || e.key === "ArrowUp"){ e.preventDefault(); open(e.key === "ArrowUp" ? "last" : null); }
    });
    list.addEventListener("keydown", e => {
      const k = e.key;
      if (k === "ArrowDown"){ e.preventDefault(); active = step(active, 1); mark(); }
      else if (k === "ArrowUp"){ e.preventDefault(); active = step(active < 0 ? opts.length : active, -1); mark(); }
      else if (k === "Home"){ e.preventDefault(); active = step(-1, 1); mark(); }
      else if (k === "End"){ e.preventDefault(); active = lastOk(); mark(); }
      else if (k === "Enter" || k === " "){ e.preventDefault(); pick(active); }
      else if (k === "Escape"){ e.preventDefault(); e.stopPropagation(); close(); }
      else if (k === "Tab"){ close(false); btn.focus(); }
      else if (k.length === 1 && /\S/.test(k)){
        const now = Date.now(); typed = (now - typedT > 700 ? "" : typed) + k.toLowerCase(); typedT = now;
        const n = opts.length, start = typed.length > 1 ? active : active + 1;
        for (let j = 0; j < n; j++){ const i = (Math.max(start, 0) + j) % n; if (!opts[i].disabled && opts[i].text.toLowerCase().startsWith(typed)){ active = i; mark(); break; } }
      }
    });
    list.addEventListener("mousedown", e => e.preventDefault()); /* keep focus on the list while clicking */
    list.addEventListener("click", e => { const r = e.target.closest(".ddopt"); if (r) pick(+r.dataset.i); });
    list.addEventListener("pointermove", e => { const r = e.target.closest(".ddopt"); if (r && +r.dataset.i !== active && !opts[+r.dataset.i].disabled){ active = +r.dataset.i; mark(); } });
    list.addEventListener("focusout", e => { if (!list.contains(e.relatedTarget) && e.relatedTarget !== btn) close(false); });

    /* keep the button in step when the page changes the options or sets .value / .selectedIndex itself */
    new MutationObserver(paintBtn).observe(sel, {childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["selected", "disabled", "label", "data-hint", "data-icon"]});
    for (const p of ["value", "selectedIndex"]){
      const d = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, p);
      Object.defineProperty(sel, p, {configurable: true, get(){ return d.get.call(this); }, set(v){ d.set.call(this, v); paintBtn(); }});
    }
    sel.addEventListener("change", paintBtn);
    paintBtn();
  }

  /* close on a click elsewhere; move along with the page if it scrolls or resizes */
  document.addEventListener("pointerdown", e => { if (openDD && !e.target.closest(".ddlist,.dd")) openDD.close(false); }, true);
  addEventListener("resize", () => openDD && openDD.place());
  document.addEventListener("scroll", e => { if (openDD && !(e.target.closest && e.target.closest(".ddlist"))) openDD.place(); }, true);

  const scan = root => (root.matches && root.matches("select") ? [root] : root.querySelectorAll ? root.querySelectorAll("select") : []).forEach(enhance);
  scan(document);
  new MutationObserver(ms => { for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1 && (n.tagName === "SELECT" || n.firstElementChild)) scan(n); })
    .observe(document.documentElement, {childList: true, subtree: true});
  window.FDropdown = {enhance};
})();
