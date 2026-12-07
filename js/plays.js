/* Play counter: adds 1 to a shared Firestore counter each time a game is launched, so the
   Stats page (stats.html) can show which clients and versions are played most.
   One document per build, plays/<build-slug>, with n (the count), v (client id) and b (build name).
   Nothing about the player is sent. The rules in firestore.rules only allow adding exactly 1.
   L_countPlay(v, b) is called by launch() in launcher.js (games on eaglercraft.com) and by
   play.html / launch.html (games hosted in the launcher). A reload of the same game in the same
   tab doesn't count again. */
(function () {
  if (window.L_countPlay) return;
  const slug = id => String(id).replace(/[^A-Za-z0-9]+/g, "-");
  const buildSlug = (v, b) => slug(v.id + (b.ver ? "-" + b.ver : "") + (b.label ? "-" + b.label : "")).toLowerCase();
  const cfgUrl = new URL("account-config.js?v=13", document.currentScript ? document.currentScript.src : location.href).href;
  window.L_countPlay = function (v, b) {
    /* tell js/friends.js what's being played, so friends can see it */
    try { window.EAG_PLAYING = {id: String(v.id), name: v.name + (b.ver && !String(v.name).includes(b.ver) ? " " + b.ver : "")}; document.dispatchEvent(new CustomEvent("eag-playing")); } catch (e) {}
    try {
      const id = buildSlug(v, b), seen = "eagplay." + id;
      try { if (sessionStorage.getItem(seen)) return; sessionStorage.setItem(seen, "1"); } catch (e) {}
      import(cfgUrl).then(({default: cfg}) => {
        if (!cfg || !cfg.projectId) return;
        const db = `projects/${cfg.projectId}/databases/(default)/documents`;
        return fetch(`https://firestore.googleapis.com/v1/${db}:commit?key=${encodeURIComponent(cfg.apiKey)}`, {
          method: "POST", keepalive: true, headers: {"Content-Type": "application/json"},
          body: JSON.stringify({writes: [{
            update: {name: `${db}/plays/${id}`, fields: {v: {stringValue: String(v.id)}, b: {stringValue: [b.ver, b.label].filter(Boolean).join(" ")}}},
            updateMask: {fieldPaths: ["v", "b"]},
            updateTransforms: [{fieldPath: "n", increment: {integerValue: "1"}}]
          }]})
        });
      }).catch(e => console.warn("[plays]", e));
    } catch (e) { console.warn("[plays]", e); }
  };
})();
