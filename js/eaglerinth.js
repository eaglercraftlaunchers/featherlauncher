/* Eaglerinth (eaglerinth.xyz): community library of Eaglercraft 26.2/26.3 import-code mods.
   Read live from Eaglerinth's public mod list (their Supabase REST API with the publishable key their own
   site and Beacon Launcher use; it only returns published mods). Nothing is copied or hosted here. */
(function (root) {
  const SITE = "https://www.eaglerinth.xyz";
  const API = "https://gdsexxjdgbkskwxvzcda.supabase.co/rest/v1/mods";
  const KEY = "sb_publishable_cIDup8-hLt-7bSfhcttq3g_dHI_tdJQ";
  const FIELDS = "id,slug,title,description,category,icon,installs,published_at,updated_at,author:profiles!mods_author_id_fkey(username)";
  const list = () => fetch(`${API}?select=${encodeURIComponent(FIELDS)}&status=eq.published&order=published_at.desc&limit=500&apikey=${KEY}`)
    .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); });
  const code = id => fetch(`${API}?select=import_code&id=eq.${encodeURIComponent(id)}&status=eq.published&apikey=${KEY}`)
    .then(r => r.json()).then(d => d[0] && d[0].import_code);
  const icon = m => `${SITE}/icons/${encodeURIComponent(m.icon || "block_of_amethyst.png")}`;
  const page = m => `${SITE}/mod/${encodeURIComponent(m.slug)}`;
  root.EAGLERINTH = {SITE, list, code, icon, page};
})(window);
