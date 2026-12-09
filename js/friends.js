/* Friends and online status (Firestore through its web address, like js/account.js). Loaded on every launcher page
   by launcher.js, and by launch.html (a game on its own in a tab), which doesn't load the launcher.

   Firestore (rules in firestore.rules):
   - profiles/<uid>: name, photo, code, friends (uids this person added), seen (last time the launcher was open),
     playing + playingAt (the game they're in). Only the owner can write it. Someone can read it only if the owner
     added them, so your status is shown only to people you added yourself.
   - codes/<CODE>: {uid}. A short friend code to share. Anyone signed in can look one code up, nobody can list them.
   Two people are friends once each has added the other. Someone who added you shows as a request until you add them back.
   Nothing is written until you open the Friends page once, so players who never use it cost nothing.

   Status settings ("eag.friends.status", synced with your other settings): "all" (online + what you play, the default),
   "online" (online, but not the game) or "off" (appear offline). */
(function () {
  if (window.EAG_FRIENDS) return;
  const ON = "featherfriends.on", HAS = "featherfriends.has", EXT = "featherfriends.ext", STATUS = "eag.friends.status", IGN = "eag.friends.ignored", NAMES = "eag.friends.codes";
  const BEAT = 120000, FRESH = 300000;   /* write "I'm here" every 2 minutes; someone counts as online for 5 */
  const ls = {get(k){ try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v){ try { localStorage.setItem(k, v); } catch (e) {} }};
  const json = (k, d) => { try { return JSON.parse(ls.get(k)) || d; } catch (e) { return d; } };
  const here = document.currentScript ? document.currentScript.src : location.href;
  const SDK = "https://www.gstatic.com/firebasejs/13.4.0/";
  const page = document.body && document.body.dataset.page;
  const gameTab = page === "play" || /\/launch\.html$/.test(location.pathname);
  let cfg = null, ownAuth = null, lastS = null;

  async function config(){ if (!cfg) cfg = (await import(new URL("account-config.js?v=13", here).href)).default; return cfg; }
  /* the signed-in user and a token. In the launcher, from js/account.js. In a game tab, Firebase is started here quietly. */
  async function session(){
    if (!await config()) return null;
    const a = window.EAG_ACCOUNT;
    if (a){
      if (!a.ready) await new Promise(r => document.addEventListener("eag-account", function w(){ if (window.EAG_ACCOUNT.ready){ document.removeEventListener("eag-account", w); r(); } }));
      if (!a.user || !a.token) return null;
      const token = await a.token(); return lastS = token && {uid: a.user.uid, name: a.user.name, photo: a.user.photo, token};
    }
    if (!ls.get(ON)) return null;
    if (!ownAuth) ownAuth = (async () => {
      const c = await config(); if (!c) return null;
      const [{initializeApp}, A] = await Promise.all(["app", "auth"].map(m => import(SDK + "firebase-" + m + ".js")));
      const auth = A.getAuth(initializeApp(Object.assign({}, c)));
      await new Promise(r => { const off = A.onAuthStateChanged(auth, () => { off(); r(); }); });
      return auth;
    })().catch(e => { console.warn("[friends]", e); return null; });
    const auth = await ownAuth, u = auth && auth.currentUser;
    return lastS = u && {uid: u.uid, name: u.displayName || "", photo: u.photoURL || "", token: await u.getIdToken()};
  }

  /* ---- Firestore REST ---- */
  const base = () => `projects/${cfg.projectId}/databases/(default)/documents`;
  async function call(s, path, method, body, keep){
    await config();
    const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 12000);
    try {
      const r = await fetch(`https://firestore.googleapis.com/v1/${path}`, {method, keepalive: !!keep, signal: keep ? undefined : ctl.signal,
        headers: {"Authorization": "Bearer " + s.token, "Content-Type": "application/json"}, body: body && JSON.stringify(body)});
      if (r.status === 404) return null;
      if (!r.ok){ const e = new Error("HTTP " + r.status); e.code = r.status === 403 ? "permission-denied" : r.status === 409 ? "exists" : "http-" + r.status; throw e; }
      return r.json();
    } catch (e) { if (e.name === "AbortError") { const x = new Error("timed out"); x.code = "timeout"; throw x; } throw e; }
    finally { clearTimeout(t); }
  }
  const str = v => ({stringValue: String(v)});
  const val = f => !f ? undefined : "stringValue" in f ? f.stringValue : "timestampValue" in f ? Date.parse(f.timestampValue)
    : "arrayValue" in f ? (f.arrayValue.values || []).map(val) : "integerValue" in f ? +f.integerValue : undefined;
  const plain = d => { const o = {uid: d.name.split("/").pop()}; for (const k in d.fields || {}) o[k] = val(d.fields[k]); return o; };
  const commit = (s, writes, keep) => call(s, base() + ":commit", "POST", {writes}, keep);
  const doc = (col, id) => `${base()}/${col}/${id}`;

  /* what this person shows to friends: the launcher's player name and picture, else their Google ones */
  function looks(s){
    let name = (ls.get("eag.name") || "").trim(); if (!name || name === "Player") name = (s.name || "Player").split(" ")[0];
    let photo = ls.get("eag.avatar") || ""; if (photo.length > 60000 || !/^data:image\/|^https:/.test(photo)) photo = "";
    return {name: name.slice(0, 40), photo: photo || (/^https:/.test(s.photo || "") ? s.photo.slice(0, 1000) : "")};
  }
  const mode = () => { const m = ls.get(STATUS); return m === "online" || m === "off" ? m : "all"; };

  /* ---- my profile ---- */
  const ALPHA = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const newCode = () => Array.from(crypto.getRandomValues(new Uint8Array(6)), n => ALPHA[n % 32]).join("");
  async function ensure(s){
    const got = await call(s, doc("profiles", s.uid), "GET");
    if (got){ ls.set(HAS, s.uid); return plain(got); }
    const lk = looks(s);
    for (let i = 0; i < 4; i++){
      const code = newCode();
      try {
        await commit(s, [
          {update: {name: doc("codes", code), fields: {uid: str(s.uid)}}, currentDocument: {exists: false}},
          {update: {name: doc("profiles", s.uid), fields: {name: str(lk.name), photo: str(lk.photo), code: str(code), friends: {arrayValue: {values: []}}, playing: str("")}},
           currentDocument: {exists: false}, updateTransforms: [{fieldPath: "seen", setToServerValue: "REQUEST_TIME"}]}
        ]);
        ls.set(HAS, s.uid);
        return {uid: s.uid, name: lk.name, photo: lk.photo, code, friends: [], playing: "", seen: Date.now()};
      } catch (e) { if (e.code === "permission-denied" || e.code === "timeout") throw e; /* else the code was taken: try another */ }
    }
    throw new Error("couldn't make a friend code");
  }

  /* ---- "I'm here" ---- */
  let playing = null;   /* {name} of the game in this tab */
  function nowPlaying(){
    if (gameTab) return playing && playing.name;
    const x = json(EXT, null); return x && x.until > Date.now() ? x.name : "";
  }
  async function beat(opts){
    opts = opts || {};
    if (document.hidden && !gameTab && !opts.force) return;
    if (opts.leaving){   /* the game tab is closing: just clear "playing", with the token we already have */
      if (lastS && ls.get(HAS) === lastS.uid) commit(lastS, [{update: {name: doc("profiles", lastS.uid), fields: {playing: str("")}}, updateMask: {fieldPaths: ["playing"]}, currentDocument: {exists: true}}], true).catch(() => {});
      return;
    }
    const s = await session(); if (!s) return;
    /* only for people who use Friends (their profile exists). Checked once per browser session on a new device. */
    if (ls.get(HAS) !== s.uid){
      const k = "featherfriends.checked"; let seen = null; try { seen = sessionStorage.getItem(k); sessionStorage.setItem(k, s.uid); } catch (e) {}
      if (seen === s.uid) return;
      const got = await call(s, doc("profiles", s.uid), "GET").catch(() => null);
      if (!got) return; ls.set(HAS, s.uid);
    }
    const m = mode(), lk = looks(s), game = m === "all" ? nowPlaying() || "" : "";
    if (m === "off" && !opts.force) return;
    const fields = {name: str(lk.name), photo: str(lk.photo), playing: str(game)}, mask = ["name", "photo", "playing"], tr = [];
    if (m === "off") { fields.seen = {timestampValue: "1970-01-01T00:00:00Z"}; mask.push("seen"); }
    else tr.push({fieldPath: "seen", setToServerValue: "REQUEST_TIME"});
    if (game) tr.push({fieldPath: "playingAt", setToServerValue: "REQUEST_TIME"});
    try { if (!await commit(s, [{update: {name: doc("profiles", s.uid), fields}, updateMask: {fieldPaths: mask}, currentDocument: {exists: true}, updateTransforms: tr}])) ls.set(HAS, ""); }
    catch (e) { if (e.code === "http-400") ls.set(HAS, ""); else console.warn("[friends] status", e.code || e); }
  }
  let timer = 0;
  const loop = () => { clearTimeout(timer); beat().finally(() => { timer = setTimeout(loop, BEAT); }); };
  document.addEventListener("visibilitychange", () => { if (!document.hidden && !gameTab) loop(); });
  /* js/plays.js tells us when a game starts (window.EAG_PLAYING + an "eag-playing" event) */
  function onPlaying(){
    const p = window.EAG_PLAYING; if (!p) return;
    if (gameTab) playing = p;
    else ls.set(EXT, JSON.stringify({name: p.name, until: Date.now() + 30 * 60000}));   /* a game opened elsewhere: say so for 30 minutes */
    loop();
  }
  document.addEventListener("eag-playing", onPlaying);
  if (gameTab) addEventListener("pagehide", () => { if (playing) beat({leaving: true, force: true}); });
  if (ls.get(ON) || window.EAG_ACCOUNT) { if (window.EAG_PLAYING) onPlaying(); else setTimeout(loop, gameTab ? 4000 : 1500); }

  /* ---- the Friends page ---- */
  const ignored = () => json(IGN, []), names = () => json(NAMES, {});
  async function load(){
    const s = await session(); if (!s) return {signedIn: false};
    const me = await ensure(s);
    const res = await call(s, base() + ":runQuery", "POST", {structuredQuery: {from: [{collectionId: "profiles"}],
      where: {fieldFilter: {field: {fieldPath: "friends"}, op: "ARRAY_CONTAINS", value: str(s.uid)}}, limit: 300}});
    const them = (res || []).filter(r => r.document).map(r => plain(r.document)), mine = new Set(me.friends || []), ign = new Set(ignored());
    const now = Date.now(), status = p => {
      if (p.playing && p.playingAt && now - p.playingAt < FRESH) return {state: "playing", text: "Playing " + p.playing};
      if (p.seen && now - p.seen < FRESH) return {state: "online", text: "Online"};
      return {state: "offline", text: p.seen > 86400000 ? "Last online " + ago(now - p.seen) : "Offline"};
    };
    const friends = them.filter(p => mine.has(p.uid)).map(p => Object.assign(p, status(p)))
      .sort((a, b) => rank(a) - rank(b) || (b.seen || 0) - (a.seen || 0));
    const requests = them.filter(p => !mine.has(p.uid) && !ign.has(p.uid));
    const sent = [...mine].filter(u => !them.some(p => p.uid === u)).map(u => ({uid: u, code: names()[u] || ""}));
    return {signedIn: true, me, friends, requests, sent, mode: mode()};
  }
  const rank = p => p.state === "playing" ? 0 : p.state === "online" ? 1 : 2;
  function ago(ms){
    const m = Math.round(ms / 60000); if (m < 60) return m + " min ago";
    const h = Math.round(m / 60); if (h < 24) return h + (h === 1 ? " hour ago" : " hours ago");
    const d = Math.round(h / 24); return d + (d === 1 ? " day ago" : " days ago");
  }
  async function setFriend(uid, on){
    const s = await session(); if (!s) throw new Error("signed out");
    await commit(s, [{transform: {document: doc("profiles", s.uid), fieldTransforms: [{fieldPath: "friends",
      [on ? "appendMissingElements" : "removeAllFromArray"]: {values: [str(uid)]}}]}, currentDocument: {exists: true}}]);
    const ign = ignored().filter(u => u !== uid); if (!on) ign.push(uid); ls.set(IGN, JSON.stringify(ign));
    if (on) beat({force: true});
  }
  async function add(code){
    code = String(code || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (!/^[A-Z0-9]{6}$/.test(code)) { const e = new Error("bad code"); e.code = "bad-code"; throw e; }
    const s = await session(); if (!s) throw new Error("signed out");
    const me = await ensure(s);
    if (code === me.code) { const e = new Error("own code"); e.code = "own-code"; throw e; }
    const c = await call(s, doc("codes", code), "GET");
    const uid = c && plain(c).uid;
    if (!uid) { const e = new Error("no such code"); e.code = "not-found"; throw e; }
    if ((me.friends || []).includes(uid)) { const e = new Error("already added"); e.code = "already"; throw e; }
    const n = names(); n[uid] = code; ls.set(NAMES, JSON.stringify(n));
    await setFriend(uid, true);
    return uid;
  }
  function setMode(m){ ls.set(STATUS, m); beat({force: true}); }

  window.EAG_FRIENDS = {load, add, accept: uid => setFriend(uid, true), remove: uid => setFriend(uid, false),
    ignore(uid){ const i = ignored(); if (!i.includes(uid)) i.push(uid); ls.set(IGN, JSON.stringify(i)); },
    setMode, mode, beat};
})();
