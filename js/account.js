/* Google sign-in + settings sync (Firebase Auth and Firestore), loaded by launcher.js on every page.
   Signed out, nothing changes: settings stay in this browser's localStorage.
   Signed in, every "eag.*" setting is copied to the account (one Firestore document per person,
   users/<uid>) and copied back on any other device where the same Google account signs in. */
import cfg from "./account-config.js?v=3";

const SDK = "https://www.gstatic.com/firebasejs/13.4.0/";
const PREFIX = "eag.";                     /* only launcher settings are synced */
const DIRTY = "eagsync.dirty", STAMP = "eagsync.stamp", UID = "eagsync.uid";
const ls = localStorage, raw = {set: Storage.prototype.setItem, del: Storage.prototype.removeItem};
const L = window.L;
const acct = window.EAG_ACCOUNT = {ready: false, user: null, enabled: !!cfg, signIn() {}, signOut() {}};
const emit = () => document.dispatchEvent(new CustomEvent("eag-account", {detail: acct}));

if (!cfg) { acct.ready = true; emit(); }
else start().catch(e => { console.warn("[account]", e); acct.ready = true; acct.error = String(e && e.message || e); emit(); });

async function start() {
  const [{initializeApp}, A, F] = await Promise.all(["app", "auth", "firestore"].map(m => import(SDK + "firebase-" + m + ".js")));
  const app = initializeApp(cfg), auth = A.getAuth(app), db = F.getFirestore(app);
  /* Google Analytics (page views), only if the config has a measurementId */
  if (cfg.measurementId) import(SDK + "firebase-analytics.js").then(G => G.getAnalytics(app)).catch(e => console.warn("[account] analytics", e));
  const docRef = uid => F.doc(db, "users", uid);

  /* every settings write in this tab marks the device as having changes to upload */
  const mine = k => typeof k === "string" && k.startsWith(PREFIX);
  Storage.prototype.setItem = function (k, v) { raw.set.call(this, k, v); if (this === ls && mine(k)) changed(); };
  Storage.prototype.removeItem = function (k) { raw.del.call(this, k); if (this === ls && mine(k)) changed(); };

  const local = () => { const o = {}; for (let i = 0; i < ls.length; i++) { const k = ls.key(i); if (mine(k)) o[k] = ls.getItem(k); } return o; };
  let timer = 0;
  function changed() { raw.set.call(ls, DIRTY, "1"); if (acct.user) { clearTimeout(timer); timer = setTimeout(push, 1500); } }
  async function push() {
    if (!acct.user) return;
    const stamp = Date.now();
    try {
      await F.setDoc(docRef(acct.user.uid), {settings: JSON.stringify(local()), updated: stamp});
      raw.set.call(ls, STAMP, String(stamp)); raw.del.call(ls, DIRTY);
    } catch (e) { console.warn("[account] upload failed", e); }
  }
  /* copy the account's settings into this browser; returns true if anything changed */
  function apply(settings) {
    let diff = false; const now = local();
    for (const k in now) if (!(k in settings)) { raw.del.call(ls, k); diff = true; }
    for (const k in settings) if (mine(k) && now[k] !== settings[k]) { raw.set.call(ls, k, settings[k]); diff = true; }
    return diff;
  }
  async function sync(user, justSignedIn) {
    const snap = await F.getDoc(docRef(user.uid));
    const cloud = snap.exists() ? snap.data() : null;
    const otherAccount = ls.getItem(UID) !== user.uid;
    raw.set.call(ls, UID, user.uid);
    if (!cloud) return push();                                   /* first sign-in ever: this device's settings become the account's */
    const dirty = ls.getItem(DIRTY) && !otherAccount && !justSignedIn;
    if (dirty) return push();                                    /* changes made here since the last upload win */
    if (justSignedIn || otherAccount || +cloud.updated > +(ls.getItem(STAMP) || 0)) {
      let s = {}; try { s = JSON.parse(cloud.settings || "{}"); } catch (e) {}
      raw.set.call(ls, STAMP, String(cloud.updated || 0)); raw.del.call(ls, DIRTY);
      if (apply(s)) { location.reload(); return "reload"; }   /* reload so every page picks up the account's settings */
    }
  }

  let signingIn = false;
  acct.signIn = async () => {
    signingIn = true;
    try { await A.signInWithPopup(auth, new A.GoogleAuthProvider()); }
    catch (e) {
      signingIn = false;
      if (e.code === "auth/popup-blocked") { await A.signInWithRedirect(auth, new A.GoogleAuthProvider()); return; }
      if (e.code === "auth/popup-closed-by-user" || e.code === "auth/cancelled-popup-request") return;
      console.warn("[account] sign-in failed", e);
      acct.error = e.code || e.message; emit();
      L && L.toast("Sign-in didn't work: " + (e.code || e.message));
    }
  };
  acct.signOut = async () => { clearTimeout(timer); if (ls.getItem(DIRTY)) await push(); await A.signOut(auth); L && L.toast("Signed out. Settings stay on this device."); };

  A.onAuthStateChanged(auth, async user => {
    const fresh = signingIn; signingIn = false;
    acct.user = user ? {uid: user.uid, name: user.displayName || "", email: user.email || "", photo: user.photoURL || ""} : null;
    if (user) {
      try {
        if (await sync(user, fresh) === "reload") return;
        if (fresh && L) L.toast("Signed in. Your settings now sync.");
      } catch (e) { console.warn("[account] sync failed", e); if (L) L.toast("Couldn't sync settings right now"); }
    }
    acct.ready = true;
    if (L) L.renderUser();
    emit();
  });
}
