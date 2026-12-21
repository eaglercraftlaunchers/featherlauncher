/* FeatherLauncher touch controls: play the games on a phone or tablet.
   Most Eaglercraft versions were made for a keyboard and mouse. On a touch screen this lays buttons over the game
   (play.html) and turns them into the key presses and mouse moves the game already understands:
     - left stick: walk (push it to the edge to sprint)
     - drag anywhere else: look around; tap: hit; hold still: break the block
     - buttons: jump, sneak (stays on), place / use, inventory, chat, hotbar left and right, drop, camera view
     - always there: pause / back (Esc) and a keyboard button for typing in chat, signs and menus
   In menus the buttons step aside and a tap clicks, like a mouse.
   Phones and tablets have no pointer lock, so the game is told it has one (inside its own frame only) while the
   controls are on: that's what lets a drag turn the camera.
   Some versions have their own touch controls or phone mode (EaglercraftX 1.8.8, 1.12.2, 26.x and clients built on them): there the
   launcher's controls start off. The Touch button in the bar under the game turns them on or off for each version,
   and the choice is remembered on this device.
   Uses the key binds from the launcher's Game settings (window.FGame), so a changed key still works. */
(function () {
  const TOUCH = (navigator.maxTouchPoints || 0) > 0 || matchMedia("(pointer:coarse)").matches;
  /* builds that bring their own touch controls (start with ours off) */
  const NATIVE = /(^|\/)(1\.8\.8-(js|wasm)|1\.12\.2-(js|wasm)|26\.\d[^/]*|dylan-26[^/]*|modern-[^/]*)\//i;
  const PREF = "featherapp.touch.";

  /* key name from Game settings ("key.keyboard.left.shift") -> KeyboardEvent code / key / keyCode */
  const NAMED = {space: ["Space", " ", 32], "left.shift": ["ShiftLeft", "Shift", 16], "right.shift": ["ShiftRight", "Shift", 16],
    "left.control": ["ControlLeft", "Control", 17], "right.control": ["ControlRight", "Control", 17], "left.alt": ["AltLeft", "Alt", 18],
    escape: ["Escape", "Escape", 27], enter: ["Enter", "Enter", 13], backspace: ["Backspace", "Backspace", 8], tab: ["Tab", "Tab", 9],
    slash: ["Slash", "/", 191], up: ["ArrowUp", "ArrowUp", 38], down: ["ArrowDown", "ArrowDown", 40], left: ["ArrowLeft", "ArrowLeft", 37],
    right: ["ArrowRight", "ArrowRight", 39], "caps.lock": ["CapsLock", "CapsLock", 20], grave_accent: ["Backquote", "`", 192]};
  function keyInfo(name) {
    const m = /^key\.keyboard\.(.+)$/.exec(name || "");
    if (!m) return null;
    const n = m[1];
    if (/^[a-z]$/.test(n)) return ["Key" + n.toUpperCase(), n, n.toUpperCase().charCodeAt(0)];
    if (/^[0-9]$/.test(n)) return ["Digit" + n, n, 48 + +n];
    if (/^f([1-9]|1[0-2])$/.test(n)) return ["F" + n.slice(1), "F" + n.slice(1), 111 + +n.slice(1)];
    return NAMED[n] || null;
  }
  /* a character typed on the phone's keyboard -> the key that makes it */
  function charInfo(ch) {
    if (/^[a-z]$/i.test(ch)) return ["Key" + ch.toUpperCase(), ch, ch.toUpperCase().charCodeAt(0)];
    if (/^[0-9]$/.test(ch)) return ["Digit" + ch, ch, ch.charCodeAt(0)];
    if (ch === " ") return NAMED.space;
    const P = {"/": ["Slash", 191], ".": ["Period", 190], ",": ["Comma", 188], "-": ["Minus", 189], "=": ["Equal", 187], ";": ["Semicolon", 186],
      "'": ["Quote", 222], "[": ["BracketLeft", 219], "]": ["BracketRight", 221], "\\": ["Backslash", 220], "`": ["Backquote", 192]};
    return P[ch] ? [P[ch][0], ch, P[ch][1]] : ["", ch, 0];
  }

  const IC = {
    jump: '<svg viewBox="0 0 24 24"><path d="M12 19V5M6 11l6-6 6 6"/></svg>',
    sneak: '<svg viewBox="0 0 24 24"><path d="M12 5v14M6 13l6 6 6-6"/></svg>',
    use: '<svg viewBox="0 0 24 24"><rect x="5" y="5" width="14" height="14" rx="2"/><path d="M12 9v6M9 12h6"/></svg>',
    hit: '<svg viewBox="0 0 24 24"><path d="M14.5 4.5 19.5 9.5 9 20l-5-5zM4 20l3-3"/></svg>',
    inv: '<svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 12h16M12 4v16"/></svg>',
    chat: '<svg viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4z"/></svg>',
    pause: '<svg viewBox="0 0 24 24"><path d="M9 6v12M15 6v12"/></svg>',
    kb: '<svg viewBox="0 0 24 24"><rect x="2.5" y="6" width="19" height="12" rx="3"/><path d="M6.5 10h1M10 10h1M13.5 10h1M17 10h.5M7.5 14h9"/></svg>',
    prev: '<svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg>',
    next: '<svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg>',
    drop: '<svg viewBox="0 0 24 24"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>',
    view: '<svg viewBox="0 0 24 24"><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
    rot: '<svg viewBox="0 0 24 24"><rect x="7" y="2.5" width="10" height="19" rx="2" transform="rotate(90 12 12)"/><path d="M4 8a8 8 0 0 1 4-4M4 4v4h4"/></svg>'
  };

  /* L_touchPlay(wrap, frame, {id, src, button}) -> nothing. `button` is the bar's Touch on/off button. */
  window.L_touchPlay = function (wrap, frame, opt) {
    const btn = opt.button;
    if (!TOUCH) { if (btn) btn.hidden = true; return; }
    const prefKey = PREF + (opt.id || "");
    const native = NATIVE.test(opt.src || "");
    let on = (() => { try { const p = localStorage.getItem(prefKey); return p ? p === "on" : !native; } catch (e) { return !native; } })();

    const ui = document.createElement("div");
    ui.className = "tp";
    ui.innerHTML = `<div class="tp-look"></div>
      <div class="tp-stick" aria-hidden="true"><i></i></div>
      <button class="tp-b sm" data-k="pause" style="top:10px;right:calc(10px + env(safe-area-inset-right))" aria-label="Pause or back (Esc)">${IC.pause}</button>
      <button class="tp-b sm" data-k="kb" style="top:10px;right:calc(58px + env(safe-area-inset-right))" aria-label="Keyboard">${IC.kb}</button>
      <button class="tp-b sm tp-ig" data-k="chat" style="top:10px;right:calc(106px + env(safe-area-inset-right))" aria-label="Chat">${IC.chat}</button>
      <button class="tp-b sm tp-ig" data-k="view" style="top:10px;right:calc(154px + env(safe-area-inset-right))" aria-label="Camera view (F5)">${IC.view}</button>
      <button class="tp-b tp-ig" data-k="jump" style="right:calc(84px + env(safe-area-inset-right));bottom:22px" aria-label="Jump">${IC.jump}</button>
      <button class="tp-b tp-ig" data-k="sneak" style="right:calc(148px + env(safe-area-inset-right));bottom:22px" aria-label="Sneak (tap to keep sneaking)">${IC.sneak}</button>
      <button class="tp-b tp-ig" data-k="use" style="right:calc(20px + env(safe-area-inset-right));bottom:86px" aria-label="Place or use">${IC.use}</button>
      <button class="tp-b tp-ig" data-k="attack" style="right:calc(84px + env(safe-area-inset-right));bottom:86px" aria-label="Hit or break">${IC.hit}</button>
      <button class="tp-b sm tp-ig" data-k="inv" style="right:calc(24px + env(safe-area-inset-right));bottom:150px" aria-label="Inventory">${IC.inv}</button>
      <button class="tp-b sm tp-ig" data-k="drop" style="right:calc(24px + env(safe-area-inset-right));bottom:28px" aria-label="Drop item">${IC.drop}</button>
      <button class="tp-b sm tp-ig" data-k="prev" style="left:calc(22px + env(safe-area-inset-left));bottom:168px" aria-label="Previous hotbar slot">${IC.prev}</button>
      <button class="tp-b sm tp-ig" data-k="next" style="left:calc(72px + env(safe-area-inset-left));bottom:168px" aria-label="Next hotbar slot">${IC.next}</button>
      <input class="tp-kb" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" aria-label="Type into the game" enterkeyhint="send">`;
    wrap.appendChild(ui);
    const rot = document.createElement("div");
    rot.className = "tp-rot"; rot.innerHTML = IC.rot + "Turn your device sideways to play";
    wrap.appendChild(rot);
    setTimeout(() => rot.remove(), 8000);
    /* touches on the controls stay with the controls (play.html would otherwise hand focus back to the game) */
    ["pointerdown", "touchstart", "mousedown"].forEach(t => ui.addEventListener(t, e => { if (e.target !== ui) e.stopPropagation(); }, {passive: true}));
    ui.addEventListener("contextmenu", e => e.preventDefault());

    let w = null, d = null, locked = null, ingame = false;
    const binds = () => { try { return window.FGame ? window.FGame.get() : {}; } catch (e) { return {}; } };
    const bind = (k, def) => binds()[k] || def;
    const target = () => locked || (d && (d.querySelector("canvas") || d.body)) || null;

    function keyEv(type, info) {
      if (!w || !info) return;
      const ev = new w.KeyboardEvent(type, {code: info[0], key: info[1], bubbles: true, cancelable: true, shiftKey: type === "keydown" && info[0] === "ShiftLeft"});
      for (const p of ["keyCode", "which"]) try { Object.defineProperty(ev, p, {get: () => info[2]}); } catch (e) {}
      (d.activeElement && d.activeElement !== d.body ? d.activeElement : target() || d).dispatchEvent(ev);
    }
    function mouseEv(type, button, extra) {
      const t = target(); if (!t) return;
      const r = t.getBoundingClientRect();
      const ev = new w.MouseEvent(type, Object.assign({bubbles: true, cancelable: true, view: w, button, buttons: type === "mouseup" ? 0 : 1 << (button === 2 ? 1 : button === 1 ? 2 : 0),
        clientX: r.left + r.width / 2, clientY: r.top + r.height / 2}, extra || {}));
      t.dispatchEvent(ev);
    }
    /* press or release whatever a Game settings bind is set to (a key or a mouse button) */
    function press(bindName, def, down) {
      const name = bind(bindName, def);
      const m = /^key\.mouse\.(left|right|middle)$/.exec(name);
      if (m) return mouseEv(down ? "mousedown" : "mouseup", {left: 0, middle: 1, right: 2}[m[1]]);
      keyEv(down ? "keydown" : "keyup", keyInfo(name));
    }
    const tap = (b, def) => { press(b, def, true); setTimeout(() => press(b, def, false), 60); };
    const wheel = dy => { const t = target(); if (t) t.dispatchEvent(new w.WheelEvent("wheel", {deltaY: dy, deltaMode: 0, bubbles: true, cancelable: true})); };

    function setIngame(v) { ingame = v; ui.classList.toggle("ingame", v && on); if (!v) releaseAll(); }
    function setOn(v) {
      on = v; ui.classList.toggle("on", v); ui.classList.toggle("ingame", v && ingame);
      if (btn) { btn.classList.toggle("on", v); btn.setAttribute("aria-pressed", String(v)); }
      if (!v) { releaseAll(); if (locked && d) { locked = null; d.dispatchEvent(new w.Event("pointerlockchange")); } }
    }

    /* the game asks for pointer lock when play starts and lets go for menus: with the controls on, it gets a
       pretend one, which also says whether it's in a menu */
    function attach() {
      try { w = frame.contentWindow; d = w.document; if (!d || !d.documentElement) throw 0; } catch (e) { w = d = null; if (btn) btn.hidden = true; ui.remove(); return; }
      if (w.__ftp) return; w.__ftp = 1;
      const DP = w.Document.prototype, EP = w.Element.prototype;
      const desc = Object.getOwnPropertyDescriptor(DP, "pointerLockElement");
      const realReq = EP.requestPointerLock, realExit = DP.exitPointerLock;
      try {
        Object.defineProperty(DP, "pointerLockElement", {configurable: true, get() { return on ? locked : desc && desc.get ? desc.get.call(this) : null; }});
      } catch (e) {}
      EP.requestPointerLock = function () {
        if (!on) return realReq ? realReq.apply(this, arguments) : undefined;
        const was = locked; locked = this;
        if (was !== this) setTimeout(() => d.dispatchEvent(new w.Event("pointerlockchange")), 0);
        setIngame(true);
        return w.Promise.resolve();
      };
      DP.exitPointerLock = function () {
        if (!on) return realExit ? realExit.apply(this, arguments) : undefined;
        const was = locked; locked = null;
        if (was) setTimeout(() => d.dispatchEvent(new w.Event("pointerlockchange")), 0);
        setIngame(false);
      };
    }
    frame.addEventListener("load", attach);
    try { if (frame.contentDocument && frame.contentDocument.readyState === "complete" && frame.contentWindow.location.href !== "about:blank") attach(); } catch (e) {}

    /* ---------- look: drag to turn, tap to hit, hold still to break ---------- */
    const look = ui.querySelector(".tp-look");
    let lp = null;
    const SENS = 1.6;
    look.addEventListener("pointerdown", e => {
      if (lp) return;
      look.setPointerCapture(e.pointerId);
      lp = {id: e.pointerId, x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, t: Date.now(), moved: false, holding: false};
      lp.timer = setTimeout(() => { if (lp && !lp.moved) { lp.holding = true; press("key.attack", "key.mouse.left", true); } }, 320);
    });
    look.addEventListener("pointermove", e => {
      if (!lp || e.pointerId !== lp.id) return;
      const dx = e.clientX - lp.x, dy = e.clientY - lp.y;
      lp.x = e.clientX; lp.y = e.clientY;
      if (Math.abs(e.clientX - lp.sx) + Math.abs(e.clientY - lp.sy) > 10) lp.moved = true;
      if (dx || dy) mouseEv("mousemove", 0, {movementX: Math.round(dx * SENS), movementY: Math.round(dy * SENS), buttons: lp.holding ? 1 : 0});
    });
    const lookEnd = e => {
      if (!lp || e.pointerId !== lp.id) return;
      clearTimeout(lp.timer);
      if (lp.holding) press("key.attack", "key.mouse.left", false);
      else if (!lp.moved && Date.now() - lp.t < 320) tap("key.attack", "key.mouse.left");
      lp = null;
    };
    look.addEventListener("pointerup", lookEnd);
    look.addEventListener("pointercancel", lookEnd);

    /* ---------- stick: walk, push to the edge to sprint ---------- */
    const stick = ui.querySelector(".tp-stick"), knob = stick.querySelector("i");
    const dirs = {f: false, b: false, l: false, r: false, s: false};
    const DIRB = {f: ["key.forward", "key.keyboard.w"], b: ["key.back", "key.keyboard.s"], l: ["key.left", "key.keyboard.a"], r: ["key.right", "key.keyboard.d"], s: ["key.sprint", "key.keyboard.left.control"]};
    const setDir = (k, v) => { if (dirs[k] !== v) { dirs[k] = v; press(DIRB[k][0], DIRB[k][1], v); } };
    let sp = null;
    function stickAt(e) {
      const r = stick.getBoundingClientRect(), R = r.width / 2;
      let x = e.clientX - r.left - R, y = e.clientY - r.top - R;
      const len = Math.hypot(x, y), max = R - 10;
      if (len > max) { x = x / len * max; y = y / len * max; }
      knob.style.transform = `translate(${x}px,${y}px)`;
      const nx = x / max, ny = y / max, dz = .3;
      setDir("f", ny < -dz); setDir("b", ny > dz); setDir("l", nx < -dz); setDir("r", nx > dz);
      const sprint = ny < -.92 && Math.abs(nx) < .5; setDir("s", sprint); stick.classList.toggle("sprint", sprint);
    }
    stick.addEventListener("pointerdown", e => { if (sp !== null) return; sp = e.pointerId; stick.setPointerCapture(e.pointerId); stickAt(e); });
    stick.addEventListener("pointermove", e => { if (e.pointerId === sp) stickAt(e); });
    const stickEnd = e => { if (e.pointerId !== sp) return; sp = null; knob.style.transform = ""; stick.classList.remove("sprint"); for (const k in dirs) setDir(k, false); };
    stick.addEventListener("pointerup", stickEnd);
    stick.addEventListener("pointercancel", stickEnd);

    /* ---------- buttons ---------- */
    let sneaking = false;
    const kb = ui.querySelector(".tp-kb");
    const HOLD = {jump: ["key.jump", "key.keyboard.space"], use: ["key.use", "key.mouse.right"], attack: ["key.attack", "key.mouse.left"]};
    const held = new Set();
    function releaseAll() {
      for (const k of held) press(HOLD[k][0], HOLD[k][1], false);
      held.clear(); ui.querySelectorAll(".tp-b.down").forEach(b => b.classList.remove("down"));
      for (const k in dirs) setDir(k, false);
      if (sneaking) { sneaking = false; press("key.sneak", "key.keyboard.left.shift", false); ui.querySelector('[data-k="sneak"]').classList.remove("lock"); }
    }
    ui.querySelectorAll(".tp-b").forEach(b => {
      const k = b.dataset.k;
      b.addEventListener("pointerdown", e => {
        e.preventDefault();
        try { b.setPointerCapture(e.pointerId); } catch (x) {}
        if (HOLD[k]) { held.add(k); b.classList.add("down"); press(HOLD[k][0], HOLD[k][1], true); return; }
        b.classList.add("down"); setTimeout(() => b.classList.remove("down"), 120);
        if (k === "sneak") { sneaking = !sneaking; b.classList.toggle("lock", sneaking); press("key.sneak", "key.keyboard.left.shift", sneaking); }
        else if (k === "pause") { releaseAll(); keyEv("keydown", NAMED.escape); setTimeout(() => keyEv("keyup", NAMED.escape), 60); }
        else if (k === "inv") { releaseAll(); tap("key.inventory", "key.keyboard.e"); }
        else if (k === "chat") { releaseAll(); tap("key.chat", "key.keyboard.t"); setTimeout(openKb, 80); }
        else if (k === "drop") tap("key.drop", "key.keyboard.q");
        else if (k === "view") tap("key.togglePerspective", "key.keyboard.f5");
        else if (k === "prev") wheel(-100);
        else if (k === "next") wheel(100);
        else if (k === "kb") openKb();
      });
      const up = () => { if (HOLD[k] && held.has(k)) { held.delete(k); b.classList.remove("down"); press(HOLD[k][0], HOLD[k][1], false); } };
      b.addEventListener("pointerup", up); b.addEventListener("pointercancel", up);
      b.addEventListener("click", e => e.preventDefault());
    });

    /* ---------- typing: the phone's keyboard types into the game ---------- */
    function openKb() { kb.value = " "; kb.focus({preventScroll: true}); }
    const typeChar = ch => { const i = charInfo(ch); keyEv("keydown", i); keyEv("keypress", i); keyEv("keyup", i); };
    kb.addEventListener("input", e => {
      const v = kb.value;
      if (v.length < 1) keyEv("keydown", NAMED.backspace), keyEv("keyup", NAMED.backspace);
      else for (const ch of v.slice(1)) typeChar(ch);
      kb.value = " ";
    });
    kb.addEventListener("keydown", e => {
      if (e.key === "Enter") { e.preventDefault(); keyEv("keydown", NAMED.enter); keyEv("keyup", NAMED.enter); kb.blur(); }
      else if (e.key === "Backspace" && kb.value === " ") { e.preventDefault(); keyEv("keydown", NAMED.backspace); keyEv("keyup", NAMED.backspace); }
      else if (e.key === "Escape") { kb.blur(); keyEv("keydown", NAMED.escape); keyEv("keyup", NAMED.escape); }
      e.stopPropagation();
    });

    if (btn) {
      btn.hidden = false;
      btn.addEventListener("click", () => {
        setOn(!on);
        try { localStorage.setItem(prefKey, on ? "on" : "off"); } catch (e) {}
        if (window.L && L.toast) L.toast(on ? "Touch controls on" : "Touch controls off");
      });
    }
    setOn(on);
    window.addEventListener("blur", () => { if (document.activeElement !== frame && document.activeElement !== kb) releaseAll(); });
  };

  /* fullscreen on a touch screen: the whole game box (so the controls come along), or the box over the page where
     the browser can't (iPhone) */
  window.L_touchFull = function (wrap) {
    const off = () => { wrap.classList.remove("tfull"); document.documentElement.classList.remove("tfull-on"); };
    if (wrap.classList.contains("tfull")) return off();
    const go = wrap.requestFullscreen || wrap.webkitRequestFullscreen;
    const fake = () => { wrap.classList.add("tfull"); document.documentElement.classList.add("tfull-on"); };
    if (!go) return fake();
    try { const p = go.call(wrap); if (p && p.catch) p.then(() => { try { screen.orientation.lock("landscape").catch(() => {}); } catch (e) {} }, fake); } catch (e) { fake(); }
  };
  window.L_isTouch = TOUCH;
})();
